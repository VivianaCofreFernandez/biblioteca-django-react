from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from . import views

# El router genera automáticamente las rutas del CRUD para cada ViewSet
router = DefaultRouter()
router.register("categorias", views.CategoriaViewSet, basename="categoria")
router.register("autores", views.AutorViewSet, basename="autor")
router.register("libros", views.LibroViewSet, basename="libro")

urlpatterns = [
    path("health/", views.health),
    path("auth/login/", TokenObtainPairView.as_view()),  # POST usuario+clave -> tokens JWT
    path("auth/refresh/", TokenRefreshView.as_view()),  # POST refresh -> nuevo access
    path("", include(router.urls)),
]
