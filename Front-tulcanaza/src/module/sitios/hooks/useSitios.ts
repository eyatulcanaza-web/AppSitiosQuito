import { useCallback, useEffect, useRef, useState } from 'react';
import { servicioSitios, type ServicioSitios } from '../servicios';
import type { CategoriaSitio, Sitio } from '../sitios';

export function useSitios(servicio: ServicioSitios = servicioSitios) {
  const [sitios, setSitios] = useState<Sitio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [texto, setTexto] = useState('');
  const [textoAplicado, setTextoAplicado] = useState('');
  const [categoria, setCategoria] = useState<CategoriaSitio | ''>('');
  const [pagina, setPagina] = useState(1);
  const [hayMas, setHayMas] = useState(false);

  const primerRender = useRef(true);

  useEffect(() => {
    if (primerRender.current) {
      primerRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      setTextoAplicado(texto);
    }, 400);
    return () => clearTimeout(timer);
  }, [texto]);

  const cargarPagina = useCallback(
    async (numeroPagina: number, reemplazar: boolean) => {
      if (reemplazar) setCargando(true);
      else setCargandoMas(true);
      setError(null);

      try {
        const respuesta = await servicio.listar({
          texto: textoAplicado,
          categoria,
          pagina: numeroPagina,
        });
        setSitios((previos) =>
          reemplazar ? respuesta.results : [...previos, ...respuesta.results],
        );
        setPagina(numeroPagina);
        setHayMas(Boolean(respuesta.next));
      } catch (fallo) {
        setError((fallo as Error).message);
      } finally {
        setCargando(false);
        setCargandoMas(false);
      }
    },
    [servicio, textoAplicado, categoria],
  );

  useEffect(() => {
    void cargarPagina(1, true);
  }, [cargarPagina]);

  const recargar = useCallback(() => cargarPagina(1, true), [cargarPagina]);

  const cargarMas = useCallback(() => {
    if (cargando || cargandoMas || !hayMas) return;
    void cargarPagina(pagina + 1, false);
  }, [cargando, cargandoMas, hayMas, cargarPagina, pagina]);

  const eliminar = useCallback(
    async (id: string) => {
      await servicio.eliminar(id);
      setSitios((previos) => previos.filter((s) => s.id !== id));
    },
    [servicio],
  );

  return {
    sitios,
    cargando,
    cargandoMas,
    error,
    texto,
    setTexto,
    categoria,
    setCategoria,
    hayMas,
    recargar,
    cargarMas,
    eliminar,
  };
}
