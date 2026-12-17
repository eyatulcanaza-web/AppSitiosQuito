/** Pruebas de servicios de periféricos con proveedores falsos (principios L y D). */
import { ErrorPeriferico } from '../contratos/errores';
import { ServicioBiometria } from '../servicios/servicioBiometria';
import { ServicioFotos } from '../servicios/servicioFotos';
import { ServicioMovimiento } from '../servicios/servicioMovimiento';
import { ServicioNotificaciones } from '../servicios/servicioNotificaciones';
import { ServicioUbicacion } from '../servicios/servicioUbicacion';

describe('ServicioUbicacion', () => {
  it('devuelve coordenadas cuando el permiso es concedido', async () => {
    const servicio = new ServicioUbicacion({
      pedirPermiso: async () => 'concedido',
      leerPosicion: async () => ({ latitud: -0.1807, longitud: -78.4678 }),
    });
    await expect(servicio.obtenerPosicionActual()).resolves.toEqual({
      latitud: -0.1807,
      longitud: -78.4678,
    });
  });

  it('lanza ErrorPeriferico bloqueado cuando el usuario marcó no volver a preguntar', async () => {
    const servicio = new ServicioUbicacion({
      pedirPermiso: async () => 'bloqueado',
      leerPosicion: jest.fn(),
    });
    await expect(servicio.obtenerPosicionActual()).rejects.toMatchObject({
      name: 'ErrorPeriferico',
      bloqueado: true,
    });
  });
});

describe('ServicioFotos', () => {
  it('rechaza foto inválida de la galería', async () => {
    const servicio = new ServicioFotos({
      pedirPermisoCamara: async () => 'concedido',
      tomarFoto: jest.fn(),
      elegirDeGaleria: async () => ({
        uri: 'file://a.gif',
        nombre: 'a.gif',
        tipo: 'image/gif',
        bytes: 100,
      }),
    });
    await expect(servicio.elegir('galeria')).rejects.toThrow(ErrorPeriferico);
  });
});

describe('ServicioBiometria', () => {
  it('omite bloqueo si el dispositivo no tiene biometría', async () => {
    const servicio = new ServicioBiometria({
      disponible: async () => false,
      autenticar: jest.fn(),
    });
    await expect(servicio.desbloquear()).resolves.toBe('omitido');
  });

  it('devuelve rechazado si falla la autenticación', async () => {
    const servicio = new ServicioBiometria({
      disponible: async () => true,
      autenticar: async () => false,
    });
    await expect(servicio.desbloquear()).resolves.toBe('rechazado');
  });
});

describe('ServicioNotificaciones', () => {
  it('devuelve false sin lanzar error si falla el proveedor', async () => {
    const servicio = new ServicioNotificaciones({
      pedirPermiso: async () => true,
      programar: async () => {
        throw new Error('fallo');
      },
    });
    await expect(servicio.notificar('Sitio creado', 'Plaza')).resolves.toBe(false);
  });
});

describe('ServicioMovimiento', () => {
  it('dispara la acción cuando la muestra supera el umbral', () => {
    const listeners: ((m: { x: number; y: number; z: number }) => void)[] = [];
    const detener = jest.fn();
    const servicio = new ServicioMovimiento({
      escuchar: (cb) => {
        listeners.push(cb);
        return detener;
      },
    });
    const accion = jest.fn();
    const quitar = servicio.alSacudir(accion);

    listeners[0]?.({ x: 0, y: 0, z: 1 });
    expect(accion).not.toHaveBeenCalled();

    listeners[0]?.({ x: 3, y: 0, z: 0 });
    expect(accion).toHaveBeenCalledTimes(1);

    quitar();
    expect(detener).toHaveBeenCalledTimes(1);
  });
});
