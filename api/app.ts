import express from "express";
import { registrarGetProductos } from "./get-productos.ts";
import type { PoolConsultaPostgres } from "./get-productos.ts";

export function crearAplicacion(pool: PoolConsultaPostgres) {
  const aplicacion = express();

  registrarGetProductos((ruta, manejar) => {
    aplicacion.get(ruta, manejar);
  }, pool);

  return aplicacion;
}
