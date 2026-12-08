"""Serializers: convierten modelos <-> JSON y validan los datos de entrada."""
from datetime import date

from rest_framework import serializers

from .models import Autor, Categoria, Libro


class CategoriaSerializer(serializers.ModelSerializer):
    # Campo calculado de solo lectura: cuántos libros tiene la categoría
    total_libros = serializers.IntegerField(source="libros.count", read_only=True)

    class Meta:
        model = Categoria
        fields = ["id", "nombre", "descripcion", "total_libros"]


class AutorSerializer(serializers.ModelSerializer):
    total_libros = serializers.IntegerField(source="libros.count", read_only=True)

    class Meta:
        model = Autor
        fields = ["id", "nombre", "nacionalidad", "total_libros"]


class LibroSerializer(serializers.ModelSerializer):
    # Campos de solo lectura que entregan los datos RELACIONADOS ya resueltos
    categoria_nombre = serializers.CharField(source="categoria.nombre", read_only=True)
    autores_detalle = AutorSerializer(source="autores", many=True, read_only=True)

    class Meta:
        model = Libro
        # 'categoria' y 'autores' se envían como IDs al crear/editar
        fields = [
            "id", "titulo", "isbn", "anio_publicacion", "stock",
            "categoria", "categoria_nombre", "autores", "autores_detalle", "creado_en",
        ]
        read_only_fields = ["creado_en"]

    def validate_anio_publicacion(self, valor):
        """El año no puede ser futuro ni anterior al año 1000."""
        if valor < 1000 or valor > date.today().year:
            raise serializers.ValidationError("Ingrese un año válido (1000 hasta el año actual).")
        return valor

    def validate_autores(self, valor):
        """Todo libro debe tener al menos un autor."""
        if not valor:
            raise serializers.ValidationError("Debe seleccionar al menos un autor.")
        return valor
