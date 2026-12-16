import { useState } from "react";
import { centavos, consultar, dinero, dineroCentavos, ErrorApi, fotoProducto } from "./api";
import type { Pedido } from "./api";
import { useAppDispatch, useAppSelector } from "./hooks";
import { cambiarCantidad, completarCompra, quitar, vaciar } from "./compraSlice";
import { useCarga } from "./useCarga";

export function Carrito() {
  const compra = useAppSelector((estado) => estado.compra);
  const dispatch = useAppDispatch();
  const [ocupado, ocupar] = useState(false);
  const [error, avisar] = useState("");
  const [confirmado, confirmar] = useState<Pedido | null>(null);
  const total = compra.lineas.reduce((suma, { producto, cantidad }) => suma + centavos(producto.precio) * BigInt(cantidad), 0n);
  async function comprar() {
    const { sesion, clave } = compra;
    if (!sesion || !clave) return;
    ocupar(true); avisar("");
    try {
      const pedido = await consultar<Pedido>("/pedidos", sesion.token, {
        method: "POST",
        body: JSON.stringify({ cooperativa_id: compra.cooperativaId, clave_confirmacion: compra.clave, items: compra.lineas.map((linea) => ({
          producto_id: linea.producto.id, cantidad: linea.cantidad, precio_unitario_esperado: linea.producto.precio,
        })) }),
      });
      confirmar(pedido);
      dispatch(completarCompra({ token: sesion.token, clave }));
    } catch (fallo) {
      const mensaje = fallo instanceof Error ? fallo.message : "No se pudo confirmar el pedido.";
      const cambioCatalogo = fallo instanceof ErrorApi
        && ["PRECIO_MODIFICADO", "STOCK_INSUFICIENTE", "PRODUCTO_INACTIVO"].includes(fallo.codigo ?? "");
      avisar(cambioCatalogo ? mensaje + " Revisá el producto en el catálogo antes de volver a intentar." : mensaje);
    } finally { ocupar(false); }
  }
  if (confirmado) return <section className="contenedor seccion confirmacion"><span className="confirmacion-icono" aria-hidden="true">✓</span><h1>Pedido confirmado.</h1><p>La cooperativa recibió tu pedido y se descontaron las unidades compradas.</p><div className="tarjeta"><p>Pedido #{confirmado.id.slice(0,8)}</p><span className={`estado ${confirmado.estado}`}>{confirmado.estado}</span><h2>{dinero(confirmado.total)}</h2></div><a className="boton" href="#pedidos">Ver mis pedidos</a><a className="enlace" href="#catalogo">Seguir explorando</a></section>;
  return <section className="contenedor seccion"><h1>Tu bolsa</h1>
    {!compra.lineas.length ? <div className="vacio"><h2>Tu bolsa está vacía</h2><p>Descubrí productos de nuestras cooperativas.</p><a className="boton" href="#catalogo">Explorar productos</a></div> :
    <div className="carrito-disposicion"><div>
      {compra.lineas.map(({ producto, cantidad }) => {
        const idCantidad = `cantidad-${producto.id}`;
        const actualizarCantidad = (valor: number) => dispatch(cambiarCantidad({ id: producto.id, cantidad: valor, clave: crypto.randomUUID() }));
        return <article className="linea-carrito" key={producto.id}>
          <img src={fotoProducto(producto.nombre)} alt="" />
          <div className="detalle-carrito">
            <h2>{producto.nombre}</h2><p>{dinero(producto.precio)} por unidad</p>
            <label htmlFor={idCantidad}>Cantidad <span className="solo-lectores">de {producto.nombre}</span></label>
            <div className="control-cantidad">
              <button type="button" aria-label={`Disminuir cantidad de ${producto.nombre}`} disabled={ocupado || cantidad <= 1} onClick={() => actualizarCantidad(cantidad-1)}>−</button>
              <input id={idCantidad} type="number" inputMode="numeric" min={1} max={producto.stock_disponible} value={cantidad} disabled={ocupado} onChange={(evento) => actualizarCantidad(Number(evento.target.value))} />
              <button type="button" aria-label={`Aumentar cantidad de ${producto.nombre}`} disabled={ocupado || cantidad >= producto.stock_disponible} onClick={() => actualizarCantidad(cantidad+1)}>+</button>
            </div>
            <button className="enlace" disabled={ocupado} onClick={() => dispatch(quitar({ id: producto.id, clave: crypto.randomUUID() }))}>Quitar <span className="solo-lectores">{producto.nombre}</span></button>
          </div>
          <div className="subtotal-carrito"><small>Subtotal</small><strong>{dineroCentavos(centavos(producto.precio) * BigInt(cantidad))}</strong></div>
        </article>;
      })}
      <button className="enlace" disabled={ocupado} onClick={() => dispatch(vaciar())}>Vaciar la bolsa</button>
    </div><aside className="resumen tarjeta"><h2>Tu pedido</h2><p>Productos de una misma cooperativa</p><div className="total"><span>Total</span><strong>{dineroCentavos(total)}</strong></div>
      <p className="nota">El precio y el stock se verifican al confirmar. La cooperativa recibirá tu pedido.</p>
      {error && <p className="error" role="alert">{error}</p>}
      {!compra.sesion ? <a className="boton" href="#login">Ingresar para confirmar</a> : compra.sesion.cuenta.rol !== "comprador" ? <p className="error">Ingresá con una cuenta de comprador para confirmar.</p> : <button className="boton" disabled={ocupado} onClick={() => void comprar()}>{ocupado ? "Confirmando…" : "Confirmar pedido"}</button>}
    </aside></div>}
  </section>;
}
export function ListaPedidos({ pedidos, accion, ocupado }: { pedidos: Pedido[]; accion?: (pedido: Pedido) => void; ocupado?: boolean }) {
  if (!pedidos.length) return <div className="vacio"><h2>Todo listo para el primer pedido.</h2><p>Los pedidos aparecerán acá cuando se confirmen.</p></div>;
  return <div className="lista-pedidos">{pedidos.map((pedido) => <article className="tarjeta pedido" key={pedido.id}>
    <div className="encabezado-seccion"><div><small>#{pedido.id.slice(0,8)} · {new Date(pedido.confirmado_en).toLocaleDateString("es-AR")}</small><h2>{pedido.cooperativa ?? "Pedido confirmado"}</h2></div><span className={`estado ${pedido.estado}`}>{pedido.estado}</span></div>
    <ul>{pedido.items.map((item) => <li key={item.producto_id}>{item.cantidad} × {item.nombre_producto}<strong>{dineroCentavos(centavos(item.precio_unitario) * BigInt(item.cantidad))}</strong></li>)}</ul>
    <div className="encabezado-seccion"><strong>Total {dinero(pedido.total)}</strong>{accion && pedido.estado !== "entregado" && <button className="boton pequeno" disabled={ocupado} onClick={() => accion(pedido)}>{pedido.estado === "recibido" ? "Marcar preparado" : "Marcar entregado"}</button>}</div>
  </article>)}</div>;
}
export function MisPedidos() {
  const sesion = useAppSelector((estado) => estado.compra.sesion);
  return <section className="contenedor seccion"><h1>Mis pedidos</h1>{sesion ? <PedidosDeCuenta token={sesion.token} /> : <div className="vacio"><p>Ingresá para consultar tus pedidos.</p><a href="#login" className="boton">Iniciar sesión</a></div>}</section>;
}
function PedidosDeCuenta({ token }: { token: string }) {
  const [revision, revisar] = useState(0);
  const resultado = useCarga<Pedido[]>("/mis-pedidos", token, revision);
  return <><button className="enlace" onClick={() => revisar(revision+1)}>Actualizar pedidos</button>{resultado.cargando && <p role="status">Cargando pedidos…</p>}{resultado.error && <p className="error" role="alert">{resultado.error}</p>}{resultado.datos && <ListaPedidos pedidos={resultado.datos} />}</>;
}
