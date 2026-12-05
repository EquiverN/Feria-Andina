import { useState } from "react";
import type { FormEvent } from "react";
import { useAppSelector } from "./hooks";
import { centavos, consultar, dinero, dineroCentavos } from "./api";
import type { Cuenta, Pedido, Producto, Ventas } from "./api";
import { useCarga } from "./useCarga";
import { ListaPedidos } from "./Compra";

export function Panel({ pagina }: { pagina: string }) {
  const sesion = useAppSelector((estado) => estado.compra.sesion);
  if (!sesion || sesion.cuenta.rol !== "cooperativa") return <section className="contenedor seccion vacio"><h1>El espacio de tu cooperativa.</h1><p>Ingresá con una cuenta de cooperativa para gestionar productos, pedidos y ventas.</p><a className="boton" href="#login">Iniciar sesión</a></section>;
  return <section className="panel contenedor"><aside className="panel-menu"><p className="antetitulo">MI COOPERATIVA</p><strong>{sesion.cuenta.email}</strong><nav aria-label="Administración">{[["panel","Resumen"],["productos","Productos y stock"],["gestion","Pedidos"],["ventas","Ventas"]].map(([ruta,nombre]) => <a href={`#${ruta}`} aria-current={pagina === ruta ? "page" : undefined} key={ruta}>{nombre}</a>)}</nav></aside>
    <div className="panel-contenido" key={pagina}>
      {pagina === "panel" && <Resumen token={sesion.token} cuenta={sesion.cuenta} />}
      {pagina === "productos" && <Productos token={sesion.token} />}
      {pagina === "gestion" && <GestionPedidos token={sesion.token} />}
      {pagina === "ventas" && <InformeVentas token={sesion.token} />}
    </div>
  </section>;
}
function Resumen({ token, cuenta }: { token: string; cuenta: Cuenta }) {
  const productos = useCarga<Producto[]>("/administracion/productos", token);
  const pedidos = useCarga<Pedido[]>("/mis-pedidos", token);
  return <><h1>Hola, cooperativa.</h1><p>Revisá tu catálogo y los pedidos que están pendientes.</p>
    {(productos.cargando || pedidos.cargando) && <p role="status">Preparando tu resumen…</p>}
    {(productos.error || pedidos.error) && <p className="error" role="alert">{productos.error || pedidos.error}</p>}
    {productos.datos && pedidos.datos && <div className="metricas"><div className="tarjeta"><small>Productos publicados</small><strong>{productos.datos.filter((p) => p.activo).length}</strong></div><div className="tarjeta"><small>Pedidos por preparar</small><strong>{pedidos.datos.filter((p) => p.estado === "recibido").length}</strong></div><div className="tarjeta"><small>Productos sin stock</small><strong>{productos.datos.filter((p) => p.activo && p.stock_disponible === 0).length}</strong></div></div>}
    <div className="bienvenida-panel"><h2>Gestioná tu catálogo</h2><p>Publicá productos y mantené el stock al día.</p><a href="#productos" className="boton">Gestionar productos</a></div><p className="nota">Sesión de {cuenta.email}</p>
  </>;
}
function Productos({ token }: { token: string }) {
  const [revision, revisar] = useState(0);
  const [edicion, editar] = useState<Producto | "nuevo" | null>(null);
  const [baja, elegirBaja] = useState<Producto | null>(null);
  const [ocupado, ocupar] = useState(false);
  const [error, avisar] = useState("");
  const [mensaje, informar] = useState("");
  const resultado = useCarga<Producto[]>("/administracion/productos", token, revision);
  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    ocupar(true); avisar(""); informar("");
    const actual = edicion && edicion !== "nuevo" ? edicion : null;
    try {
      await consultar("/administracion/productos" + (actual ? "/" + actual.id : ""), token, {
        method: actual ? "PUT" : "POST", body: JSON.stringify({
          nombre: datos.get("nombre"), descripcion: datos.get("descripcion"), precio: datos.get("precio"),
          stock_disponible: Number(datos.get("stock")), ...(actual ? { stock_anterior: actual.stock_disponible } : {}),
        }),
      });
      editar(null); revisar(revision+1); informar(actual ? "Producto actualizado." : "Producto publicado en la feria.");
    } catch (fallo) { avisar(fallo instanceof Error ? fallo.message : "No se pudo guardar el producto."); }
    finally { ocupar(false); }
  }
  async function eliminar() {
    if (!baja) return;
    ocupar(true); avisar("");
    try { await consultar("/administracion/productos/" + baja.id, token, { method: "DELETE" }); elegirBaja(null); revisar(revision+1); informar("Producto dado de baja. Sus pedidos se conservaron."); }
    catch (fallo) { avisar(fallo instanceof Error ? fallo.message : "No se pudo dar de baja."); }
    finally { ocupar(false); }
  }
  const actual = edicion && edicion !== "nuevo" ? edicion : null;
  return <><div className="encabezado-seccion"><h1>Productos y stock</h1><button className="boton" disabled={ocupado} onClick={() => { editar("nuevo"); elegirBaja(null); avisar(""); }}>Publicar producto</button></div>
    {mensaje && <p className="exito" role="status">{mensaje}</p>}{error && <p className="error" role="alert">{error}</p>}
    {baja && <section className="tarjeta confirmacion-baja" aria-labelledby="titulo-baja"><h2 id="titulo-baja">¿Dar de baja {baja.nombre}?</h2><p>El producto dejará de aparecer en el catálogo y su historial de pedidos se conservará.</p><div className="acciones"><button className="boton secundario" autoFocus disabled={ocupado} onClick={() => elegirBaja(null)}>Cancelar</button><button className="boton" disabled={ocupado} onClick={() => void eliminar()}>Confirmar baja</button></div></section>}
    {edicion && <form className="tarjeta formulario-producto" key={actual?.id ?? "nuevo"} onSubmit={guardar} aria-busy={ocupado}><h2>{actual ? "Editar producto" : "Nuevo producto"}</h2><label>Nombre<input name="nombre" maxLength={120} required autoFocus defaultValue={actual?.nombre ?? ""} /></label>
      <label>Descripción<textarea name="descripcion" maxLength={1000} defaultValue={actual?.descripcion ?? ""} /></label><div className="dos-columnas"><label>Precio en ARS<input name="precio" type="number" min="0" max="9999999999.99" step="0.01" required defaultValue={actual?.precio ?? ""} /></label><label>Stock disponible<input name="stock" type="number" min="0" max="2147483647" step="1" required defaultValue={actual?.stock_disponible ?? 1} /></label></div>
      <div className="acciones"><button className="boton" disabled={ocupado}>{ocupado ? "Guardando…" : actual ? "Guardar cambios" : "Publicar"}</button><button type="button" className="boton secundario" disabled={ocupado} onClick={() => editar(null)}>Cancelar</button></div>
      {actual && <button className="enlace" type="button" disabled={ocupado} onClick={() => { editar(null); revisar(revision+1); }}>Descartar edición y recargar stock</button>}
    </form>}
    {resultado.cargando && <p role="status">Cargando productos…</p>}{resultado.error && <p className="error" role="alert">{resultado.error}</p>}
    <button className="enlace" onClick={() => revisar(revision+1)}>Actualizar catálogo</button>
    {resultado.datos && (resultado.datos.length ? <ul className="inventario" aria-label="Productos de tu cooperativa">{resultado.datos.map((producto) => (
      <li className="tarjeta fila-inventario" key={producto.id}>
        <div><h2>{producto.nombre}</h2>{producto.descripcion && <p>{producto.descripcion}</p>}</div>
        <dl><div><dt>Precio</dt><dd>{dinero(producto.precio)}</dd></div><div><dt>Stock</dt><dd>{producto.stock_disponible}</dd></div><div><dt>Estado</dt><dd><span className={`estado ${producto.activo ? "entregado" : "inactivo"}`}>{producto.activo ? "Publicado" : "De baja"}</span></dd></div></dl>
        {producto.activo && <div className="acciones">
          <button className="enlace" disabled={ocupado} onClick={() => { editar(producto); elegirBaja(null); avisar(""); }}>Editar <span className="solo-lectores">{producto.nombre}</span></button>
          <button className="enlace peligro" disabled={ocupado} onClick={() => { elegirBaja(producto); editar(null); avisar(""); }}>Dar de baja <span className="solo-lectores">{producto.nombre}</span></button>
        </div>}
      </li>
    ))}</ul> : <div className="vacio"><h2>Todavía no hay productos</h2><p>Publicá un producto para comenzar.</p></div>)}
  </>;
}
function GestionPedidos({ token }: { token: string }) {
  const [revision, revisar] = useState(0);
  const [ocupado, ocupar] = useState(false);
  const [error, avisar] = useState("");
  const [mensaje, informar] = useState("");
  const resultado = useCarga<Pedido[]>("/mis-pedidos", token, revision);
  async function avanzar(pedido: Pedido) {
    ocupar(true); avisar(""); informar("");
    const estado = pedido.estado === "recibido" ? "preparado" : "entregado";
    try {
      await consultar(`/administracion/pedidos/${pedido.id}/estado`, token, { method: "PUT", body: JSON.stringify({ estado }) });
      revisar(revision+1); informar("Pedido marcado como " + estado + ".");
    } catch (fallo) { avisar(fallo instanceof Error ? fallo.message : "No se pudo actualizar."); }
    finally { ocupar(false); }
  }
  return <><h1>Pedidos de la cooperativa</h1><p>Consultá los pedidos pendientes y actualizá su estado.</p><button className="enlace" onClick={() => revisar(revision+1)}>Actualizar pedidos</button>
    {resultado.cargando && <p role="status">Cargando pedidos…</p>}{(resultado.error || error) && <p className="error" role="alert">{resultado.error || error}</p>}{mensaje && <p className="exito" role="status">{mensaje}</p>}
    {resultado.datos && <ListaPedidos pedidos={resultado.datos} ocupado={ocupado} accion={(pedido) => void avanzar(pedido)} />}
  </>;
}
function InformeVentas({ token }: { token: string }) {
  const anioActual = Number(new Intl.DateTimeFormat("es", { timeZone: "America/Argentina/Jujuy", year: "numeric" }).format(new Date()));
  const [anio, elegirAnio] = useState(anioActual);
  const resultado = useCarga<Ventas>("/administracion/ventas?anio=" + anio, token);
  const meses = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
  const datos = resultado.datos;
  const total = datos?.porMes.reduce((suma, mes) => suma + centavos(mes.total), 0n) ?? 0n;
  const unidades = datos?.porProducto.reduce((suma, producto) => suma + BigInt(producto.unidades), 0n) ?? 0n;
  const maximo = Math.max(1, ...(datos?.porMes.map((mes) => Number(mes.total)) ?? []));
  const maximoProducto = Number(datos?.porProducto[0]?.total) || 1;
  const mesesConVentas = new Map(datos?.porMes.map((fila) => [fila.mes, fila]));
  return <><div className="encabezado-seccion"><h1>Ventas</h1><label>Año<select value={anio} onChange={(evento) => elegirAnio(Number(evento.target.value))}>{Array.from({ length: 6 }, (_, indice) => anioActual-indice).map((valor) => <option key={valor}>{valor}</option>)}</select></label></div>
    <p>Contabilizamos pedidos entregados según su fecha de entrega en Jujuy. Los importes corresponden al precio confirmado en cada pedido.</p>
    {resultado.cargando && <p role="status">Consultando ventas…</p>}{resultado.error && <p role="alert" className="error">{resultado.error}</p>}
    {datos && <><div className="metricas"><div className="tarjeta"><small>Ventas entregadas</small><strong>{dineroCentavos(total)}</strong></div><div className="tarjeta"><small>Unidades vendidas</small><strong>{unidades.toLocaleString("es-AR")}</strong></div></div>
      <section className="tarjeta grafico"><h2>Ventas por mes</h2>{!datos.porMes.length && <p>No hay ventas entregadas en este año.</p>}
        <div className="barras" role="img" aria-label={`Ventas mensuales de ${anio}. Total ${dineroCentavos(total)}. Los valores completos están en la tabla.`}>{meses.map((mes, indice) => {
          const totalMes = mesesConVentas.get(indice+1)?.total ?? "0";
          return <div className="columna" key={mes}><span className="barra" style={{ height: `${Number(totalMes)/maximo*100}%` }} title={`${mes} · ${dinero(totalMes)}`} /><small>{mes}</small></div>;
        })}</div>
        <details><summary>Ver valores mensuales</summary><table><thead><tr><th scope="col">Mes</th><th scope="col">Unidades</th><th scope="col">Total</th></tr></thead><tbody>{meses.map((mes, indice) => {
          const venta = mesesConVentas.get(indice+1);
          return <tr key={mes}><th scope="row">{mes}</th><td>{venta ? BigInt(venta.unidades).toLocaleString("es-AR") : 0}</td><td>{dinero(venta?.total ?? "0")}</td></tr>;
        })}</tbody></table></details>
      </section>
      <section className="tarjeta grafico"><h2>Ventas por producto</h2>{datos.porProducto.length ? datos.porProducto.map((producto) => <div className="venta-producto" key={producto.producto_id}><div><strong>{producto.nombre}</strong><small>{BigInt(producto.unidades).toLocaleString("es-AR")} unidades</small></div><div className="barra-producto" style={{ width: `${Number(producto.total)/maximoProducto*100}%` }} /><strong>{dinero(producto.total)}</strong></div>) : <p>Los productos vendidos aparecerán acá al entregar los pedidos.</p>}</section>
    </>}
  </>;
}
