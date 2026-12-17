"""Contratos de acceso a datos del módulo de sitios.

La lectura, escritura y gestión de fotos están separadas en interfaces pequeñas (principio I de SOLID).
PRIVACIDAD (capa 1 de 3): todas las operaciones reciben al propietario.
"""
from abc import ABC, abstractmethod


class LectorSitios(ABC):
    """Operaciones que solo consultan datos (la R del CRUD)."""

    @abstractmethod
    def listar(self, propietario, texto=None, categoria=None):
        """Devuelve los sitios DEL propietario, filtrados por texto y/o categoría si se indican."""

    @abstractmethod
    def obtener_por_id(self, propietario, sitio_id):
        """Devuelve el sitio si existe Y es del propietario; si no, None."""

    @abstractmethod
    def existe_nombre(self, propietario, nombre, excluir_id=None):
        """Indica si el propietario ya tiene otro sitio con ese nombre."""


class EscritorSitios(ABC):
    """Operaciones que modifican datos (la C, la U y la D del CRUD)."""

    @abstractmethod
    def crear(self, propietario, datos):
        """Guarda un sitio nuevo a nombre del propietario y lo devuelve."""

    @abstractmethod
    def actualizar(self, sitio, datos):
        """Aplica los cambios recibidos a un sitio existente y lo devuelve."""

    @abstractmethod
    def eliminar(self, sitio):
        """Borra el sitio."""


class GestorFotosSitio(ABC):
    """Operaciones sobre la foto de un sitio."""

    @abstractmethod
    def guardar_foto(self, sitio, archivo):
        """Guarda la foto del sitio (reemplaza la anterior) y devuelve el sitio."""


class RepositorioSitios(LectorSitios, EscritorSitios, GestorFotosSitio, ABC):
    """Contrato completo que necesita el servicio para realizar el CRUD y subir fotos."""
