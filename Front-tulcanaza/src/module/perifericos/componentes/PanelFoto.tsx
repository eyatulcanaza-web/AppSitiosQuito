import { useState } from 'react';
import { Image, Linking, StyleSheet, Text, View } from 'react-native';
import { Boton } from '@/module/compartido/componentes/Boton';
import { servicioFotos, type ServicioFotosContrato } from '../contenedor';
import type { FotoElegida } from '../contratos';
import { ErrorPeriferico } from '../contratos/errores';
import type { OrigenFoto } from '../servicios/servicioFotos';

interface Props {
  fotoPendiente: FotoElegida | null;
  fotoActual: string | null;
  alElegir: (foto: FotoElegida | null) => void;
  servicio?: ServicioFotosContrato;
}

export function PanelFoto({
  fotoPendiente,
  fotoActual,
  alElegir,
  servicio = servicioFotos,
}: Props) {
  const [error, setError] = useState<string | null>(null);
  const [bloqueado, setBloqueado] = useState(false);

  const seleccionar = async (origen: OrigenFoto) => {
    setError(null);
    setBloqueado(false);
    try {
      const elegida = await servicio.elegir(origen);
      if (elegida) alElegir(elegida);
    } catch (fallo) {
      setError((fallo as Error).message);
      setBloqueado(fallo instanceof ErrorPeriferico && fallo.bloqueado);
    }
  };

  const uriPreview = fotoPendiente?.uri ?? fotoActual;

  return (
    <View style={estilos.contenedor}>
      <Text style={estilos.etiqueta}>Foto del sitio (JPG/PNG, máx. 2 MB)</Text>
      {uriPreview ? (
        <Image source={{ uri: uriPreview }} style={estilos.preview} resizeMode="cover" />
      ) : (
        <View style={estilos.vacio}>
          <Text style={estilos.vacioTexto}>Sin foto seleccionada</Text>
        </View>
      )}
      <View style={estilos.fila}>
        <View style={estilos.col}>
          <Boton titulo="Cámara" variante="secundario" alPresionar={() => void seleccionar('camara')} />
        </View>
        <View style={estilos.col}>
          <Boton titulo="Galería" variante="secundario" alPresionar={() => void seleccionar('galeria')} />
        </View>
      </View>
      {error ? <Text style={estilos.error}>{error}</Text> : null}
      {bloqueado ? (
        <Boton
          titulo="Abrir Ajustes"
          variante="secundario"
          alPresionar={() => void Linking.openSettings()}
        />
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { gap: 8 },
  etiqueta: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  preview: { width: '100%', height: 180, borderRadius: 10, backgroundColor: '#E5E7EB' },
  vacio: {
    width: '100%',
    height: 110,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  vacioTexto: { color: '#9CA3AF', fontSize: 13 },
  fila: { flexDirection: 'row', gap: 10 },
  col: { flex: 1 },
  error: { color: '#DC2626', fontSize: 13 },
});
