import { ErrorPeriferico } from '../contratos/errores';
import type { FotoElegida, ProveedorFotos } from '../contratos';
import { validarFoto } from '../logica/validarFoto';

export type OrigenFoto = 'camara' | 'galeria';

export class ServicioFotos {
  constructor(private readonly proveedor: ProveedorFotos) {}

  async elegir(origen: OrigenFoto): Promise<FotoElegida | null> {
    if (origen === 'camara') {
      const permiso = await this.proveedor.pedirPermisoCamara();
      if (permiso === 'bloqueado') {
        throw new ErrorPeriferico(
          'El permiso de la cámara está bloqueado. Actívalo en los Ajustes del teléfono.',
          true,
        );
      }
      if (permiso === 'denegado') {
        throw new ErrorPeriferico('Necesitamos el permiso de la cámara para tomar la foto.');
      }
    }

    const foto =
      origen === 'camara'
        ? await this.proveedor.tomarFoto()
        : await this.proveedor.elegirDeGaleria();

    if (!foto) return null;

    const problema = validarFoto(foto);
    if (problema) throw new ErrorPeriferico(problema);
    return foto;
  }
}
