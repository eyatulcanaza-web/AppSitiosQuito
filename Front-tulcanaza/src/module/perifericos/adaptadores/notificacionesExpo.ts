import { Platform } from 'react-native';
import type { AvisoLocal, ProveedorNotificaciones } from '../contratos';

type ModuloNotificaciones = typeof import('expo-notifications');

let moduloCache: ModuloNotificaciones | null | undefined;
let handlerConfigurado = false;

/**
 * Carga diferida de expo-notifications:
 * En algunas versiones de Expo Go Android falta el módulo nativo ExpoTopicSubscriptionModule;
 * al cargarlo de forma perezosa y segura, la app funciona en Expo Go sin cerrarse y en el APK
 * compilado activa las notificaciones locales normalmente.
 */
function obtenerNotificaciones(): ModuloNotificaciones | null {
  if (Platform.OS === 'web') return null;
  if (moduloCache !== undefined) return moduloCache;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('expo-notifications') as ModuloNotificaciones;
    if (!handlerConfigurado) {
      mod.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: false,
          shouldSetBadge: false,
        }),
      });
      handlerConfigurado = true;
    }
    moduloCache = mod;
    return mod;
  } catch {
    moduloCache = null;
    return null;
  }
}

export class NotificacionesExpo implements ProveedorNotificaciones {
  async pedirPermiso(): Promise<boolean> {
    const Notifications = obtenerNotificaciones();
    if (!Notifications) return false;

    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('general', {
          name: 'Avisos generales',
          importance: Notifications.AndroidImportance.DEFAULT,
        });
      }
      const actual = await Notifications.getPermissionsAsync();
      if (actual.granted) return true;
      return (await Notifications.requestPermissionsAsync()).granted;
    } catch {
      moduloCache = null;
      return false;
    }
  }

  async programar({ titulo, cuerpo, segundos }: AvisoLocal): Promise<void> {
    const Notifications = obtenerNotificaciones();
    if (!Notifications) return;

    try {
      await Notifications.scheduleNotificationAsync({
        content: { title: titulo, body: cuerpo },
        trigger:
          segundos > 0
            ? {
                type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
                seconds: segundos,
                channelId: 'general',
              }
            : null,
      });
    } catch {
      moduloCache = null;
    }
  }
}