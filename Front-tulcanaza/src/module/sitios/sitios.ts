export type CategoriaSitio = 'iglesia' | 'plaza' | 'museo' | 'mirador';

export const CATEGORIAS: { valor: CategoriaSitio; etiqueta: string }[] = [
  { valor: 'iglesia', etiqueta: 'Iglesia' },
  { valor: 'plaza', etiqueta: 'Plaza' },
  { valor: 'museo', etiqueta: 'Museo' },
  { valor: 'mirador', etiqueta: 'Mirador' },
];

export interface Coordenada {
  latitud: number;
  longitud: number;
}

export interface Sitio {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: CategoriaSitio;
  ubicacion: string;
  coordenada: Coordenada;
  foto: string | null;
  creado_en?: string;
}

export interface DatosSitio {
  nombre: string;
  descripcion: string;
  categoria: CategoriaSitio;
  ubicacion?: string;
  coordenada: Coordenada;
}
