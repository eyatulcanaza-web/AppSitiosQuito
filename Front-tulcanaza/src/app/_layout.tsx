import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { SesionProvider, useSesion } from '@/module/cuentas/SesionProvider';

SplashScreen.preventAutoHideAsync();

function Rutas() {
  const { cargando, autenticado } = useSesion();

  useEffect(() => {
    if (!cargando) {
      void SplashScreen.hideAsync();
    }
  }, [cargando]);

  if (cargando) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={autenticado}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!autenticado}>
        <Stack.Screen name="login" />
        <Stack.Screen name="registro" />
      </Stack.Protected>
    </Stack>
  );
}

export default function LayoutRaiz() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <SesionProvider>
        <Rutas />
      </SesionProvider>
    </ThemeProvider>
  );
}
