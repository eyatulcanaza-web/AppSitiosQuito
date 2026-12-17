import type { FotoElegida } from '../contratos';

export const FOTO_MAX_BYTES = 2 * 1024 * 1024;
const TIPOS_PERMITIDOS = new Set(['image/jpeg', 'image/png']);

/**
 * Valida tipo (JPG/PNG) y peso máximo (2 MB) en el cliente antes de subir.
 * Si el sistema no informa el peso (bytes undefined), deja pasar y valida el servidor.
 */
export function validarFoto(foto: FotoElegida): string | null {
  if (!TIPOS_PERMITIDOS.has(foto.tipo.toLowerCase())) {
    return 'Solo se aceptan fotos JPG o PNG.';
  }
  if (typeof foto.bytes === 'number' && foto.bytes > FOTO_MAX_BYTES) {
    return 'La foto no puede superar 2 MB.';
  }
  return null;
}
