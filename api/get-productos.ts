interface SolicitudExpress {
  query: unknown;
}

interface RespuestaExpress {
  status(estado: number): { json(cuerpo: unknown): unknown };
}

type ManejarGetProductos = (
  solicitud: SolicitudExpress,
  respuesta: RespuestaExpress,
) => Promise<void>;

type RegistrarGet = (ruta: string, manejar: ManejarGetProductos) => void;

export interface PoolConsultaPostgres {
  query<Fila extends object>(
    texto: string,
    parametros?: unknown[],
  ): Promise<{ rows: Fila[] }>;
}

interface ProductoCatalogo {
  id: string;
  nombre: string;
  descripcion: string | null;
  precio: string;
  stock_disponible: number;
}

interface ParametrosCatalogo {
  cooperativaId: string;
  pagina: number;
}

type ResultadoValidacion =
  | { valido: true; parametros: ParametrosCatalogo }
  | { valido: false; campo: string; mensaje: string };

const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const PRODUCTOS_POR_PAGINA = 20;

function validarParametros(valor: unknown): ResultadoValidacion {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) {
    return { valido: false, campo: "query", mensaje: "Se esperaban parámetros de consulta válidos." };
  }

  const consulta = valor as Record<string, unknown>;
  const desconocido = Object.keys(consulta).find(
    (campo) => campo !== "cooperativaId" && campo !== "pagina",
  );
  if (desconocido !== undefined) {
    return { valido: false, campo: desconocido, mensaje: "El parámetro no está permitido." };
  }

  const { cooperativaId, pagina } = consulta;
  if (typeof cooperativaId !== "string" || !UUID.test(cooperativaId)) {
    return { valido: false, campo: "cooperativaId", mensaje: "Se requiere un UUID de cooperativa válido." };
  }

  let paginaValidada = 1;
  if (pagina !== undefined) {
    if (typeof pagina !== "string" || !/^[0-9]+$/.test(pagina)) {
      return { valido: false, campo: "pagina", mensaje: "La página debe ser un entero positivo." };
    }

    paginaValidada = Number(pagina);
    const desplazamiento = (paginaValidada - 1) * PRODUCTOS_POR_PAGINA;
    if (
      !Number.isSafeInteger(paginaValidada)
      || paginaValidada <= 0
      || !Number.isSafeInteger(desplazamiento)
    ) {
      return { valido: false, campo: "pagina", mensaje: "La página debe ser un entero positivo válido." };
    }
  }

  return {
    valido: true,
    parametros: { cooperativaId: cooperativaId.toLowerCase(), pagina: paginaValidada },
  };
}

export function registrarGetProductos(
  registrar: RegistrarGet,
  pool: PoolConsultaPostgres,
): void {
  registrar("/api/v1/productos", async (solicitud, respuesta) => {
    const validacion = validarParametros(solicitud.query);
    if (!validacion.valido) {
      respuesta.status(400).json({
        error: {
          codigo: "DATOS_INVALIDOS",
          mensaje: validacion.mensaje,
          detalles: { campo: validacion.campo },
        },
      });
      return;
    }

    const { cooperativaId, pagina } = validacion.parametros;
    const desplazamiento = (pagina - 1) * PRODUCTOS_POR_PAGINA;

    try {
      const { rows: cooperativas } = await pool.query<{ id: string }>(
        "SELECT id FROM cooperativa WHERE id = $1::uuid",
        [cooperativaId],
      );
      if (!cooperativas[0]) {
        respuesta.status(404).json({
          error: {
            codigo: "COOPERATIVA_NO_ENCONTRADA",
            mensaje: "La cooperativa indicada no existe.",
          },
        });
        return;
      }

      const { rows: totales } = await pool.query<{ total: number }>(
        `SELECT count(*)::integer AS total
         FROM producto
         WHERE cooperativa_id = $1::uuid AND activo = true`,
        [cooperativaId],
      );
      const { rows: productos } = await pool.query<ProductoCatalogo>(
        `SELECT id, nombre, descripcion, precio::text AS precio, stock_disponible
         FROM producto
         WHERE cooperativa_id = $1::uuid AND activo = true
         ORDER BY nombre ASC, id ASC
         LIMIT $2 OFFSET $3`,
        [cooperativaId, PRODUCTOS_POR_PAGINA, desplazamiento],
      );
      const total = totales[0]?.total;
      if (total === undefined) {
        throw new Error("PostgreSQL no devolvió el total del catálogo.");
      }

      respuesta.status(200).json({
        datos: productos,
        pagina,
        limite: PRODUCTOS_POR_PAGINA,
        total,
      });
    } catch {
      respuesta.status(500).json({
        error: {
          codigo: "ERROR_INTERNO",
          mensaje: "No se pudo consultar el catálogo de productos.",
        },
      });
    }
  });
}
