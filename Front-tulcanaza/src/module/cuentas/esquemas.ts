import { z } from 'zod';

export const esquemaLogin = z.object({
  username: z.string().trim().min(1, 'Escribe tu usuario.'),
  password: z.string().min(1, 'Escribe tu contraseña.'),
});

export const esquemaRegistro = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, 'Mínimo 3 caracteres.')
      .max(150, 'Máximo 150 caracteres.')
      .regex(/^[\w.@+-]+$/, 'Solo letras, números y @ . + - _'),
    email: z.string().trim().min(1, 'Escribe tu correo.').email('Correo no válido.'),
    password: z.string().min(8, 'Mínimo 8 caracteres.'),
    confirmar: z.string().min(1, 'Repite la contraseña.'),
  })
  .refine((datos) => datos.password === datos.confirmar, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmar'],
  });

export type CamposLogin = z.infer<typeof esquemaLogin>;
export type CamposRegistro = z.infer<typeof esquemaRegistro>;
