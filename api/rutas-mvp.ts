import express from "express";
import type { NextFunction, Request, Response } from "express";
import { randomBytes, randomUUID } from "node:crypto";
import type { PoolConsultaPostgres } from "./get-productos.ts";
import { comprobarClave, protegerClave, resumirToken, soloAdmin } from "./autenticacion.ts";
import type { Autenticacion, Cuenta } from "./autenticacion.ts";
import { camposPermitidos, esRegistro, esUuid, validarProducto } from "./validaciones-mvp.ts";

function error(respuesta: Response, estado: number, codigo: string, mensaje: string) {
  respuesta.status(estado).json({ error: { codigo, mensaje } });
}
const columnasProducto = "id, nombre, descripcion, precio::text AS precio, stock_disponible, activo";
export function crearRutasMvp(pool: PoolConsultaPostgres, autenticacion: Autenticacion) {
  const router = express.Router();
  const intentos = new Map<string, { cantidad: number; vence: number }>();
  const claveFicticia = protegerClave(randomBytes(32).toString("hex"));
  router.use(express.json({ limit: "32kb" }));
  router.post("/sesiones", async (solicitud, respuesta) => {
    const cuerpo: unknown = solicitud.body;
    if (!esRegistro(cuerpo) || !camposPermitidos(cuerpo, ["email", "clave"])
      || typeof cuerpo.email !== "string" || cuerpo.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cuerpo.email)
      || typeof cuerpo.clave !== "string" || cuerpo.clave.length < 1 || cuerpo.clave.length > 256) {
      error(respuesta, 400, "DATOS_INVALIDOS", "Ingresá un email y una contraseña válidos."); return;
    }
    const ahora = Date.now();
    for (const [id, intento] of intentos) if (intento.vence <= ahora) intentos.delete(id);
    const origen = solicitud.ip ?? "local";
    const intento = intentos.get(origen) ?? { cantidad: 0, vence: ahora + 600_000 };
    if (intento.cantidad >= 20 || intentos.size >= 5000) {
      respuesta.set("Retry-After", "600");
      error(respuesta, 429, "DEMASIADOS_INTENTOS", "Esperá unos minutos antes de volver a intentar."); return;
    }
    intento.cantidad++;
    intentos.set(origen, intento);
    const { rows } = await pool.query<Cuenta & { clave_hash: string }>(
      "SELECT id, email, rol, cooperativa_id, clave_hash FROM usuario WHERE email = $1", [cuerpo.email.trim().toLowerCase()],
    );
    const usuario = rows[0];
    const coincide = await comprobarClave(cuerpo.clave, usuario?.clave_hash ?? await claveFicticia);
    if (!usuario || !coincide) { error(respuesta, 401, "CREDENCIALES_INVALIDAS", "Email o contraseña incorrectos."); return; }
    intentos.delete(origen);
    const token = randomBytes(32).toString("hex");
    await pool.query("INSERT INTO sesion (token_hash, usuario_id, vence_en) VALUES ($1, $2, CURRENT_TIMESTAMP + interval '8 hours')", [resumirToken(token), usuario.id]);
    const { clave_hash: _clave, ...cuenta } = usuario;
    respuesta.set("Cache-Control", "no-store").status(201).json({ token, cuenta });
  });
  router.get("/cooperativas", async (_solicitud, respuesta) => {
    const { rows } = await pool.query("SELECT id, nombre FROM cooperativa ORDER BY nombre");
    respuesta.json(rows);
  });
  router.get("/sesiones/actual", autenticacion.autenticar, (_solicitud, respuesta) => {
    respuesta.set("Cache-Control", "no-store").json(respuesta.locals.cuenta);
  });
  router.delete("/sesiones/actual", autenticacion.autenticar, async (_solicitud, respuesta) => {
    await pool.query("DELETE FROM sesion WHERE token_hash = $1", [resumirToken(respuesta.locals.token as string)]);
    respuesta.status(204).end();
  });
  router.get("/mis-pedidos", autenticacion.autenticar, async (_solicitud, respuesta) => {
    const cuenta = respuesta.locals.cuenta as Cuenta;
    const { rows } = await pool.query(
      `SELECT p.id, p.estado, p.confirmado_en, p.cooperativa_id, c.nombre AS cooperativa,
       SUM(d.cantidad * d.precio_unitario)::text AS total,
       json_agg(json_build_object('producto_id', d.producto_id, 'nombre_producto', d.nombre_producto,
       'cantidad', d.cantidad, 'precio_unitario', d.precio_unitario::text) ORDER BY d.producto_id) AS items
       FROM pedido p JOIN pedido_detalle d ON d.pedido_id = p.id JOIN cooperativa c ON c.id = p.cooperativa_id
       WHERE ($1 = 'comprador' AND p.comprador_id = $2) OR ($1 = 'cooperativa' AND p.cooperativa_id = $3)
       GROUP BY p.id, c.nombre ORDER BY p.confirmado_en DESC, p.id`,
      [cuenta.rol, cuenta.id, cuenta.cooperativa_id],
    );
    respuesta.json(rows);
  });
  router.use("/administracion", autenticacion.autenticar, soloAdmin);
  router.get("/administracion/productos", async (_solicitud, respuesta) => {
    const cuenta = respuesta.locals.cuenta as Cuenta;
    const { rows } = await pool.query(`SELECT ${columnasProducto} FROM producto WHERE cooperativa_id = $1 ORDER BY nombre, id`, [cuenta.cooperativa_id]);
    respuesta.json(rows);
  });
  router.post("/administracion/productos", async (solicitud, respuesta) => {
    const producto = validarProducto(solicitud.body);
    if (!producto) { error(respuesta, 400, "DATOS_INVALIDOS", "Revisá nombre, descripción, precio y stock."); return; }
    const cuenta = respuesta.locals.cuenta as Cuenta;
    const { rows } = await pool.query(
      `INSERT INTO producto (id, cooperativa_id, nombre, descripcion, precio, stock_disponible)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING ${columnasProducto}`,
      [randomUUID(), cuenta.cooperativa_id, producto.nombre, producto.descripcion, producto.precio, producto.stock_disponible],
    );
    respuesta.status(201).json(rows[0]);
  });
  router.put("/administracion/productos/:id", async (solicitud, respuesta) => {
    const producto = validarProducto(solicitud.body, true);
    if (!esUuid(solicitud.params.id) || !producto) { error(respuesta, 400, "DATOS_INVALIDOS", "Revisá el producto y el stock anterior."); return; }
    const cuenta = respuesta.locals.cuenta as Cuenta;
    const { rows } = await pool.query(
      `UPDATE producto SET nombre=$1, descripcion=$2, precio=$3, stock_disponible=$4
       WHERE id=$5 AND cooperativa_id=$6 AND activo=true AND stock_disponible=$7 RETURNING ${columnasProducto}`,
      [producto.nombre, producto.descripcion, producto.precio, producto.stock_disponible, solicitud.params.id, cuenta.cooperativa_id, producto.stock_anterior],
    );
    if (!rows[0]) {
      const existente = await pool.query("SELECT id FROM producto WHERE id=$1 AND cooperativa_id=$2 AND activo=true", [solicitud.params.id, cuenta.cooperativa_id]);
      error(respuesta, existente.rows.length ? 409 : 404, existente.rows.length ? "STOCK_MODIFICADO" : "PRODUCTO_NO_ENCONTRADO", existente.rows.length ? "El stock cambió. Recargá antes de guardar." : "Producto no encontrado."); return;
    }
    respuesta.json(rows[0]);
  });
  router.delete("/administracion/productos/:id", async (solicitud, respuesta) => {
    if (!esUuid(solicitud.params.id)) { error(respuesta, 400, "DATOS_INVALIDOS", "ID inválido."); return; }
    const cuenta = respuesta.locals.cuenta as Cuenta;
    const { rows } = await pool.query("UPDATE producto SET activo=false WHERE id=$1 AND cooperativa_id=$2 AND activo=true RETURNING id", [solicitud.params.id, cuenta.cooperativa_id]);
    if (!rows[0]) { error(respuesta, 404, "PRODUCTO_NO_ENCONTRADO", "Producto no encontrado."); return; }
    respuesta.status(204).end();
  });
  router.put("/administracion/pedidos/:id/estado", async (solicitud, respuesta) => {
    const cuerpo: unknown = solicitud.body;
    if (!esUuid(solicitud.params.id) || !esRegistro(cuerpo) || !camposPermitidos(cuerpo, ["estado"])
      || (cuerpo.estado !== "preparado" && cuerpo.estado !== "entregado")) {
      error(respuesta, 400, "DATOS_INVALIDOS", "Indicá un pedido y un estado válidos."); return;
    }
    const cuenta = respuesta.locals.cuenta as Cuenta;
    const estado = cuerpo.estado;
    const { rows } = await pool.query(
      `UPDATE pedido SET estado=$1,
       preparado_en=CASE WHEN $1='preparado' THEN CURRENT_TIMESTAMP ELSE preparado_en END,
       entregado_en=CASE WHEN $1='entregado' THEN CURRENT_TIMESTAMP ELSE entregado_en END
       WHERE id=$2 AND cooperativa_id=$3 AND estado=$4 RETURNING id, estado`,
      [estado, solicitud.params.id, cuenta.cooperativa_id, estado === "preparado" ? "recibido" : "preparado"],
    );
    if (!rows[0]) {
      const existente = await pool.query("SELECT id FROM pedido WHERE id=$1 AND cooperativa_id=$2", [solicitud.params.id, cuenta.cooperativa_id]);
      error(respuesta, existente.rows.length ? 409 : 404, existente.rows.length ? "TRANSICION_INVALIDA" : "PEDIDO_NO_ENCONTRADO", existente.rows.length ? "El pedido cambió o la transición no corresponde." : "Pedido no encontrado."); return;
    }
    respuesta.json(rows[0]);
  });
  router.get("/administracion/ventas", async (solicitud, respuesta) => {
    const anio = solicitud.query.anio;
    if (typeof anio !== "string" || !/^(20[0-9]{2}|2100)$/.test(anio) || Object.keys(solicitud.query).some((campo) => campo !== "anio")) {
      error(respuesta, 400, "DATOS_INVALIDOS", "Indicá un año entre 2000 y 2100."); return;
    }
    const cuenta = respuesta.locals.cuenta as Cuenta;
    const { rows } = await pool.query<{
      producto_id: string | null; nombre: string; mes: number | null; unidades: string; total: string;
    }>(
      `WITH lineas AS (
        SELECT d.producto_id, d.nombre_producto, d.cantidad, d.precio_unitario,
          extract(month FROM p.entregado_en AT TIME ZONE 'America/Argentina/Jujuy')::integer AS mes
        FROM pedido p JOIN pedido_detalle d ON d.pedido_id=p.id
        WHERE p.cooperativa_id=$1 AND p.estado='entregado'
          AND p.entregado_en >= make_timestamptz($2,1,1,0,0,0,'America/Argentina/Jujuy')
          AND p.entregado_en < make_timestamptz($2+1,1,1,0,0,0,'America/Argentina/Jujuy')
      )
      SELECT producto_id, max(nombre_producto) AS nombre, mes,
        SUM(cantidad::numeric)::text AS unidades, SUM(cantidad * precio_unitario)::text AS total
      FROM lineas GROUP BY GROUPING SETS ((producto_id), (mes))
      ORDER BY mes NULLS FIRST, SUM(cantidad * precio_unitario) DESC, producto_id`,
      [cuenta.cooperativa_id, Number(anio)],
    );
    const porProducto = rows.filter((fila) => fila.mes === null).map(({ producto_id, nombre, unidades, total }) =>
      ({ producto_id, nombre, unidades, total }));
    const porMes = rows.filter((fila) => fila.mes !== null).map(({ mes, unidades, total }) => ({ mes, unidades, total }));
    respuesta.json({ anio: Number(anio), porProducto, porMes });
  });
  router.use((fallo: unknown, _solicitud: Request, respuesta: Response, siguiente: NextFunction) => {
    if (respuesta.headersSent) { siguiente(fallo); return; }
    if (esRegistro(fallo) && typeof fallo.status === "number" && fallo.status >= 400 && fallo.status < 500) {
      error(respuesta, 400, "DATOS_INVALIDOS", "Se esperaba un cuerpo JSON válido."); return;
    }
    console.error("Error de la API del MVP.", fallo instanceof Error ? fallo.name : typeof fallo);
    error(respuesta, 500, "ERROR_INTERNO", "No se pudo completar la operación.");
  });
  return router;
}
