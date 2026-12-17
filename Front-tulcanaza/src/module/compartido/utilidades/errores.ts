import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ErrorApi } from '../api/clienteHttp';

/**
 * Reparte los errores de validación del backend entre las casillas del formulario.
 * Devuelve un mensaje general si hubo errores que no corresponden a ninguna casilla.
 */
export function aplicarErrorServidor<T extends FieldValues>(
  fallo: unknown,
  setError: UseFormSetError<T>,
  nombresCampos: readonly string[],
): string | null {
  if (fallo instanceof ErrorApi) {
    let asignoAlgunCampo = false;
    const generales: string[] = [];

    for (const [campo, mensaje] of Object.entries(fallo.campos)) {
      if (nombresCampos.includes(campo)) {
        setError(campo as Path<T>, { type: 'server', message: mensaje });
        asignoAlgunCampo = true;
      } else {
        generales.push(mensaje);
      }
    }

    if (generales.length > 0) return generales.join('\n');
    return asignoAlgunCampo ? null : fallo.message;
  }

  return fallo instanceof Error ? fallo.message : 'Ocurrió un error inesperado.';
}
