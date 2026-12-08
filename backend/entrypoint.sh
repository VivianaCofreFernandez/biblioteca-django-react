#!/bin/sh
# Script de arranque del contenedor: prepara la BD y levanta Gunicorn.
set -e

echo ">> Aplicando migraciones..."
python manage.py migrate --noinput

echo ">> Cargando semillas (solo si la BD está vacía)..."
python manage.py cargar_semillas

echo ">> Creando usuario administrador (si hay variables definidas)..."
python manage.py crear_admin

echo ">> Iniciando Gunicorn en el puerto ${PORT:-8000}..."
exec gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers 2 --timeout 60
