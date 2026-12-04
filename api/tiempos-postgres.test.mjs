import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const servidor = vi.hoisted(() => ({ aplicacion: undefined, pool: undefined }));

vi.mock("./app.ts", async (importarOriginal) => {
  const { crearAplicacion } = await importarOriginal();
  return {
    crearAplicacion(pool) {
      servidor.pool = pool;
      servidor.aplicacion = crearAplicacion(pool);
      // Supertest escucha en su propio puerto; conserva la app y el pool reales.
      return { listen: () => ({ once: () => {} }) };
    },
  };
});

const conexion = process.env.DATABASE_URL_PRUEBAS_PEDIDOS;
const cooperativaId = "db791c97-12d5-4c9f-8336-71ce061fa471";
const rutaCatalogo = "/api/v1/productos";
const limiteConsultaMs = 150;
const limiteConexionMs = 1200;

describe.skipIf(!conexion)("plazos de PostgreSQL con el pool de la API", () => {
  const esquema = "m4_plazo_" + randomUUID().replaceAll("-", "");
  let administrador;
  let esquemaCreado = false;

  beforeAll(async () => {
    administrador = new Pool({ connectionString: conexion });
    await administrador.query("CREATE SCHEMA " + esquema);
    esquemaCreado = true;
    await administrador.query(
      "CREATE VIEW " + esquema + ".cooperativa AS SELECT '" + cooperativaId + "'::uuid AS id FROM pg_sleep(0.65)",
    );
    await administrador.query(
      "CREATE TABLE " + esquema + ".producto (id uuid, cooperativa_id uuid, nombre text, "
      + "descripcion text, precio numeric(12,2), stock_disponible integer, activo boolean)",
    );

    const aislada = new URL(conexion);
    aislada.searchParams.set("options", "-c search_path=" + esquema);
    vi.stubEnv("DATABASE_URL", aislada.href);
    vi.stubEnv("PG_CONNECTION_TIMEOUT_MS", String(limiteConexionMs));
    vi.stubEnv("PG_STATEMENT_TIMEOUT_MS", String(limiteConsultaMs));
    await import("./servidor.ts");
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    try {
      await servidor.pool?.end();
      if (esquemaCreado) {
        await administrador.query("DROP SCHEMA " + esquema + " CASCADE");
      }
    } finally {
      await administrador?.end();
    }
  });

  it("cancela la consulta lenta, responde con un error genérico y recupera el pool", async () => {
    const { aplicacion, pool } = servidor;
    const { rows: [sesion] } = await pool.query("SELECT current_schema() AS esquema");
    expect(sesion.esquema).toBe(esquema);

    const consultas = vi.spyOn(pool, "query");
    try {
      const inicio = performance.now();
      const respuesta = await request(aplicacion).get(rutaCatalogo)
        .query({ cooperativaId }).timeout({ deadline: 3000 });
      const demora = Math.round(performance.now() - inicio);
      expect(respuesta.status, "Con límite de " + limiteConsultaMs + " ms la API respondió "
        + respuesta.status + " en " + demora + " ms.").toBe(500);
      expect(respuesta.body).toEqual({
        error: { codigo: "ERROR_INTERNO", mensaje: "No se pudo consultar el catálogo de productos." },
      });
      await expect(consultas.mock.results[0].value).rejects.toMatchObject({ code: "57014" });
      expect(pool.waitingCount).toBe(0);
      expect(pool.idleCount).toBe(pool.totalCount);
    } finally {
      consultas.mockRestore();
    }

    const { rows: [configuracion] } = await pool.query("SHOW statement_timeout");
    expect(configuracion.statement_timeout).toBe(limiteConsultaMs + "ms");
    expect(pool.options.connectionTimeoutMillis).toBe(limiteConexionMs);

    await administrador.query(
      "CREATE OR REPLACE VIEW " + esquema + ".cooperativa AS SELECT '" + cooperativaId + "'::uuid AS id",
    );
    const siguiente = await request(aplicacion).get(rutaCatalogo).query({ cooperativaId });
    expect(siguiente.status).toBe(200);
    expect(siguiente.body).toEqual({ datos: [], pagina: 1, limite: 20, total: 0 });
    expect(pool.waitingCount).toBe(0);
    expect(pool.idleCount).toBe(pool.totalCount);
  });
});
