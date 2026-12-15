import type { ProductoCatalogo } from "./tiposCatalogo";
import estilos from "./TarjetaProducto.module.css";

interface TarjetaProductoProps {
  producto: ProductoCatalogo;
}

const formatoPrecio = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
});

export function TarjetaProducto({ producto }: TarjetaProductoProps) {
  const hayStock = producto.stock_disponible > 0;

  return (
    <article className={estilos.tarjeta}>
      <h2 className={estilos.nombre}>{producto.nombre}</h2>
      {hayStock && (
        <p className={estilos.precio}>{formatoPrecio.format(Number(producto.precio))}</p>
      )}
      <p className={hayStock ? estilos.stock : estilos.sinStock}>
        {hayStock ? `Stock disponible: ${producto.stock_disponible}` : "Sin stock"}
      </p>
    </article>
  );
}
