import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Catalogo } from "./catalogo/Catalogo";
import { useAppDispatch, useAppSelector } from "./hooks";
import { consultar, ErrorApi } from "./api";
import type { Cooperativa, Cuenta } from "./api";
import { cerrarSesion, iniciarSesion } from "./compraSlice";
import { useCarga } from "./useCarga";
import { Carrito, MisPedidos } from "./Compra";
import { Panel } from "./Panel";
import "./estilos.css";

function Login() {
  const dispatch = useAppDispatch();
  const [error, guardarError] = useState("");
  const [ocupado, ocupar] = useState(false);
  async function ingresar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    ocupar(true); guardarError("");
    try {
      const sesion = await consultar<{ token: string; cuenta: Cuenta }>("/sesiones", undefined, {
        method: "POST", body: JSON.stringify({ email: datos.get("email"), clave: datos.get("clave") }),
      });
      dispatch(iniciarSesion(sesion));
      window.location.hash = sesion.cuenta.rol === "cooperativa" ? "panel" : "carrito";
    } catch (fallo) { guardarError(fallo instanceof Error ? fallo.message : "No pudimos iniciar tu sesión."); }
    finally { ocupar(false); }
  }
  return <section className="login-disposicion">
    <div className="login-formulario"><p className="antetitulo">FERIA ANDINA</p><h1>Iniciá sesión</h1><p>Ingresá para comprar o gestionar tu cooperativa.</p>
      <form onSubmit={ingresar} aria-busy={ocupado}><label>Email<input name="email" type="email" autoComplete="username" inputMode="email" required /></label>
        <label>Contraseña<input name="clave" type="password" autoComplete="current-password" required maxLength={256} /></label>
        {error && <p role="alert" className="error">{error}</p>}
        <button className="boton" disabled={ocupado}>{ocupado ? "Ingresando…" : "Iniciar sesión"}</button>
      </form>
    </div>
    <div className="login-imagen"><img src="/imagenes/origen.png" alt="Textiles y cerámica junto a los cerros de la Quebrada" /></div>
  </section>;
}
export function App() {
  const [pagina, ir] = useState(window.location.hash.slice(1) || (window.location.search ? "catalogo" : "inicio"));
  const [cooperativaId, elegir] = useState(new URLSearchParams(window.location.search).get("cooperativaId") ?? "");
  const [revision, revisar] = useState(0);
  const cooperativas = useCarga<Cooperativa[]>("/cooperativas", undefined, revision);
  const { sesion, lineas } = useAppSelector((estado) => estado.compra);
  const [errorSesion, avisarError] = useState("");
  const dispatch = useAppDispatch();
  useEffect(() => {
    const actualizar = () => {
      ir(window.location.hash.slice(1) || "inicio");
      window.scrollTo(0, 0);
      document.getElementById("contenido")?.focus({ preventScroll: true });
    };
    window.addEventListener("hashchange", actualizar);
    return () => window.removeEventListener("hashchange", actualizar);
  }, []);
  const seleccionada = cooperativas.datos?.find((cooperativa) => cooperativa.id === cooperativaId)?.id ?? cooperativas.datos?.[0]?.id ?? "";
  async function salir() {
    if (!sesion) return;
    avisarError("");
    try {
      await consultar("/sesiones/actual", sesion.token, { method: "DELETE" });
    } catch (fallo) {
      if (!(fallo instanceof ErrorApi) || fallo.estado !== 401) {
        avisarError("No se pudo cerrar la sesión. Volvé a intentar.");
        return;
      }
    }
    dispatch(cerrarSesion());
    window.location.hash = "inicio";
  }
  return <>
    <a className="saltar-contenido" href="#contenido" onClick={(evento) => {
      evento.preventDefault();
      document.getElementById("contenido")?.focus();
    }}>Saltar al contenido</a>
    <div className="franja">De la Quebrada y la Puna, directo a tus manos.</div>
    <header className="cabecera">
      <a className="marca" href="#inicio" aria-label="Feria Andina, inicio"><span className="isotipo" aria-hidden="true">≋</span><span>feria andina<small>HECHO CON ORIGEN</small></span></a>
      <nav aria-label="Navegación principal">
        <a href="#catalogo" aria-current={pagina === "catalogo" ? "page" : undefined}>Explorar productos</a>
        {sesion && <a href="#pedidos" aria-current={pagina === "pedidos" ? "page" : undefined}>Mis pedidos</a>}
        {sesion?.cuenta.rol === "cooperativa" && <a href="#panel" aria-current={["panel","productos","gestion","ventas"].includes(pagina) ? "page" : undefined}>Mi cooperativa</a>}
      </nav>
      <div className="acciones-cabecera"><a className="carrito-link" href="#carrito" aria-current={pagina === "carrito" ? "page" : undefined} aria-label={`Carrito, ${lineas.reduce((total, linea) => total + linea.cantidad, 0)} productos`}>Bolsa <span aria-hidden="true">{lineas.reduce((total, linea) => total + linea.cantidad, 0)}</span></a>
        {sesion ? <button className="enlace" onClick={() => { void salir(); }}>Salir</button> : <a className="boton pequeno" href="#login" aria-current={pagina === "login" ? "page" : undefined}>Ingresar</a>}
      </div>
    </header>
    {errorSesion && <p role="alert" className="error">{errorSesion}</p>}
    <main id="contenido" tabIndex={-1}>
      {pagina === "inicio" && <>
        <section className="hero">
          <div className="hero-texto"><p className="antetitulo"><span /> EL NORTE TIENE MUCHO PARA CONTAR</p><h1>Historias que se<br />tejen. Sabores que<br /><em>nos encuentran.</em></h1>
            <p>Descubrí productos de nuestras cooperativas.<br />Hechos a mano, con tiempo y con la tierra.</p><a className="boton" href="#catalogo">Explorar la feria</a>
          </div>
          <div className="hero-foto"><img src="/imagenes/origen.png" alt="Tejido de lana, cerámica y granos de la región en un patio de adobe" fetchPriority="high" /><div className="sello"><small>QUEBRADA · PUNA · JUJUY</small></div></div>
        </section>
        <section className="valores" aria-label="Nuestro compromiso"><div><span aria-hidden="true">✳</span><p><strong>Manos que crean</strong><small>Oficios que pasan de generación en generación.</small></p></div><div><span aria-hidden="true">◈</span><p><strong>De nuestra tierra</strong><small>Productos con identidad y origen.</small></p></div><div><span aria-hidden="true">◎</span><p><strong>Comercio con sentido</strong><small>Cada compra acompaña a una comunidad.</small></p></div></section>
        <section className="contenedor seccion"><div className="encabezado-seccion"><div><p className="antetitulo">DESCUBRÍ LO QUE NOS HACE ÚNICOS</p><h2>Una feria, muchas historias.</h2></div><a className="enlace" href="#catalogo">Ver todos los productos</a></div>
          <div className="categorias">{[["textil","Textiles"],["ceramica","Cerámica"],["quinua","Sabores de altura"]].map(([foto,titulo]) => <div key={foto} className="categoria"><img src={`/imagenes/${foto}.png`} alt="" loading="lazy" /><div><h3>{titulo}</h3></div></div>)}</div>
        </section>
        <section className="historia contenedor"><p className="antetitulo">UNIDOS POR EL ORIGEN</p><h2>Detrás de cada producto,<br />hay una comunidad.</h2><p>Feria Andina acerca el trabajo de las cooperativas de Jujuy a tu vida cotidiana. Elegí una cooperativa, conocé sus productos y comprá directamente.</p><a href="#catalogo" className="boton secundario">Conocer las cooperativas</a></section>
      </>}
      {pagina === "login" && <Login />}
      {pagina === "catalogo" && <section className="contenedor seccion"><h1>Catálogo de la feria</h1><p>Elegí una cooperativa para ver sus productos y disponibilidad.</p>
        {cooperativas.cargando && <p role="status">Cargando cooperativas…</p>}
        {cooperativas.error && <div className="error" role="alert">{cooperativas.error} <button onClick={() => revisar(revision+1)}>Reintentar</button></div>}
        {cooperativas.datos?.length === 0 && <div className="vacio">Pronto vas a encontrar cooperativas por aquí.</div>}
        {!!cooperativas.datos?.length && <><label className="selector-cooperativa">Cooperativa<select value={seleccionada} onChange={(evento) => elegir(evento.target.value)}>{cooperativas.datos.map((cooperativa) => <option value={cooperativa.id} key={cooperativa.id}>{cooperativa.nombre}</option>)}</select></label><Catalogo cooperativaId={seleccionada} /></>}
      </section>}
      {pagina === "carrito" && <Carrito />}
      {pagina === "pedidos" && <MisPedidos />}
      {["panel","productos","gestion","ventas"].includes(pagina) && <Panel pagina={pagina} />}
      {!["inicio","login","catalogo","carrito","pedidos","panel","productos","gestion","ventas"].includes(pagina) && <div className="vacio"><h1>Esta página no está disponible.</h1><a href="#inicio">Volver al inicio</a></div>}
    </main>
    <footer><a className="marca" href="#inicio">feria andina</a><p>Con nuestras manos, desde nuestra tierra.</p><small>Quebrada y Puna · Jujuy, Argentina</small><span>Demostración del MVP · Datos e imágenes ilustrativos</span></footer>
  </>;
}
