// @vitest-environment jsdom
import { configureStore } from "@reduxjs/toolkit";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import catalogo from "./catalogo/catalogoSlice";
import compra from "./compraSlice";

const cooperativa = { id: "coop", nombre: "Manos de la Quebrada" };
const producto = { id: "cuenco", nombre: "Cuenco del Abra", descripcion: "", precio: "12500.50", stock_disponible: 3 };
const pedido = { id: "pedido-prueba", estado: "recibido", total: "25001.00" };

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function montar(ruta: string) {
  window.history.replaceState(null, "", ruta);
  vi.stubGlobal("scrollTo", vi.fn());
  const store = configureStore({ reducer: { catalogo, compra } });
  render(<Provider store={store}><App /></Provider>);
}

function ingresar(email: string) {
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: email } });
  fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: "Inicio-ficticio" } });
  fireEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }));
}

function montarCatalogo(total: number) {
  const otraCooperativa = { id: "otra", nombre: "Otra cooperativa" };
  vi.stubGlobal("fetch", vi.fn(async (ruta: string) => {
    const url = new URL(ruta, window.location.origin);
    if (url.pathname.endsWith("/cooperativas")) return Response.json([cooperativa, otraCooperativa]);
    if (!url.pathname.endsWith("/productos")) throw new Error("Llamada imprevista " + ruta);

    const cantidad = url.searchParams.get("cooperativaId") === otraCooperativa.id ? 41 : total;
    const pagina = Number(url.searchParams.get("pagina"));
    const limite = 20;
    const productos = Array.from({ length: cantidad }, (_, indice) => ({
      ...producto, id: String(indice + 1), nombre: `Producto ${indice + 1}`,
    }));
    const datos = productos.slice((pagina - 1) * limite, pagina * limite);
    return Response.json({ datos, total: cantidad, pagina, limite });
  }));
  montar("#catalogo");
}

describe("paginación del catálogo", () => {
  it("muestra la página y el total al navegar y conserva los límites durante la carga", async () => {
    montarCatalogo(21);
    await screen.findByText("Página 1 de 2");
    const anterior = screen.getByRole("button", { name: "Anterior" });
    const siguiente = screen.getByRole("button", { name: "Siguiente" });
    expect(anterior.hasAttribute("disabled")).toBe(true);
    expect(siguiente.hasAttribute("disabled")).toBe(false);

    fireEvent.click(siguiente);
    expect(screen.getByText("Cargando productos…")).toBeTruthy();
    expect(anterior.hasAttribute("disabled")).toBe(true);
    expect(siguiente.hasAttribute("disabled")).toBe(true);
    await screen.findByRole("heading", { name: "Producto 21" });
    expect(screen.getByText("Página 2 de 2")).toBeTruthy();
    expect(anterior.hasAttribute("disabled")).toBe(false);
    expect(siguiente.hasAttribute("disabled")).toBe(true);

    fireEvent.click(anterior);
    expect(anterior.hasAttribute("disabled")).toBe(true);
    expect(siguiente.hasAttribute("disabled")).toBe(true);
    await screen.findByRole("heading", { name: "Producto 1" });
    expect(screen.getByText("Página 1 de 2")).toBeTruthy();
  });

  it("muestra la primera página y el total de la cooperativa seleccionada", async () => {
    montarCatalogo(21);
    fireEvent.click(await screen.findByRole("button", { name: "Siguiente" }));
    await screen.findByRole("heading", { name: "Producto 21" });
    fireEvent.change(screen.getByRole("combobox", { name: "Cooperativa" }), { target: { value: "otra" } });
    expect(await screen.findByText("Página 1 de 3")).toBeTruthy();
  });

  it.each([
    [0, "Todavía no hay productos publicados."],
    [20, "20 productos"],
  ] as const)("oculta la paginación en la primera página con %i productos", async (total, texto) => {
    montarCatalogo(total);
    await screen.findByText(texto);
    expect(screen.queryByRole("navigation", { name: "Paginación del catálogo" })).toBeNull();
  });
});

