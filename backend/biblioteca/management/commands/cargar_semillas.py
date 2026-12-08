"""Carga los datos de ejemplo (fixture JSON) SOLO si la base está vacía.
Así el despliegue puede ejecutarlo en cada arranque sin pisar datos reales."""
from django.core.management import call_command
from django.core.management.base import BaseCommand

from biblioteca.models import Libro


class Command(BaseCommand):
    help = "Carga biblioteca/fixtures/datos_iniciales.json si no hay libros."

    def handle(self, *args, **opciones):
        if Libro.objects.exists():
            self.stdout.write("La base ya tiene datos; no se cargan semillas.")
            return
        call_command("loaddata", "datos_iniciales")
        self.stdout.write(self.style.SUCCESS("Semillas cargadas correctamente."))
