import { Pool } from "pg";
import { crearAplicacion } from "./app.ts";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
pool.on("error", () => {
  console.error("Se interrumpió una conexión con PostgreSQL.");
});

const puerto = Number(process.env.PORT ?? "3000");
const servidor = crearAplicacion(pool).listen(puerto, "127.0.0.1");

servidor.once("listening", () => {
  console.info(`API de Feria Andina en http://127.0.0.1:${puerto}`);
});
