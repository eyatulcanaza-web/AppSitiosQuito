"""Traducción de errores técnicos de la base de datos."""
from contextlib import contextmanager

from django.db import Error as ErrorBaseDatos

from apps.nucleo.excepciones import ErrorPersistencia


@contextmanager
def traducir_errores():
    """Convierte un fallo técnico (PostgreSQL caído, disco lleno) en ErrorPersistencia."""
    try:
        yield
    except (ErrorBaseDatos, OSError) as error:
        raise ErrorPersistencia() from error
