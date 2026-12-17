import { configurarAutorizacion, ErrorApi, peticion } from '../api/clienteHttp';

describe('clienteHttp', () => {
  const fetchOriginal = global.fetch;

  afterEach(() => {
    configurarAutorizacion(null);
    global.fetch = fetchOriginal;
  });

  it('agrega Bearer token y devuelve JSON', async () => {
    configurarAutorizacion({
      obtenerAcceso: () => 'tok-123',
      renovar: async () => false,
      alSesionExpirada: jest.fn(),
    });
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ ok: true }),
    });
    global.fetch = mockFetch as unknown as typeof fetch;

    const res = await peticion<{ ok: boolean }>('/sitios/');
    expect(res).toEqual({ ok: true });
    expect(mockFetch.mock.calls[0][1].headers.Authorization).toBe('Bearer tok-123');
  });

  it('ante 401 renueva una vez y repite la petición', async () => {
    let token = 'vencido';
    const renovar = jest.fn(async () => {
      token = 'nuevo';
      return true;
    });
    configurarAutorizacion({
      obtenerAcceso: () => token,
      renovar,
      alSesionExpirada: jest.fn(),
    });

    const mockFetch = jest
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 401, text: async () => '{"detail":"exp"}' })
      .mockResolvedValueOnce({ ok: true, status: 200, text: async () => '{"count":0}' });
    global.fetch = mockFetch as unknown as typeof fetch;

    const res = await peticion<{ count: number }>('/sitios/');
    expect(res.count).toBe(0);
    expect(renovar).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(mockFetch.mock.calls[1][1].headers.Authorization).toBe('Bearer nuevo');
  });

  it('si falla la renovación llama a alSesionExpirada y lanza ErrorApi 401', async () => {
    const alSesionExpirada = jest.fn();
    configurarAutorizacion({
      obtenerAcceso: () => 'vencido',
      renovar: async () => false,
      alSesionExpirada,
    });
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      text: async () => '{"detail":"exp"}',
    }) as unknown as typeof fetch;

    await expect(peticion('/sitios/')).rejects.toMatchObject({ estado: 401 });
    expect(alSesionExpirada).toHaveBeenCalledTimes(1);
  });

  it('aplana errores de validación 400 por campo', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      text: async () => JSON.stringify({ nombre: ['Ya existe'], coordenada: { latitud: ['Rango'] } }),
    }) as unknown as typeof fetch;

    try {
      await peticion('/sitios/', { metodo: 'POST', publica: true });
      fail('Debió lanzar ErrorApi');
    } catch (e) {
      expect(e).toBeInstanceOf(ErrorApi);
      expect((e as ErrorApi).campos).toEqual({
        nombre: 'Ya existe',
        latitud: 'Rango',
      });
    }
  });
});
