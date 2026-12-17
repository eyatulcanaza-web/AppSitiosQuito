"""Pruebas unitarias de ServicioCuentas sin base de datos."""
from types import SimpleNamespace

from django.core.exceptions import ValidationError
from django.test import SimpleTestCase

from apps.cuentas.interfaces import RepositorioUsuarios
from apps.cuentas.services import ServicioCuentas
from apps.nucleo.excepciones import ErrorValidacion


class RepositorioUsuariosMemoria(RepositorioUsuarios):
    def __init__(self):
        self.usuarios = []

    def existe_username(self, username: str) -> bool:
        return any(u.username.lower() == username.lower() for u in self.usuarios)

    def existe_email(self, email: str) -> bool:
        return any(u.email.lower() == email.lower() for u in self.usuarios)

    def crear(self, username: str, email: str, password: str):
        u = SimpleNamespace(id=len(self.usuarios) + 1, username=username, email=email)
        self.usuarios.append(u)
        return u


class ServicioCuentasUnitTest(SimpleTestCase):
    def setUp(self):
        self.repo = RepositorioUsuariosMemoria()
        self.servicio = ServicioCuentas(self.repo, validar_contrasena=lambda pwd, u: None)

    def test_registrar_usuario_valido(self):
        creado = self.servicio.registrar("ana", "ana@correo.ec", "Clave-Segura-9")
        self.assertEqual(creado.username, "ana")

    def test_junta_errores_de_username_email_y_password(self):
        self.servicio.registrar("ana", "ana@correo.ec", "Clave-Segura-9")

        def falla_pwd(pwd, u):
            raise ValidationError(["Contraseña muy débil."])

        servicio_estricto = ServicioCuentas(self.repo, validar_contrasena=falla_pwd)
        with self.assertRaises(ErrorValidacion) as ctx:
            servicio_estricto.registrar("ana", "ana@correo.ec", "123")

        self.assertIn("username", ctx.exception.campos)
        self.assertIn("email", ctx.exception.campos)
        self.assertIn("password", ctx.exception.campos)
