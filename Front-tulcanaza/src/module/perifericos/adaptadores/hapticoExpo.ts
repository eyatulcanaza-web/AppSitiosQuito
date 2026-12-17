import * as Haptics from 'expo-haptics';
import type { ProveedorHaptico } from '../contratos';

export class HapticoExpo implements ProveedorHaptico {
  async toque(): Promise<void> {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // En web o dispositivos sin motor háptico se ignora sin romper la app.
    }
  }

  async exito(): Promise<void> {
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // Ignorado en dispositivos sin soporte háptico.
    }
  }

  async error(): Promise<void> {
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch {
      // Ignorado en dispositivos sin soporte háptico.
    }
  }
}
