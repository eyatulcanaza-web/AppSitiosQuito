"""Registro del modelo Sitio en el panel /admin/ de Django."""
from django.contrib import admin

from apps.sitios.models import Sitio


@admin.register(Sitio)
class SitioAdmin(admin.ModelAdmin):
    list_display = ("nombre", "categoria", "ubicacion", "propietario", "creado_en")
    list_filter = ("categoria",)
    search_fields = ("nombre", "descripcion", "ubicacion")
