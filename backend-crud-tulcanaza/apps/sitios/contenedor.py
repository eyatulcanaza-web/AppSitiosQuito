"""Punto de ensamblaje (Composition Root) del módulo de sitios."""
from apps.sitios.repositories import RepositorioSitiosDjango
from apps.sitios.services import ServicioSitios


def construir_servicio_sitios():
    """Arma el servicio con el repositorio real (ORM de Django sobre Supabase)."""
    return ServicioSitios(RepositorioSitiosDjango())
