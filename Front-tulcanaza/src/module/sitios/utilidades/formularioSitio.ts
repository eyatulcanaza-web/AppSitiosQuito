import { z } from 'zod';
import type { DatosSitio, Sitio } from '../sitios';

const numeroEnRango = (min: number, max: number, etiqueta: string) =>
  z
    .string()
    .trim()
    .min(1, `Escribe la ${etiqueta}.`)
    .refine((valor) => !Number.isNaN(Number(valor)), `${etiqueta} debe ser un número.`)
    .refine(
      (valor) => Number(valor) >= min && Number(valor) <= max,
      `Debe estar entre ${min} y ${max}.`,
    );

export const esquemaSitio = z.object({
  nombre: z.string().trim().min(3, 'Mínimo 3 caracteres.').max(120, 'Máximo 120 caracteres.'),
  descripcion: z.string().trim().min(10, 'Mínimo 10 caracteres.'),
  categoria: z.enum(['iglesia', 'plaza', 'museo', 'mirador']),
  ubicacion: z.string().trim().max(255, 'Máximo 255 caracteres.'),
  latitud: numeroEnRango(-90, 90, 'latitud'),
  longitud: numeroEnRango(-180, 180, 'longitud'),
});

export type CamposFormulario = z.infer<typeof esquemaSitio>;

export const FORMULARIO_VACIO: CamposFormulario = {
  nombre: '',
  descripcion: '',
  categoria: 'iglesia',
  ubicacion: '',
  latitud: '',
  longitud: '',
};

export function sitioAFormulario(sitio: Sitio): CamposFormulario {
  return {
    nombre: sitio.nombre,
    descripcion: sitio.descripcion,
    categoria: sitio.categoria,
    ubicacion: sitio.ubicacion ?? '',
    latitud: String(sitio.coordenada.latitud),
    longitud: String(sitio.coordenada.longitud),
  };
}

export function camposADatos(campos: CamposFormulario): DatosSitio {
  return {
    nombre: campos.nombre.trim(),
    descripcion: campos.descripcion.trim(),
    categoria: campos.categoria,
    ubicacion: campos.ubicacion.trim(),
    coordenada: {
      latitud: Number(campos.latitud.trim()),
      longitud: Number(campos.longitud.trim()),
    },
  };
}
