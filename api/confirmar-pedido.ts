import { randomUUID } from "node:crypto";
import { DatabaseError } from "pg";
import type { PoolConsultaPostgres } from "./get-productos.ts";
import { calcularStockRestante } from "./pedidos.ts";
import type { SolicitudPedido } from "./pedidos.ts";

interface ClienteTransaccion extends PoolConsultaPostgres {
  release(descartar?: boolean): void;
}

export interface PoolPedidos {
  connect(): Promise<ClienteTransaccion>;
}

interface ProductoParaPedido {
  id: string;
  nombre: string;
  precio: string;
  stock_disponible: number;
  activo: boolean;
}

interface DetallePedido {
  producto_id: string;
  nombre_producto: string;
  cantidad: number;
  precio_unitario: string;
}

interface Pedido {
  id: string;
  cooperativa_id: string;
  comprador_id: string;
  estado: "recibido" | "preparado" | "entregado";
  confirmado_en: Date;
  preparado_en: Date | null;
  entregado_en: Date | null;
  total: string;
  items: DetallePedido[];
}

type CodigoRechazo =
  | "COOPERATIVA_NO_ENCONTRADA"
  | "PRODUCTO_NO_ENCONTRADO"
  | "PRODUCTO_INACTIVO"
  | "STOCK_INSUFICIENTE"
  | "PRECIO_MODIFICADO"
  | "CLAVE_CONFIRMACION_REUTILIZADA";

export class RechazoPedido extends Error {
  readonly estado: 404 | 409;
  readonly codigo: CodigoRechazo;
  readonly detalles?: { producto_id: string; cantidad_solicitada: number; stock_disponible: number };

  constructor(
    estado: 404 | 409,
    codigo: CodigoRechazo,
    mensaje: string,
    detalles?: RechazoPedido["detalles"],
  ) {
    super(mensaje);
    this.estado = estado;
    this.codigo = codigo;
    this.detalles = detalles;
  }
}

function normalizarPrecio(precio: string): string {
  const [entero, decimales = ""] = precio.split(".");
  return `${entero.replace(/^0+(?=[0-9])/, "")}.${decimales.padEnd(2, "0")}`;
}

function preciosEquivalentes(precioRegistrado: string, precioEsperado: string): boolean {
  return normalizarPrecio(precioRegistrado) === normalizarPrecio(precioEsperado);
}

async function insertarCabecera(
  cliente: ClienteTransaccion,
  compradorId: string,
  solicitud: SolicitudPedido,
): Promise<string | undefined> {
  try {
    const { rows } = await cliente.query<{ id: string }>(
      `INSERT INTO pedido (id, cooperativa_id, comprador_id, clave_confirmacion)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (comprador_id, clave_confirmacion) DO NOTHING
       RETURNING id`,
      [randomUUID(), solicitud.cooperativa_id, compradorId, solicitud.clave_confirmacion],
    );
    return rows[0]?.id;
  } catch (error) {
    if (error instanceof DatabaseError && error.code === "23503" && error.constraint === "pedido_cooperativa_fk") {
      throw new RechazoPedido(404, "COOPERATIVA_NO_ENCONTRADA", "La cooperativa indicada no existe.");
    }
    throw error;
  }
}

async function leerPedidoPorCompradorYClave(
  cliente: ClienteTransaccion,
  compradorId: string,
  claveConfirmacion: string,
): Promise<Pedido> {
  const { rows } = await cliente.query<Pedido>(
    `SELECT p.id, p.cooperativa_id, p.comprador_id, p.estado, p.confirmado_en,
            p.preparado_en, p.entregado_en, SUM(d.cantidad * d.precio_unitario)::text AS total,
            json_agg(json_build_object(
              'producto_id', d.producto_id,
              'nombre_producto', d.nombre_producto,
              'cantidad', d.cantidad,
              'precio_unitario', d.precio_unitario::text
            ) ORDER BY d.producto_id) AS items
     FROM pedido p
     JOIN pedido_detalle d ON d.pedido_id = p.id
     WHERE p.comprador_id = $1 AND p.clave_confirmacion = $2
     GROUP BY p.id`,
    [compradorId, claveConfirmacion],
  );
  if (!rows[0]) {
    throw new Error("No se pudo recuperar el pedido confirmado.");
  }
  return rows[0];
}

