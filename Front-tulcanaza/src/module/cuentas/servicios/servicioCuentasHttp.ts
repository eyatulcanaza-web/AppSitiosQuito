import { peticion } from '@/module/compartido/api/clienteHttp';
import type { Tokens } from '../tokens';

export interface DatosRegistro {
  username: string;
  email: string;
  password: string;
}

export interface UsuarioPublico {
  id: number;
  username: string;
  email: string;
}

export const servicioCuentasHttp = {
  iniciarSesion: (username: string, password: string) =>
    peticion<Tokens>('/auth/token/', {
      metodo: 'POST',
      cuerpo: { username, password },
      publica: true,
    }),

  registrar: (datos: DatosRegistro) =>
    peticion<UsuarioPublico>('/auth/registro/', {
      metodo: 'POST',
      cuerpo: datos,
      publica: true,
    }),

  refrescarToken: (refresh: string) =>
    peticion<Tokens>('/auth/token/refrescar/', {
      metodo: 'POST',
      cuerpo: { refresh },
      publica: true,
    }),
};
