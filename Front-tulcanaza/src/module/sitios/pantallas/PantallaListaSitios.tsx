import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Boton } from '@/module/compartido/componentes/Boton';
import { useSesion } from '@/module/cuentas/SesionProvider';
import { haptico } from '@/module/perifericos/contenedor';
import { useSacudida } from '@/module/perifericos/hooks/useSacudida';
import { TarjetaSitio } from '../componentes/TarjetaSitio';
import { useSitios } from '../hooks/useSitios';
import { CATEGORIAS, type CategoriaSitio } from '../sitios';

export function PantallaListaSitios() {
  const { cerrarSesion } = useSesion();
  const { buscar } = useLocalSearchParams<{ buscar?: string }>();
  const {
    sitios,
    cargando,
    cargandoMas,
    error,
    texto,
    setTexto,
    categoria,
    setCategoria,
    recargar,
    cargarMas,
    eliminar,
  } = useSitios();

  const [enfocada, setEnfocada] = useState(true);
  const primeraVez = useRef(true);

  useEffect(() => {
    if (typeof buscar === 'string' && buscar.trim()) {
      setTexto(buscar);
    }
  }, [buscar, setTexto]);

  useFocusEffect(
    useCallback(() => {
      setEnfocada(true);
      if (primeraVez.current) {
        primeraVez.current = false;
      } else {
        void recargar();
      }
      return () => setEnfocada(false);
    }, [recargar]),
  );

  useSacudida(() => {
    void haptico.toque();
    void recargar();
  }, enfocada);

  return (
    <SafeAreaView style={estilos.pantalla} edges={['top']}>
      <View style={estilos.barraSuperior}>
        <Text style={estilos.titulo}>SitiosQuito</Text>
        <Pressable onPress={() => void cerrarSesion()} style={estilos.btnSalir}>
          <Text style={estilos.btnSalirTexto}>Salir</Text>
        </Pressable>
      </View>

      <View style={estilos.controles}>
        <TextInput
          style={estilos.buscador}
          placeholder="Buscar por nombre, descripción o ubicación..."
          placeholderTextColor="#9CA3AF"
          value={texto}
          onChangeText={setTexto}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.filtros}>
          <Pressable
            onPress={() => setCategoria('')}
            style={[estilos.chip, categoria === '' ? estilos.chipActivo : undefined]}
          >
            <Text style={[estilos.chipTexto, categoria === '' ? estilos.chipTextoActivo : undefined]}>
              Todas
            </Text>
          </Pressable>
          {CATEGORIAS.map((item) => {
            const activa = categoria === item.valor;
            return (
              <Pressable
                key={item.valor}
                onPress={() => setCategoria(item.valor as CategoriaSitio)}
                style={[estilos.chip, activa ? estilos.chipActivo : undefined]}
              >
                <Text style={[estilos.chipTexto, activa ? estilos.chipTextoActivo : undefined]}>
                  {item.etiqueta}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={estilos.filaBotones}>
          <View style={estilos.col}>
            <Boton titulo="+ Nuevo sitio" alPresionar={() => router.push('/sitios/nuevo')} />
          </View>
          <View style={estilos.col}>
            <Boton
              titulo="Escanear QR / barras"
              variante="secundario"
              alPresionar={() => router.push('/sitios/escaner')}
            />
          </View>
        </View>
      </View>

      {error ? (
        <View style={estilos.errorCaja}>
          <Text style={estilos.errorTexto}>{error}</Text>
          <Boton titulo="Reintentar" alPresionar={() => void recargar()} />
        </View>
      ) : null}

      {cargando ? (
        <View style={estilos.centro}>
          <ActivityIndicator size="large" color="#1D4ED8" />
        </View>
      ) : (
        <FlatList
          data={sitios}
          keyExtractor={(item) => item.id}
          contentContainerStyle={estilos.lista}
          renderItem={({ item }) => (
            <TarjetaSitio
              sitio={item}
              alEditar={(id) => router.push({ pathname: '/sitios/[id]', params: { id } })}
              alEliminar={eliminar}
            />
          )}
          onEndReached={cargarMas}
          onEndReachedThreshold={0.3}
          ListFooterComponent={
            cargandoMas ? <ActivityIndicator style={{ marginVertical: 16 }} color="#1D4ED8" /> : undefined
          }
          ListEmptyComponent={
            <Text style={estilos.vacio}>
              No hay sitios registrados. Crea el primero o sacude para recargar.
            </Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: '#F9FAFB' },
  barraSuperior: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  titulo: { fontSize: 22, fontWeight: '700', color: '#111827' },
  btnSalir: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#FEE2E2', borderRadius: 8 },
  btnSalirTexto: { color: '#B91C1C', fontWeight: '600', fontSize: 13 },
  controles: { padding: 14, gap: 10 },
  buscador: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
  },
  filtros: { gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#E5E7EB',
  },
  chipActivo: { backgroundColor: '#1D4ED8' },
  chipTexto: { fontSize: 13, color: '#374151', fontWeight: '600' },
  chipTextoActivo: { color: '#FFFFFF' },
  filaBotones: { flexDirection: 'row', gap: 10 },
  col: { flex: 1 },
  errorCaja: { marginHorizontal: 14, marginBottom: 10, padding: 12, backgroundColor: '#FEE2E2', borderRadius: 10, gap: 8 },
  errorTexto: { color: '#B91C1C', fontSize: 13 },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  lista: { padding: 14, gap: 12 },
  vacio: { textAlign: 'center', color: '#6B7280', marginTop: 32, fontSize: 14 },
});
