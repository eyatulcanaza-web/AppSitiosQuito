import { esquemaLogin, esquemaRegistro } from '../esquemas';

describe('esquemaLogin', () => {
  it('acepta usuario y contraseña válidos', () => {
    const res = esquemaLogin.safeParse({ username: ' ana ', password: '123' });
    expect(res.success).toBe(true);
    if (res.success) expect(res.data.username).toBe('ana');
  });

  it('rechaza campos vacíos', () => {
    expect(esquemaLogin.safeParse({ username: ' ', password: '' }).success).toBe(false);
  });
});

describe('esquemaRegistro', () => {
  const base = {
    username: 'ana_quito',
    email: 'ana@correo.ec',
    password: 'Clave-Segura-9',
    confirmar: 'Clave-Segura-9',
  };

  it('acepta datos válidos', () => {
    expect(esquemaRegistro.safeParse(base).success).toBe(true);
  });

  it('rechaza contraseñas distintas asignando error a confirmar', () => {
    const res = esquemaRegistro.safeParse({ ...base, confirmar: 'otra-clave-9' });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.issues[0].path).toEqual(['confirmar']);
    }
  });

  it('rechaza correo inválido', () => {
    expect(esquemaRegistro.safeParse({ ...base, email: 'no-es-correo' }).success).toBe(false);
  });
});
