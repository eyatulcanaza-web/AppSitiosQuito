/**
 * Devuelve la URL base de la API Django configurada en .env (EXPO_PUBLIC_API_URL).
 * Nunca pongas secretos en variables EXPO_PUBLIC_*: quedan incrustados en el APK.
 */
export function obtenerUrlApi(): string {
  const url = process.env.EXPO_PUBLIC_API_URL?.trim() || 'http://localhost:8000/api';
  return url.replace(/\/+$/, '');
}