function coincideConPedido(pedido: Pedido, solicitud: SolicitudPedido): boolean {
  if (pedido.cooperativa_id !== solicitud.cooperativa_id || pedido.items.length !== solicitud.items.length) {
    return false;
  }
  const detalles = new Map(pedido.items.map((detalle) => [detalle.producto_id, detalle]));
  return solicitud.items.every((item) => {
    const detalle = detalles.get(item.producto_id);
    return detalle !== undefined
      && detalle.cantidad === item.cantidad
      && preciosEquivalentes(detalle.precio_unitario, item.precio_unitario_esperado);
  });
}

async function agregarProductos(
  cliente: ClienteTransaccion,
  pedidoId: string,
  solicitud: SolicitudPedido,
): Promise<void> {
  const { cooperativa_id, items } = solicitud;
  const { rows } = await cliente.query<ProductoParaPedido>(
    `SELECT id, nombre, precio::text AS precio, stock_disponible, activo
     FROM producto
     WHERE cooperativa_id = $1 AND id = ANY($2::uuid[])
     ORDER BY id
     FOR UPDATE`,
    [cooperativa_id, items.map((item) => item.producto_id)],
  );
  const productos = new Map(rows.map((producto) => [producto.id, producto]));

  const lineas = items.map((item) => {
    const producto = productos.get(item.producto_id);
    if (!producto) {
      throw new RechazoPedido(404, "PRODUCTO_NO_ENCONTRADO", "El producto indicado no se encontró en el catálogo.");
    }
    if (!producto.activo) {
      throw new RechazoPedido(409, "PRODUCTO_INACTIVO", "Un producto del pedido ya no está activo.");
    }
    const saldo = calcularStockRestante(producto.stock_disponible, item.cantidad);
    if (!saldo.valido) {
      if (saldo.codigo !== "STOCK_INSUFICIENTE") {
        throw new Error("La cantidad validada del pedido no es válida.");
      }
      throw new RechazoPedido(409, saldo.codigo, "No hay unidades suficientes para confirmar el pedido.", {
        producto_id: producto.id,
        cantidad_solicitada: item.cantidad,
        stock_disponible: producto.stock_disponible,
      });
    }
    if (!preciosEquivalentes(producto.precio, item.precio_unitario_esperado)) {
      throw new RechazoPedido(409, "PRECIO_MODIFICADO", "El precio de un producto cambió. Revisá el carrito.");
    }
    return { producto, cantidad: item.cantidad, stockRestante: saldo.stockRestante };
  });

  for (const { producto, cantidad, stockRestante } of lineas) {
    await cliente.query(
      `INSERT INTO pedido_detalle
         (pedido_id, producto_id, cooperativa_id, cantidad, nombre_producto, precio_unitario)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [pedidoId, producto.id, cooperativa_id, cantidad, producto.nombre, producto.precio],
    );
    const { rows: actualizados } = await cliente.query<{ id: string }>(
      `UPDATE producto SET stock_disponible = $1
       WHERE cooperativa_id = $2 AND id = $3
       RETURNING id`,
      [stockRestante, cooperativa_id, producto.id],
    );
    if (actualizados.length !== 1) {
      throw new Error("No se pudo actualizar el stock del producto bloqueado.");
    }
  }
}

export async function confirmarPedido(
  pool: PoolPedidos,
  compradorId: string,
  solicitud: SolicitudPedido,
): Promise<{ creado: boolean; pedido: Pedido }> {
  const cliente = await pool.connect();
  let descartarCliente = false;
  try {
    await cliente.query("BEGIN ISOLATION LEVEL READ COMMITTED");
    const pedidoId = await insertarCabecera(cliente, compradorId, solicitud);
    if (pedidoId !== undefined) {
      await agregarProductos(cliente, pedidoId, solicitud);
    }

    // Tras un conflicto de inserción, esta consulta ve el pedido que confirmó la otra transacción.
    const pedido = await leerPedidoPorCompradorYClave(cliente, compradorId, solicitud.clave_confirmacion);
    if (pedidoId === undefined && !coincideConPedido(pedido, solicitud)) {
      throw new RechazoPedido(
        409,
        "CLAVE_CONFIRMACION_REUTILIZADA",
        "La clave de confirmación ya se usó con un pedido distinto.",
      );
    }

    await cliente.query("COMMIT");
    return { creado: pedidoId !== undefined, pedido };
  } catch (error) {
    try {
      await cliente.query("ROLLBACK");
    } catch {
      descartarCliente = true;
    }
    throw error;
  } finally {
    cliente.release(descartarCliente);
  }
}
