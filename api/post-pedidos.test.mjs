import request from "supertest";
import { DatabaseError } from "pg";
import { describe, expect, it, vi } from "vitest";
import { crearAplicacion } from "./app.ts";

const ruta = "/api/v1/pedidos";
const cooperativaId = "db791c97-12d5-4c9f-8336-71ce061fa471";
const comprador = { id: "d5586f62-d551-41e5-94a4-e929f1d3fdb3", rol: "comprador" };
const clave = "9178675b-7421-4367-b8e1-928a26f5ed28";
const pedidoId = "37c10349-1246-4b17-9f29-8c5d51383c23";
const producto = {
  id: "ae17ec0a-8df7-446a-9a56-71af955a82fc",
  nombre: "Manta",
  precio: "1250.00",
  stock_disponible: 2,
  activo: true,
};
const item = { producto_id: producto.id, cantidad: 2, precio_unitario_esperado: "1250" };
const productoAdicional = { ...producto, id: "c41c0972-9c18-43c5-ac51-36740509ac08", nombre: "Cuenco" };
const otroItem = { ...item, producto_id: productoAdicional.id };
const solicitudPedido = { cooperativa_id: cooperativaId, clave_confirmacion: clave, items: [item] };
const detalle = { producto_id: producto.id, nombre_producto: "Manta", cantidad: 2, precio_unitario: "1250.00" };
const pedido = {
  id: pedidoId,
  cooperativa_id: cooperativaId,
  comprador_id: comprador.id,
  estado: "recibido",
  confirmado_en: "2026-11-12T11:20:00.000Z",
  preparado_en: null,
  entregado_en: null,
  total: "2500.00",
  items: [detalle],
};

const inicio = { sql: /^BEGIN ISOLATION LEVEL READ COMMITTED$/ };
const fin = { sql: /^COMMIT$/ };
const reversion = { sql: /^ROLLBACK$/ };
const crearCabecera = (filas = [{ id: pedidoId }]) => ({
  sql: /INSERT INTO pedido .*[\s\S]*ON CONFLICT \(comprador_id, clave_confirmacion\) DO NOTHING/,
  filas,
});
const bloquearProductos = (filas = [producto]) => ({
  sql: /FROM producto\s+WHERE cooperativa_id = \$1 AND id = ANY\(\$2::uuid\[\]\)\s+ORDER BY id\s+FOR UPDATE/,
  filas,
});
const agregarDetalle = { sql: /INSERT INTO pedido_detalle/ };
const actualizarProducto = { sql: /UPDATE producto SET stock_disponible/, filas: [{ id: producto.id }] };
const recuperarPedido = (guardado = pedido) => ({ sql: /FROM pedido p\s+JOIN pedido_detalle/, filas: [guardado] });

function prepararPrueba(pasos = [], cuenta = comprador) {
  const pendientes = [...pasos];
  const consultar = vi.fn(async (sql) => {
    const paso = pendientes.shift();
    expect(paso).toBeDefined();
    expect(sql).toMatch(paso.sql);
    if (paso.error) {
      throw paso.error;
    }
    return { rows: paso.filas ?? [] };
  });
  const liberar = vi.fn();
  const pool = { query: vi.fn(), connect: vi.fn(async () => ({ query: consultar, release: liberar })) };
  const verificarToken = vi.fn(async (token) => token === "token-de-prueba" ? cuenta : null);
  return {
    aplicacion: crearAplicacion(pool, { pool, verificarToken }),
    pool,
    verificarToken,
    consultar,
    liberar,
    pendientes,
  };
}

function enviar(aplicacion, cuerpo = solicitudPedido) {
  return request(aplicacion).post(ruta).set("Authorization", "Bearer token-de-prueba").send(cuerpo);
}

