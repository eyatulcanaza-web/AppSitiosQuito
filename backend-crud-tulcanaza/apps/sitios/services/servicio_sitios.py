"""Lógica de negocio del CRUD de sitios.

El servicio no sabe nada de HTTP ni de consultas SQL: recibe datos ya validados,
aplica las reglas y delega el guardado al repositorio.
"""
from apps.sitios.excepciones import NombreDuplicado, SitioNoEncontrado
from apps.sitios.interfaces import RepositorioSitios


class ServicioSitios:
    """Coordina las operaciones del CRUD en nombre de un usuario."""

    def __init__(self, repositorio: RepositorioSitios):
        # Inyección de dependencias (principio D).
        self._repositorio = repositorio

    def listar(self, usuario, texto=None, categoria=None):
        """READ: devuelve los sitios del usuario (con búsqueda y filtro opcionales)."""
        texto = texto.strip() if texto else None
        return self._repositorio.listar(usuario, texto, categoria)

    def obtener(self, usuario, sitio_id):
        """READ: devuelve un sitio del usuario; si no existe o es ajeno, lanza SitioNoEncontrado."""
        sitio = self._repositorio.obtener_por_id(usuario, sitio_id)
        if sitio is None:
            raise SitioNoEncontrado()
        return sitio

    def crear(self, usuario, datos):
        """CREATE: registra un sitio a nombre del usuario si su nombre no está repetido."""
        self._validar_nombre_disponible(usuario, datos["nombre"])
        return self._repositorio.crear(usuario, datos)

    def actualizar(self, usuario, sitio_id, datos):
        """UPDATE: modifica un sitio del usuario (todos sus campos o solo algunos)."""
        sitio = self.obtener(usuario, sitio_id)
        if "nombre" in datos:
            self._validar_nombre_disponible(usuario, datos["nombre"], excluir_id=sitio.id)
        return self._repositorio.actualizar(sitio, datos)

    def eliminar(self, usuario, sitio_id):
        """DELETE: borra un sitio del usuario."""
        self._repositorio.eliminar(self.obtener(usuario, sitio_id))

    def subir_foto(self, usuario, sitio_id, archivo):
        """Adjunta la foto a un sitio del usuario. El archivo ya llega validado."""
        sitio = self.obtener(usuario, sitio_id)
        return self._repositorio.guardar_foto(sitio, archivo)

    def _validar_nombre_disponible(self, usuario, nombre, excluir_id=None):
        """Regla de negocio: un mismo usuario no puede tener dos sitios con el mismo nombre."""
        if self._repositorio.existe_nombre(usuario, nombre, excluir_id):
            raise NombreDuplicado()
