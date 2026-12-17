"""Permisos propios de la API de sitios."""
from rest_framework.permissions import BasePermission


class EsPropietario(BasePermission):
    """PRIVACIDAD (capa 2 de 3): solo el dueño puede operar sobre un sitio concreto."""

    def has_object_permission(self, request, view, obj):
        return obj.propietario_id == request.user.id