describe("recorridos de la aplicación React", () => {
  it("permite saltar al contenido sin cambiar la ruta", () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json([cooperativa])));
    montar("#inicio");
    fireEvent.click(screen.getByRole("link", { name: "Saltar al contenido" }));
    expect(window.location.hash).toBe("#inicio");
    expect(document.activeElement).toBe(screen.getByRole("main"));
  });

  it("conserva la bolsa al ingresar y reintenta el mismo pedido después de un error", async () => {
    const confirmaciones: RequestInit[] = [];
    vi.stubGlobal("fetch", vi.fn(async (ruta: string, opciones?: RequestInit) => {
      if (ruta.endsWith("/cooperativas")) return Response.json([cooperativa]);
      if (ruta.includes("/productos?")) return Response.json({ datos: [producto], total: 1, pagina: 1, limite: 20 });
      if (ruta.endsWith("/sesiones")) {
        return Response.json({ token: "token-comprador", cuenta: { rol: "comprador" } }, { status: 201 });
      }
      if (ruta.endsWith("/pedidos") && opciones?.method === "POST") {
        confirmaciones.push(opciones);
        return confirmaciones.length === 1
          ? Response.json({ error: { mensaje: "Servicio temporalmente no disponible." } }, { status: 503 })
          : Response.json(pedido, { status: 200 });
      }
      throw new Error("Llamada imprevista " + ruta);
    }));
    montar("#catalogo");
    const agregar = await screen.findByRole("button", { name: "Agregar al carrito" });
    fireEvent.click(agregar);
    fireEvent.click(agregar);
    fireEvent.click(screen.getByRole("link", { name: "Carrito, 2 productos" }));
    const aumentar = await screen.findByRole("button", { name: "Aumentar cantidad de Cuenco del Abra" });
    fireEvent.click(aumentar);
    expect(aumentar.hasAttribute("disabled")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Disminuir cantidad de Cuenco del Abra" }));
    expect(aumentar.hasAttribute("disabled")).toBe(false);
    fireEvent.click(await screen.findByRole("link", { name: "Ingresar para confirmar" }));
    await screen.findByLabelText("Email");
    ingresar("comprador@example.test");

    fireEvent.click(await screen.findByRole("button", { name: "Confirmar pedido" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Servicio temporalmente no disponible.");
    fireEvent.click(screen.getByRole("button", { name: "Confirmar pedido" }));
    expect(await screen.findByRole("heading", { name: "Pedido confirmado." })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Carrito, 0 productos" })).toBeTruthy();
    expect(confirmaciones).toHaveLength(2);
    expect(confirmaciones[1].body).toBe(confirmaciones[0].body);
    expect(new Headers(confirmaciones[1].headers).get("Authorization")).toBe("Bearer token-comprador");
    expect(JSON.parse(String(confirmaciones[1].body))).toMatchObject({
      cooperativa_id: cooperativa.id,
      items: [{ producto_id: producto.id, cantidad: 2, precio_unitario_esperado: producto.precio }],
    });
  });

  it("lleva a la cooperativa a su panel y muestra ventas mensuales y por producto", async () => {
    vi.stubGlobal("fetch", vi.fn(async (ruta: string) => {
      if (ruta.endsWith("/cooperativas")) return Response.json([cooperativa]);
      if (ruta.endsWith("/sesiones")) {
        return Response.json({ token: "token-cooperativa", cuenta: { rol: "cooperativa", email: "cooperativa@example.test" } }, { status: 201 });
      }
      if (ruta.endsWith("/administracion/productos") || ruta.endsWith("/mis-pedidos")) return Response.json([]);
      if (ruta.includes("/administracion/ventas?")) return Response.json({
        porMes: [{ mes: 6, unidades: "2", total: "25001.00" }],
        porProducto: [{ producto_id: producto.id, nombre: producto.nombre, unidades: "2", total: "25001.00" }],
      });
      throw new Error("Llamada imprevista " + ruta);
    }));
    montar("#login");
    ingresar("cooperativa@example.test");
    expect(await screen.findByRole("heading", { name: "Hola, cooperativa." })).toBeTruthy();
    fireEvent.click(screen.getByRole("link", { name: "Ventas" }));
    expect(await screen.findByRole("img", { name: /Ventas mensuales/ })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Ventas por producto" })).toBeTruthy();
    expect(screen.getByText(producto.nombre)).toBeTruthy();
    expect(screen.getByText(/Contabilizamos pedidos entregados/)).toBeTruthy();
    expect(screen.getByText("Ver valores mensuales")).toBeTruthy();
    expect(screen.getByRole("rowheader", { name: "Jun", hidden: true })).toBeTruthy();
  });
});
