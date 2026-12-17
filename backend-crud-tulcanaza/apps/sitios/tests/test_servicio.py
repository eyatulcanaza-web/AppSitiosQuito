"""Pruebas unitarias de ServicioSitios con un repositorio en memoria (sin base de datos)."""
from types import SimpleNamespace
import uuid

from django.test import SimpleTestCase

from apps.sitios.excepciones import NombreDuplicado, SitioNoEncontrado
from apps.sitios.interfaces import RepositorioSitios
from apps.sitios.services import ServicioSitios


class RepositorioSitiosMemoria(RepositorioSitios):
    """Implementación en memoria para probar ServicioSitios sin tocar Supabase ni SQLite."""

    def __init__(self):
        self.sitios = []

    def listar(self, propietario, texto=None, categoria=None):
        resultado = [s for s in self.sitios if s.propietario_id == propietario.id]
        if texto:
            t = texto.lower()
            resultado = [
                s
                for s in resultado
                if t in s.nombre.lower()
                or t in s.descripcion.lower()
                or t in s.ubicacion.lower()
            ]
        if categoria:
            resultado = [s for s in resultado if s.categoria == categoria]
        return resultado

    def obtener_por_id(self, propietario, sitio_id):
        for sitio in self.sitios:
            if sitio.propietario_id == propietario.id and str(sitio.id) == str(sitio_id):
                return sitio
        return None

    def existe_nombre(self, propietario, nombre, excluir_id=None):
        return any(
            s.propietario_id == propietario.id
            and s.nombre.lower() == nombre.lower()
            and (excluir_id is None or str(s.id) != str(excluir_id))
            for s in self.sitios
        )

    def crear(self, propietario, datos):
        sitio = SimpleNamespace(
            id=uuid.uuid4(),
            propietario_id=propietario.id,
            ubicacion=datos.get("ubicacion", ""),
            foto=None,
            **{k: v for k, v in datos.items() if k != "ubicacion"},
        )
        self.sitios.append(sitio)
        return sitio

    def actualizar(self, sitio, datos):
        for campo, valor in datos.items():
            setattr(sitio, campo, valor)
        return sitio

    def eliminar(self, sitio):
        self.sitios = [s for s in self.sitios if s.id != sitio.id]

    def guardar_foto(self, sitio, archivo):
        sitio.foto = f"sitios/{archivo.name}"
        return sitio


class ServicioSitiosUnitTest(SimpleTestCase):
    def setUp(self):
        self.repo = RepositorioSitiosMemoria()
        self.servicio = ServicioSitios(self.repo)
        self.ana = SimpleNamespace(id=1, username="ana")
        self.luis = SimpleNamespace(id=2, username="luis")

    def _datos(self, nombre="Basílica del Voto Nacional"):
        return {
            "nombre": nombre,
            "descripcion": "Templo católico de estilo neogótico en Quito.",
            "categoria": "iglesia",
            "ubicacion": "Sector San Juan",
            "latitud": -0.2148,
            "longitud": -78.5078,
        }

    def test_crear_y_obtener_sitio(self):
        creado = self.servicio.crear(self.ana, self._datos())
        obtenido = self.servicio.obtener(self.ana, creado.id)
        self.assertEqual(obtenido.nombre, "Basílica del Voto Nacional")

    def test_no_permite_nombre_duplicado_para_mismo_usuario(self):
        self.servicio.crear(self.ana, self._datos("Plaza Grande"))
        with self.assertRaises(NombreDuplicado):
            self.servicio.crear(self.ana, self._datos("plaza grande"))

    def test_permite_mismo_nombre_en_distintos_usuarios(self):
        self.servicio.crear(self.ana, self._datos("Plaza Grande"))
        otro = self.servicio.crear(self.luis, self._datos("Plaza Grande"))
        self.assertEqual(otro.propietario_id, self.luis.id)

    def test_obtener_sitio_de_otro_usuario_lanza_no_encontrado(self):
        sitio = self.servicio.crear(self.ana, self._datos())
        with self.assertRaises(SitioNoEncontrado):
            self.servicio.obtener(self.luis, sitio.id)

    def test_listar_limpia_espacios_en_busqueda(self):
        self.servicio.crear(self.ana, self._datos("Panecillo"))
        encontrados = self.servicio.listar(self.ana, texto="  panecillo  ")
        self.assertEqual(len(encontrados), 1)

    def test_actualizar_permite_mantener_mismo_nombre(self):
        sitio = self.servicio.crear(self.ana, self._datos("Mirador Guápulo"))
        actualizado = self.servicio.actualizar(
            self.ana, sitio.id, {"nombre": "Mirador Guápulo", "descripcion": "Actualizada"}
        )
        self.assertEqual(actualizado.descripcion, "Actualizada")

    def test_actualizar_falla_si_choca_con_otro_sitio_propio(self):
        s1 = self.servicio.crear(self.ana, self._datos("Sitio A"))
        self.servicio.crear(self.ana, self._datos("Sitio B"))
        with self.assertRaises(NombreDuplicado):
            self.servicio.actualizar(self.ana, s1.id, {"nombre": "sitio b"})

    def test_eliminar_borra_sitio_propio(self):
        sitio = self.servicio.crear(self.ana, self._datos())
        self.servicio.eliminar(self.ana, sitio.id)
        with self.assertRaises(SitioNoEncontrado):
            self.servicio.obtener(self.ana, sitio.id)
