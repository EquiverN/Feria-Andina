import { Pool } from "pg";
import { protegerClave } from "./autenticacion.ts";

const clave = process.env.DEMO_CLAVE;
if (!clave || clave.length < 12) throw new Error("Definí DEMO_CLAVE con al menos 12 caracteres ficticios.");
if (!process.env.DATABASE_URL) throw new Error("Definí DATABASE_URL para una base local de demostración.");
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const cliente = await pool.connect();
try {
  await cliente.query("BEGIN");
  await cliente.query("SELECT pg_advisory_xact_lock($1)", [6006]);
  const cooperativas = [
    ["db791c97-12d5-4c9f-8336-71ce061fa471", "Manos de la Quebrada"],
    ["f35acb01-95b8-4686-9ac0-cafe538fcf93", "Raíces de la Puna"],
  ];
  for (const [id, nombre] of cooperativas) {
    await cliente.query("INSERT INTO cooperativa (id,nombre) VALUES ($1,$2) ON CONFLICT DO NOTHING", [id,nombre]);
  }
  const usuarios = [
    ["d5586f62-d551-41e5-94a4-e929f1d3fdb3", "comprador@example.test", "comprador", null],
    ["6c4ff319-af83-4e0e-97b4-25067fbbbda5", "cooperativa@example.test", "cooperativa", cooperativas[0][0]],
    ["7c4ff319-af83-4e0e-97b4-25067fbbbda5", "puna@example.test", "cooperativa", cooperativas[1][0]],
  ];
  for (const [id, email, rol, cooperativa] of usuarios) {
    await cliente.query("INSERT INTO usuario (id,email,clave_hash,rol,cooperativa_id) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING",
      [id,email,await protegerClave(clave),rol,cooperativa]);
  }
  const productos = [
    ["ae17ec0a-8df7-446a-9a56-71af955a82fc", "Poncho de llama", "Abrigo tejido a mano en telar, con lana de tonos naturales.", "45000", 8, 0],
    ["cd116d43-8a07-4558-af51-ac25be5a2297", "Cuenco de barro", "Cerámica de altura, modelada y cocida por nuestras artesanas.", "12500", 16, 0],
    ["c41c0972-9c18-43c5-ac51-36740509ac08", "Quinua de la Puna", "Granos seleccionados de cultivo familiar. Bolsa de 500 g.", "6500", 24, 0],
    ["11111111-1111-4111-8111-111111111111", "Manta de alpaca", "Textura suave y trama tradicional para acompañar la casa.", "38000", 0, 0],
    ["22222222-2222-4222-8222-222222222222", "Vasija de cerámica", "Pieza única de barro con engobe tierra.", "18000", 5, 1],
    ["33333333-3333-4333-8333-333333333333", "Chal de lana", "Un tejido liviano con colores de nuestros cerros.", "29000", 2, 1],
  ] as const;
  for (const [id,nombre,descripcion,precio,stock,cooperativa] of productos) {
    await cliente.query("INSERT INTO producto (id,cooperativa_id,nombre,descripcion,precio,stock_disponible) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING",
      [id,cooperativas[cooperativa][0],nombre,descripcion,precio,stock]);
  }
  const hoy = new Date();
  for (let indice = 0; indice < 8; indice++) {
    const id = `44444444-4444-4444-8444-${String(indice+1).padStart(12,"0")}`;
    const estado = indice < 6 ? "entregado" : indice === 6 ? "preparado" : "recibido";
    const fecha = estado === "entregado"
      ? new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth() - 6 + indice, 10, 15))
      : hoy;
    const creado = await cliente.query(
      `INSERT INTO pedido (id,cooperativa_id,comprador_id,clave_confirmacion,estado,confirmado_en,preparado_en,entregado_en)
       VALUES ($1,$2,$3,$1,$4,$5,$6,$7) ON CONFLICT DO NOTHING RETURNING id`,
      [id,cooperativas[indice % 2][0],usuarios[0][0],estado,fecha,estado !== "recibido" ? fecha : null,estado === "entregado" ? fecha : null],
    );
    if (creado.rows.length) {
      const producto = productos[indice % 2 === 0 ? 0 : 4];
      await cliente.query("INSERT INTO pedido_detalle (pedido_id,producto_id,cooperativa_id,cantidad,nombre_producto,precio_unitario) VALUES ($1,$2,$3,$4,$5,$6)",
        [id,producto[0],cooperativas[indice % 2][0],indice+1,producto[1],producto[3]]);
    }
  }
  await cliente.query("COMMIT");
  console.info("Demostración preparada. Usuarios ficticios en example.test. Los datos existentes se conservaron.");
} catch (fallo) {
  await cliente.query("ROLLBACK");
  throw fallo;
} finally {
  cliente.release();
  await pool.end();
}
