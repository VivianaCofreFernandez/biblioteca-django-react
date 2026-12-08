"""Pruebas automáticas de los códigos de estado HTTP y la autenticación JWT."""
from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from .models import Autor, Categoria, Libro


class ApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.cat = Categoria.objects.create(nombre="Novela")
        self.autor = Autor.objects.create(nombre="Autor Prueba")
        self.libro = Libro.objects.create(
            titulo="Libro 1", isbn="111", anio_publicacion=2000, stock=1, categoria=self.cat
        )
        self.libro.autores.add(self.autor)
        get_user_model().objects.create_user("admin", password="clave-segura-123")

    def login(self):
        r = self.client.post("/api/auth/login/", {"username": "admin", "password": "clave-segura-123"}, format="json")
        self.assertEqual(r.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {r.data['access']}")

    def datos(self, **extra):
        d = {"titulo": "Nuevo", "isbn": "222", "anio_publicacion": 2010, "stock": 3,
             "categoria": self.cat.id, "autores": [self.autor.id]}
        d.update(extra)
        return d

    def test_get_listado_publico_200(self):
        r = self.client.get("/api/libros/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data[0]["categoria_nombre"], "Novela")

    def test_get_detalle_200_y_404(self):
        self.assertEqual(self.client.get(f"/api/libros/{self.libro.id}/").status_code, 200)
        self.assertEqual(self.client.get("/api/libros/9999/").status_code, 404)

    def test_escritura_sin_token_401(self):
        self.assertEqual(self.client.post("/api/libros/", self.datos(), format="json").status_code, 401)

    def test_post_201_y_400(self):
        self.login()
        self.assertEqual(self.client.post("/api/libros/", self.datos(), format="json").status_code, 201)
        # ISBN repetido y año futuro -> validaciones fallidas
        r = self.client.post("/api/libros/", self.datos(isbn="111", anio_publicacion=3000), format="json")
        self.assertEqual(r.status_code, 400)
        self.assertIn("isbn", r.data)
        self.assertIn("anio_publicacion", r.data)

    def test_put_patch_delete(self):
        self.login()
        url = f"/api/libros/{self.libro.id}/"
        self.assertEqual(self.client.put(url, self.datos(isbn="111"), format="json").status_code, 200)
        self.assertEqual(self.client.patch(url, {"stock": 9}, format="json").status_code, 200)
        self.assertEqual(self.client.delete(url).status_code, 204)
        self.assertEqual(self.client.delete(url).status_code, 404)

    def test_borrar_categoria_con_libros_400(self):
        self.login()
        r = self.client.delete(f"/api/categorias/{self.cat.id}/")
        self.assertEqual(r.status_code, 400)

    def test_login_incorrecto_401(self):
        r = self.client.post("/api/auth/login/", {"username": "admin", "password": "mala"}, format="json")
        self.assertEqual(r.status_code, 401)
