import { describe, expect, it } from "vitest";
import { comprobarClave, protegerClave, resumirToken } from "./autenticacion.ts";
import { validarProducto } from "./validaciones-mvp.ts";
describe("credenciales protegidas", () => {
  it("usa sales aleatorias, verifica la clave y rechaza otra clave", async () => {
    const primera = await protegerClave("Ficticia-de-prueba");
    const segunda = await protegerClave("Ficticia-de-prueba");
    expect(primera).not.toBe(segunda);
    expect(primera).not.toContain("Ficticia");
    expect(await comprobarClave("Ficticia-de-prueba", primera)).toBe(true);
    expect(await comprobarClave("otra", primera)).toBe(false);
    expect(await comprobarClave("otra", "hash-ilegible")).toBe(false);
    expect(resumirToken("token-ficticio")).toHaveLength(64);
  });
});
describe("validación de producto antes de consultar", () => {
  const producto = { nombre: " Cuenco ", descripcion: "", precio: "1200.50", stock_disponible: 2 };
  it("admite stock cero y normaliza el nombre", () => {
    expect(validarProducto({ ...producto, stock_disponible: 0 })?.nombre).toBe("Cuenco");
  });
  it.each([
    { nombre: " " }, { precio: "-1" }, { precio: "1.001" }, { precio: "1e3" },
    { precio: "10000000000" }, { stock_disponible: -1 }, { stock_disponible: 1.5 },
    { cooperativa_id: "inyectada" }, { stock_disponible: 2147483648 },
  ])("rechaza el dato inválido %j", (cambio) => {
    expect(validarProducto({ ...producto, ...cambio })).toBeNull();
  });
  it("exige el stock observado para editar", () => {
    expect(validarProducto(producto, true)).toBeNull();
    expect(validarProducto({ ...producto, stock_anterior: 2 }, true)).not.toBeNull();
  });
});
