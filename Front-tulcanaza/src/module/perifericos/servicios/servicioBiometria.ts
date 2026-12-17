import type { ProveedorBiometria } from '../contratos';

export type ResultadoBiometria = 'omitido' | 'autenticado' | 'rechazado';

export class ServicioBiometria {
  constructor(private readonly proveedor: ProveedorBiometria) {}

  async desbloquear(motivo = 'Confirma tu identidad para abrir SitiosQuito'): Promise<ResultadoBiometria> {
    const disponible = await this.proveedor.disponible();
    if (!disponible) return 'omitido';
    const ok = await this.proveedor.autenticar(motivo);
    return ok ? 'autenticado' : 'rechazado';
  }
}
