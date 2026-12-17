import { router } from 'expo-router';
import { Controller } from 'react-hook-form';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Boton } from '@/module/compartido/componentes/Boton';
import { CampoTexto } from '@/module/compartido/componentes/CampoTexto';
import { PanelFoto } from '@/module/perifericos/componentes/PanelFoto';
import { haptico, servicioNotificaciones } from '@/module/perifericos/contenedor';
import { useUbicacion } from '@/module/perifericos/hooks/useUbicacion';
import { enlaceDeSitio } from '@/module/perifericos/logica/interpretarCodigo';
import { useFormularioSitio } from '../hooks/useFormularioSitio';
import { CATEGORIAS, type CategoriaSitio } from '../sitios';

interface Props {
  id?: string;
}

export function PantallaFormularioSitio({ id }: Props) {
  const {
    control,
    setValue,
    formState: { errors, isDirty, isSubmitting },
    error,
    cargando,
    listo,
    guardar,
    fotoPendiente,
    setFotoPendiente,
    fotoActual,
    hayFotoNueva,
  } = useFormularioSitio(id, {
    alGuardar: (sitio, esNuevo) => {
      void haptico.exito();
      void servicioNotificaciones.notificar(
        esNuevo ? 'Sitio creado' : 'Sitio actualizado',
        sitio.nombre,
      );
      if (router.canGoBack()) router.back();
      else router.replace('/sitios');
    },
  });

  const gps = useUbicacion();

  const usarUbicacion = async () => {
    const punto = await gps.obtener();
    if (!punto) return;
    void haptico.toque();
    setValue('latitud', String(punto.latitud), { shouldDirty: true, shouldValidate: true });
    setValue('longitud', String(punto.longitud), { shouldDirty: true, shouldValidate: true });
  };

  if (cargando) {
    return (
      <View style={estilos.centro}>
        <ActivityIndicator size="large" color="#1D4ED8" />
      </View>
    );
  }

  return (
    <SafeAreaView style={estilos.pantalla} edges={['top']}>
      <View style={estilos.barra}>
        <Text style={estilos.titulo}>{id ? 'Editar sitio' : 'Nuevo sitio'}</Text>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/sitios'))}
        >
          <Text style={estilos.cancelar}>Cancelar</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        {error ? <Text style={estilos.errorCaja}>{error}</Text> : null}

        {id ? (
          <View style={estilos.qrInfo}>
            <Text style={estilos.qrTitulo}>Enlace para código QR:</Text>
            <Text selectable style={estilos.qrTexto}>
              {enlaceDeSitio(id)}
            </Text>
          </View>
        ) : null}

        <Controller
          control={control}
          name="nombre"
          render={({ field: { onChange, onBlur, value } }) => (
            <CampoTexto
              etiqueta="Nombre"
              placeholder="Ej. Basílica del Voto Nacional"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.nombre?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="descripcion"
          render={({ field: { onChange, onBlur, value } }) => (
            <CampoTexto
              etiqueta="Descripción"
              placeholder="Describe el sitio (mínimo 10 caracteres)"
              multiline
              numberOfLines={3}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.descripcion?.message}
            />
          )}
        />

        <View style={estilos.grupo}>
          <Text style={estilos.etiqueta}>Categoría</Text>
          <Controller
            control={control}
            name="categoria"
            render={({ field: { onChange, value } }) => (
              <View style={estilos.categorias}>
                {CATEGORIAS.map((cat) => {
                  const activa = value === cat.valor;
                  return (
                    <Pressable
                      key={cat.valor}
                      onPress={() => onChange(cat.valor as CategoriaSitio)}
                      style={[estilos.chip, activa ? estilos.chipActivo : undefined]}
                    >
                      <Text style={[estilos.chipTexto, activa ? estilos.chipTextoActivo : undefined]}>
                        {cat.etiqueta}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          />
          {errors.categoria?.message ? (
            <Text style={estilos.errorCampo}>{errors.categoria.message}</Text>
          ) : null}
        </View>

        <Controller
          control={control}
          name="ubicacion"
          render={({ field: { onChange, onBlur, value } }) => (
            <CampoTexto
              etiqueta="Ubicación / Sector (opcional)"
              placeholder="Ej. Sector San Juan, Centro Histórico"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.ubicacion?.message}
            />
          )}
        />

        <View style={estilos.gpsCaja}>
          <Boton
            titulo={gps.buscando ? 'Obteniendo GPS...' : 'Usar mi ubicación'}
            variante="secundario"
            deshabilitado={gps.buscando}
            alPresionar={() => void usarUbicacion()}
          />
          {gps.error ? <Text style={estilos.errorCampo}>{gps.error}</Text> : null}
          {gps.bloqueado ? (
            <Boton
              titulo="Abrir Ajustes"
              variante="secundario"
              alPresionar={() => void Linking.openSettings()}
            />
          ) : null}
        </View>

        <View style={estilos.filaCoords}>
          <View style={estilos.col}>
            <Controller
              control={control}
              name="latitud"
              render={({ field: { onChange, onBlur, value } }) => (
                <CampoTexto
                  etiqueta="Latitud"
                  placeholder="-0.2148"
                  keyboardType="numeric"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.latitud?.message}
                />
              )}
            />
          </View>
          <View style={estilos.col}>
            <Controller
              control={control}
              name="longitud"
              render={({ field: { onChange, onBlur, value } }) => (
                <CampoTexto
                  etiqueta="Longitud"
                  placeholder="-78.5078"
                  keyboardType="numeric"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.longitud?.message}
                />
              )}
            />
          </View>
        </View>

        <PanelFoto
          fotoPendiente={fotoPendiente}
          fotoActual={fotoActual}
          alElegir={setFotoPendiente}
        />

        <Boton
          titulo={isSubmitting ? 'Guardando...' : 'Guardar'}
          deshabilitado={!listo || isSubmitting || (!isDirty && !hayFotoNueva)}
          alPresionar={() => void guardar()}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: '#F9FAFB' },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  barra: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  titulo: { fontSize: 20, fontWeight: '700', color: '#111827' },
  cancelar: { fontSize: 15, fontWeight: '600', color: '#1D4ED8' },
  contenido: { padding: 16, gap: 14, paddingBottom: 40 },
  errorCaja: { backgroundColor: '#FEE2E2', color: '#B91C1C', padding: 12, borderRadius: 10 },
  qrInfo: { backgroundColor: '#EFF6FF', padding: 10, borderRadius: 10, gap: 2 },
  qrTitulo: { fontSize: 12, fontWeight: '700', color: '#1E40AF' },
  qrTexto: { fontSize: 12, color: '#1D4ED8' },
  grupo: { gap: 6 },
  etiqueta: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  categorias: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#E5E7EB' },
  chipActivo: { backgroundColor: '#1D4ED8' },
  chipTexto: { fontSize: 13, fontWeight: '600', color: '#374151' },
  chipTextoActivo: { color: '#FFFFFF' },
  gpsCaja: { gap: 6 },
  filaCoords: { flexDirection: 'row', gap: 10 },
  col: { flex: 1 },
  errorCampo: { fontSize: 13, color: '#DC2626' },
});
