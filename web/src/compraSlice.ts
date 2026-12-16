import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Cuenta, Producto } from "./api";
export interface LineaCarrito { producto: Producto; cantidad: number }
interface EstadoCompra {
  sesion: { token: string; cuenta: Cuenta } | null;
  cooperativaId: string | null; lineas: LineaCarrito[]; clave: string | null;
}
const inicial: EstadoCompra = { sesion: null, cooperativaId: null, lineas: [], clave: null };
const compra = createSlice({
  name: "compra", initialState: inicial,
  reducers: {
    iniciarSesion(estado, accion: PayloadAction<NonNullable<EstadoCompra["sesion"]>>) { estado.sesion = accion.payload; },
    cerrarSesion() { return inicial; },
    agregar(estado, accion: PayloadAction<{ producto: Producto; cooperativaId: string; clave: string }>) {
      const { producto, cooperativaId, clave } = accion.payload;
      if (producto.stock_disponible < 1 || (estado.cooperativaId && estado.cooperativaId !== cooperativaId)) return;
      const linea = estado.lineas.find((actual) => actual.producto.id === producto.id);
      if (linea) {
        if (linea.cantidad >= producto.stock_disponible) return;
        linea.cantidad++; linea.producto = producto;
      } else estado.lineas.push({ producto, cantidad: 1 });
      estado.cooperativaId = cooperativaId; estado.clave = clave;
    },
    cambiarCantidad(estado, accion: PayloadAction<{ id: string; cantidad: number; clave: string }>) {
      const { id, cantidad, clave } = accion.payload;
      const linea = estado.lineas.find((actual) => actual.producto.id === id);
      if (!linea || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > linea.producto.stock_disponible || cantidad === linea.cantidad) return;
      linea.cantidad = cantidad; estado.clave = clave;
    },
    quitar(estado, accion: PayloadAction<{ id: string; clave: string }>) {
      estado.lineas = estado.lineas.filter((linea) => linea.producto.id !== accion.payload.id);
      estado.clave = accion.payload.clave;
      if (!estado.lineas.length) { estado.cooperativaId = null; estado.clave = null; }
    },
    vaciar(estado) { estado.lineas = []; estado.clave = null; estado.cooperativaId = null; },
    completarCompra(estado, accion: PayloadAction<{ token: string; clave: string }>) {
      if (estado.sesion?.token === accion.payload.token && estado.clave === accion.payload.clave) {
        estado.lineas = [];
        estado.clave = null;
        estado.cooperativaId = null;
      }
    },
  },
});
export const { iniciarSesion, cerrarSesion, agregar, cambiarCantidad, quitar, vaciar, completarCompra } = compra.actions;
export default compra.reducer;
