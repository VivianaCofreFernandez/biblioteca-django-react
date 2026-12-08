"""Manejo centralizado de errores para que la API SIEMPRE responda JSON."""
import logging

from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler

logger = logging.getLogger(__name__)


def manejador_excepciones(exc, contexto):
    """Usa el manejador estándar de DRF (400, 401, 403, 404...) y, si la excepción
    no fue prevista, responde 500 Internal Server Error en formato JSON."""
    respuesta = exception_handler(exc, contexto)
    if respuesta is None:
        logger.exception("Error no controlado", exc_info=exc)
        return Response(
            {"detail": "Error interno del servidor."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
    return respuesta
