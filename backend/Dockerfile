# Imagen base ligera de Python
FROM python:3.12-slim

# No generar .pyc y mostrar los logs en tiempo real
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# 1) Instalar dependencias primero (aprovecha la caché de capas de Docker)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 2) Copiar el código del proyecto
COPY . .

# 3) Recolectar estáticos del admin (SECRET_KEY temporal solo para este paso de build)
RUN SECRET_KEY=clave-temporal-de-build python manage.py collectstatic --noinput

# 4) Usuario sin privilegios (buena práctica de seguridad)
RUN chmod +x entrypoint.sh && useradd -m appuser && chown -R appuser /app
USER appuser

# Render inyecta la variable PORT; 8000 es el valor por defecto local
EXPOSE 8000
CMD ["./entrypoint.sh"]
