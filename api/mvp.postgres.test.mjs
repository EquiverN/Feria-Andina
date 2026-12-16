import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Pool } from "pg";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { crearAplicacion } from "./app.ts";
import { crearAutenticacion, protegerClave, resumirToken } from "./autenticacion.ts";

const conexion = process.env.DATABASE_URL_PRUEBAS_PEDIDOS;
const cooperativaA = "db791c97-12d5-4c9f-8336-71ce061fa471";
const cooperativaB = "f35acb01-95b8-4686-9ac0-cafe538fcf93";
const comprador = "d5586f62-d551-41e5-94a4-e929f1d3fdb3";
const operadoraA = "6c4ff319-af83-4e0e-97b4-25067fbbbda5";
const operadoraB = "7c4ff319-af83-4e0e-97b4-25067fbbbda5";
const productoId = "ae17ec0a-8df7-446a-9a56-71af955a82fc";
const producto = { nombre: "Cuenco", descripcion: "Pieza de demostración", precio: "1250", stock_disponible: 3 };
describe.skipIf(!conexion)("MVP con sesiones y PostgreSQL real", () => {
  let administrador, pool, aplicacion, tokens, resumen;
  const esquema = "m6_" + randomUUID().replaceAll("-", "");
  beforeAll(async () => {
    administrador = new Pool({ connectionString: conexion });
    await administrador.query("CREATE SCHEMA " + esquema);
    const aislada = new URL(conexion);
    aislada.searchParams.set("options", "-c search_path=" + esquema);
    pool = new Pool({ connectionString: aislada.href });
    for (const archivo of ["001-catalogo.sql","002-pedidos.sql","003-sesiones.sql"]) {
      await pool.query(await readFile(new URL(archivo, import.meta.url), "utf8"));
    }
    resumen = await protegerClave("Ficticia-para-tests");
    const autenticacion = crearAutenticacion(pool);
    aplicacion = crearAplicacion(pool, { pool, verificarToken: autenticacion.verificarToken }, autenticacion);
  });
  beforeEach(async () => {
    await pool.query("TRUNCATE sesion, pedido_detalle, pedido, producto, usuario, cooperativa");
    await pool.query("INSERT INTO cooperativa (id,nombre) VALUES ($1,'A'),($2,'B')", [cooperativaA,cooperativaB]);
    for (const [id,email,rol,cooperativa] of [
      [comprador,"comprador@example.test","comprador",null],
      [operadoraA,"coop-a@example.test","cooperativa",cooperativaA],
      [operadoraB,"coop-b@example.test","cooperativa",cooperativaB],
    ]) {
      await pool.query("INSERT INTO usuario (id,email,clave_hash,rol,cooperativa_id) VALUES ($1,$2,$3,$4,$5)", [id,email,resumen,rol,cooperativa]);
    }
    await pool.query("INSERT INTO producto (id,cooperativa_id,nombre,descripcion,precio,stock_disponible) VALUES ($1,$2,$3,$4,$5,$6)",
      [productoId,cooperativaA,producto.nombre,producto.descripcion,producto.precio,producto.stock_disponible]);
    tokens = {};
    for (const email of ["comprador","coop-a","coop-b"]) {
      const respuesta = await request(aplicacion).post("/api/v1/sesiones").send({ email: email+"@example.test", clave:"Ficticia-para-tests" });
      expect(respuesta.status).toBe(201);
      expect(respuesta.body.cuenta).not.toHaveProperty("clave_hash");
      tokens[email] = respuesta.body.token;
    }
  });
  afterAll(async () => {
    await pool?.end();
    if (administrador) { await administrador.query("DROP SCHEMA " + esquema + " CASCADE"); await administrador.end(); }
  });
  function como(rol, metodo, ruta) { return request(aplicacion)[metodo]("/api/v1"+ruta).set("Authorization","Bearer "+tokens[rol]); }
  function comprar(clave = randomUUID(), cantidad = 1) {
    return como("comprador","post","/pedidos").send({ cooperativa_id:cooperativaA, clave_confirmacion:clave, items:[{producto_id:productoId,cantidad,precio_unitario_esperado:"1250"}] });
  }
  it("inicia sesión, persiste solo el resumen del token y revoca al salir", async () => {
    const actual = await como("comprador","get","/sesiones/actual");
    expect(actual.body.id).toBe(comprador);
    const { rows } = await pool.query("SELECT token_hash FROM sesion WHERE usuario_id=$1",[comprador]);
    expect(rows[0].token_hash).toBe(resumirToken(tokens.comprador));
    expect(rows[0].token_hash).not.toBe(tokens.comprador);
    expect((await como("comprador","delete","/sesiones/actual")).status).toBe(204);
    expect((await como("comprador","get","/sesiones/actual")).status).toBe(401);
  });
  it("rechaza claves incorrectas, tokens vencidos y roles enviados por el cliente", async () => {
    expect((await request(aplicacion).post("/api/v1/sesiones").send({email:"comprador@example.test",clave:"incorrecta"})).status).toBe(401);
    expect((await request(aplicacion).post("/api/v1/sesiones").send({email:"comprador@example.test",clave:"Ficticia-para-tests",rol:"cooperativa"})).status).toBe(400);
    await pool.query("UPDATE sesion SET vence_en=CURRENT_TIMESTAMP-interval '1 minute'");
    expect((await como("coop-a","get","/administracion/productos")).status).toBe(401);
  });
  it("publica, consulta, modifica y da de baja conservando el producto histórico", async () => {
    const alta = await como("coop-a","post","/administracion/productos").send({...producto,nombre:"Manta",stock_disponible:0});
    expect(alta.status).toBe(201);
    const id = alta.body.id;
    const cambio = await como("coop-a","put","/administracion/productos/"+id).send({...producto,nombre:"Manta nueva",stock_anterior:0,stock_disponible:2});
    expect(cambio.status).toBe(200);
    expect(cambio.body).toMatchObject({nombre:"Manta nueva",stock_disponible:2});
    expect((await como("coop-a","delete","/administracion/productos/"+id)).status).toBe(204);
    const { rows } = await pool.query("SELECT activo FROM producto WHERE id=$1",[id]);
    expect(rows[0].activo).toBe(false);
    const catalogo = await request(aplicacion).get("/api/v1/productos").query({cooperativaId:cooperativaA});
    expect(catalogo.body.datos.map(p=>p.id)).not.toContain(id);
  });
  it("impide CRUD a compradores y anónimos y mantiene aisladas las cooperativas", async () => {
    expect((await request(aplicacion).post("/api/v1/administracion/productos").send(producto)).status).toBe(401);
    expect((await como("comprador","post","/administracion/productos").send(producto)).status).toBe(403);
    expect((await como("coop-b","get","/administracion/productos")).body).toEqual([]);
    expect((await como("coop-b","put","/administracion/productos/"+productoId).send({...producto,stock_anterior:3})).status).toBe(404);
    expect((await como("coop-b","delete","/administracion/productos/"+productoId)).status).toBe(404);
    expect((await como("coop-a","post","/administracion/productos").send({...producto,cooperativa_id:cooperativaB})).status).toBe(400);
    expect((await pool.query("SELECT stock_disponible FROM producto WHERE id=$1",[productoId])).rows[0].stock_disponible).toBe(3);
  });
  it("conserva idempotencia, stock y aislamiento en el recorrido hasta las ventas", async () => {
    const clave = randomUUID();
    const pedido = await comprar(clave,2);
    expect(pedido.status).toBe(201);
    expect((await comprar(clave,2)).status).toBe(200);
    expect((await pool.query("SELECT stock_disponible FROM producto WHERE id=$1",[productoId])).rows[0].stock_disponible).toBe(1);
    const ruta = "/administracion/pedidos/"+pedido.body.id+"/estado";
    expect((await como("coop-b","put",ruta).send({estado:"preparado"})).status).toBe(404);
    expect((await como("comprador","put",ruta).send({estado:"preparado"})).status).toBe(403);
    expect((await como("coop-a","put",ruta).send({estado:"entregado"})).status).toBe(409);
    expect((await como("coop-a","put",ruta).send({estado:"preparado"})).body.estado).toBe("preparado");
    expect((await como("coop-a","put",ruta).send({estado:"entregado"})).body.estado).toBe("entregado");
    expect((await como("coop-a","put",ruta).send({estado:"preparado"})).status).toBe(409);
    const anio = new Intl.DateTimeFormat("es", { timeZone: "America/Argentina/Jujuy", year: "numeric" }).format(new Date());
    const ventas = await como("coop-a","get","/administracion/ventas?anio="+anio);
    expect(ventas.body.porProducto).toEqual([{producto_id:productoId,nombre:"Cuenco",unidades:"2",total:"2500.00"}]);
    expect((await como("coop-b","get","/administracion/ventas?anio="+anio)).body.porProducto).toEqual([]);
    expect((await como("coop-b","get","/mis-pedidos")).body).toEqual([]);
    expect((await como("comprador","get","/mis-pedidos")).body).toHaveLength(1);
    expect((await como("coop-a","delete","/administracion/productos/"+productoId)).status).toBe(204);
    expect((await como("coop-a","get","/mis-pedidos")).body[0].items[0].nombre_producto).toBe("Cuenco");
  });
  it("detecta edición de stock obsoleta sin sobrescribir una venta", async () => {
    await comprar();
    const edicion = await como("coop-a","put","/administracion/productos/"+productoId).send({...producto,stock_anterior:3,stock_disponible:50});
    expect(edicion.status).toBe(409);
    expect(edicion.body.error.codigo).toBe("STOCK_MODIFICADO");
    expect((await pool.query("SELECT stock_disponible FROM producto WHERE id=$1",[productoId])).rows[0].stock_disponible).toBe(2);
  });
  it("rechaza transiciones concurrentes repetidas y descuenta una sola vez", async () => {
    const pedido = await comprar();
    const ruta = "/administracion/pedidos/"+pedido.body.id+"/estado";
    const respuestas = await Promise.all([como("coop-a","put",ruta).send({estado:"preparado"}),como("coop-a","put",ruta).send({estado:"preparado"})]);
    expect(respuestas.map(r=>r.status).sort()).toEqual([200,409]);
  });
  it("agrupa solo entregados por mes local y precio histórico", async () => {
    const entregado = await comprar(randomUUID(),2);
    const recibido = await comprar();
    expect(recibido.status).toBe(201);
    await pool.query("UPDATE pedido SET estado='entregado', confirmado_en='2025-12-01', preparado_en='2025-12-02', entregado_en='2026-02-01T01:00:00Z' WHERE id=$1",[entregado.body.id]);
    await pool.query("UPDATE producto SET precio=9999");
    const ventas = await como("coop-a","get","/administracion/ventas?anio=2026");
    expect(ventas.body.porMes).toEqual([{mes:1,unidades:"2",total:"2500.00"}]);
    expect((await como("coop-a","get","/administracion/ventas?anio=2025")).body.porMes).toEqual([]);
  });
  it("calcula ambas agrupaciones con cantidades superiores al límite de un entero SQL", async () => {
    const primero = await comprar();
    const segundo = await comprar();
    const ids = [primero.body.id, segundo.body.id];
    await pool.query("UPDATE pedido_detalle SET cantidad=2147483647 WHERE pedido_id=ANY($1::uuid[])", [ids]);
    await pool.query(`UPDATE pedido SET estado='entregado', confirmado_en='2026-02-01T03:00:00Z',
      preparado_en='2026-02-01T03:00:00Z', entregado_en='2026-02-01T03:00:00Z' WHERE id=ANY($1::uuid[])`, [ids]);
    const ventas = await como("coop-a","get","/administracion/ventas?anio=2026");
    expect(ventas.status).toBe(200);
    expect(ventas.body.porMes).toEqual([{mes:2,unidades:"4294967294",total:"5368709117500.00"}]);
    expect(ventas.body.porProducto[0]).toMatchObject({unidades:"4294967294",total:"5368709117500.00"});
  });
  it.each(["0","2026 OR 1=1","2026&otro=1"])("rechaza el filtro de ventas %s", async (anio) => {
    expect((await como("coop-a","get","/administracion/ventas?anio="+anio)).status).toBe(400);
  });
  it("valida identificadores, cuerpos JSON y oculta errores internos", async () => {
    expect((await como("coop-a","put","/administracion/productos/invalido").send({...producto,stock_anterior:3})).status).toBe(400);
    expect((await como("coop-a","put","/administracion/pedidos/invalido/estado").send({estado:"recibido"})).status).toBe(400);
    expect((await como("coop-a","put","/administracion/pedidos/"+randomUUID()+"/estado").send({estado:["preparado"]})).status).toBe(400);
    expect((await como("coop-a","post","/administracion/productos").set("Content-Type","application/json").send("{")).status).toBe(400);
    const registro = vi.spyOn(console,"error").mockImplementation(()=>{});
    const consulta = vi.spyOn(pool,"query").mockRejectedValueOnce(new Error("detalle-privado"));
    try {
      const respuesta = await request(aplicacion).get("/api/v1/cooperativas");
      expect(respuesta.status).toBe(500);
      expect(JSON.stringify(respuesta.body)).not.toContain("detalle-privado");
      expect(registro).toHaveBeenCalled();
    } finally { consulta.mockRestore(); registro.mockRestore(); }
  });
  it("limita intentos fallidos sin consultar credenciales después del límite", async () => {
    const autenticacion = crearAutenticacion(pool);
    const protegida = crearAplicacion(pool, {pool,verificarToken:autenticacion.verificarToken}, autenticacion);
    for (let indice=0; indice<20; indice++) {
      expect((await request(protegida).post("/api/v1/sesiones").send({email:"comprador@example.test",clave:"incorrecta"})).status).toBe(401);
    }
    const consulta = vi.spyOn(pool,"query");
    const bloqueo = await request(protegida).post("/api/v1/sesiones").send({email:"comprador@example.test",clave:"incorrecta"});
    expect(bloqueo.status).toBe(429);
    expect(bloqueo.headers["retry-after"]).toBe("600");
    expect(consulta).not.toHaveBeenCalled();
    consulta.mockRestore();
  });
});
