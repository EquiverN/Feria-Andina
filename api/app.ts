import express from "express";
import { registrarGetProductos } from "./get-productos.ts";
import type { PoolConsultaPostgres } from "./get-productos.ts";
import { crearRouterPedidos } from "./post-pedidos.ts";
import type { DependenciasPedidos } from "./post-pedidos.ts";
import type { Autenticacion } from "./autenticacion.ts";
import { crearRutasMvp } from "./rutas-mvp.ts";

export function crearAplicacion(pool: PoolConsultaPostgres, pedidos?: DependenciasPedidos, autenticacion?: Autenticacion) {
  const aplicacion = express();
  aplicacion.disable("x-powered-by");
  aplicacion.use((_solicitud, respuesta, siguiente) => {
    respuesta.set("X-Content-Type-Options", "nosniff");
    respuesta.set("Cache-Control", "no-store");
    siguiente();
  });

  registrarGetProductos((ruta, manejar) => {
    aplicacion.get(ruta, manejar);
  }, pool);
  aplicacion.use("/api/v1/pedidos", crearRouterPedidos(pedidos));
  if (autenticacion) aplicacion.use("/api/v1", crearRutasMvp(pool, autenticacion));

  return aplicacion;
}
