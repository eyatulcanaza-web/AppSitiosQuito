"""Contrato de acceso a datos para usuarios."""
from abc import ABC, abstractmethod


class RepositorioUsuarios(ABC):
    """Define las operaciones sobre usuarios sin atar el servicio al ORM de Django."""

    @abstractmethod
    def existe_username(self, username: str) -> bool:
        """Indica si ya existe un usuario con ese username."""

    @abstractmethod
    def existe_email(self, email: str) -> bool:
        """Indica si ya existe un usuario con ese correo."""

    @abstractmethod
    def crear(self, username: str, email: str, password: str):
        """Crea y devuelve el nuevo usuario."""
