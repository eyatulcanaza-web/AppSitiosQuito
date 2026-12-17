import type { CategoriaSitio, DatosSitio, Sitio } from '../sitios';

export interface FiltrosSitios {
  texto?: string;
  categoria?: CategoriaSitio | '';
  pagina?: number;
}

export interface FotoParaSubir {
  uri: string;
  nombre: string;
  tipo: string;
}

export interface Pagina<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ServicioSitios {
  listar(filtros?: FiltrosSitios): Promise<Pagina<Sitio>>;
  obtener(id: string): Promise<Sitio>;
  crear(datos: DatosSitio): Promise<Sitio>;
  actualizar(id: string, datos: DatosSitio): Promise<Sitio>;
  eliminar(id: string): Promise<void>;
  subirFoto(id: string, foto: FotoParaSubir): Promise<Sitio>;
}
