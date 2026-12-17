import { Stack } from 'expo-router';
import { useSesion } from '@/module/cuentas/SesionProvider';
import { BloqueoBiometrico } from '@/module/perifericos/componentes/BloqueoBiometrico';

export default function LayoutProtegido() {
  const { cerrarSesion } = useSesion();

  return (
    <BloqueoBiometrico alSalir={() => void cerrarSesion()}>
      <Stack screenOptions={{ headerShown: false }} />
    </BloqueoBiometrico>
  );
}
