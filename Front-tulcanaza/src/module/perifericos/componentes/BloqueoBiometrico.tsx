import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Boton } from '@/module/compartido/componentes/Boton';
import { servicioBiometria } from '../contenedor';
import type { ServicioBiometria } from '../servicios/servicioBiometria';

type Estado = 'verificando' | 'bloqueado' | 'abierto';

interface Props {
  children: ReactNode;
  alSalir: () => void;
  servicio?: Pick<ServicioBiometria, 'desbloquear'>;
}

export function BloqueoBiometrico({ children, alSalir, servicio = servicioBiometria }: Props) {
  const [estado, setEstado] = useState<Estado>('verificando');

  const verificar = useCallback(async () => {
    setEstado('verificando');
    const resultado = await servicio.desbloquear();
    setEstado(resultado === 'rechazado' ? 'bloqueado' : 'abierto');
  }, [servicio]);

  useEffect(() => {
    void verificar();
  }, [verificar]);

  if (estado === 'abierto') return <>{children}</>;

  return (
    <View style={estilos.pantalla}>
      {estado === 'verificando' ? (
        <ActivityIndicator size="large" color="#1D4ED8" />
      ) : (
        <View style={estilos.caja}>
          <Text style={estilos.titulo}>App bloqueada</Text>
          <Text style={estilos.subtitulo}>Confirma tu identidad para continuar.</Text>
          <Boton titulo="Reintentar" alPresionar={() => void verificar()} />
          <Boton titulo="Cerrar sesión" peligro alPresionar={alSalir} />
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F9FAFB',
  },
  caja: { gap: 12, alignItems: 'stretch', width: '100%', maxWidth: 360 },
  titulo: { fontSize: 22, fontWeight: '700', color: '#111827', textAlign: 'center' },
  subtitulo: { fontSize: 14, color: '#6B7280', textAlign: 'center', marginBottom: 8 },
});
