"""Traducen entre el JSON de la app móvil y los datos de un usuario."""
from django.contrib.auth import get_user_model
from django.contrib.auth.validators import UnicodeUsernameValidator
from rest_framework import serializers


class RegistroSerializer(serializers.Serializer):
    """Valida la FORMA de los datos de registro (tipos, longitudes, formato de correo).

    Las reglas de NEGOCIO (nombre repetido, contraseña débil) las aplica el servicio.
    """

    username = serializers.CharField(max_length=150, validators=[UnicodeUsernameValidator()])
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)


class UsuarioSerializer(serializers.ModelSerializer):
    """Datos públicos de un usuario (se devuelven al registrarse). Nunca incluye la contraseña."""

    class Meta:
        model = get_user_model()
        fields = ["id", "username", "email"]
        read_only_fields = fields
