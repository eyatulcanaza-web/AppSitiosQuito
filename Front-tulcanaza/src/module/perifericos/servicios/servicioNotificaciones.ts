import type { ProveedorNotificaciones } from '../contratos';

export class ServicioNotificaciones {
  constructor(private readonly proveedor: ProveedorNotificaciones) {}

  async notificar(titulo: string, cuerpo: string, segundos = 0): Promise<boolean> {
    try {
      const permitido = await this.proveedor.pedirPermiso();
      if (!permitido) return false;
      await this.proveedor.programar({ titulo, cuerpo, segundos });
      return true;
    } catch {
      return false;
    }
  }
}
