"""Repositorio real de usuarios usando el ORM de Django."""
from django.contrib.auth import get_user_model

from apps.cuentas.interfaces import RepositorioUsuarios
from apps.nucleo.persistencia import traducir_errores


class RepositorioUsuariosDjango(RepositorioUsuarios):
    """Ejecuta las consultas y creación de usuarios en PostgreSQL/Supabase."""

    def existe_username(self, username: str) -> bool:
        Usuario = get_user_model()
        with traducir_errores():
            return Usuario.objects.filter(username__iexact=username).exists()

    def existe_email(self, email: str) -> bool:
        Usuario = get_user_model()
        with traducir_errores():
            return Usuario.objects.filter(email__iexact=email).exists()

    def crear(self, username: str, email: str, password: str):
        Usuario = get_user_model()
        with traducir_errores():
            return Usuario.objects.create_user(
                username=username,
                email=email,
                password=password,
            )
