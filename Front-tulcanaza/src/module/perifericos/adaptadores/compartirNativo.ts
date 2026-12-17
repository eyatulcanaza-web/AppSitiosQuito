import { Share } from 'react-native';
import type { Compartidor, MensajeCompartido } from '../contratos';

export class CompartirNativo implements Compartidor {
  async compartir(mensaje: MensajeCompartido): Promise<boolean> {
    const resultado = await Share.share({
      title: mensaje.titulo,
      message: mensaje.texto,
    });
    return resultado.action !== Share.dismissedAction;
  }
}
