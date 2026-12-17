import { Pressable, StyleSheet, Text } from 'react-native';

interface Props {
  titulo: string;
  alPresionar: () => void;
  deshabilitado?: boolean;
  peligro?: boolean;
  variante?: 'primario' | 'secundario';
}

export function Boton({
  titulo,
  alPresionar,
  deshabilitado = false,
  peligro = false,
  variante = 'primario',
}: Props) {
  const fondo = peligro
    ? '#DC2626'
    : variante === 'secundario'
      ? '#E5E7EB'
      : '#1D4ED8';
  const colorTexto = variante === 'secundario' && !peligro ? '#111827' : '#FFFFFF';

  return (
    <Pressable
      onPress={alPresionar}
      disabled={deshabilitado}
      style={({ pressed }) => [
        estilos.boton,
        { backgroundColor: fondo, opacity: deshabilitado ? 0.5 : pressed ? 0.85 : 1 },
      ]}
    >
      <Text style={[estilos.texto, { color: colorTexto }]}>{titulo}</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  boton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texto: {
    fontSize: 15,
    fontWeight: '600',
  },
});
