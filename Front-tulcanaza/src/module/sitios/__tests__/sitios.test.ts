import { armarConsulta } from '../servicios/servicioSitiosHttp';
import { camposADatos, esquemaSitio, sitioAFormulario } from '../utilidades/formularioSitio';

describe('armarConsulta', () => {
  it('arma query string con búsqueda, categoría y página > 1', () => {
    expect(armarConsulta({ texto: '  basílica  ', categoria: 'iglesia', pagina: 2 })).toBe(
      '?search=bas%C3%ADlica&categoria=iglesia&page=2',
    );
  });

  it('omite page=1 y filtros vacíos', () => {
    expect(armarConsulta({ texto: '  ', pagina: 1 })).toBe('');
  });
});

describe('formularioSitio', () => {
  const camposValidos = {
    nombre: 'Basílica del Voto Nacional',
    descripcion: 'Templo católico de estilo neogótico en Quito.',
    categoria: 'iglesia' as const,
    ubicacion: 'Sector San Juan',
    latitud: '-0.2148',
    longitud: '-78.5078',
  };

  it('valida datos correctos y los transforma a DatosSitio', () => {
    const parsed = esquemaSitio.parse(camposValidos);
    expect(camposADatos(parsed)).toEqual({
      nombre: 'Basílica del Voto Nacional',
      descripcion: 'Templo católico de estilo neogótico en Quito.',
      categoria: 'iglesia',
      ubicacion: 'Sector San Juan',
      coordenada: { latitud: -0.2148, longitud: -78.5078 },
    });
  });

  it('rechaza latitud fuera de [-90, 90]', () => {
    expect(esquemaSitio.safeParse({ ...camposValidos, latitud: '120' }).success).toBe(false);
  });

  it('convierte un Sitio a campos del formulario', () => {
    const form = sitioAFormulario({
      id: '123',
      nombre: 'Panecillo',
      descripcion: 'Mirador tradicional de Quito.',
      categoria: 'mirador',
      ubicacion: 'Centro Histórico',
      coordenada: { latitud: -0.2286, longitud: -78.5186 },
      foto: null,
    });
    expect(form.latitud).toBe('-0.2286');
    expect(form.ubicacion).toBe('Centro Histórico');
  });
});
