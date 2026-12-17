import * as Location from 'expo-location';
import type { EstadoPermiso, ProveedorUbicacion, PuntoGps } from '../contratos';

export class UbicacionExpo implements ProveedorUbicacion {
  async pedirPermiso(): Promise<EstadoPermiso> {
    const respuesta = await Location.requestForegroundPermissionsAsync();
    if (respuesta.granted) return 'concedido';
    return respuesta.canAskAgain ? 'denegado' : 'bloqueado';
  }

  async leerPosicion(): Promise<PuntoGps> {
    const posicion = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return { latitud: posicion.coords.latitude, longitud: posicion.coords.longitude };
  }
}
