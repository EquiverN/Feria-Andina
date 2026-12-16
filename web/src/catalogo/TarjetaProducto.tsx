import type { ProductoCatalogo } from "./tiposCatalogo";
import estilos from "./TarjetaProducto.module.css";
import { dinero, fotoProducto } from "../api";

interface TarjetaProductoProps {
  producto: ProductoCatalogo;
  onAgregar?: () => void;
  agotadoEnCarrito?: boolean;
}

export function TarjetaProducto({ producto, onAgregar, agotadoEnCarrito }: TarjetaProductoProps) {
  const hayStock = producto.stock_disponible > 0;

  return (
    <article className={estilos.tarjeta}>
      <div className="foto-producto"><img src={fotoProducto(producto.nombre)} alt="" loading="lazy" /></div>
      <div className="cuerpo-producto">
      <h2 className={estilos.nombre}>{producto.nombre}</h2>
      <p className="descripcion-producto">{producto.descripcion}</p>
      {hayStock && (
        <p className={estilos.precio}>{dinero(producto.precio)}</p>
      )}
      <p className={hayStock ? estilos.stock : estilos.sinStock}>
        {hayStock ? `Stock disponible: ${producto.stock_disponible}` : "Sin stock"}
      </p>
      {onAgregar && <button className="boton agregar" disabled={!hayStock || agotadoEnCarrito} onClick={onAgregar}>{hayStock ? agotadoEnCarrito ? "Cantidad máxima en bolsa" : "Agregar al carrito" : "Agotado"}</button>}
      </div>
    </article>
  );
}
