"""Crea (o actualiza) el usuario administrador a partir de variables de entorno.
Útil en Render (plan gratuito, sin consola): ADMIN_USER y ADMIN_PASSWORD."""
import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Crea el superusuario definido en ADMIN_USER / ADMIN_PASSWORD."

    def handle(self, *args, **opciones):
        usuario = os.environ.get("ADMIN_USER")
        clave = os.environ.get("ADMIN_PASSWORD")
        if not usuario or not clave:
            self.stdout.write("ADMIN_USER/ADMIN_PASSWORD no definidos; se omite.")
            return
        User = get_user_model()
        u, creado = User.objects.get_or_create(username=usuario, defaults={"is_staff": True, "is_superuser": True})
        u.set_password(clave)  # la clave se guarda siempre hasheada
        u.is_staff = u.is_superuser = True
        u.save()
        self.stdout.write(self.style.SUCCESS(f"Usuario '{usuario}' {'creado' if creado else 'actualizado'}."))
