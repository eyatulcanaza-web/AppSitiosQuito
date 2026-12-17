import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Boton } from '@/module/compartido/componentes/Boton';
import { CampoTexto } from '@/module/compartido/componentes/CampoTexto';
import { aplicarErrorServidor } from '@/module/compartido/utilidades/errores';
import { esquemaRegistro, type CamposRegistro } from '../esquemas';
import { useSesion } from '../SesionProvider';

export function PantallaRegistro() {
  const { registrar } = useSesion();
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CamposRegistro>({
    resolver: zodResolver(esquemaRegistro),
    defaultValues: { username: '', email: '', password: '', confirmar: '' },
  });

  const alEnviar = handleSubmit(async (datos) => {
    setErrorGeneral(null);
    try {
      await registrar({
        username: datos.username,
        email: datos.email,
        password: datos.password,
      });
    } catch (fallo) {
      setErrorGeneral(
        aplicarErrorServidor(fallo, setError, ['username', 'email', 'password']),
      );
    }
  });

  return (
    <KeyboardAvoidingView
      style={estilos.pantalla}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        <Text style={estilos.titulo}>Crear cuenta</Text>
        <Text style={estilos.subtitulo}>Registra tu usuario en SitiosQuito</Text>

        {errorGeneral ? <Text style={estilos.errorCaja}>{errorGeneral}</Text> : null}

        <Controller
          control={control}
          name="username"
          render={({ field: { onChange, onBlur, value } }) => (
            <CampoTexto
              etiqueta="Usuario"
              placeholder="ana"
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
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <CampoTexto
              etiqueta="Correo"
              placeholder="ana@correo.ec"
              keyboardType="email-address"
              autoCapitalize="none"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.email?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <CampoTexto
              etiqueta="Contraseña"
              placeholder="Mínimo 8 caracteres"
              secureTextEntry
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.password?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="confirmar"
          render={({ field: { onChange, onBlur, value } }) => (
            <CampoTexto
              etiqueta="Confirmar contraseña"
              placeholder="Repite la contraseña"
              secureTextEntry
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.confirmar?.message}
            />
          )}
        />

        <Boton
          titulo={isSubmitting ? 'Registrando...' : 'Registrarse'}
          alPresionar={() => void alEnviar()}
          deshabilitado={isSubmitting}
        />

        <View style={estilos.pie}>
          <Text style={estilos.pieTexto}>¿Ya tienes cuenta? </Text>
          <Link href="/login" style={estilos.enlace}>
            Inicia sesión
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: '#F9FAFB' },
  contenido: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 14 },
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
