"""Errores propios del módulo de sitios.

Heredan de los errores compartidos (apps/nucleo/excepciones.py), por eso el manejador
global ya sabe convertirlos en 404 y 409 sin código adicional (principio O de SOLID).
"""
from apps.nucleo.excepciones import Conflicto, NoEncontrado


class SitioNoEncontrado(NoEncontrado):
    """Se pidió un sitio que no existe O que pertenece a otro usuario."""

    mensaje = "El sitio solicitado no existe."


class NombreDuplicado(Conflicto):
    """El mismo usuario intentó registrar dos sitios con el mismo nombre."""

    mensaje = "Ya existe un sitio con ese nombre."
