import * as ImagePicker from 'expo-image-picker';
import type { EstadoPermiso, FotoElegida, ProveedorFotos } from '../contratos';

const OPCIONES: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  quality: 0.7,
  allowsEditing: true,
};

function aFoto(resultado: ImagePicker.ImagePickerResult): FotoElegida | null {
  if (resultado.canceled || resultado.assets.length === 0) return null;
  const archivo = resultado.assets[0];
  return {
    uri: archivo.uri,
    nombre: archivo.fileName ?? 'foto.jpg',
    tipo: archivo.mimeType ?? 'image/jpeg',
    bytes: archivo.fileSize,
  };
}

export class FotosExpo implements ProveedorFotos {
  async pedirPermisoCamara(): Promise<EstadoPermiso> {
    const respuesta = await ImagePicker.requestCameraPermissionsAsync();
    if (respuesta.granted) return 'concedido';
    return respuesta.canAskAgain ? 'denegado' : 'bloqueado';
  }

  async tomarFoto(): Promise<FotoElegida | null> {
    return aFoto(await ImagePicker.launchCameraAsync(OPCIONES));
  }

  async elegirDeGaleria(): Promise<FotoElegida | null> {
    return aFoto(await ImagePicker.launchImageLibraryAsync(OPCIONES));
  }
}