describe("POST /api/v1/pedidos", () => {
  it("mantiene cerrada la ruta cuando la app no tiene un verificador configurado", async () => {
    const pool = { query: vi.fn(), connect: vi.fn() };
    const respuesta = await enviar(crearAplicacion(pool));
    expect(respuesta.status).toBe(401);
    expect(respuesta.body.error.codigo).toBe("AUTENTICACION_REQUERIDA");
    expect(pool.connect).not.toHaveBeenCalled();
    expect(pool.query).not.toHaveBeenCalled();
  });

  it.each([undefined, "Basic token-de-prueba", "Bearer token-invalido"])(
    "responde 401 ante una autorización ausente o inválida (%s)",
    async (autorizacion) => {
      const { aplicacion, pool } = prepararPrueba();
      const solicitud = request(aplicacion).post(ruta).send(solicitudPedido);
      if (autorizacion) {
        solicitud.set("Authorization", autorizacion);
      }
      const respuesta = await solicitud;
      expect(respuesta.status).toBe(401);
      expect(respuesta.body.error.codigo).toBe("AUTENTICACION_REQUERIDA");
      expect(pool.connect).not.toHaveBeenCalled();
    },
  );

  it("impide que una cuenta operadora confirme un pedido", async () => {
    const { aplicacion, pool } = prepararPrueba([], { ...comprador, rol: "cooperativa" });
    const respuesta = await enviar(aplicacion);
    expect(respuesta.status).toBe(403);
    expect(respuesta.body.error.codigo).toBe("PERMISO_DENEGADO");
    expect(pool.connect).not.toHaveBeenCalled();
  });

  it("rechaza el comprador en el cuerpo antes de verificar el token o consultar la base", async () => {
    const { aplicacion, verificarToken, pool } = prepararPrueba();
    const respuesta = await enviar(aplicacion, { ...solicitudPedido, comprador_id: comprador.id });
    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error).toMatchObject({
      codigo: "DATOS_INVALIDOS",
      detalles: { campo: "comprador_id" },
    });
    expect(verificarToken).not.toHaveBeenCalled();
    expect(pool.connect).not.toHaveBeenCalled();
  });

  it("traduce JSON malformado a DATOS_INVALIDOS antes de consultar la base", async () => {
    const { aplicacion, verificarToken, pool } = prepararPrueba();
    const respuesta = await request(aplicacion).post(ruta)
      .set("Authorization", "Bearer token-de-prueba").type("json").send("{");
    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error.codigo).toBe("DATOS_INVALIDOS");
    expect(verificarToken).not.toHaveBeenCalled();
    expect(pool.connect).not.toHaveBeenCalled();
  });

  it("confirma al comprador autenticado, descuenta todo el saldo y emite Location", async () => {
    const pasos = [
      inicio, crearCabecera(), bloquearProductos(), agregarDetalle, actualizarProducto, recuperarPedido(), fin,
    ];
    const { aplicacion, consultar, liberar, pendientes } = prepararPrueba(pasos);
    const respuesta = await enviar(aplicacion);
    expect(respuesta.status).toBe(201);
    expect(respuesta.headers.location).toBe(ruta + "/" + pedidoId);
    expect(respuesta.body).toEqual(pedido);
    expect(consultar.mock.calls[1][1]).toEqual([expect.any(String), cooperativaId, comprador.id, clave]);
    expect(consultar.mock.calls[2][1]).toEqual([cooperativaId, [producto.id]]);
    expect(consultar.mock.calls[3][1]).toEqual([pedidoId, producto.id, cooperativaId, 2, "Manta", "1250.00"]);
    expect(consultar.mock.calls[4][1]).toEqual([0, cooperativaId, producto.id]);
    expect(consultar.mock.calls[5][1]).toEqual([comprador.id, clave]);
    expect(pendientes).toHaveLength(0);
    expect(liberar).toHaveBeenCalledWith(false);
  });

  it("revierte y responde 404 si la cooperativa no existe", async () => {
    const error = new DatabaseError("Cooperativa ausente", 0, "error");
    error.code = "23503";
    error.constraint = "pedido_cooperativa_fk";
    const pasos = [inicio, { ...crearCabecera(), error }, reversion];
    const { aplicacion, consultar, pendientes } = prepararPrueba(pasos);
    const respuesta = await enviar(aplicacion);
    expect(respuesta.status).toBe(404);
    expect(respuesta.body.error.codigo).toBe("COOPERATIVA_NO_ENCONTRADA");
    expect(consultar).toHaveBeenLastCalledWith("ROLLBACK");
    expect(pendientes).toHaveLength(0);
  });

  it.each([
    { caso: "producto inexistente o fuera de la cooperativa", filas: [], estado: 404, codigo: "PRODUCTO_NO_ENCONTRADO" },
    { caso: "producto inactivo", filas: [{ ...producto, activo: false }], estado: 409, codigo: "PRODUCTO_INACTIVO" },
    { caso: "precio actualizado", filas: [{ ...producto, precio: "1251.00" }], estado: 409, codigo: "PRECIO_MODIFICADO" },
  ])("revierte cuando el pedido incluye $caso", async ({ filas, estado, codigo }) => {
    const pasos = [inicio, crearCabecera(), bloquearProductos(filas), reversion];
    const { aplicacion, consultar, pendientes } = prepararPrueba(pasos);
    const respuesta = await enviar(aplicacion);
    expect(respuesta.status).toBe(estado);
    expect(respuesta.body.error.codigo).toBe(codigo);
    expect(consultar).toHaveBeenLastCalledWith("ROLLBACK");
    expect(pendientes).toHaveLength(0);
  });

  it("revierte la cabecera antes de modificar stock si una línea es insuficiente", async () => {
    const filas = [producto, { ...productoAdicional, stock_disponible: 1 }];
    const pasos = [inicio, crearCabecera(), bloquearProductos(filas), reversion];
    const { aplicacion, consultar, pendientes } = prepararPrueba(pasos);
    const respuesta = await enviar(aplicacion, { ...solicitudPedido, items: [item, otroItem] });
    expect(respuesta.status).toBe(409);
    expect(respuesta.body.error).toMatchObject({
      codigo: "STOCK_INSUFICIENTE",
      detalles: { producto_id: productoAdicional.id, cantidad_solicitada: 2, stock_disponible: 1 },
    });
    expect(consultar).toHaveBeenLastCalledWith("ROLLBACK");
    expect(pendientes).toHaveLength(0);
  });

  it("devuelve el pedido actual al reintentar con líneas reordenadas y precios equivalentes", async () => {
    const guardado = {
      ...pedido,
      estado: "preparado",
      preparado_en: "2026-11-12T11:30:00.000Z",
      total: "5000.00",
      items: [detalle, { ...detalle, producto_id: productoAdicional.id, nombre_producto: "Cuenco" }],
    };
    const pasos = [inicio, crearCabecera([]), recuperarPedido(guardado), fin];
    const { aplicacion, consultar, pendientes } = prepararPrueba(pasos);
    const respuesta = await enviar(aplicacion, {
      ...solicitudPedido,
      items: [otroItem, { ...item, precio_unitario_esperado: "01250.0" }],
    });
    expect(respuesta.status).toBe(200);
    expect(respuesta.headers.location).toBeUndefined();
    expect(respuesta.body).toEqual(guardado);
    expect(consultar).toHaveBeenCalledTimes(4);
    expect(pendientes).toHaveLength(0);
  });

  it.each([
    { caso: "la cantidad", cambios: { items: [{ ...item, cantidad: 1 }] } },
    { caso: "el precio", cambios: { items: [{ ...item, precio_unitario_esperado: "2" }] } },
    { caso: "la cooperativa", cambios: { cooperativa_id: "f35acb01-95b8-4686-9ac0-cafe538fcf93" } },
    { caso: "el producto", cambios: { items: [otroItem] } },
  ])("responde 409 si una clave existente se reutiliza cambiando $caso", async ({ cambios }) => {
    const pasos = [inicio, crearCabecera([]), recuperarPedido(), reversion];
    const { aplicacion, consultar, pendientes } = prepararPrueba(pasos);
    const respuesta = await enviar(aplicacion, { ...solicitudPedido, ...cambios });
    expect(respuesta.status).toBe(409);
    expect(respuesta.body.error.codigo).toBe("CLAVE_CONFIRMACION_REUTILIZADA");
    expect(consultar).toHaveBeenLastCalledWith("ROLLBACK");
    expect(pendientes).toHaveLength(0);
  });

  it("revierte el detalle ante una falla de escritura y responde un 500 genérico", async () => {
    const error = new Error("detalle privado de PostgreSQL");
    const pasos = [
      inicio, crearCabecera(), bloquearProductos(), agregarDetalle, { ...actualizarProducto, error }, reversion,
    ];
    const { aplicacion, consultar, liberar, pendientes } = prepararPrueba(pasos);
    const registro = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const respuesta = await enviar(aplicacion);
      expect(respuesta.status).toBe(500);
      expect(respuesta.body.error.codigo).toBe("ERROR_INTERNO");
      expect(respuesta.text).not.toContain(error.message);
      expect(consultar).toHaveBeenLastCalledWith("ROLLBACK");
      expect(pendientes).toHaveLength(0);
      expect(liberar).toHaveBeenCalledWith(false);
    } finally {
      registro.mockRestore();
    }
  });
});
