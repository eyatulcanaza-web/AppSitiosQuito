"""Lógica de negocio del registro de usuarios.

El servicio no sabe de HTTP ni de SQL: recibe datos, aplica reglas y delega el guardado.
"""
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError

from apps.cuentas.interfaces import RepositorioUsuarios
from apps.nucleo.excepciones import ErrorValidacion


class ServicioCuentas:
    """Coordina el registro de una cuenta nueva."""

    def __init__(self, repositorio: RepositorioUsuarios, validar_contrasena=validate_password):
        # Inyección de dependencias (principio D): ambas piezas llegan desde fuera.
        self._repositorio = repositorio
        self._validar_contrasena = validar_contrasena

    def registrar(self, username, email, password):
        """Crea una cuenta si cumple TODAS las reglas; si no, informa de TODOS los problemas."""
        errores = {}

        if self._repositorio.existe_username(username):
            errores["username"] = ["Ya existe un usuario con ese nombre."]

        if self._repositorio.existe_email(email):
            errores["email"] = ["Ya existe un correo electrónico registrado."]

        User = get_user_model()
        usuario_en_construccion = User(
            username=username, email=email, first_name="", last_name=""
        )
        try:
            self._validar_contrasena(password, usuario_en_construccion)
        except ValidationError as error:
            errores["password"] = list(error.messages)

        if errores:
            raise ErrorValidacion(errores)

        return self._repositorio.crear(username, email, password)