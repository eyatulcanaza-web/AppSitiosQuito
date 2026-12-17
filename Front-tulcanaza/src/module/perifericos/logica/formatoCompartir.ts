import type { MensajeCompartido } from '../contratos';

export interface SitioCompartible {
  nombre: string;
  descripcion: string;
  categoria: string;
  ubicacion?: string;
  coordenada: { latitud: number; longitud: number };
}

export function mensajeDeSitio(sitio: SitioCompartible): MensajeCompartido {
  const { latitud, longitud } = sitio.coordenada;
  const enlaceMapa = `https://www.google.com/maps?q=${latitud},${longitud}`;
  const partes = [sitio.descripcion];
  if (sitio.ubicacion?.trim()) {
    partes.push(`Ubicación: ${sitio.ubicacion.trim()}`);
  }
  partes.push(`Ver en mapa: ${enlaceMapa}`);
  return {
    titulo: sitio.nombre,
    texto: `${sitio.nombre}\n${partes.join('\n')}`,
  };
}
