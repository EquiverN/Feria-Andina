export interface ProductoCatalogo {
  id: string;
  nombre: string;
  descripcion: string | null;
  precio: string;
  stock_disponible: number;
}

export interface RespuestaCatalogo {
  datos: ProductoCatalogo[];
  pagina: number;
  limite: number;
  total: number;
}
