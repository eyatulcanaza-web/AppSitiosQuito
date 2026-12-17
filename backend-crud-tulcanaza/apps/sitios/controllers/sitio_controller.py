"""Controladores del CRUD de sitios."""
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import status
from rest_framework.generics import GenericAPIView
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.sitios.contenedor import construir_servicio_sitios
from apps.sitios.permisos import EsPropietario
from apps.sitios.serializers import FotoSerializer, SitioSerializer


class ControladorBaseSitios(GenericAPIView):
    """Elementos comunes a los controladores."""

    permission_classes = [IsAuthenticated, EsPropietario]
    serializer_class = SitioSerializer
    fabrica_servicio = staticmethod(construir_servicio_sitios)

    @property
    def servicio(self):
        return self.fabrica_servicio()

    def validar(self, parcial=False):
        serializador = self.get_serializer(data=self.request.data, partial=parcial)
        serializador.is_valid(raise_exception=True)
        return serializador.validated_data

    def obtener_sitio(self, sitio_id):
        sitio = self.servicio.obtener(self.request.user, sitio_id)
        self.check_object_permissions(self.request, sitio)
        return sitio


class ControladorColeccionSitios(ControladorBaseSitios):
    """Operaciones sobre el conjunto de sitios: listar (GET) y crear (POST)."""

    @extend_schema(
        parameters=[
            OpenApiParameter("search", OpenApiTypes.STR, description="Busca en nombre, descripción y ubicación."),
            OpenApiParameter("categoria", OpenApiTypes.STR, description="iglesia, plaza, museo o mirador."),
            OpenApiParameter("page", OpenApiTypes.INT, description="Número de página (20 por página)."),
        ],
        operation_id="sitios_listar",
        tags=["Sitios"],
    )
    def get(self, request):
        sitios = self.servicio.listar(
            request.user,
            texto=request.query_params.get("search"),
            categoria=request.query_params.get("categoria"),
        )
        pagina = self.paginate_queryset(sitios)
        datos = self.get_serializer(pagina, many=True).data
        return self.get_paginated_response(datos)

    @extend_schema(tags=["Sitios"])
    def post(self, request):
        sitio = self.servicio.crear(request.user, self.validar())
        return Response(self.get_serializer(sitio).data, status=status.HTTP_201_CREATED)


@extend_schema(tags=["Sitios"])
class ControladorSitio(ControladorBaseSitios):
    """Operaciones sobre un sitio concreto, identificado por su id en la dirección."""

    def get(self, request, sitio_id):
        return Response(self.get_serializer(self.obtener_sitio(sitio_id)).data)

    def put(self, request, sitio_id):
        return self._actualizar(sitio_id, parcial=False)

    def patch(self, request, sitio_id):
        return self._actualizar(sitio_id, parcial=True)

    def delete(self, request, sitio_id):
        self.obtener_sitio(sitio_id)
        self.servicio.eliminar(request.user, sitio_id)
        return Response(status=status.HTTP_204_NO_CONTENT)

    def _actualizar(self, sitio_id, parcial):
        self.obtener_sitio(sitio_id)
        sitio = self.servicio.actualizar(self.request.user, sitio_id, self.validar(parcial))
        return Response(self.get_serializer(sitio).data)


@extend_schema(request={"multipart/form-data": FotoSerializer}, responses=SitioSerializer, tags=["Sitios"])
class ControladorFotoSitio(ControladorBaseSitios):
    """POST /api/sitios/<id>/foto/ -> sube la foto del sitio (multipart/form-data, campo "foto")."""

    serializer_class = FotoSerializer
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, sitio_id):
        self.obtener_sitio(sitio_id)
        archivo = self.validar()["foto"]
        sitio = self.servicio.subir_foto(request.user, sitio_id, archivo)
        return Response(SitioSerializer(sitio, context=self.get_serializer_context()).data)
