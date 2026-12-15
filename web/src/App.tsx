import { Catalogo } from "./catalogo/Catalogo";
import estilos from "./App.module.css";

export function App() {
  const cooperativaId = new URLSearchParams(window.location.search).get("cooperativaId")?.trim();

  return (
    <>
      <header className={estilos.cabecera}>
        <div className={estilos.contenedor}>Feria Andina</div>
      </header>
      <main className={`${estilos.contenedor} ${estilos.contenido}`}>
        <h1>Catálogo de productos</h1>
        {cooperativaId ? (
          <Catalogo cooperativaId={cooperativaId} />
        ) : (
          <p className={estilos.aviso}>
            Abrí el enlace al catálogo de una cooperativa o agregá su UUID a la URL con el parámetro <code>cooperativaId</code>.
          </p>
        )}
      </main>
    </>
  );
}
