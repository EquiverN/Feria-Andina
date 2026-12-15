// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TarjetaProducto } from "./TarjetaProducto";
import type { ProductoCatalogo } from "./tiposCatalogo";

const producto: ProductoCatalogo = {
  id: "ae17ec0a-8df7-446a-9a56-71af955a82fc",
  nombre: "Manta",
  descripcion: null,
  precio: "1250.50",
  stock_disponible: 4,
};

afterEach(cleanup);

describe("TarjetaProducto", () => {
  it("muestra el nombre, el precio en pesos argentinos y el stock disponible", () => {
    render(<TarjetaProducto producto={producto} />);

    expect(screen.getByRole("heading", { name: "Manta" })).toBeTruthy();
    expect(screen.getByText("$ 1.250,50")).toBeTruthy();
    expect(screen.getByText("Stock disponible: 4")).toBeTruthy();
  });

  it("muestra Sin stock y oculta el precio cuando quedan cero unidades", () => {
    render(<TarjetaProducto producto={{ ...producto, stock_disponible: 0 }} />);

    expect(screen.getByRole("heading", { name: "Manta" })).toBeTruthy();
    expect(screen.getByText("Sin stock")).toBeTruthy();
    expect(screen.queryByText(/\$/)).toBeNull();
    expect(screen.queryByText(/Stock disponible/)).toBeNull();
  });
});
