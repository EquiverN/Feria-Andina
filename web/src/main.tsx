import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { App } from "./App";
import { store } from "./store";

const raiz = document.getElementById("root");
if (raiz === null) {
  throw new Error("No se encontró la raíz de Feria Andina.");
}

createRoot(raiz).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
