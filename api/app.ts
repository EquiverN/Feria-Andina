import express from "express";
import { registrarGetProductos } from "./get-productos.ts";
import type { PoolConsultaPostgres } from "./get-productos.ts";
import { crearRouterPedidos } from "./post-pedidos.ts";
import type { DependenciasPedidos } from "./post-pedidos.ts";

export function crearAplicacion(pool: PoolConsultaPostgres, pedidos?: DependenciasPedidos) {
  const aplicacion = express();

  registrarGetProductos((ruta, manejar) => {
    aplicacion.get(ruta, manejar);
  }, pool);
  aplicacion.use("/api/v1/pedidos", crearRouterPedidos(pedidos));

  return aplicacion;
}
