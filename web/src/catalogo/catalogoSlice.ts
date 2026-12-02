import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { ProductoCatalogo, RespuestaCatalogo } from "./tiposCatalogo";

interface ConsultaCatalogo {
  cooperativaId: string;
  pagina: number;
}

interface EstadoCatalogo {
  estado: "inicial" | "cargando" | "exito" | "error";
  respuesta: RespuestaCatalogo | null;
  mensajeError: string | null;
  solicitud: (ConsultaCatalogo & { id: string }) | null;
}

const estadoInicial: EstadoCatalogo = {
  estado: "inicial",
  respuesta: null,
  mensajeError: null,
  solicitud: null,
};

const MENSAJE_ERROR = "No se pudo cargar el catálogo.";

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function esEnteroDesde(valor: unknown, minimo: number): valor is number {
  return typeof valor === "number" && Number.isSafeInteger(valor) && valor >= minimo;
}

function esProducto(valor: unknown): valor is ProductoCatalogo {
  return esObjeto(valor)
    && typeof valor.id === "string"
    && typeof valor.nombre === "string"
    && (typeof valor.descripcion === "string" || valor.descripcion === null)
    && typeof valor.precio === "string"
    && /^\d+(?:\.\d+)?$/.test(valor.precio)
    && Number.isFinite(Number(valor.precio))
    && esEnteroDesde(valor.stock_disponible, 0);
}

function esRespuestaCatalogo(valor: unknown): valor is RespuestaCatalogo {
  return esObjeto(valor)
    && Array.isArray(valor.datos)
    && valor.datos.every(esProducto)
    && esEnteroDesde(valor.pagina, 1)
    && esEnteroDesde(valor.limite, 1)
    && esEnteroDesde(valor.total, 0);
}

function obtenerMensajeError(valor: unknown): string {
  if (!esObjeto(valor) || !esObjeto(valor.error) || typeof valor.error.mensaje !== "string") {
    return MENSAJE_ERROR;
  }
  return valor.error.mensaje;
}

export const cargarCatalogo = createAsyncThunk<RespuestaCatalogo, ConsultaCatalogo, { rejectValue: string }>(
  "catalogo/cargar",
  async ({ cooperativaId, pagina }, { signal, rejectWithValue }) => {
    const parametros = new URLSearchParams({ cooperativaId, pagina: String(pagina) });
    let respuesta: Response;

    try {
      respuesta = await fetch(`/api/v1/productos?${parametros}`, { signal });
    } catch {
      return rejectWithValue("No se pudo conectar con la API del catálogo.");
    }

    const contenido: unknown = await respuesta.json().catch(() => null);
    if (!respuesta.ok) {
      return rejectWithValue(obtenerMensajeError(contenido));
    }
    if (!esRespuestaCatalogo(contenido)) {
      return rejectWithValue("La API devolvió una respuesta de catálogo inválida.");
    }
    return contenido;
  },
);

const catalogoSlice = createSlice({
  name: "catalogo",
  initialState: estadoInicial,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarCatalogo.pending, (estado, { meta }) => {
        if (estado.solicitud?.cooperativaId !== meta.arg.cooperativaId) {
          estado.respuesta = null;
        }
        estado.solicitud = { ...meta.arg, id: meta.requestId };
        estado.estado = "cargando";
        estado.mensajeError = null;
      })
      .addCase(cargarCatalogo.fulfilled, (estado, { meta, payload }) => {
        if (estado.solicitud?.id === meta.requestId) {
          estado.estado = "exito";
          estado.respuesta = payload;
        }
      })
      .addCase(cargarCatalogo.rejected, (estado, { meta, payload }) => {
        if (estado.solicitud?.id !== meta.requestId) {
          return;
        }
        estado.estado = meta.aborted ? "inicial" : "error";
        estado.mensajeError = meta.aborted ? null : (payload ?? MENSAJE_ERROR);
      });
  },
});

export default catalogoSlice.reducer;
