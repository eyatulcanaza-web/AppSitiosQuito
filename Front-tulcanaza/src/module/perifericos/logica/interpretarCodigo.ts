export type CodigoLeido =
  | { tipo: 'sitio'; id: string }
  | { tipo: 'busqueda'; texto: string }
  | { tipo: 'vacio' };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ENLACE_SITIO = /^(?:crudtulcanaza|rutapatrimonial):\/\/sitio\/([^/?#\s]+)\/?$/i;

export function interpretarCodigo(contenido: string): CodigoLeido {
  const texto = contenido.trim();
  if (!texto) return { tipo: 'vacio' };

  const enlace = ENLACE_SITIO.exec(texto);
  if (enlace && UUID.test(enlace[1])) {
    return { tipo: 'sitio', id: enlace[1].toLowerCase() };
  }

  if (UUID.test(texto)) {
    return { tipo: 'sitio', id: texto.toLowerCase() };
  }

  return { tipo: 'busqueda', texto };
}

export function enlaceDeSitio(id: string): string {
  return `crudtulcanaza://sitio/${id}`;
}
