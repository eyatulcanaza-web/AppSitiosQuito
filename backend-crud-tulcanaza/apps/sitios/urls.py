"""Rutas del módulo de sitios. Se montan bajo /api/sitios/ (ver config/urls.py)."""
from django.urls import path

from apps.sitios.controllers import (
    ControladorColeccionSitios,
    ControladorFotoSitio,
    ControladorSitio,
)

urlpatterns = [
    path("", ControladorColeccionSitios.as_view(), name="sitios-coleccion"),
    path("<uuid:sitio_id>/", ControladorSitio.as_view(), name="sitios-detalle"),
    path("<uuid:sitio_id>/foto/", ControladorFotoSitio.as_view(), name="sitios-foto"),
]
