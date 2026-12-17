import { useEffect, useRef } from 'react';
import { servicioMovimiento, type ServicioMovimientoContrato } from '../contenedor';

export function useSacudida(
  accion: () => void,
  activo = true,
  servicio: ServicioMovimientoContrato = servicioMovimiento,
) {
  const accionActual = useRef(accion);
  accionActual.current = accion;

  useEffect(() => {
    if (!activo) return;
    const detener = servicio.alSacudir(() => accionActual.current());
    return detener;
  }, [activo, servicio]);
}
