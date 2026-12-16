import { configureStore } from "@reduxjs/toolkit";
import catalogoReducer from "./catalogo/catalogoSlice";
import compraReducer from "./compraSlice";

export const store = configureStore({
  reducer: { catalogo: catalogoReducer, compra: compraReducer },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
