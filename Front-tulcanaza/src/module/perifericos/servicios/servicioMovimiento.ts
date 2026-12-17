import type { ProveedorMovimiento } from '../contratos';
import { crearDetectorSacudida, type OpcionesSacudida } from '../logica/detectorSacudida';

export class ServicioMovimiento {
  constructor(private readonly proveedor: ProveedorMovimiento) {}

  alSacudir(accion: () => void, opciones?: OpcionesSacudida): () => void {
    const detectar = crearDetectorSacudida(opciones);
    return this.proveedor.escuchar((muestra) => {
      if (detectar(muestra)) accion();
    });
  }
}
