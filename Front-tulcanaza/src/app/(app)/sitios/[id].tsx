import { useLocalSearchParams } from 'expo-router';
import { PantallaFormularioSitio } from '@/module/sitios/pantallas/PantallaFormularioSitio';

export default function RutaEditarSitio() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PantallaFormularioSitio id={id} />;
}
