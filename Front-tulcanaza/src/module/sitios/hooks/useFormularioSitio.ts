import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ErrorApi } from '@/module/compartido/api/clienteHttp';
import { aplicarErrorServidor } from '@/module/compartido/utilidades/errores';
import { servicioSitios, type FotoParaSubir, type ServicioSitios } from '../servicios';
import type { Sitio } from '../sitios';
import {
  camposADatos,
  esquemaSitio,
  FORMULARIO_VACIO,
  sitioAFormulario,
  type CamposFormulario,
} from '../utilidades/formularioSitio';

const NOMBRES_CAMPOS = ['nombre', 'descripcion', 'categoria', 'ubicacion', 'latitud', 'longitud'];

export interface OpcionesFormularioSitio {
  servicio?: ServicioSitios;
  alGuardar?: (sitio: Sitio, esNuevo: boolean) => void;
}

export function useFormularioSitio(id?: string, opciones: OpcionesFormularioSitio = {}) {
  const { servicio = servicioSitios, alGuardar } = opciones;

  const formulario = useForm<CamposFormulario>({
    resolver: zodResolver(esquemaSitio),
    mode: 'onTouched',
    defaultValues: FORMULARIO_VACIO,
  });
  const { handleSubmit, reset, setError } = formulario;

  const [error, setErrorGeneral] = useState<string | null>(null);
  const [cargando, setCargando] = useState(Boolean(id));
  const [listo, setListo] = useState(!id);
  const [fotoPendiente, setFotoPendiente] = useState<FotoParaSubir | null>(null);
  const [fotoActual, setFotoActual] = useState<string | null>(null);
  const idGuardado = useRef<string | undefined>(id);

  useEffect(() => {
    if (!id) return;
    let vigente = true;
    servicio
      .obtener(id)
      .then((sitio) => {
        if (!vigente) return;
        reset(sitioAFormulario(sitio));
        setFotoActual(sitio.foto ?? null);
        setListo(true);
      })
      .catch((fallo: Error) => vigente && setErrorGeneral(fallo.message))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [id, servicio, reset]);

  const guardar = (): Promise<boolean> =>
    new Promise((resolver) => {
      void handleSubmit(
        async (campos) => {
          setErrorGeneral(null);
          const datos = camposADatos(campos);
          try {
            const idExistente = idGuardado.current;
            const sitio = idExistente
              ? await servicio.actualizar(idExistente, datos)
              : await servicio.crear(datos);
            idGuardado.current = sitio.id;

            let resultado = sitio;
            if (fotoPendiente) {
              resultado = await servicio.subirFoto(sitio.id, fotoPendiente);
              setFotoPendiente(null);
              setFotoActual(resultado.foto ?? null);
            }

            alGuardar?.(resultado, !idExistente);
            resolver(true);
          } catch (fallo) {
            if (fallo instanceof ErrorApi && fallo.estado === 409) {
              setError('nombre', { type: 'server', message: fallo.message });
              setErrorGeneral(null);
            } else {
              setErrorGeneral(aplicarErrorServidor(fallo, setError, NOMBRES_CAMPOS));
            }
            resolver(false);
          }
        },
        () => resolver(false),
      )();
    });

  return {
    ...formulario,
    error,
    cargando,
    listo,
    guardar,
    fotoPendiente,
    setFotoPendiente,
    fotoActual,
    hayFotoNueva: fotoPendiente !== null,
  };
}
