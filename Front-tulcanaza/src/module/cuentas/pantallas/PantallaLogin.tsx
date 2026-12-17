import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Boton } from '@/module/compartido/componentes/Boton';
import { CampoTexto } from '@/module/compartido/componentes/CampoTexto';
import { aplicarErrorServidor } from '@/module/compartido/utilidades/errores';
import { esquemaLogin, type CamposLogin } from '../esquemas';
import { useSesion } from '../SesionProvider';

export function PantallaLogin() {
  const { iniciarSesion } = useSesion();
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CamposLogin>({
    resolver: zodResolver(esquemaLogin),
    defaultValues: { username: '', password: '' },
  });

  const alEnviar = handleSubmit(async (datos) => {
    setErrorGeneral(null);
    try {
      await iniciarSesion(datos.username, datos.password);
    } catch (fallo) {
      setErrorGeneral(aplicarErrorServidor(fallo, setError, ['username', 'password']));
    }
  });

  return (
    <KeyboardAvoidingView
      style={estilos.pantalla}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        <Text style={estilos.titulo}>SitiosQuito</Text>
        <Text style={estilos.subtitulo}>Inicia sesión para ver y gestionar tus sitios</Text>

        {errorGeneral ? <Text style={estilos.errorCaja}>{errorGeneral}</Text> : null}

        <Controller
          control={control}
          name="username"
          render={({ field: { onChange, onBlur, value } }) => (
            <CampoTexto
              etiqueta="Usuario"
              placeholder="tu_usuario"
              autoCapitalize="none"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.username?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <CampoTexto
              etiqueta="Contraseña"
              placeholder="********"
              secureTextEntry
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.password?.message}
            />
          )}
        />

        <Boton
          titulo={isSubmitting ? 'Entrando...' : 'Entrar'}
          alPresionar={() => void alEnviar()}
          deshabilitado={isSubmitting}
        />

        <View style={estilos.pie}>
          <Text style={estilos.pieTexto}>¿No tienes cuenta? </Text>
          <Link href="/registro" style={estilos.enlace}>
            Regístrate aquí
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: '#F9FAFB' },
  contenido: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 16 },
  titulo: { fontSize: 28, fontWeight: '700', color: '#111827', textAlign: 'center' },
  subtitulo: { fontSize: 14, color: '#6B7280', textAlign: 'center', marginBottom: 8 },
  errorCaja: {
    backgroundColor: '#FEE2E2',
    color: '#B91C1C',
    padding: 12,
    borderRadius: 10,
    fontSize: 14,
  },
  pie: { flexDirection: 'row', justifyContent: 'center', marginTop: 8 },
  pieTexto: { color: '#6B7280', fontSize: 14 },
  enlace: { color: '#1D4ED8', fontWeight: '600', fontSize: 14 },
});
