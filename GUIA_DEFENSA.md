# Guía para la defensa (7–10 min) y preguntas individuales

## Guion cronometrado
| Min | Qué mostrar |
|---|---|
| 0:00–2:00 | Caso (catálogo de biblioteca), diagrama de 3 modelos, CRUD en vivo desde React (crear un libro → verlo en la tabla; opcional: mostrarlo en `/admin` o en la BD de Render) |
| 2:00–4:30 | Panel de Render: servicio activo, BD PostgreSQL, variables de entorno (`SECRET_KEY`, `DATABASE_URL`, `DEBUG=False`), `Dockerfile` y `entrypoint.sh` |
| 4:30–7:00 | `BITACORA_IA.md`: prompts, errores reales que encontraron y cómo los corrigieron |
| 7:00–10:00 | Conclusiones y preguntas |

## Preguntas típicas (¡deben poder responderlas SIN ayuda!)
1. **¿Qué hace `on_delete=PROTECT`?** Impide borrar una categoría con libros; por eso `destroy()` captura `ProtectedError` y responde 400.
2. **¿Diferencia entre ForeignKey y ManyToManyField?** FK = 1:N (un libro, una categoría); M2M crea una tabla intermedia (varios autores por libro y viceversa).
3. **¿Qué es un Serializer?** Convierte modelo ⇄ JSON y valida entradas (`validate_<campo>`).
4. **¿Qué hace `ModelViewSet` y el `Router`?** Genera las vistas CRUD y las rutas `/recurso/` y `/recurso/{id}/`.
5. **¿PUT vs PATCH?** PUT reemplaza el recurso completo; PATCH modifica solo algunos campos.
6. **¿Por qué 201 y no 200 en POST? ¿Cuándo 400, 401, 404?** 201 = recurso creado; 400 = datos inválidos; 401 = falta/invalid token; 404 = no existe.
7. **¿Por qué Gunicorn y no `runserver`?** `runserver` es solo para desarrollo; Gunicorn es un servidor WSGI de producción.
8. **¿Por qué `COPY requirements.txt` antes de `COPY . .`?** Aprovecha la caché de capas de Docker.
9. **¿Qué hace `DATABASE_URL` y por qué no SQLite en Render?** Define la conexión a PostgreSQL; el disco del contenedor es efímero, SQLite perdería los datos.
10. **¿Qué es CORS y por qué lo configuraste?** El navegador bloquea llamadas entre dominios distintos; `CORS_ALLOWED_ORIGINS` autoriza al frontend.
11. **¿Cómo funciona JWT aquí?** `/api/auth/login/` entrega un token firmado; React lo guarda y lo envía en `Authorization: Bearer`; la API lo valida sin sesión.
12. **¿Para qué sirven `useState` y `useEffect` en `Libros.jsx`?** `useState` guarda datos/estado de pantalla; `useEffect` dispara la carga de la API (con debounce de búsqueda).
13. **¿Por qué `select_related` y `prefetch_related`?** Evitan el problema N+1 (una consulta por fila).
14. **¿Qué es `loaddata` / fixture?** Carga datos iniciales desde JSON; `cargar_semillas` solo lo hace si la BD está vacía.

> Recomendación: lee cada archivo del backend y de `frontend/src/components/` al menos una vez.
> Los comentarios en español del código te sirven de guía. Si no puedes explicar algo, la pauta rebaja o anula ese puntaje.
