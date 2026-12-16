import express from "express";
import type { NextFunction, Request, Response } from "express";
import { confirmarPedido, RechazoPedido } from "./confirmar-pedido.ts";
import type { PoolPedidos } from "./confirmar-pedido.ts";
import { validarSolicitudPedido } from "./pedidos.ts";

interface CuentaAutenticada {
  id: string;
  rol: "comprador" | "cooperativa";
}

export interface DependenciasPedidos {
  pool: PoolPedidos;
  // El verificador debe rechazar tokens inválidos o vencidos y devolver la cuenta autenticada.
  verificarToken: (token: string) => Promise<CuentaAutenticada | null>;
}

function requerirAutenticacion(respuesta: Response): void {
  respuesta.status(401).json({
    error: { codigo: "AUTENTICACION_REQUERIDA", mensaje: "Se requiere una sesión válida." },
  });
}

export function crearRouterPedidos(dependencias?: DependenciasPedidos) {
  const router = express.Router();
  if (!dependencias) {
    router.post("/", (_solicitud, respuesta) => requerirAutenticacion(respuesta));
    return router;
  }

  const procesarJson = express.json();
  router.post<Record<string, never>, unknown, unknown, unknown, { token: string }>(
    "/",
    (solicitud, respuesta, siguiente) => {
      const token = /^Bearer +(\S+)$/i.exec(solicitud.get("Authorization") ?? "")?.[1];
      if (!token) {
        requerirAutenticacion(respuesta);
        return;
      }
      respuesta.locals.token = token;
      siguiente();
    },
    (solicitud, respuesta, siguiente) => {
      procesarJson(solicitud, respuesta, (error?: unknown) => {
        if (
          typeof error === "object" && error !== null && "status" in error
          && typeof error.status === "number" && error.status >= 400 && error.status < 500
        ) {
          respuesta.status(400).json({
            error: { codigo: "DATOS_INVALIDOS", mensaje: "Se esperaba un cuerpo JSON válido." },
          });
          return;
        }
        siguiente(error);
      });
    },
    async (solicitud, respuesta) => {
      const validacion = validarSolicitudPedido(solicitud.body);
      if (!validacion.valido) {
        respuesta.status(400).json({
          error: {
            codigo: validacion.codigo,
            mensaje: validacion.mensaje,
            detalles: { campo: validacion.campo },
          },
        });
        return;
      }

      const cuenta = await dependencias.verificarToken(respuesta.locals.token);
      if (!cuenta) {
        requerirAutenticacion(respuesta);
        return;
      }
      if (cuenta.rol !== "comprador") {
        respuesta.status(403).json({
          error: { codigo: "PERMISO_DENEGADO", mensaje: "Solo un comprador puede confirmar un pedido." },
        });
        return;
      }

      const { creado, pedido } = await confirmarPedido(dependencias.pool, cuenta.id, validacion.solicitud);
      if (creado) {
        respuesta.location(`/api/v1/pedidos/${pedido.id}`).status(201).json(pedido);
        return;
      }
      respuesta.status(200).json(pedido);
    },
  );

  router.use((error: unknown, _solicitud: Request, respuesta: Response, siguiente: NextFunction) => {
    if (respuesta.headersSent) {
      siguiente(error);
      return;
    }
    if (error instanceof RechazoPedido) {
      respuesta.status(error.estado).json({
        error: { codigo: error.codigo, mensaje: error.message, detalles: error.detalles },
      });
      return;
    }
    console.error("Error inesperado al confirmar el pedido.", error instanceof Error ? error.name : typeof error);
    respuesta.status(500).json({
      error: { codigo: "ERROR_INTERNO", mensaje: "No se pudo confirmar el pedido." },
    });
  });

  return router;
}
