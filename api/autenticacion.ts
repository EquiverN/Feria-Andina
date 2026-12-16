import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { PoolConsultaPostgres } from "./get-productos.ts";
import type { RequestHandler } from "express";

const derivarClave = promisify(scrypt);
export interface Cuenta {
  id: string;
  email: string;
  rol: "comprador" | "cooperativa";
  cooperativa_id: string | null;
}
export async function protegerClave(clave: string): Promise<string> {
  const sal = randomBytes(16).toString("hex");
  const derivada = await derivarClave(clave, sal, 64) as Buffer;
  return `scrypt:${sal}:${derivada.toString("hex")}`;
}
export async function comprobarClave(clave: string, guardada: string): Promise<boolean> {
  const [algoritmo, sal, resumen] = guardada.split(":");
  if (algoritmo !== "scrypt" || !/^[a-f0-9]{32}$/.test(sal ?? "") || !/^[a-f0-9]{128}$/.test(resumen ?? "")) return false;
  const derivada = await derivarClave(clave, sal, 64) as Buffer;
  return timingSafeEqual(derivada, Buffer.from(resumen, "hex"));
}
export function resumirToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
export function crearAutenticacion(pool: PoolConsultaPostgres) {
  async function verificarToken(token: string): Promise<Cuenta | null> {
    if (!/^[a-f0-9]{64}$/.test(token)) return null;
    const { rows } = await pool.query<Cuenta>(
      `SELECT u.id, u.email, u.rol, u.cooperativa_id FROM sesion s
       JOIN usuario u ON u.id = s.usuario_id WHERE token_hash = $1 AND vence_en > CURRENT_TIMESTAMP`,
      [resumirToken(token)],
    );
    return rows[0] ?? null;
  }
  const autenticar: RequestHandler = async (solicitud, respuesta, siguiente) => {
    const token = /^Bearer (\S+)$/i.exec(solicitud.get("Authorization") ?? "")?.[1];
    const cuenta = token ? await verificarToken(token) : null;
    if (!cuenta) {
      respuesta.status(401).json({ error: { codigo: "AUTENTICACION_REQUERIDA", mensaje: "Iniciá sesión para continuar." } });
      return;
    }
    respuesta.locals.cuenta = cuenta;
    respuesta.locals.token = token;
    siguiente();
  };
  return { verificarToken, autenticar };
}
export type Autenticacion = ReturnType<typeof crearAutenticacion>;
export const soloAdmin: RequestHandler = (_solicitud, respuesta, siguiente) => {
  const cuenta = respuesta.locals.cuenta as Cuenta;
  if (cuenta.rol !== "cooperativa" || !cuenta.cooperativa_id) {
    respuesta.status(403).json({ error: { codigo: "PERMISO_DENEGADO", mensaje: "Esta acción requiere una cuenta de cooperativa." } });
    return;
  }
  siguiente();
};
