from django.contrib import admin

from .models import Autor, Categoria, Libro

admin.site.register(Categoria)
admin.site.register(Autor)


@admin.register(Libro)
class LibroAdmin(admin.ModelAdmin):
    list_display = ("titulo", "isbn", "categoria", "anio_publicacion", "stock")
    search_fields = ("titulo", "isbn")
    list_filter = ("categoria",)
