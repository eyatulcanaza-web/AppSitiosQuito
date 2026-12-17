import type { MuestraMovimiento } from '../contratos';

export function magnitud({ x, y, z }: MuestraMovimiento): number {
  return Math.sqrt(x * x + y * y + z * z);
}

export interface OpcionesSacudida {
  umbral?: number;
  enfriamientoMs?: number;
  ahora?: () => number;
}

export function crearDetectorSacudida({
  umbral = 2.3,
  enfriamientoMs = 1000,
  ahora = Date.now,
}: OpcionesSacudida = {}) {
  let ultima = Number.NEGATIVE_INFINITY;
  return (muestra: MuestraMovimiento): boolean => {
    if (magnitud(muestra) < umbral) return false;
    const instante = ahora();
    if (instante - ultima < enfriamientoMs) return false;
    ultima = instante;
    return true;
  };
}
