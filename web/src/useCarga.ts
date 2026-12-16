import { useEffect, useState } from "react";
import { consultar } from "./api";
export function useCarga<T>(ruta: string, token?: string, revision = 0) {
  const [estado, guardar] = useState<{ datos: T | null; error: string; cargando: boolean }>({ datos: null, error: "", cargando: true });
  useEffect(() => {
    const controlador = new AbortController();
    guardar({ datos: null, error: "", cargando: true });
    consultar<T>(ruta, token, { signal: controlador.signal }).then(
      (datos) => guardar({ datos, error: "", cargando: false }),
      (error: unknown) => { if (!controlador.signal.aborted) guardar({ datos: null, error: error instanceof Error ? error.message : "Error de conexión.", cargando: false }); },
    );
    return () => controlador.abort();
  }, [ruta, token, revision]);
  return estado;
}
