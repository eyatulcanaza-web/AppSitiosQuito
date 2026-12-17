import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

interface Props extends TextInputProps {
  etiqueta: string;
  error?: string;
}

export function CampoTexto({ etiqueta, error, style, ...props }: Props) {
  return (
    <View style={estilos.grupo}>
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      <TextInput
        placeholderTextColor="#9CA3AF"
        style={[estilos.entrada, error ? estilos.entradaError : undefined, style]}
        {...props}
      />
      {error ? <Text style={estilos.error}>{error}</Text> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  grupo: { gap: 4 },
  etiqueta: { fontSize: 14, fontWeight: '600', color: '#1F2937' },
  entrada: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    backgroundColor: '#FFFFFF',
    color: '#111827',
  },
  entradaError: { borderColor: '#DC2626' },
  error: { fontSize: 13, color: '#DC2626' },
});
