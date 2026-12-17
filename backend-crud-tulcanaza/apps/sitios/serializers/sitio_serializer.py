"""Traduce entre el JSON que usa la app móvil y el modelo Sitio."""
from django.conf import settings
from rest_framework import serializers

from apps.sitios.models import Sitio

# Tipos de imagen aceptados (el servidor los detecta leyendo el CONTENIDO real del archivo).
TIPOS_FOTO_PERMITIDOS = ("image/jpeg", "image/png")


class CoordenadaSerializer(serializers.Serializer):
    """Agrupa latitud y longitud en el objeto "coordenada", igual que la interfaz de la app."""

    latitud = serializers.FloatField(min_value=-90, max_value=90)
    longitud = serializers.FloatField(min_value=-180, max_value=180)


class SitioSerializer(serializers.ModelSerializer):
    """Valida los datos al crear o actualizar y arma la respuesta al consultar."""

    coordenada = CoordenadaSerializer(source="*")
    ubicacion = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")
    foto = serializers.ImageField(read_only=True)

    class Meta:
        model = Sitio
        # "propietario" NO está en esta lista a propósito (PRIVACIDAD capa 3).
        fields = [
            "id",
            "nombre",
            "descripcion",
            "categoria",
            "ubicacion",
            "coordenada",
            "foto",
            "creado_en",
        ]
        read_only_fields = ["id", "creado_en"]


class FotoSerializer(serializers.Serializer):
    """Valida la foto que sube la app móvil (multipart/form-data, campo "foto")."""

    foto = serializers.ImageField()

    def validate_foto(self, archivo):
        """Reglas extra: máximo 2 MB y solo JPG o PNG."""
        if archivo.size > settings.FOTO_MAX_BYTES:
            limite_mb = settings.FOTO_MAX_BYTES // (1024 * 1024)
            raise serializers.ValidationError(f"La foto no puede superar {limite_mb} MB.")
        if getattr(archivo, "content_type", None) not in TIPOS_FOTO_PERMITIDOS:
            raise serializers.ValidationError("Solo se aceptan fotos JPG o PNG.")
        return archivo
