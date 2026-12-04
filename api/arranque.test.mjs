import { execFile, spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { promisify } from "node:util";
import { expect, it } from "vitest";

const ejecutar = promisify(execFile);

async function obtenerPuerto() {
  const socket = createServer();
  socket.listen(0, "127.0.0.1");
  await once(socket, "listening");
  const { port } = socket.address();
  const cerrado = once(socket, "close");
  socket.close();
  await cerrado;
  return port;
}

function esperarArranque(proceso, puerto) {
  let salida = "";
  let errores = "";
  let temporizador;
  const listo = new Promise((resolver, rechazar) => {
    const diagnostico = () => salida + errores;
    temporizador = setTimeout(
      () => rechazar(new Error("npm start no anunció el arranque.\n" + diagnostico())),
      7000,
    );
    proceso.once("error", rechazar);
    proceso.once("close", (codigo) => {
      rechazar(new Error("npm start terminó con código " + codigo + ".\n" + diagnostico()));
    });
    proceso.stdout.on("data", (datos) => {
      salida += datos.toString();
      if (salida.includes("API de Feria Andina en http://127.0.0.1:" + puerto)) {
        resolver();
      }
    });
    proceso.stderr.on("data", (datos) => { errores += datos.toString(); });
  });
  return listo.finally(() => clearTimeout(temporizador));
}

async function detener(proceso) {
  if (!proceso.pid || proceso.exitCode !== null || proceso.signalCode !== null) {
    return;
  }
  const cerrado = once(proceso, "close");
  if (process.platform === "win32") {
    await ejecutar("taskkill.exe", ["/PID", String(proceso.pid), "/T", "/F"], { windowsHide: true });
  } else {
    process.kill(-proceso.pid, "SIGTERM");
  }
  await cerrado;
}

it("arranca la API mediante npm start y responde por HTTP", async () => {
  const puerto = await obtenerPuerto();
  const entorno = { ...process.env, PORT: String(puerto), npm_config_logs_max: "0" };
  delete entorno.DATABASE_URL;
  delete entorno.DATABASE_URL_PRUEBAS_PEDIDOS;

  const servidor = spawn("npm start", {
    cwd: new URL(".", import.meta.url),
    env: entorno,
    shell: true,
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
    detached: process.platform !== "win32",
  });
  try {
    await esperarArranque(servidor, puerto);
    const respuesta = await fetch("http://127.0.0.1:" + puerto + "/api/v1/pedidos", {
      method: "POST",
      signal: AbortSignal.timeout(2000),
    });
    expect(respuesta.status).toBe(401);
    expect((await respuesta.json()).error.codigo).toBe("AUTENTICACION_REQUERIDA");
  } finally {
    await detener(servidor);
  }
}, 12000);
