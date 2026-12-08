"""Modelos del dominio: sistema de catálogo de una biblioteca.

Relaciones:
  Categoria 1 ---- N Libro      (ForeignKey)
  Autor     N ---- N Libro      (ManyToManyField)
"""
from django.db import models


class Categoria(models.Model):
    """Género o clasificación de un libro (Novela, Poesía, etc.)."""

    nombre = models.CharField(max_length=80, unique=True)
    descripcion = models.TextField(blank=True)

    class Meta:
        ordering = ["nombre"]

    def __str__(self):
        return self.nombre


class Autor(models.Model):
    """Persona que escribe uno o más libros."""

    nombre = models.CharField(max_length=120)
    nacionalidad = models.CharField(max_length=60, blank=True)

    class Meta:
        ordering = ["nombre"]
        verbose_name_plural = "autores"

    def __str__(self):
        return self.nombre


class Libro(models.Model):
    """Libro del catálogo. Pertenece a UNA categoría y puede tener VARIOS autores."""

    titulo = models.CharField(max_length=200)
    isbn = models.CharField(max_length=20, unique=True)
    anio_publicacion = models.PositiveSmallIntegerField()
    stock = models.PositiveIntegerField(default=1)
    # PROTECT: impide borrar una categoría que todavía tiene libros (integridad referencial)
    categoria = models.ForeignKey(Categoria, on_delete=models.PROTECT, related_name="libros")
    autores = models.ManyToManyField(Autor, related_name="libros")
    creado_en = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["titulo"]

    def __str__(self):
        return self.titulo
