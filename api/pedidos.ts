interface ItemPedido {
  producto_id: string;
  cantidad: number;
  precio_unitario_esperado: string;
}

export interface SolicitudPedido {
  cooperativa_id: string;
  clave_confirmacion: string;
  items: ItemPedido[];
}

type DatosInvalidos = {
  valido: false;
  codigo: "DATOS_INVALIDOS";
  campo: string;
  mensaje: string;
};

type ResultadoValidacion =
  | { valido: true; solicitud: SolicitudPedido }
  | DatosInvalidos;

type ResultadoStock =
  | { valido: true; stockRestante: number }
  | { valido: false; codigo: "STOCK_INSUFICIENTE" }
  | DatosInvalidos;

const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const PRECIO = /^0*[0-9]{1,10}(?:\.[0-9]{1,2})?$/;
const MENSAJE_CANTIDAD = "La cantidad debe ser un entero positivo.";

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function esUuid(valor: unknown): valor is string {
  return typeof valor === "string" && valor.length === 36 && UUID.test(valor);
}

function esCantidadValida(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor > 0;
}

function datosInvalidos(campo: string, mensaje: string): DatosInvalidos {
  return { valido: false, codigo: "DATOS_INVALIDOS", campo, mensaje };
}

export function validarSolicitudPedido(entrada: unknown): ResultadoValidacion {
  if (!esRegistro(entrada)) {
    return datosInvalidos("cuerpo", "Se esperaba un objeto con los datos del pedido.");
  }

  const campoDesconocido = Object.keys(entrada).find(
    (campo) => campo !== "cooperativa_id" && campo !== "clave_confirmacion" && campo !== "items",
  );
  if (campoDesconocido !== undefined) {
    return datosInvalidos(campoDesconocido, "El campo no está permitido.");
  }

  const { cooperativa_id, clave_confirmacion, items } = entrada;
  if (!esUuid(cooperativa_id)) {
    return datosInvalidos("cooperativa_id", "Se requiere un UUID de cooperativa válido.");
  }
  if (!esUuid(clave_confirmacion)) {
    return datosInvalidos("clave_confirmacion", "Se requiere una clave de confirmación con formato UUID.");
  }
  if (!Array.isArray(items) || items.length === 0) {
    return datosInvalidos("items", "El pedido debe incluir al menos un producto.");
  }

  const itemsRecibidos: unknown[] = items;
  const itemsValidados: ItemPedido[] = [];
  const productos = new Set<string>();

  for (const [indice, item] of itemsRecibidos.entries()) {
    const campoItem = `items[${indice}]`;
    if (!esRegistro(item)) {
      return datosInvalidos(campoItem, "Se esperaba un objeto con los datos del producto.");
    }

    const campoDesconocido = Object.keys(item).find(
      (campo) => campo !== "producto_id" && campo !== "cantidad" && campo !== "precio_unitario_esperado",
    );
    if (campoDesconocido !== undefined) {
      return datosInvalidos(`${campoItem}.${campoDesconocido}`, "El campo no está permitido.");
    }

    const { producto_id, cantidad, precio_unitario_esperado } = item;
    const campoProducto = `${campoItem}.producto_id`;
    if (!esUuid(producto_id)) {
      return datosInvalidos(campoProducto, "Se requiere un UUID de producto válido.");
    }

    const productoId = producto_id.toLowerCase();
    if (productos.has(productoId)) {
      return datosInvalidos(campoProducto, "El producto ya está incluido en el pedido.");
    }
    if (!esCantidadValida(cantidad)) {
      return datosInvalidos(`${campoItem}.cantidad`, MENSAJE_CANTIDAD);
    }
    if (
      typeof precio_unitario_esperado !== "string"
      || precio_unitario_esperado !== precio_unitario_esperado.trim()
      || !PRECIO.test(precio_unitario_esperado)
    ) {
      return datosInvalidos(
        `${campoItem}.precio_unitario_esperado`,
        "El precio esperado debe ser una cadena decimal sin signo, con hasta diez dígitos enteros y dos decimales.",
      );
    }

    productos.add(productoId);
    itemsValidados.push({ producto_id: productoId, cantidad, precio_unitario_esperado });
  }

  return {
    valido: true,
    solicitud: {
      cooperativa_id: cooperativa_id.toLowerCase(),
      clave_confirmacion: clave_confirmacion.toLowerCase(),
      items: itemsValidados,
    },
  };
}

// Para confirmar un pedido, el servicio debe usar el saldo vigente de la fila bloqueada.
export function calcularStockRestante(stockDisponible: number, cantidad: unknown): ResultadoStock {
  if (!esCantidadValida(cantidad)) {
    return datosInvalidos("cantidad", MENSAJE_CANTIDAD);
  }
  if (cantidad > stockDisponible) {
    return { valido: false, codigo: "STOCK_INSUFICIENTE" };
  }
  return { valido: true, stockRestante: stockDisponible - cantidad };
}
