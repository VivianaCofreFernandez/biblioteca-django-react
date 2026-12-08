# BITÁCORA DE USO DE INTELIGENCIA ARTIFICIAL GENERATIVA

| | |
|---|---|
| **Asignatura** | Programación Back End |
| **Proyecto** | Sistema de catálogo bibliotecario: API REST en Django, PostgreSQL, Docker y SPA en React |
| **Integrante** | Viviana Cofré Fernández |
| **Repositorio** | https://github.com/VivianaCofreFernandez/biblioteca-django-react |
| **API en producción** | https://biblioteca-api-sk2g.onrender.com |
| **Frontend en producción** | https://biblioteca-front-wgad.onrender.com |

## Herramientas utilizadas

| Herramienta | Finalidad |
|---|---|
| Claude (Anthropic, claude.ai) | Generación del código base del backend y del frontend; configuración de contenerización y despliegue; asistencia en la instalación del entorno, en el control de versiones y en la interpretación de mensajes de error |

## Registro de interacciones con la herramienta

**Interacción 1 — Generación inicial del proyecto.**
Se adjuntó la guía de evaluación sumativa en formato HTML. La herramienta produjo el backend (modelos, serializadores, vistas, rutas, datos semilla, pruebas automatizadas, Dockerfile y script de arranque).

**Interacción 2 — Preparación y ejecución del entorno local.**
La herramienta indicó los programas requeridos (Python, Node.js y Git) y la secuencia de comandos para levantar el backend y el frontend.

**Interacción 3 — Consulta sobre respuesta 404 en el servidor local.**
Se compartió la salida de `python manage.py runserver`, que registraba `Not Found: /`. La herramienta aclaró que el servidor operaba correctamente y que los recursos de la API se exponen bajo el prefijo `/api/`.

**Interacción 4 — Control de versiones y publicación en GitHub.**
Se compartió la salida de `git init`, `git add .` y `git commit`, que finalizó con el error "Author identity unknown". La herramienta indicó configurar la identidad del usuario en Git y definir un archivo `.gitattributes` para preservar los saltos de línea del script de arranque.

**Interacción 5 — Despliegue en Render.**
La herramienta explicó el valor correspondiente a cada variable de entorno y el lugar del panel donde se obtienen las direcciones públicas.


## Errores, alucinaciones y problemas detectados

| N.º | Descripción del problema | Método de diagnóstico | Solución aplicada |
|---|---|---|---|
| 1 | Una ruta inexistente (`/api/nada/`) devolvía la página HTML de depuración de Django en lugar de una respuesta JSON. | Prueba manual con `curl` en modo desarrollo. | El comportamiento ocurre únicamente con `DEBUG=True`. Con `DEBUG=False`, el manejador `handler404` personalizado responde en JSON, lo cual se verificó ejecutando Gunicorn en modo producción. |
| 2 | La eliminación de una categoría con libros asociados provocaría un error 500 debido a `on_delete=PROTECT`. | Revisión del código frente al requisito de códigos HTTP semánticos. | Se sobrescribió el método `destroy()` de `CategoriaViewSet` para capturar `ProtectedError` y responder 400 con un mensaje explicativo. Se incorporó una prueba automatizada. |
| 3 | Al acceder a `http://127.0.0.1:8000/` el navegador mostró un error 404. | Lectura de la salida de `runserver`. | No constituía una falla: la API no define una ruta raíz. Se accedió a `http://localhost:8000/api/libros/`. |
| 4 | `git commit` falló con el mensaje "Author identity unknown". | Mensaje de error en PowerShell. | Se configuraron `user.name` y `user.email` mediante `git config --global`. |
| 5 | Git advirtió el reemplazo de saltos de línea LF por CRLF, lo que podría impedir la ejecución de `entrypoint.sh` en el contenedor Linux. | Advertencias emitidas por `git add .` en Windows. | Se creó un archivo `.gitattributes` con la regla `*.sh text eol=lf`. |


## Justificación de la arquitectura y flujo de datos

- **Modelo de datos.** Se definieron tres entidades: `Categoria` (relación 1:N con `Libro`, mediante `ForeignKey` con `PROTECT` para mantener la integridad referencial) y `Autor` (relación N:M con `Libro`, mediante `ManyToManyField`, dado que un libro puede tener varios autores y viceversa).
- **API REST.** Se emplea `ModelViewSet` junto con `DefaultRouter`, que provee el CRUD completo con métodos HTTP y códigos de estado semánticos (200, 201, 204, 400, 404 y 500).
- **Seguridad.** La autenticación se implementa con JSON Web Tokens (`djangorestframework-simplejwt`). Las operaciones de lectura son públicas; la creación, edición y eliminación requieren la cabecera `Authorization: Bearer <token>`. Los datos sensibles se inyectan mediante variables de entorno y no forman parte del repositorio.
- **Persistencia.** Se utiliza PostgreSQL gestionado en Render. Se descarta SQLite en producción porque el sistema de archivos del contenedor es efímero.
- **Contenerización y despliegue.** El `Dockerfile` instala las dependencias y recolecta los archivos estáticos. El script `entrypoint.sh` aplica las migraciones, carga los datos semilla, crea el usuario administrador e inicia Gunicorn.
- **Frontend.** Aplicación de página única (SPA) en React, con componentes funcionales. Los hooks `useState` y `useEffect` gestionan el estado y la carga asíncrona de datos. Incorpora indicadores de carga, alertas y confirmación previa a la eliminación.
- **Flujo de datos.** React (`fetch`) → API Django en Render (HTTPS) → PostgreSQL → respuesta JSON → estado de React → interfaz de usuario.
- **Funcionalidades adicionales.** Autenticación JWT con formulario de inicio de sesión en React y publicación del frontend como Static Site en Render.
