import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../hooks";
import { cargarCatalogo } from "./catalogoSlice";
import { TarjetaProducto } from "./TarjetaProducto";
import estilos from "./Catalogo.module.css";
import { agregar } from "../compraSlice";

interface CatalogoProps {
  cooperativaId: string;
}

export function Catalogo({ cooperativaId }: CatalogoProps) {
  const dispatch = useAppDispatch();
  const catalogo = useAppSelector((estado) => estado.catalogo);
  const compra = useAppSelector((estado) => estado.compra);
  const [aviso, avisar] = useState("");
  const [seleccion, seleccionarPagina] = useState({ cooperativaId, pagina: 1 });
  const [intento, actualizarIntento] = useState(0);
  const pagina = seleccion.cooperativaId === cooperativaId ? seleccion.pagina : 1;

  useEffect(() => {
    const solicitud = dispatch(cargarCatalogo({ cooperativaId, pagina }));
    return () => solicitud.abort();
  }, [dispatch, cooperativaId, pagina, intento]);

  const mismaCooperativa = catalogo.solicitud?.cooperativaId === cooperativaId;
  const respuesta = mismaCooperativa ? catalogo.respuesta : null;
  const estado = mismaCooperativa && catalogo.solicitud?.pagina === pagina
    ? catalogo.estado
    : "cargando";
  const cantidadPaginas = respuesta ? Math.ceil(respuesta.total / respuesta.limite) : 0;

  return (
    <>
      <p role="status" className="aviso-catalogo">{aviso}</p>
      {(estado === "inicial" || estado === "cargando") && (
        <p role="status" className={estilos.estado}>Cargando productos…</p>
      )}

      {estado === "error" && (
        <div className={estilos.estado}>
          <p role="alert">{catalogo.mensajeError}</p>
          <button type="button" onClick={() => actualizarIntento((actual) => actual + 1)}>
            Reintentar
          </button>
        </div>
      )}

      {estado === "exito" && respuesta && (
        respuesta.datos.length > 0 ? (
          <>
            <p className={estilos.resumen}>
              {respuesta.total} {respuesta.total === 1 ? "producto" : "productos"}
            </p>
            <ul className={estilos.productos}>
              {respuesta.datos.map((producto) => (
                <li key={producto.id}>
                  <TarjetaProducto producto={producto} agotadoEnCarrito={(compra.lineas.find((linea) => linea.producto.id === producto.id)?.cantidad ?? 0) >= producto.stock_disponible} onAgregar={() => {
                    if (compra.cooperativaId && compra.cooperativaId !== cooperativaId) { avisar("Tu carrito tiene productos de otra cooperativa. Confirmá ese pedido o vacialo antes de cambiar."); return; }
                    dispatch(agregar({ producto, cooperativaId, clave: crypto.randomUUID() }));
                    avisar(producto.nombre + " se agregó al carrito.");
                  }} />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p role="status" className={estilos.estado}>
            {respuesta.total === 0 ? "Todavía no hay productos publicados." : "No hay productos en esta página."}
          </p>
        )
      )}

      {respuesta && (cantidadPaginas > 1 || pagina > 1) && (
        <nav className={estilos.paginacion} aria-label="Paginación del catálogo">
          <button
            type="button"
            disabled={estado !== "exito" || pagina <= 1}
            onClick={() => seleccionarPagina({ cooperativaId, pagina: pagina - 1 })}
          >
            Anterior
          </button>
          <span>Página {pagina} de {cantidadPaginas}</span>
          <button
            type="button"
            disabled={estado !== "exito" || pagina >= cantidadPaginas}
            onClick={() => seleccionarPagina({ cooperativaId, pagina: pagina + 1 })}
          >
            Siguiente
          </button>
        </nav>
      )}
    </>
  );
}
