"""Pruebas de integración de la API de sitios."""
from io import BytesIO
import shutil
import tempfile
from unittest.mock import patch
import uuid

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from apps.nucleo.excepciones import ErrorPersistencia
from apps.sitios.controllers.sitio_controller import ControladorColeccionSitios


def imagen_prueba(formato="JPEG", nombre="foto.jpg", tipo="image/jpeg"):
    buffer = BytesIO()
    Image.new("RGB", (20, 20), color="blue").save(buffer, format=formato)
    return SimpleUploadedFile(nombre, buffer.getvalue(), content_type=tipo)


class SitiosAPITest(APITestCase):
    def setUp(self):
        Usuario = get_user_model()
        self.ana = Usuario.objects.create_user("ana", "ana@correo.ec", "Clave-Segura-9")
        self.luis = Usuario.objects.create_user("luis", "luis@correo.ec", "Clave-Segura-9")
        self.media_dir = tempfile.mkdtemp()

    def tearDown(self):
        shutil.rmtree(self.media_dir, ignore_errors=True)

    def _autenticar(self, usuario):
        self.client.force_authenticate(user=usuario)

    def _payload(self, nombre="Basílica del Voto Nacional", categoria="iglesia"):
        return {
            "nombre": nombre,
            "descripcion": "Templo católico de estilo neogótico en Quito.",
            "categoria": categoria,
            "ubicacion": "Sector San Juan, Centro Histórico",
            "coordenada": {"latitud": -0.2148, "longitud": -78.5078},
        }

    def test_sin_token_responde_401(self):
        resp = self.client.get("/api/sitios/")
        self.assertEqual(resp.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_crud_completo_y_aislamiento_entre_usuarios(self):
        self._autenticar(self.ana)
        crear = self.client.post("/api/sitios/", self._payload(), format="json")
        self.assertEqual(crear.status_code, status.HTTP_201_CREATED)
        sitio_id = crear.data["id"]
        self.assertEqual(crear.data["ubicacion"], "Sector San Juan, Centro Histórico")

        # Luis no ve ni puede acceder al sitio de Ana (404, no 403).
        self._autenticar(self.luis)
        lista_luis = self.client.get("/api/sitios/")
        self.assertEqual(lista_luis.data["count"], 0)
        detalle_luis = self.client.get(f"/api/sitios/{sitio_id}/")
        self.assertEqual(detalle_luis.status_code, status.HTTP_404_NOT_FOUND)

        # Ana sí puede actualizar (PATCH y PUT) y eliminar.
        self._autenticar(self.ana)
        patch_resp = self.client.patch(
            f"/api/sitios/{sitio_id}/", {"nombre": "Basílica Renovada"}, format="json"
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_resp.data["nombre"], "Basílica Renovada")

        put_resp = self.client.put(
            f"/api/sitios/{sitio_id}/",
            self._payload("Basílica Completa", "iglesia"),
            format="json",
        )
        self.assertEqual(put_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(put_resp.data["nombre"], "Basílica Completa")

        borrar = self.client.delete(f"/api/sitios/{sitio_id}/")
        self.assertEqual(borrar.status_code, status.HTTP_204_NO_CONTENT)

    def test_nombre_duplicado_responde_409(self):
        self._autenticar(self.ana)
        self.client.post("/api/sitios/", self._payload("Plaza Grande"), format="json")
        duplicado = self.client.post("/api/sitios/", self._payload("plaza grande"), format="json")
        self.assertEqual(duplicado.status_code, status.HTTP_409_CONFLICT)

    def test_coordenada_fuera_de_rango_responde_400(self):
        self._autenticar(self.ana)
        datos = self._payload()
        datos["coordenada"] = {"latitud": 120, "longitud": -78.5}
        resp = self.client.post("/api/sitios/", datos, format="json")
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)

    def test_busqueda_filtro_y_paginacion(self):
        self._autenticar(self.ana)
        for i in range(22):
            cat = "plaza" if i % 2 == 0 else "museo"
            self.client.post("/api/sitios/", self._payload(f"Sitio {i:02d}", cat), format="json")

        p1 = self.client.get("/api/sitios/")
        self.assertEqual(p1.status_code, status.HTTP_200_OK)
        self.assertEqual(p1.data["count"], 22)
        self.assertEqual(len(p1.data["results"]), 20)
        self.assertIsNotNone(p1.data["next"])

        p2 = self.client.get("/api/sitios/?page=2")
        self.assertEqual(len(p2.data["results"]), 2)

        filtrado = self.client.get("/api/sitios/?search=Sitio 02&categoria=plaza")
        self.assertEqual(filtrado.data["count"], 1)

    def test_subir_foto_valida_y_rechazar_invalida(self):
        with override_settings(MEDIA_ROOT=self.media_dir):
            self._autenticar(self.ana)
            creado = self.client.post("/api/sitios/", self._payload(), format="json")
            sitio_id = creado.data["id"]

            resp_ok = self.client.post(
                f"/api/sitios/{sitio_id}/foto/",
                {"foto": imagen_prueba()},
                format="multipart",
            )
            self.assertEqual(resp_ok.status_code, status.HTTP_200_OK)
            self.assertIsNotNone(resp_ok.data["foto"])

            gif = imagen_prueba(formato="GIF", nombre="anim.gif", tipo="image/gif")
            resp_gif = self.client.post(
                f"/api/sitios/{sitio_id}/foto/",
                {"foto": gif},
                format="multipart",
            )
            self.assertEqual(resp_gif.status_code, status.HTTP_400_BAD_REQUEST)

    def test_id_inexistente_responde_404(self):
        self._autenticar(self.ana)
        resp = self.client.get(f"/api/sitios/{uuid.uuid4()}/")
        self.assertEqual(resp.status_code, status.HTTP_404_NOT_FOUND)

    def test_error_persistencia_responde_503(self):
        self._autenticar(self.ana)

        class ServicioCaido:
            def listar(self, *args, **kwargs):
                raise ErrorPersistencia()

        with patch.object(
            ControladorColeccionSitios,
            "fabrica_servicio",
            staticmethod(lambda: ServicioCaido()),
        ):
            resp = self.client.get("/api/sitios/")
            self.assertEqual(resp.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)

    def test_swagger_docs_y_schema_responden_200(self):
        schema = self.client.get("/api/schema/")
        self.assertEqual(schema.status_code, status.HTTP_200_OK)
        docs = self.client.get("/api/docs/")
        self.assertEqual(docs.status_code, status.HTTP_200_OK)
