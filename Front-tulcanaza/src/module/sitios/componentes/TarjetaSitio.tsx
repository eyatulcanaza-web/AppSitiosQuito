import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { servicioCompartir } from '@/module/perifericos/contenedor';
import type { Sitio } from '../sitios';

interface Props {
  sitio: Sitio;
  alEditar: (id: string) => void;
  alEliminar: (id: string) => Promise<void>;
}

export function TarjetaSitio({ sitio, alEditar, alEliminar }: Props) {
  const confirmarEliminacion = () => {
    Alert.alert('Eliminar sitio', `¿Seguro deseas eliminar "${sitio.nombre}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => void alEliminar(sitio.id),
      },
    ]);
  };

  return (
    <View style={estilos.tarjeta}>
      <View style={estilos.encabezado}>
        {sitio.foto ? (
          <Image source={{ uri: sitio.foto }} style={estilos.miniatura} />
        ) : (
          <View style={estilos.sinFoto}>
            <Text style={estilos.sinFotoTexto}>Sin foto</Text>
          </View>
        )}
        <View style={estilos.info}>
          <Text style={estilos.nombre}>{sitio.nombre}</Text>
          <Text style={estilos.categoria}>{sitio.categoria.toUpperCase()}</Text>
          {sitio.ubicacion ? <Text style={estilos.ubicacion}>{sitio.ubicacion}</Text> : null}
          <Text style={estilos.coords}>
            {sitio.coordenada.latitud.toFixed(4)}, {sitio.coordenada.longitud.toFixed(4)}
          </Text>
        </View>
      </View>

      <Text style={estilos.descripcion} numberOfLines={3}>
        {sitio.descripcion}
      </Text>

      <View style={estilos.acciones}>
        <Pressable style={estilos.btnSecundario} onPress={() => alEditar(sitio.id)}>
          <Text style={estilos.btnTexto}>Editar</Text>
        </Pressable>
        <Pressable
          style={estilos.btnSecundario}
          onPress={() => void servicioCompartir.compartirSitio(sitio)}
        >
          <Text style={estilos.btnTexto}>Compartir</Text>
        </Pressable>
        <Pressable style={estilos.btnPeligro} onPress={confirmarEliminacion}>
          <Text style={estilos.btnTextoBlanco}>Eliminar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  encabezado: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  miniatura: { width: 64, height: 64, borderRadius: 10, backgroundColor: '#E5E7EB' },
  sinFoto: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sinFotoTexto: { fontSize: 11, color: '#9CA3AF' },
  info: { flex: 1, gap: 2 },
  nombre: { fontSize: 16, fontWeight: '700', color: '#111827' },
  categoria: { fontSize: 11, fontWeight: '700', color: '#1D4ED8' },
  ubicacion: { fontSize: 12, color: '#4B5563' },
  coords: { fontSize: 12, color: '#6B7280' },
  descripcion: { fontSize: 14, color: '#374151' },
  acciones: { flexDirection: 'row', gap: 8, marginTop: 4 },
  btnSecundario: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnPeligro: {
    flex: 1,
    backgroundColor: '#DC2626',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnTexto: { color: '#1D4ED8', fontWeight: '600', fontSize: 13 },
  btnTextoBlanco: { color: '#FFFFFF', fontWeight: '600', fontSize: 13 },
});
