import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { configurarAutorizacion } from '@/module/compartido/api/clienteHttp';
import type { GestorSesion } from './gestorSesion';
import { gestorSesion } from './sesion';
import { servicioCuentasHttp, type DatosRegistro } from './servicios/servicioCuentasHttp';

interface ValorSesion {
  cargando: boolean;
  autenticado: boolean;
  iniciarSesion(username: string, password: string): Promise<void>;
  registrar(datos: DatosRegistro): Promise<void>;
  cerrarSesion(): Promise<void>;
}

const Contexto = createContext<ValorSesion | null>(null);

export function SesionProvider({
  children,
  gestor = gestorSesion,
}: {
  children: ReactNode;
  gestor?: GestorSesion;
}) {
  const [cargando, setCargando] = useState(true);
  const [autenticado, setAutenticado] = useState(false);

  useEffect(() => {
    configurarAutorizacion({
      obtenerAcceso: () => gestor.obtenerAcceso(),
      renovar: () => gestor.renovar(),
      alSesionExpirada: () => void gestor.cerrar(),
    });
    const dejarDeEscuchar = gestor.suscribir(setAutenticado);
    gestor.restaurar().finally(() => setCargando(false));
    return () => {
      dejarDeEscuchar();
      configurarAutorizacion(null);
    };
  }, [gestor]);

  const valor = useMemo<ValorSesion>(
    () => ({
      cargando,
      autenticado,
      iniciarSesion: async (username, password) => {
        const tokens = await servicioCuentasHttp.iniciarSesion(username, password);
        await gestor.iniciar(tokens);
      },
      registrar: async (datos) => {
        await servicioCuentasHttp.registrar(datos);
        await gestor.iniciar(
          await servicioCuentasHttp.iniciarSesion(datos.username, datos.password),
        );
      },
      cerrarSesion: () => gestor.cerrar(),
    }),
    [cargando, autenticado, gestor],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useSesion(): ValorSesion {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('useSesion debe usarse dentro de <SesionProvider>.');
  return valor;
}
