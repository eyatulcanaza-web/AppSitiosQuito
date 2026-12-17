import * as LocalAuthentication from 'expo-local-authentication';
import type { ProveedorBiometria } from '../contratos';

export class BiometriaExpo implements ProveedorBiometria {
  async disponible(): Promise<boolean> {
    try {
      const hardware = await LocalAuthentication.hasHardwareAsync();
      if (!hardware) return false;
      return await LocalAuthentication.isEnrolledAsync();
    } catch {
      return false;
    }
  }

  async autenticar(motivo: string): Promise<boolean> {
    try {
      const resultado = await LocalAuthentication.authenticateAsync({
        promptMessage: motivo,
        cancelLabel: 'Cancelar',
        fallbackLabel: 'Usar PIN del teléfono',
      });
      return resultado.success;
    } catch {
      return false;
    }
  }
}
