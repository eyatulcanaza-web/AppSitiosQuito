/** Pruebas de la LÓGICA PURA de periféricos (no usa cámara, GPS ni red). */
import { crearDetectorSacudida, magnitud } from '../logica/detectorSacudida';
import { mensajeDeSitio } from '../logica/formatoCompartir';
import { enlaceDeSitio, interpretarCodigo } from '../logica/interpretarCodigo';
import { FOTO_MAX_BYTES, validarFoto } from '../logica/validarFoto';

const ID = '3f2b8c1e-5a4d-4e6f-9a1b-0c2d3e4f5a6b';

describe('interpretarCodigo', () => {
  it('reconoce el enlace de un sitio (crudtulcanaza:// y rutapatrimonial://)', () => {
    expect(interpretarCodigo(`crudtulcanaza://sitio/${ID}`)).toEqual({ tipo: 'sitio', id: ID });
    expect(interpretarCodigo(`rutapatrimonial://sitio/${ID}`)).toEqual({ tipo: 'sitio', id: ID });
  });

  it('acepta un UUID suelto y lo normaliza a minúsculas', () => {
    expect(interpretarCodigo(` ${ID.toUpperCase()} `)).toEqual({ tipo: 'sitio', id: ID });
  });

  it('un código de barras se usa como búsqueda', () => {
    expect(interpretarCodigo('7861001234567')).toEqual({ tipo: 'busqueda', texto: '7861001234567' });
  });

  it('un enlace con id inválido NO abre un sitio', () => {
    expect(interpretarCodigo('crudtulcanaza://sitio/123').tipo).toBe('busqueda');
  });

  it('texto vacío no hace nada', () => {
    expect(interpretarCodigo('   ')).toEqual({ tipo: 'vacio' });
  });

  it('enlaceDeSitio e interpretarCodigo son inversos', () => {
    expect(interpretarCodigo(enlaceDeSitio(ID))).toEqual({ tipo: 'sitio', id: ID });
  });
});

describe('detector de sacudida', () => {
  it('en reposo (1 g) no hay sacudida', () => {
    expect(magnitud({ x: 0, y: 0, z: 1 })).toBeCloseTo(1);
    expect(crearDetectorSacudida()({ x: 0, y: 0, z: 1 })).toBe(false);
  });

  it('detecta una sacudida fuerte', () => {
    expect(crearDetectorSacudida()({ x: 2, y: 1.5, z: 1 })).toBe(true);
  });

  it('ignora sacudidas durante el enfriamiento y vuelve a detectar después', () => {
    let reloj = 0;
    const hubo = crearDetectorSacudida({ ahora: () => reloj, enfriamientoMs: 1000 });
    const fuerte = { x: 3, y: 0, z: 0 };

    expect(hubo(fuerte)).toBe(true);
    reloj = 500;
    expect(hubo(fuerte)).toBe(false);
    reloj = 1500;
    expect(hubo(fuerte)).toBe(true);
  });
});

describe('validarFoto', () => {
  const foto = { uri: 'file://a.jpg', nombre: 'a.jpg', tipo: 'image/jpeg', bytes: 1000 };

  it('acepta JPG pequeño', () => expect(validarFoto(foto)).toBeNull());
  it('rechaza GIF', () => expect(validarFoto({ ...foto, tipo: 'image/gif' })).toMatch(/JPG o PNG/));
  it('rechaza fotos de más de 2 MB', () => {
    expect(validarFoto({ ...foto, bytes: FOTO_MAX_BYTES + 1 })).toMatch(/2 MB/);
  });
  it('si el sistema no informa el peso, no la rechaza', () => {
    expect(validarFoto({ ...foto, bytes: undefined })).toBeNull();
  });
});

describe('mensajeDeSitio', () => {
  it('incluye nombre, descripción y enlace al mapa', () => {
    const mensaje = mensajeDeSitio({
      nombre: 'Plaza Grande',
      descripcion: 'Centro histórico',
      categoria: 'plaza',
      coordenada: { latitud: -0.22, longitud: -78.51 },
    });
    expect(mensaje.titulo).toBe('Plaza Grande');
    expect(mensaje.texto).toContain('https://www.google.com/maps?q=-0.22,-78.51');
    expect(mensaje.texto).toContain('Centro histórico');
  });
});
