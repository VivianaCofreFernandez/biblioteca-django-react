import { useState } from "react";
import { borrarToken, obtenerToken } from "./api.js";
import Alerta from "./components/Alerta.jsx";
import Libros from "./components/Libros.jsx";
import Login from "./components/Login.jsx";
import RecursoSimple from "./components/RecursoSimple.jsx";

// Configuración de los recursos simples (Categorías y Autores) para el componente genérico
const CATEGORIAS = {
  recurso: "categorias",
  titulo: "Categorías",
  campos: [
    { name: "nombre", label: "Nombre", required: true },
    { name: "descripcion", label: "Descripción" },
  ],
};
const AUTORES = {
  recurso: "autores",
  titulo: "Autores",
  campos: [
    { name: "nombre", label: "Nombre", required: true },
    { name: "nacionalidad", label: "Nacionalidad" },
  ],
};

export default function App() {
  const [vista, setVista] = useState("libros"); // pestaña activa
  const [autenticado, setAutenticado] = useState(Boolean(obtenerToken()));
  const [mostrarLogin, setMostrarLogin] = useState(false);
  const [alerta, setAlerta] = useState(null); // { tipo: "ok" | "error", texto }

  const avisar = (tipo, texto) => setAlerta({ tipo, texto });

  const cerrarSesion = () => {
    borrarToken();
    setAutenticado(false);
    avisar("ok", "Sesión cerrada.");
  };

  return (
    <div className="app">
      <header className="barra">
        <h1>📚 Biblioteca</h1>
        <nav>
          {[["libros", "Libros"], ["categorias", "Categorías"], ["autores", "Autores"]].map(([id, texto]) => (
            <button key={id} className={vista === id ? "tab activa" : "tab"} onClick={() => setVista(id)}>
              {texto}
            </button>
          ))}
        </nav>
        {autenticado ? (
          <button className="btn secundario" onClick={cerrarSesion}>Cerrar sesión</button>
        ) : (
          <button className="btn" onClick={() => setMostrarLogin(true)}>Iniciar sesión</button>
        )}
      </header>

      <main>
        <Alerta alerta={alerta} onCerrar={() => setAlerta(null)} />
        {!autenticado && (
          <p className="aviso">Modo solo lectura. Inicia sesión para crear, editar o eliminar registros.</p>
        )}

        {vista === "libros" && <Libros puedeEditar={autenticado} avisar={avisar} onSesionExpirada={cerrarSesion} />}
        {vista === "categorias" && (
          <RecursoSimple key="c" config={CATEGORIAS} puedeEditar={autenticado} avisar={avisar} onSesionExpirada={cerrarSesion} />
        )}
        {vista === "autores" && (
          <RecursoSimple key="a" config={AUTORES} puedeEditar={autenticado} avisar={avisar} onSesionExpirada={cerrarSesion} />
        )}
      </main>

      {mostrarLogin && (
        <Login
          onCerrar={() => setMostrarLogin(false)}
          onExito={() => {
            setAutenticado(true);
            setMostrarLogin(false);
            avisar("ok", "Sesión iniciada correctamente.");
          }}
        />
      )}
    </div>
  );
}
