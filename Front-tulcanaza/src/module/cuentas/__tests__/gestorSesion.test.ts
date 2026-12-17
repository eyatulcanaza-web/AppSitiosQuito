import { GestorSesion } from '../gestorSesion';
import type { AlmacenTokens, Tokens } from '../tokens';

function crearAlmacenMemoria(inicial: Tokens | null = null): AlmacenTokens {
  let guardado = inicial;
  return {
    leer: async () => guardado,
    guardar: async (t) => {
      guardado = t;
    },
    borrar: async () => {
      guardado = null;
    },
  };
}

describe('GestorSesion', () => {
  it('restaura sesión guardada y la borra al cerrar', async () => {
    const gestor = new GestorSesion(
      crearAlmacenMemoria({ access: 'a1', refresh: 'r1' }),
      jest.fn(),
    );
    expect(await gestor.restaurar()).toBe(true);
    expect(gestor.obtenerAcceso()).toBe('a1');

    await gestor.cerrar();
    expect(gestor.obtenerAcceso()).toBeNull();
  });

  it('renovar usa single-flight ante llamadas simultáneas', async () => {
    let resolver!: (t: Tokens) => void;
    const renovarRemoto = jest.fn(
      () =>
        new Promise<Tokens>((r) => {
          resolver = r;
        }),
    );

    const gestor = new GestorSesion(crearAlmacenMemoria(), renovarRemoto);
    await gestor.iniciar({ access: 'viejo', refresh: 'r1' });

    const p1 = gestor.renovar();
    const p2 = gestor.renovar();
    const p3 = gestor.renovar();

    expect(renovarRemoto).toHaveBeenCalledTimes(1);
    resolver({ access: 'nuevo', refresh: 'r2' });

    expect(await Promise.all([p1, p2, p3])).toEqual([true, true, true]);
    expect(gestor.obtenerAcceso()).toBe('nuevo');
  });

  it('devuelve false si falla la renovación remota', async () => {
    const gestor = new GestorSesion(
      crearAlmacenMemoria(),
      jest.fn().mockRejectedValue(new Error('401')),
    );
    await gestor.iniciar({ access: 'viejo', refresh: 'r1' });
    expect(await gestor.renovar()).toBe(false);
  });
});
