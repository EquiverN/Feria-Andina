import { Pool } from "pg";
import { crearAplicacion } from "./app.ts";
import { crearAutenticacion } from "./autenticacion.ts";

function leerTiempoDeEspera(nombre: string, predeterminado: number): number {
  const valor = process.env[nombre];
  if (valor === undefined) {
    return predeterminado;
  }

  const milisegundos = Number(valor);
  if (!/^[0-9]+$/.test(valor) || milisegundos < 1 || milisegundos > 2_147_483_647) {
    throw new Error(nombre + " debe ser un entero entre 1 y 2147483647 milisegundos.");
  }
  return milisegundos;
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: leerTiempoDeEspera("PG_CONNECTION_TIMEOUT_MS", 2000),
  statement_timeout: leerTiempoDeEspera("PG_STATEMENT_TIMEOUT_MS", 5000),
});
pool.on("error", () => {
  console.error("Se interrumpió una conexión con PostgreSQL.");
});

const puerto = Number(process.env.PORT ?? "3000");
const autenticacion = crearAutenticacion(pool);
const servidor = crearAplicacion(pool, { pool, verificarToken: autenticacion.verificarToken }, autenticacion).listen(puerto, "127.0.0.1");

servidor.once("listening", () => {
  console.info(`API de Feria Andina en http://127.0.0.1:${puerto}`);
});
