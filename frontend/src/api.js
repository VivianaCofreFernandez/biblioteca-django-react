// Capa de acceso a la API (fetch). Centraliza URL base, token JWT y manejo de errores.

// URL del backend desplegado en Render (variable de entorno de Vite)
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

// El token JWT se guarda en localStorage para sobrevivir a recargas de página
export const guardarToken = (token) => localStorage.setItem("token", token);
export const obtenerToken = () => localStorage.getItem("token");
export const borrarToken = () => localStorage.removeItem("token");

// Error propio que conserva el código HTTP y el cuerpo JSON de la respuesta
export class ApiError extends Error {
  constructor(status, datos) {
    super(mensajeDeError(status, datos));
    this.status = status;
    this.datos = datos; // ej: { isbn: ["Ya existe un libro con este ISBN."] }
  }
}

// Convierte la respuesta de error de DRF en un texto legible para el usuario
function mensajeDeError(status, datos) {
  if (status === 0) return "No se pudo conectar con el servidor.";
  if (datos?.detail) return datos.detail;
  if (datos && typeof datos === "object") {
    return Object.entries(datos)
      .map(([campo, msgs]) => `${campo}: ${[].concat(msgs).join(" ")}`)
      .join(" | ");
  }
  return `Error ${status}`;
}

// Función genérica: hace la petición, añade el token y devuelve el JSON
async function peticion(ruta, { metodo = "GET", cuerpo } = {}) {
  const cabeceras = { "Content-Type": "application/json" };
  const token = obtenerToken();
  if (token) cabeceras.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    });
  } catch {
    throw new ApiError(0, null); // fallo de red / servidor dormido
  }

  if (respuesta.status === 204) return null; // DELETE exitoso: sin cuerpo
  const datos = await respuesta.json().catch(() => null);
  if (!respuesta.ok) throw new ApiError(respuesta.status, datos);
  return datos;
}

// --- Funciones CRUD reutilizables para cualquier recurso (/api/<recurso>/) ---
export const api = {
  listar: (recurso, busqueda = "") =>
    peticion(`/api/${recurso}/${busqueda ? `?search=${encodeURIComponent(busqueda)}` : ""}`),
  crear: (recurso, datos) => peticion(`/api/${recurso}/`, { metodo: "POST", cuerpo: datos }),
  actualizar: (recurso, id, datos) =>
    peticion(`/api/${recurso}/${id}/`, { metodo: "PUT", cuerpo: datos }),
  eliminar: (recurso, id) => peticion(`/api/${recurso}/${id}/`, { metodo: "DELETE" }),
  login: (username, password) =>
    peticion("/api/auth/login/", { metodo: "POST", cuerpo: { username, password } }),
};
