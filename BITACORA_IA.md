# BITÁCORA DE USO DE IA GENERATIVA
**Asignatura:** Programación Back End (TI3041) · **Proyecto:** Biblioteca (Django + React)
**Integrantes:** [COMPLETAR nombres]

> ⚠️ Esta bitácora debe reflejar el uso REAL que hizo tu equipo. Lo que está pre-llenado
> corresponde a la generación inicial del proyecto; agrega aquí cada nueva interacción,
> error y corrección que ocurra mientras lo revisan, lo despliegan y lo modifican.

## 1. Herramientas utilizadas
| Herramienta | Para qué se usó |
|---|---|
| Claude (Anthropic, claude.ai) | Generación inicial del backend Django, Dockerfile, render.yaml y frontend React |
| [COMPLETAR otras: ChatGPT / Copilot / etc.] | [COMPLETAR] |

## 2. Transcripción de prompts
**Prompt 1 (generación inicial)**
- Entrada: se adjuntó la guía de evaluación (HTML) con la instrucción *"hazme esto"*.
- Resultado: proyecto completo (backend, frontend, Docker, render.yaml, pruebas, esta bitácora).
- Archivos generados: `backend/` (modelos, serializers, vistas, urls, fixtures, tests, Dockerfile, entrypoint),
  `frontend/` (componentes React), `render.yaml`.

**Prompt 2:** [COMPLETAR: texto exacto de tu siguiente prompt, p. ej. al cambiar el dominio del negocio]

**Prompt 3:** [COMPLETAR]

## 3. Errores, alucinaciones y problemas detectados
| # | Qué ocurrió | Cómo se diagnosticó | Corrección |
|---|---|---|---|
| 1 | Una ruta inexistente (`/api/nada/`) devolvía la página HTML de depuración de Django en vez de JSON. | Prueba con `curl` en modo desarrollo. | Se comprobó que ocurre solo con `DEBUG=True`; con `DEBUG=False` el `handler404` personalizado responde JSON. Verificado con Gunicorn en modo producción. |
| 2 | Si se borra una categoría con libros, `on_delete=PROTECT` lanza `ProtectedError` y Django respondería 500. | Revisión del código frente a la exigencia de la pauta (400/404 correctos). | Se sobrescribió `destroy()` en `CategoriaViewSet` para devolver 400 con mensaje claro; hay una prueba automática. |
| 3 | [COMPLETAR: error real que encuentren al desplegar en Render, p. ej. `DisallowedHost`, CORS, etc.] | [COMPLETAR] | [COMPLETAR] |

## 4. Refactorización aplicada
| Sugerencia inicial de la IA | Versión final del equipo | Motivo |
|---|---|---|
| [COMPLETAR] | [COMPLETAR] | [COMPLETAR] |

## 5. Justificación de arquitectura y flujo de datos
- **Modelos:** `Categoria 1:N Libro` (ForeignKey con PROTECT) y `Autor N:M Libro` (ManyToManyField).
- **API:** `ModelViewSet` + `DefaultRouter` entregan CRUD y códigos HTTP semánticos con poco código.
- **Seguridad:** JWT (simplejwt). GET público; POST/PUT/PATCH/DELETE requieren `Authorization: Bearer <token>`.
- **Despliegue:** Dockerfile → `entrypoint.sh` (migrate → semillas → admin → Gunicorn). Secretos solo por variables de entorno de Render.
- **Flujo:** React (`fetch`) → API Django en Render (HTTPS) → PostgreSQL gestionado → JSON → estado de React (`useState/useEffect`) → UI.
