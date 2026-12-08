"""Vistas (controladores) de la API REST.

ModelViewSet entrega automáticamente el CRUD con los verbos y códigos HTTP correctos:
  GET    /recurso/       -> 200 listado          GET    /recurso/{id}/ -> 200 / 404
  POST   /recurso/       -> 201 creado / 400     PUT    /recurso/{id}/ -> 200 / 400 / 404
  PATCH  /recurso/{id}/  -> 200 / 400 / 404      DELETE /recurso/{id}/ -> 204 / 404
"""
from django.db.models import ProtectedError
from django.http import JsonResponse
from rest_framework import filters, status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .models import Autor, Categoria, Libro
from .serializers import AutorSerializer, CategoriaSerializer, LibroSerializer


class CategoriaViewSet(viewsets.ModelViewSet):
    queryset = Categoria.objects.all()
    serializer_class = CategoriaSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["nombre"]

    def destroy(self, request, *args, **kwargs):
        """Si la categoría tiene libros asociados, responde 400 en vez de explotar con 500."""
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {"detail": "No se puede eliminar: la categoría tiene libros asociados."},
                status=status.HTTP_400_BAD_REQUEST,
            )


class AutorViewSet(viewsets.ModelViewSet):
    queryset = Autor.objects.all()
    serializer_class = AutorSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["nombre", "nacionalidad"]


class LibroViewSet(viewsets.ModelViewSet):
    serializer_class = LibroSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["titulo", "isbn", "autores__nombre"]
    ordering_fields = ["titulo", "anio_publicacion", "stock"]

    def get_queryset(self):
        """select_related/prefetch_related evitan consultas repetidas (problema N+1).
        Permite filtrar por categoría con ?categoria=<id>."""
        qs = Libro.objects.select_related("categoria").prefetch_related("autores").distinct()
        categoria = self.request.query_params.get("categoria")
        if categoria:
            qs = qs.filter(categoria_id=categoria)
        return qs


@api_view(["GET"])
@permission_classes([AllowAny])
def health(request):
    """Ruta liviana que Render usa para saber si el servicio está vivo."""
    return Response({"estado": "ok"})


# --- Manejadores de error de Django (rutas inexistentes / fallas globales) en JSON ---
def error_404(request, exception=None):
    return JsonResponse({"detail": "Recurso no encontrado."}, status=404)


def error_500(request):
    return JsonResponse({"detail": "Error interno del servidor."}, status=500)
