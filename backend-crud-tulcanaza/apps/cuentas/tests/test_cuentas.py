"""Pruebas unitarias y de API para el módulo de cuentas (registro, login, refresh, throttling)."""
from django.core.cache import cache
from rest_framework import status
from rest_framework.test import APITestCase


class CuentasAPITest(APITestCase):
    def setUp(self):
        cache.clear()

    def test_registro_exitoso_y_login_jwt(self):
        reg = self.client.post(
            "/api/auth/registro/",
            {"username": "ana", "email": "ana@correo.ec", "password": "Clave-Segura-9"},
            format="json",
        )
        self.assertEqual(reg.status_code, status.HTTP_201_CREATED)
        self.assertNotIn("password", reg.data)

        login = self.client.post(
            "/api/auth/token/",
            {"username": "ana", "password": "Clave-Segura-9"},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)
        self.assertIn("access", login.data)
        self.assertIn("refresh", login.data)

        refresco = self.client.post(
            "/api/auth/token/refrescar/",
            {"refresh": login.data["refresh"]},
            format="json",
        )
        self.assertEqual(refresco.status_code, status.HTTP_200_OK)
        self.assertIn("access", refresco.data)
        self.assertIn("refresh", refresco.data)

    def test_registro_rechaza_contrasena_numerica_y_duplicados(self):
        debil = self.client.post(
            "/api/auth/registro/",
            {"username": "ana", "email": "ana@correo.ec", "password": "12345678"},
            format="json",
        )
        self.assertEqual(debil.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("password", debil.data)

        self.client.post(
            "/api/auth/registro/",
            {"username": "ana", "email": "ana@correo.ec", "password": "Clave-Segura-9"},
            format="json",
        )
        dup = self.client.post(
            "/api/auth/registro/",
            {"username": "ana", "email": "ana@correo.ec", "password": "Clave-Segura-9"},
            format="json",
        )
        self.assertEqual(dup.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("username", dup.data)
        self.assertIn("email", dup.data)

    def test_throttling_login_responde_429(self):
        for _ in range(5):
            self.client.post(
                "/api/auth/token/",
                {"username": "noexiste", "password": "mal"},
                format="json",
            )
        sexto = self.client.post(
            "/api/auth/token/",
            {"username": "noexiste", "password": "mal"},
            format="json",
        )
        self.assertEqual(sexto.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
