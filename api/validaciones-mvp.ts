export function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}
export function esUuid(valor: unknown): valor is string {
  return typeof valor === "string" && /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(valor);
}
export function camposPermitidos(cuerpo: Record<string, unknown>, campos: string[]): boolean {
  return Object.keys(cuerpo).every((campo) => campos.includes(campo));
}
export function validarProducto(entrada: unknown, modificacion = false) {
  if (!esRegistro(entrada) || !camposPermitidos(entrada, ["nombre", "descripcion", "precio", "stock_disponible", ...(modificacion ? ["stock_anterior"] : [])])) return null;
  const { nombre, descripcion, precio, stock_disponible, stock_anterior } = entrada;
  if (typeof nombre !== "string" || !nombre.trim() || nombre.length > 120
    || typeof descripcion !== "string" || descripcion.length > 1000
    || typeof precio !== "string" || !/^[0-9]{1,10}(\.[0-9]{1,2})?$/.test(precio)
    || typeof stock_disponible !== "number" || !Number.isInteger(stock_disponible) || stock_disponible < 0 || stock_disponible > 2147483647
    || (modificacion && (typeof stock_anterior !== "number" || !Number.isInteger(stock_anterior) || stock_anterior < 0 || stock_anterior > 2147483647))) return null;
  return { nombre: nombre.trim(), descripcion: descripcion.trim(), precio, stock_disponible, stock_anterior };
}
