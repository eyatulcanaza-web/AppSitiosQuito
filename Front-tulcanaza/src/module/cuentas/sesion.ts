import { GestorSesion } from './gestorSesion';
import { servicioCuentasHttp } from './servicios/servicioCuentasHttp';
import { almacenTokensSeguro } from './tokens';

/** Raíz de composición del gestor de sesión. */
export const gestorSesion = new GestorSesion(
  almacenTokensSeguro,
  servicioCuentasHttp.refrescarToken,
);
