/**
 * CLIENTE HTTP COMPARTIDO
 * Es el único archivo de la app que usa "fetch". Envía las peticiones a Django, añade el
 * token de sesión, interpreta las respuestas y convierte los fallos en errores fáciles de mostrar.
 */
import { obtenerUrlApi } from './configuracionApi';

const ESPERA_MAXIMA_MS = 30000;

export class ErrorApi extends Error {
  estado: number | null;
  campos: Record<string, string>;

  constructor(mensaje: string, estado: number | null, campos: Record<string, string> = {}) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
    this.campos = campos;
  }
}

export interface ProveedorAutorizacion {
  obtenerAcceso(): string | null;
  renovar(): Promise<boolean>;
  alSesionExpirada(): void;
}

let proveedor: ProveedorAutorizacion | null = null;

export function configurarAutorizacion(nuevo: ProveedorAutorizacion | null) {
  proveedor = nuevo;
}

export function obtenerTokenActual(): string | null {
  return proveedor?.obtenerAcceso() ?? null;
}

export interface OpcionesPeticion {
  metodo?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  cuerpo?: unknown;
  formulario?: FormData;
  publica?: boolean;
  reintento?: boolean;
}

function aplanarErrores(datos: object, resultado: Record<string, string> = {}) {
  for (const [campo, valor] of Object.entries(datos)) {
    if (Array.isArray(valor)) {
      resultado[campo] = valor.join(' ');
    } else if (valor && typeof valor === 'object') {
      aplanarErrores(valor, resultado);
    }
  }
  return resultado;
}

function crearError(estado: number, datos: unknown): ErrorApi {
  if (datos && typeof datos === 'object') {
    if ('detail' in datos) {
      return new ErrorApi(String((datos as { detail: unknown }).detail), estado);
    }
    const campos = aplanarErrores(datos);
    const resumen = Object.entries(campos).map(([campo, texto]) => `${campo}: ${texto}`);
    return new ErrorApi(resumen.join('\n') || 'Datos no válidos.', estado, campos);
  }
  return new ErrorApi(`El servidor respondió con el código ${estado}.`, estado);
}

function leerJson(texto: string): unknown {
  try {
    return texto ? JSON.parse(texto) : undefined;
  } catch {
    return undefined;
  }
}

function armarCabeceras(opciones: OpcionesPeticion): Record<string, string> {
  const cabeceras: Record<string, string> = { Accept: 'application/json' };
  if (!opciones.formulario) cabeceras['Content-Type'] = 'application/json';
  const acceso = opciones.publica ? null : proveedor?.obtenerAcceso();
  if (acceso) cabeceras.Authorization = `Bearer ${acceso}`;
  return cabeceras;
}

export async function peticion<T>(ruta: string, opciones: OpcionesPeticion = {}): Promise<T> {
  const url = `${obtenerUrlApi()}${ruta}`;
  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), ESPERA_MAXIMA_MS);

  let respuesta: Response;
  let texto: string;
  try {
    respuesta = await fetch(url, {
      method: opciones.metodo ?? 'GET',
      headers: armarCabeceras(opciones),
      body: opciones.formulario ?? (opciones.cuerpo ? JSON.stringify(opciones.cuerpo) : undefined),
      signal: control.signal,
    });
    texto = await respuesta.text();
  } catch {
    throw new ErrorApi(
      `No se pudo conectar con el servidor (${url}). Revisa que Django esté encendido y en la misma red.`,
      null,
    );
  } finally {
    clearTimeout(temporizador);
  }

  if (respuesta.status === 401 && !opciones.publica && !opciones.reintento && proveedor) {
    if (await proveedor.renovar()) {
      return peticion<T>(ruta, { ...opciones, reintento: true });
    }
    proveedor.alSesionExpirada();
    throw new ErrorApi('Tu sesión expiró. Inicia sesión de nuevo.', 401);
  }

  const datos = leerJson(texto);
  if (!respuesta.ok) {
    throw crearError(respuesta.status, datos);
  }

  return datos as T;
}