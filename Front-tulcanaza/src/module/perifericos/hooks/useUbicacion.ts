import { useCallback, useState } from 'react';
import type { PuntoGps } from '../contratos';
import { ErrorPeriferico } from '../contratos/errores';
import { servicioUbicacion, type ServicioUbicacionContrato } from '../contenedor';

export function useUbicacion(servicio: ServicioUbicacionContrato = servicioUbicacion) {
  const [buscando, setBuscando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bloqueado, setBloqueado] = useState(false);

  const obtener = useCallback(async (): Promise<PuntoGps | null> => {
    setBuscando(true);
    setError(null);
    setBloqueado(false);
    try {
      return await servicio.obtenerPosicionActual();
    } catch (fallo) {
      setError((fallo as Error).message);
      setBloqueado(fallo instanceof ErrorPeriferico && fallo.bloqueado);
      return null;
    } finally {
      setBuscando(false);
    }
  }, [servicio]);

  return { buscando, error, bloqueado, obtener };
}
