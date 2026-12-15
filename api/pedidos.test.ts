import { describe, expect, it } from "vitest";
import { calcularStockRestante, validarSolicitudPedido } from "./pedidos.ts";

const itemSinCantidad = {
  producto_id: "ae17ec0a-8df7-446a-9a56-71af955a82fc",
  precio_unitario_esperado: "1250.00",
};
const itemValido = { ...itemSinCantidad, cantidad: 1 };
const solicitudValida = {
  cooperativa_id: "db791c97-12d5-4c9f-8336-71ce061fa471",
  clave_confirmacion: "9178675b-7421-4367-b8e1-928a26f5ed28",
  items: [itemValido],
};

const cantidadesInvalidas: { caso: string; campos: { cantidad?: unknown } }[] = [
  { caso: "cero", campos: { cantidad: 0 } },
  { caso: "negativa", campos: { cantidad: -1 } },
  { caso: "decimal", campos: { cantidad: 1.5 } },
  { caso: "como texto", campos: { cantidad: "1" } },
  { caso: "nula", campos: { cantidad: null } },
  { caso: "omitida", campos: {} },
];

describe("calcularStockRestante", () => {
  it.each([
    { stock: 5, cantidad: 4, saldo: 1 },
    { stock: 5, cantidad: 5, saldo: 0 },
    { stock: 1, cantidad: 1, saldo: 0 },
  ])("deja $saldo unidades al pedir $cantidad de un stock de $stock", ({ stock, cantidad, saldo }) => {
    expect(calcularStockRestante(stock, cantidad)).toEqual({ valido: true, stockRestante: saldo });
  });

  it.each([
    { stock: 5, cantidad: 6 },
    { stock: 0, cantidad: 1 },
  ])("rechaza $cantidad unidades con stock $stock", ({ stock, cantidad }) => {
    expect(calcularStockRestante(stock, cantidad)).toEqual({
      valido: false,
      codigo: "STOCK_INSUFICIENTE",
    });
  });

  it.each(cantidadesInvalidas)("rechaza una cantidad $caso al calcular el saldo", ({ campos }) => {
    expect(calcularStockRestante(5, campos.cantidad)).toMatchObject({
      valido: false,
      codigo: "DATOS_INVALIDOS",
      campo: "cantidad",
    });
  });
});

describe("validarSolicitudPedido", () => {
  it("acepta una unidad y normaliza los UUID en mayúsculas", () => {
    const resultado = validarSolicitudPedido({
      cooperativa_id: solicitudValida.cooperativa_id.toUpperCase(),
      clave_confirmacion: solicitudValida.clave_confirmacion.toUpperCase(),
      items: [{ ...itemValido, producto_id: itemValido.producto_id.toUpperCase() }],
    });

    expect(resultado).toEqual({ valido: true, solicitud: solicitudValida });
  });

  it.each(cantidadesInvalidas)("rechaza una cantidad $caso en el carrito", ({ campos }) => {
    expect(validarSolicitudPedido({
      ...solicitudValida,
      items: [{ ...itemSinCantidad, ...campos }],
    })).toMatchObject({
      valido: false,
      codigo: "DATOS_INVALIDOS",
      campo: "items[0].cantidad",
    });
  });

  it("rechaza un carrito vacío", () => {
    expect(validarSolicitudPedido({ ...solicitudValida, items: [] })).toMatchObject({
      valido: false,
      codigo: "DATOS_INVALIDOS",
      campo: "items",
    });
  });

  it.each([
    { caso: "el mismo UUID", productoId: itemValido.producto_id },
    { caso: "el UUID en mayúsculas", productoId: itemValido.producto_id.toUpperCase() },
  ])("rechaza dos líneas del mismo producto con $caso", ({ productoId }) => {
    expect(validarSolicitudPedido({
      ...solicitudValida,
      items: [itemValido, { ...itemValido, producto_id: productoId }],
    })).toMatchObject({
      valido: false,
      codigo: "DATOS_INVALIDOS",
      campo: "items[1].producto_id",
    });
  });

  it.each([
    { campo: "cooperativa_id", solicitud: { ...solicitudValida, cooperativa_id: "abc" } },
    { campo: "clave_confirmacion", solicitud: { ...solicitudValida, clave_confirmacion: "abc" } },
    {
      campo: "items[0].producto_id",
      solicitud: { ...solicitudValida, items: [{ ...itemValido, producto_id: "abc" }] },
    },
  ])("rechaza un UUID inválido en $campo", ({ campo, solicitud }) => {
    expect(validarSolicitudPedido(solicitud)).toMatchObject({
      valido: false,
      codigo: "DATOS_INVALIDOS",
      campo,
    });
  });

  it.each([
    { campo: "comprador_id", solicitud: { ...solicitudValida, comprador_id: "ajeno" } },
    {
      campo: "items[0].stock_disponible",
      solicitud: { ...solicitudValida, items: [{ ...itemValido, stock_disponible: 5 }] },
    },
  ])("rechaza el campo desconocido $campo", ({ campo, solicitud }) => {
    expect(validarSolicitudPedido(solicitud)).toMatchObject({
      valido: false,
      codigo: "DATOS_INVALIDOS",
      campo,
    });
  });

  it.each(["1250", "9999999999.99"])("acepta el precio esperado %j como cadena", (precio) => {
    const items = [{ ...itemValido, precio_unitario_esperado: precio }];
    const solicitud = { ...solicitudValida, items };
    expect(validarSolicitudPedido(solicitud)).toEqual({ valido: true, solicitud });
  });

  it.each([1250, "-1.00", "0.001", "10000000000.00", "1\n", undefined])(
    "rechaza el precio esperado %j",
    (precio) => {
      expect(validarSolicitudPedido({
        ...solicitudValida,
        items: [{ ...itemValido, precio_unitario_esperado: precio }],
      })).toMatchObject({
        valido: false,
        codigo: "DATOS_INVALIDOS",
        campo: "items[0].precio_unitario_esperado",
      });
    },
  );
});
