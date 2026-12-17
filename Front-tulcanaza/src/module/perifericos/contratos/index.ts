/**
 * CONTRATOS DE LOS PERIFÉRICOS (capa de abstracción)
 * Son TypeScript puro: no importan ninguna librería de Expo.
 */

export type EstadoPermiso = 'concedido' | 'denegado' | 'bloqueado';

export interface PuntoGps {
  latitud: number;
  longitud: number;
}

export interface ProveedorUbicacion {
  pedirPermiso(): Promise<EstadoPermiso>;
  leerPosicion(): Promise<PuntoGps>;
}

export interface FotoElegida {
  uri: string;
  nombre: string;
  tipo: string;
  bytes?: number;
}

export interface ProveedorFotos {
  pedirPermisoCamara(): Promise<EstadoPermiso>;
  tomarFoto(): Promise<FotoElegida | null>;
  elegirDeGaleria(): Promise<FotoElegida | null>;
}

export interface ProveedorHaptico {
  toque(): Promise<void>;
  exito(): Promise<void>;
  error(): Promise<void>;
}

export interface ProveedorBiometria {
  disponible(): Promise<boolean>;
  autenticar(motivo: string): Promise<boolean>;
}

export interface AvisoLocal {
  titulo: string;
  cuerpo: string;
  segundos: number;
}

export interface ProveedorNotificaciones {
  pedirPermiso(): Promise<boolean>;
  programar(aviso: AvisoLocal): Promise<void>;
}

export interface MuestraMovimiento {
  x: number;
  y: number;
  z: number;
}

export interface ProveedorMovimiento {
  escuchar(alMedir: (muestra: MuestraMovimiento) => void): () => void;
}

export interface MensajeCompartido {
  titulo: string;
  texto: string;
}

export interface Compartidor {
  compartir(mensaje: MensajeCompartido): Promise<boolean>;
}
