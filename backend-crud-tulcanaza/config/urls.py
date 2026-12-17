"""Rutas principales: reciben la dirección pedida y la envían al módulo correspondiente.

MAPA DE LA API
    /api/auth/registro/         crear una cuenta
    /api/auth/token/            iniciar sesión (devuelve access y refresh)
    /api/auth/token/refrescar/  pedir un access nuevo con el refresh
    /api/sitios/                listar y crear sitios
    /api/sitios/<id>/           ver, actualizar y eliminar un sitio
    /api/sitios/<id>/foto/      subir la foto de un sitio
    /api/docs/                  documentación interactiva (Swagger)
    /admin/                     panel de administración
"""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from django.views.generic import RedirectView
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("apps.cuentas.urls")),
    path("api/sitios/", include("apps.sitios.urls")),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
    path("", RedirectView.as_view(url="/api/docs/")),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
