import { describe, expect, it } from "vitest";
import reducer, { agregar, cambiarCantidad, cerrarSesion, completarCompra, iniciarSesion, quitar } from "./compraSlice";
import { centavos, dineroCentavos } from "./api";
const producto = { id:"producto",nombre:"Poncho",descripcion:"",precio:"45000",stock_disponible:2 };
describe("bolsa de una cooperativa e idempotencia", () => {
  it("limita cantidades al stock y evita mezclar cooperativas", () => {
    let estado = reducer(undefined, agregar({producto,cooperativaId:"a",clave:"primera"}));
    estado = reducer(estado, agregar({producto,cooperativaId:"b",clave:"otra"}));
    expect(estado.cooperativaId).toBe("a");
    expect(estado.lineas[0].cantidad).toBe(1);
    estado = reducer(estado, cambiarCantidad({id:"producto",cantidad:3,clave:"otra"}));
    expect(estado.lineas[0].cantidad).toBe(1);
    expect(estado.clave).toBe("primera");
    estado = reducer(estado, cambiarCantidad({id:"producto",cantidad:2,clave:"segunda"}));
    expect(estado.clave).toBe("segunda");
    expect(estado.lineas[0].cantidad).toBe(2);
  });
  it("vacía datos al salir y libera la cooperativa al quitar la última línea", () => {
    const estado = reducer(undefined, agregar({producto,cooperativaId:"a",clave:"primera"}));
    expect(reducer(estado, quitar({id:"producto",clave:"otra"})).cooperativaId).toBeNull();
    expect(reducer(estado,cerrarSesion()).lineas).toEqual([]);
  });
  it("rechaza stock cero y cantidades fraccionarias", () => {
    expect(reducer(undefined, agregar({producto:{...producto,stock_disponible:0},cooperativaId:"a",clave:"c"})).lineas).toEqual([]);
    const estado = reducer(undefined, agregar({producto,cooperativaId:"a",clave:"c"}));
    expect(reducer(estado,cambiarCantidad({id:"producto",cantidad:1.5,clave:"d"}))).toEqual(estado);
  });
  it("conserva la clave idempotente para una cantidad sin cambios", () => {
    const estado = reducer(undefined, agregar({ producto, cooperativaId: "a", clave: "primera" }));
    expect(reducer(estado, cambiarCantidad({ id: "producto", cantidad: 1, clave: "segunda" }))).toEqual(estado);
  });
  it("una confirmación tardía solo vacía la bolsa que originó el pedido", () => {
    const sesion = { token: "token", cuenta: { id: "comprador", email: "comprador@example.test", rol: "comprador", cooperativa_id: null } } as const;
    const conSesion = reducer(undefined, iniciarSesion(sesion));
    const estado = reducer(conSesion, agregar({ producto, cooperativaId: "a", clave: "original" }));
    const cambiado = reducer(estado, agregar({ producto, cooperativaId: "a", clave: "nuevo" }));
    expect(reducer(cambiado, completarCompra({ token: "token", clave: "original" }))).toEqual(cambiado);
    expect(reducer(estado, completarCompra({ token: "otro-token", clave: "original" }))).toEqual(estado);
    expect(reducer(estado, completarCompra({ token: "token", clave: "original" })).lineas).toEqual([]);
  });
  it("conserva los centavos al multiplicar un precio por un stock grande", () => {
    expect(dineroCentavos(centavos("9999999999.99") * 2147483647n)).toBe("$ 21.474.836.469.978.525.163,53");
  });
});
