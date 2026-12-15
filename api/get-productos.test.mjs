import request from "supertest";
import { describe, expect, it } from "vitest";
import { crearAplicacion } from "./app.ts";

const cooperativaId = "db791c97-12d5-4c9f-8336-71ce061fa471";
const rutaCatalogo = "/api/v1/productos";
const producto = {
  id: "ae17ec0a-8df7-446a-9a56-71af955a82fc",
  nombre: "Manta",
  descripcion: "Tejida a mano",
  precio: "1250.00",
  stock_disponible: 0,
};

function prepararPrueba(respuestas) {
  const consultas = [];
  const pool = {
    async query(texto, parametros) {
      consultas.push({ texto, parametros });
      const respuesta = respuestas.shift();
      if (!respuesta) {
        throw new Error(`Consulta inesperada: ${texto}`);
      }
      if (respuesta instanceof Error) {
        throw respuesta;
      }
      return respuesta;
    },
  };

  return { aplicacion: crearAplicacion(pool), consultas };
}

describe("GET /api/v1/productos", () => {
  it("devuelve la primera página del catálogo, incluso con productos de stock cero", async () => {
    const { aplicacion, consultas } = prepararPrueba([
      { rows: [{ id: cooperativaId }] },
      { rows: [{ total: 1 }] },
      { rows: [producto] },
    ]);

    const respuesta = await request(aplicacion)
      .get(rutaCatalogo)
      .query({ cooperativaId });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual({
      datos: [producto],
      pagina: 1,
      limite: 20,
      total: 1,
    });
    expect(consultas.map(({ parametros }) => parametros)).toEqual([
      [cooperativaId],
      [cooperativaId],
      [cooperativaId, 20, 0],
    ]);
    expect(consultas[0].texto).toMatch(/WHERE id = \$1::uuid/);
    expect(consultas[1].texto).toMatch(/WHERE cooperativa_id = \$1::uuid AND activo = true/);
    expect(consultas[2].texto).toMatch(/WHERE cooperativa_id = \$1::uuid AND activo = true/);
    expect(consultas[2].texto).toMatch(/ORDER BY nombre ASC, id ASC/);
    expect(consultas[2].texto).toMatch(/LIMIT \$2 OFFSET \$3/);
  });

  it("devuelve 400 si falta cooperativaId", async () => {
    const { aplicacion, consultas } = prepararPrueba([]);

    const respuesta = await request(aplicacion).get(rutaCatalogo);

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error.codigo).toBe("DATOS_INVALIDOS");
    expect(respuesta.body.error.detalles.campo).toBe("cooperativaId");
    expect(consultas).toHaveLength(0);
  });

  it("devuelve 400 si cooperativaId no es un UUID válido", async () => {
    const { aplicacion, consultas } = prepararPrueba([]);

    const respuesta = await request(aplicacion)
      .get(rutaCatalogo)
      .query({ cooperativaId: "no-es-un-uuid" });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error.codigo).toBe("DATOS_INVALIDOS");
    expect(respuesta.body.error.detalles.campo).toBe("cooperativaId");
    expect(consultas).toHaveLength(0);
  });

  it("devuelve 400 si pagina no es un entero positivo", async () => {
    const { aplicacion, consultas } = prepararPrueba([]);

    const respuesta = await request(aplicacion)
      .get(rutaCatalogo)
      .query({ cooperativaId, pagina: 0 });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error.codigo).toBe("DATOS_INVALIDOS");
    expect(respuesta.body.error.detalles.campo).toBe("pagina");
    expect(consultas).toHaveLength(0);
  });

  it("devuelve la segunda página con desplazamiento de 20 y el total del catálogo", async () => {
    const { aplicacion, consultas } = prepararPrueba([
      { rows: [{ id: cooperativaId }] },
      { rows: [{ total: 21 }] },
      { rows: [producto] },
    ]);

    const respuesta = await request(aplicacion)
      .get(rutaCatalogo)
      .query({ cooperativaId, pagina: 2 });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual({ datos: [producto], pagina: 2, limite: 20, total: 21 });
    expect(consultas[2].parametros).toEqual([cooperativaId, 20, 20]);
  });

  it("devuelve datos vacíos y conserva el total cuando la página queda fuera del catálogo", async () => {
    const { aplicacion, consultas } = prepararPrueba([
      { rows: [{ id: cooperativaId }] },
      { rows: [{ total: 21 }] },
      { rows: [] },
    ]);

    const respuesta = await request(aplicacion)
      .get(rutaCatalogo)
      .query({ cooperativaId, pagina: 3 });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual({ datos: [], pagina: 3, limite: 20, total: 21 });
    expect(consultas[2].parametros).toEqual([cooperativaId, 20, 40]);
  });

  it("devuelve un 404 si la cooperativa no existe", async () => {
    const { aplicacion } = prepararPrueba([{ rows: [] }]);

    const respuesta = await request(aplicacion)
      .get(rutaCatalogo)
      .query({ cooperativaId });

    expect(respuesta.status).toBe(404);
    expect(respuesta.body.error.codigo).toBe("COOPERATIVA_NO_ENCONTRADA");
  });

  it("no expone errores internos de PostgreSQL", async () => {
    const { aplicacion } = prepararPrueba([new Error("detalle interno de PostgreSQL")]);

    const respuesta = await request(aplicacion)
      .get(rutaCatalogo)
      .query({ cooperativaId });

    expect(respuesta.status).toBe(500);
    expect(respuesta.body.error).toEqual({
      codigo: "ERROR_INTERNO",
      mensaje: "No se pudo consultar el catálogo de productos.",
    });
    expect(respuesta.text).not.toContain("detalle interno de PostgreSQL");
  });
});
