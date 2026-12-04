import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { setTimeout as esperar } from "node:timers/promises";
import { Pool } from "pg";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { crearAplicacion } from "./app.ts";

const conexion = process.env.DATABASE_URL_PRUEBAS_PEDIDOS;
const ruta = "/api/v1/pedidos";
const cooperativaA = "db791c97-12d5-4c9f-8336-71ce061fa471";
const cooperativaB = "f35acb01-95b8-4686-9ac0-cafe538fcf93";
const compradorA = "d5586f62-d551-41e5-94a4-e929f1d3fdb3";
const compradorB = "6c4ff319-af83-4e0e-97b4-25067fbbbda5";
const manta = "ae17ec0a-8df7-446a-9a56-71af955a82fc";
const cesto = "cd116d43-8a07-4558-af51-ac25be5a2297";
const cuenco = "c41c0972-9c18-43c5-ac51-36740509ac08";

function linea(producto, cantidad = 1) {
  return { producto_id: producto, cantidad, precio_unitario_esperado: "1250" };
}

describe.skipIf(!conexion)("confirmación de pedidos con PostgreSQL real", () => {
  const esquema = "m4_pedidos_" + randomUUID().replaceAll("-", "");
  let administrador;
  let pool;
  let aplicacion;
  let esquemaCreado = false;

  beforeAll(async () => {
    administrador = new Pool({ connectionString: conexion });
    await administrador.query("CREATE SCHEMA " + esquema);
    esquemaCreado = true;
    const conexionAislada = new URL(conexion);
    conexionAislada.searchParams.set("options", "-c search_path=" + esquema);
    conexionAislada.searchParams.set("application_name", esquema);
    pool = new Pool({ connectionString: conexionAislada.href });
    for (const archivo of ["001-catalogo.sql", "002-pedidos.sql"]) {
      await pool.query(await readFile(new URL(archivo, import.meta.url), "utf8"));
    }

    const usuarios = new Map([["comprador-a", compradorA], ["comprador-b", compradorB]]);
    aplicacion = crearAplicacion(pool, {
      pool,
      verificarToken: async (token) => {
        const id = usuarios.get(token);
        return id ? { id, rol: "comprador" } : null;
      },
    });
  });

  beforeEach(async () => {
    await pool.query("TRUNCATE pedido_detalle, pedido, producto, usuario, cooperativa");
    await pool.query("INSERT INTO cooperativa (id, nombre) VALUES ($1, 'A'), ($2, 'B')", [cooperativaA, cooperativaB]);
    await pool.query(
      "INSERT INTO usuario (id, email, clave_hash, rol) VALUES "
      + "($1, 'a@example.test', 'solo-pruebas', 'comprador'), ($2, 'b@example.test', 'solo-pruebas', 'comprador')",
      [compradorA, compradorB],
    );
    await pool.query(
      "INSERT INTO producto (id, cooperativa_id, nombre, precio, stock_disponible) VALUES "
      + "($1, $4, 'Manta', 1250.00, 1), ($2, $4, 'Cesto', 1250.00, 1), ($3, $5, 'Cuenco', 1250.00, 1)",
      [manta, cesto, cuenco, cooperativaA, cooperativaB],
    );
  });

  afterAll(async () => {
    try {
      await pool?.end();
      if (esquemaCreado) {
        await administrador.query("DROP SCHEMA " + esquema + " CASCADE");
      }
    } finally {
      await administrador?.end();
    }
  });

  function comprar(items, comprador = "comprador-a", clave = randomUUID()) {
    return request(aplicacion).post(ruta)
      .set("Authorization", "Bearer " + comprador)
      .send({ cooperativa_id: cooperativaA, clave_confirmacion: clave, items });
  }

  async function estadoPersistido() {
    const { rows: productos } = await pool.query("SELECT id, stock_disponible FROM producto");
    const { rows: [conteos] } = await pool.query(
      "SELECT (SELECT count(*)::integer FROM pedido) AS pedidos, "
      + "(SELECT count(*)::integer FROM pedido_detalle) AS detalles",
    );
    return { ...conteos, stocks: new Map(productos.map((p) => [p.id, p.stock_disponible])) };
  }

  it.each([
    { caso: "un producto de otra cooperativa", items: [linea(manta), linea(cuenco)], estado: 404, codigo: "PRODUCTO_NO_ENCONTRADO" },
    { caso: "un producto con stock insuficiente", items: [linea(manta), linea(cesto, 2)], estado: 409, codigo: "STOCK_INSUFICIENTE" },
  ])("conserva el stock y revierte todos los registros por $caso", async ({ items, estado, codigo }) => {
    const respuesta = await comprar(items);
    expect(respuesta.status).toBe(estado);
    expect(respuesta.body.error.codigo).toBe(codigo);
    expect(await estadoPersistido()).toEqual({
      pedidos: 0, detalles: 0, stocks: new Map([[manta, 1], [cesto, 1], [cuenco, 1]]),
    });
  });

  it("confirma un pedido válido y guarda ambas líneas y sus descuentos", async () => {
    const respuesta = await comprar([linea(manta), linea(cesto)]);
    expect(respuesta.status).toBe(201);
    expect(respuesta.headers.location).toBe(ruta + "/" + respuesta.body.id);
    expect(respuesta.body).toMatchObject({
      comprador_id: compradorA, cooperativa_id: cooperativaA, estado: "recibido", total: "2500.00",
    });
    const { rows } = await pool.query(
      "SELECT p.comprador_id, p.cooperativa_id, p.estado, d.producto_id, "
      + "d.cantidad, d.precio_unitario::text AS precio_unitario "
      + "FROM pedido p JOIN pedido_detalle d ON d.pedido_id = p.id WHERE p.id = $1",
      [respuesta.body.id],
    );
    expect(rows).toHaveLength(2);
    expect(rows).toEqual(expect.arrayContaining([manta, cesto].map((productoId) => ({
      comprador_id: compradorA, cooperativa_id: cooperativaA, estado: "recibido",
      producto_id: productoId, cantidad: 1, precio_unitario: "1250.00",
    }))));
    expect(await estadoPersistido()).toEqual({
      pedidos: 1, detalles: 2, stocks: new Map([[manta, 0], [cesto, 0], [cuenco, 1]]),
    });
  });

  it("rechaza una cantidad inválida y conserva los datos iniciales", async () => {
    const respuesta = await comprar([linea(manta, 0)]);
    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error).toMatchObject({
      codigo: "DATOS_INVALIDOS", detalles: { campo: "items[0].cantidad" },
    });
    expect(await estadoPersistido()).toEqual({
      pedidos: 0, detalles: 0, stocks: new Map([[manta, 1], [cesto, 1], [cuenco, 1]]),
    });
  });

  it("revierte el primer descuento cuando una restricción falla al descontar el segundo", async () => {
    await pool.query(
      "ALTER TABLE producto ADD CONSTRAINT prueba_falla_descuento "
      + "CHECK (nombre <> 'Cesto' OR stock_disponible > 0)",
    );
    const registro = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const respuesta = await comprar([linea(manta), linea(cesto)]);
      expect(respuesta.status).toBe(500);
      expect(respuesta.body.error.codigo).toBe("ERROR_INTERNO");
      expect(await estadoPersistido()).toEqual({
        pedidos: 0, detalles: 0, stocks: new Map([[manta, 1], [cesto, 1], [cuenco, 1]]),
      });
    } finally {
      registro.mockRestore();
      await pool.query("ALTER TABLE producto DROP CONSTRAINT prueba_falla_descuento");
    }
  });

  async function esperarSolicitudesBloqueadas() {
    const limite = Date.now() + 2500;
    do {
      const { rows: [estado] } = await pool.query(
        "SELECT count(*)::integer AS cantidad FROM pg_stat_activity "
        + "WHERE application_name = $1 AND wait_event_type = 'Lock' AND query LIKE '%FOR UPDATE%'",
        [esquema],
      );
      if (estado.cantidad === 2) {
        return true;
      }
      await esperar(25);
    } while (Date.now() < limite);
    return false;
  }

  it("solo confirma una compra cuando dos transacciones disputan la última unidad", async () => {
    const bloqueador = await pool.connect();
    let peticiones;
    let respuestas;
    let ambasBloqueadas;
    try {
      await bloqueador.query("BEGIN");
      await bloqueador.query("SELECT id FROM producto WHERE id = $1 FOR UPDATE", [manta]);
      peticiones = Promise.all([
        comprar([linea(manta)], "comprador-a"),
        comprar([linea(manta)], "comprador-b"),
      ]);
      ambasBloqueadas = await esperarSolicitudesBloqueadas();
    } finally {
      try {
        await bloqueador.query("ROLLBACK");
      } finally {
        bloqueador.release();
      }
      if (peticiones) {
        respuestas = await peticiones;
      }
    }
    expect(ambasBloqueadas).toBe(true);
    expect(respuestas.map((respuesta) => respuesta.status).sort()).toEqual([201, 409]);
    expect(respuestas.find((respuesta) => respuesta.status === 409).body.error.codigo).toBe("STOCK_INSUFICIENTE");
    expect(await estadoPersistido()).toEqual({
      pedidos: 1, detalles: 1, stocks: new Map([[manta, 0], [cesto, 1], [cuenco, 1]]),
    });
  });

  it("confirma una sola vez dos solicitudes simultáneas con la misma clave", async () => {
    const clave = randomUUID();
    const respuestas = await Promise.all([
      comprar([linea(manta)], "comprador-a", clave),
      comprar([linea(manta)], "comprador-a", clave),
    ]);
    expect(respuestas.map((respuesta) => respuesta.status).sort()).toEqual([200, 201]);
    expect(respuestas[0].body).toMatchObject({
      cooperativa_id: cooperativaA, comprador_id: compradorA, estado: "recibido", total: "1250.00",
      items: [{ producto_id: manta, cantidad: 1, precio_unitario: "1250.00", nombre_producto: "Manta" }],
    });
    expect(respuestas[0].body).toEqual(respuestas[1].body);
    const rechazo = await comprar([linea(manta, 2)], "comprador-a", clave);
    expect(rechazo.status).toBe(409);
    expect(rechazo.body.error.codigo).toBe("CLAVE_CONFIRMACION_REUTILIZADA");
    expect(await estadoPersistido()).toEqual({
      pedidos: 1, detalles: 1, stocks: new Map([[manta, 0], [cesto, 1], [cuenco, 1]]),
    });
  });
});
