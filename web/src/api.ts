export interface Cuenta {
  id: string; email: string; rol: "comprador" | "cooperativa"; cooperativa_id: string | null;
}
export interface Cooperativa { id: string; nombre: string }
export interface Producto {
  id: string; nombre: string; descripcion: string | null; precio: string; stock_disponible: number; activo?: boolean;
}
export interface Pedido {
  id: string; estado: "recibido" | "preparado" | "entregado"; confirmado_en: string;
  cooperativa_id: string; cooperativa?: string; total: string;
  items: { producto_id: string; nombre_producto: string; cantidad: number; precio_unitario: string }[];
}
export interface Ventas {
  anio: number;
  porProducto: { producto_id: string; nombre: string; unidades: string; total: string }[];
  porMes: { mes: number; unidades: string; total: string }[];
}
export class ErrorApi extends Error {
  constructor(readonly estado: number, mensaje: string, readonly codigo?: string) {
    super(mensaje);
  }
}
export async function consultar<T>(ruta: string, token?: string, opciones: RequestInit = {}): Promise<T> {
  const respuesta = await fetch("/api/v1" + ruta, {
    ...opciones,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}), ...opciones.headers },
  });
  if (respuesta.status === 204) return undefined as T;
  const datos: unknown = await respuesta.json().catch((fallo: unknown) => {
    if (fallo instanceof SyntaxError) {
      throw new ErrorApi(respuesta.status, "El servidor devolvió una respuesta inesperada. Volvé a intentar.");
    }
    throw fallo;
  });
  if (!respuesta.ok) {
    const error = typeof datos === "object" && datos !== null && "error" in datos ? datos.error : null;
    const detalle = typeof error === "object" && error !== null ? error : {};
    const mensaje = "mensaje" in detalle && typeof detalle.mensaje === "string" ? detalle.mensaje : "No se pudo completar la operación.";
    const codigo = "codigo" in detalle && typeof detalle.codigo === "string" ? detalle.codigo : undefined;
    throw new ErrorApi(respuesta.status, mensaje, codigo);
  }
  return datos as T;
}
const formatoPesos = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });
export function centavos(valor: string): bigint {
  const [pesos, decimales = ""] = valor.split(".");
  return BigInt(pesos) * 100n + BigInt(decimales.padEnd(2, "0"));
}
export function dineroCentavos(valor: bigint): string {
  const decimales = String(valor % 100n).padStart(2, "0");
  return formatoPesos.formatToParts(valor / 100n).map(({ type, value }) => type === "fraction" ? decimales : value).join("");
}
export const dinero = (valor: string) => dineroCentavos(centavos(valor));
export function fotoProducto(nombre: string) {
  if (/cuenco|cerámica|vasija/i.test(nombre)) return "/imagenes/ceramica.png";
  if (/quinua|quinoa/i.test(nombre)) return "/imagenes/quinua.png";
  return "/imagenes/textil.png";
}
