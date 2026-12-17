import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router } from 'expo-router';
import { useRef } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { Boton } from '@/module/compartido/componentes/Boton';
import { haptico } from '../contenedor';
import { interpretarCodigo } from '../logica/interpretarCodigo';

const TIPOS = ['qr', 'ean13', 'ean8', 'upc_a', 'code128', 'code39'] as const;

export function PantallaEscaner() {
  const [permiso, pedirPermiso] = useCameraPermissions();
  const leido = useRef(false);

  const alEscanear = ({ data }: BarcodeScanningResult) => {
    if (leido.current) return;
    const codigo = interpretarCodigo(data);
    if (codigo.tipo === 'vacio') return;

    leido.current = true;
    void haptico.exito();

    if (codigo.tipo === 'sitio') {
      router.replace({ pathname: '/sitios/[id]', params: { id: codigo.id } });
    } else {
      router.replace({ pathname: '/sitios', params: { buscar: codigo.texto } });
    }
  };

  if (!permiso) return <View style={estilos.centro} />;

  if (!permiso.granted) {
    return (
      <View style={estilos.centro}>
        <View style={estilos.caja}>
          <Text style={estilos.aviso}>
            Necesitamos la cámara para escanear códigos QR y de barras.
          </Text>
          {permiso.canAskAgain ? (
            <Boton titulo="Permitir cámara" alPresionar={() => void pedirPermiso()} />
          ) : (
            <Boton titulo="Abrir Ajustes" alPresionar={() => void Linking.openSettings()} />
          )}
          <Boton
            titulo="Volver"
            variante="secundario"
            alPresionar={() => (router.canGoBack() ? router.back() : router.replace('/sitios'))}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={estilos.pantalla}>
      <CameraView
        style={estilos.camara}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: [...TIPOS] }}
        onBarcodeScanned={alEscanear}
      />
      <View style={estilos.pie}>
        <Text style={estilos.instruccion}>
          Apunta al código QR de un sitio o a un código de barras.
        </Text>
        <Boton
          titulo="Cancelar"
          variante="secundario"
          alPresionar={() => (router.canGoBack() ? router.back() : router.replace('/sitios'))}
        />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: '#000000' },
  camara: { flex: 1 },
  pie: { padding: 16, gap: 10, backgroundColor: '#FFFFFF' },
  instruccion: { fontSize: 13, color: '#4B5563', textAlign: 'center' },
  centro: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#F9FAFB' },
  caja: { gap: 12 },
  aviso: { fontSize: 15, color: '#1F2937', textAlign: 'center' },
});
