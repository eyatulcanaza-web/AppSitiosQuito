"""Capa de modelos: define cómo se guarda un sitio en la base de datos."""
import os
import uuid

from django.conf import settings
from django.db import models


def ruta_foto(instancia, nombre_archivo):
    """Construye una ruta segura y única para la foto del sitio."""
    extension = os.path.splitext(nombre_archivo)[1].lower() or ".jpg"
    return f"sitios/{instancia.id}-{uuid.uuid4().hex[:8]}{extension}"


class Sitio(models.Model):
    """Cada objeto de esta clase equivale a una fila de la tabla "sitios_sitio" en Supabase."""

    class Categoria(models.TextChoices):
        """Valores permitidos; coinciden con CategoriaSitio de la app móvil."""

        IGLESIA = "iglesia", "Iglesia"
        PLAZA = "plaza", "Plaza"
        MUSEO = "museo", "Museo"
        MIRADOR = "mirador", "Mirador"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    propietario = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="sitios"
    )
    nombre = models.CharField(max_length=120)
    descripcion = models.TextField()
    categoria = models.CharField(max_length=20, choices=Categoria.choices)
    # Campo de referencia textual del proyecto SitiosQuito (opcional).
    ubicacion = models.CharField(max_length=255, blank=True, default="")
    latitud = models.FloatField()
    longitud = models.FloatField()
    foto = models.ImageField(upload_to=ruta_foto, null=True, blank=True)
    creado_en = models.DateTimeField(auto_now_add=True)
    actualizado_en = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["nombre"]

    def __str__(self):
        return self.nombre
