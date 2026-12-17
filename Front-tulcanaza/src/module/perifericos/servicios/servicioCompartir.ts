import type { Compartidor } from '../contratos';
import { mensajeDeSitio, type SitioCompartible } from '../logica/formatoCompartir';

export class ServicioCompartir {
  constructor(private readonly compartidor: Compartidor) {}

  async compartirSitio(sitio: SitioCompartible): Promise<boolean> {
    return this.compartidor.compartir(mensajeDeSitio(sitio));
  }
}
