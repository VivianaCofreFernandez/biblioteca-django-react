import { useState } from "react";
import { api, guardarToken } from "../api.js";
import Modal from "./Modal.jsx";

// Formulario de inicio de sesión: pide un token JWT al backend
export default function Login({ onCerrar, onExito }) {
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault(); // evita que el navegador recargue la página
    setError("");
    setCargando(true);
    try {
      const { access } = await api.login(usuario, clave);
      guardarToken(access);
      onExito();
    } catch (err) {
      setError(err.status === 401 ? "Usuario o contraseña incorrectos." : err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <Modal titulo="Iniciar sesión" onCerrar={onCerrar}>
      <form onSubmit={enviar}>
        <label>Usuario
          <input value={usuario} onChange={(e) => setUsuario(e.target.value)} required autoFocus />
        </label>
        <label>Contraseña
          <input type="password" value={clave} onChange={(e) => setClave(e.target.value)} required />
        </label>
        {error && <p className="error-campo">{error}</p>}
        <div className="acciones">
          <button type="button" className="btn secundario" onClick={onCerrar}>Cancelar</button>
          <button className="btn" disabled={cargando}>{cargando ? "Ingresando..." : "Ingresar"}</button>
        </div>
      </form>
    </Modal>
  );
}
