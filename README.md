# Biblioteca — Django REST + PostgreSQL + Docker + React

Evaluación sumativa TI3041 (Programación Back End). Arquitectura desacoplada:
`React (SPA)  ⇄  API Django REST (Docker, Render)  ⇄  PostgreSQL (Render)`.

## Estructura
```
backend/    API Django (modelos, serializers, vistas, fixtures, tests, Dockerfile)
frontend/   SPA React + Vite
render.yaml Blueprint de Render (BD + API + frontend estático)
BITACORA_IA.md   Bitácora obligatoria de uso de IA (COMPLETAR)
GUIA_DEFENSA.md  Apoyo para la defensa oral de 7–10 min
```

## Ejecución local
**Backend** (usa SQLite solo si no defines `DATABASE_URL`):
```bash
cd backend
python -m venv venv && source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env   # y exporta las variables (o usa: export DEBUG=True ...)
export DEBUG=True ADMIN_USER=admin ADMIN_PASSWORD=Admin12345!
python manage.py migrate
python manage.py cargar_semillas      # carga fixtures/datos_iniciales.json
python manage.py crear_admin          # usuario para el login de React
python manage.py runserver            # http://localhost:8000/api/
python manage.py test                 # 7 pruebas
```
**Frontend**:
```bash
cd frontend
cp .env.example .env.local            # VITE_API_URL=http://localhost:8000
npm install && npm run dev            # http://localhost:5173
```

## Endpoints
| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| GET/POST | `/api/libros/` | Listar (`?search=`, `?categoria=`, `?ordering=`) / crear | POST requiere JWT |
| GET/PUT/PATCH/DELETE | `/api/libros/{id}/` | Detalle / editar / borrar | escritura requiere JWT |
| idem | `/api/categorias/`, `/api/autores/` | CRUD | idem |
| POST | `/api/auth/login/` | `{username, password}` → `{access, refresh}` | pública |
| GET | `/api/health/` | Estado del servicio | pública |

Códigos: 200, 201, 204, 400 (validación / categoría con libros), 401 (sin token), 404, 500 (JSON).

## Despliegue en Render
1. Sube todo a un repositorio Git (GitHub). **No subas `.env`, `node_modules/` ni `db.sqlite3`.**
2. Render → *New → Blueprint* → elige el repo (lee `render.yaml`): crea PostgreSQL, API Docker y Static Site.
3. Cuando lo pida, define: `ADMIN_USER`, `ADMIN_PASSWORD`.
4. Despliega una primera vez; copia las URLs públicas y complétalas:
   - En **biblioteca-api** → `CORS_ALLOWED_ORIGINS` = URL del frontend (sin `/` final).
   - En **biblioteca-front** → `VITE_API_URL` = URL de la API → *Manual Deploy* para recompilar.
5. Prueba: `https://<tu-api>.onrender.com/api/libros/` y el login desde el frontend.

> El plan gratuito "duerme" la API tras inactividad (primera petición ≈ 50 s) y la BD gratuita expira a los 30 días.
> Abre la API unos minutos antes de tu defensa.
