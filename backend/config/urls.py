from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("biblioteca.urls")),
]

# Respuestas JSON para rutas inexistentes (404) y errores de servidor (500)
handler404 = "biblioteca.views.error_404"
handler500 = "biblioteca.views.error_500"
