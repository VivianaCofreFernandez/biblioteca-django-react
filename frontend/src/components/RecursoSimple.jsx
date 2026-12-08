import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import Confirmacion from "./Confirmacion.jsx";
import Modal from "./Modal.jsx";
import Spinner from "./Spinner.jsx";

// CRUD genérico para recursos de texto simple (Categorías y Autores).
// 'config' define el nombre del recurso en la API, el título y los campos del formulario.
export default function RecursoSimple({ config, puedeEditar, avisar, onSesionExpirada }) {
  const { recurso, titulo, campos } = config;
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [editando, setEditando] = useState(null); // null = cerrado, {} = nuevo, {id,...} = edición
  const [aBorrar, setABorrar] = useState(null);
  const [borrando, setBorrando] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      setItems(await api.listar(recurso));
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, [recurso]);

  useEffect(() => { cargar(); }, [cargar]);

  const eliminar = async () => {
    setBorrando(true);
    try {
      await api.eliminar(recurso, aBorrar.id);
      avisar("ok", `"${aBorrar.nombre}" eliminado.`);
      cargar();
    } catch (err) {
      if (err.status === 401) return onSesionExpirada();
      // Ej.: 400 si la categoría aún tiene libros asociados
      avisar("error", err.message);
    } finally {
      setABorrar(null);
      setBorrando(false);
    }
  };

  return (
    <section>
      <div className="herramientas">
        <h2>{titulo}</h2>
        {puedeEditar && <button className="btn" onClick={() => setEditando({})}>+ Nuevo</button>}
      </div>

      {cargando && <Spinner />}
      {error && !cargando && <div className="alerta error">{error}</div>}

      {!cargando && !error && (
        <div className="tabla-caja">
          <table>
            <thead>
              <tr>
                {campos.map((c) => <th key={c.name}>{c.label}</th>)}
                <th>Libros</th>
                {puedeEditar && <th>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  {campos.map((c) => <td key={c.name}>{it[c.name]}</td>)}
                  <td>{it.total_libros}</td>
                  {puedeEditar && (
                    <td className="celda-acciones">
                      <button className="btn pequeno" onClick={() => setEditando(it)}>Editar</button>
                      <button className="btn pequeno peligro" onClick={() => setABorrar(it)}>Eliminar</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editando && (
        <FormSimple
          recurso={recurso}
          campos={campos}
          item={editando}
          onCerrar={() => setEditando(null)}
          onSesionExpirada={onSesionExpirada}
          onGuardado={(msg) => { setEditando(null); avisar("ok", msg); cargar(); }}
        />
      )}
      {aBorrar && (
        <Confirmacion
          mensaje={`¿Eliminar "${aBorrar.nombre}"?`}
          cargando={borrando}
          onConfirmar={eliminar}
          onCancelar={() => setABorrar(null)}
        />
      )}
    </section>
  );
}

// Formulario interno del CRUD genérico
function FormSimple({ recurso, campos, item, onGuardado, onCerrar, onSesionExpirada }) {
  const esEdicion = Boolean(item.id);
  const [datos, setDatos] = useState(
    Object.fromEntries(campos.map((c) => [c.name, item[c.name] ?? ""]))
  );
  const [errores, setErrores] = useState({});
  const [cargando, setCargando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    // Validación de campos obligatorios en el cliente
    const faltantes = {};
    campos.filter((c) => c.required && !datos[c.name].trim()).forEach((c) => (faltantes[c.name] = "Campo obligatorio."));
    setErrores(faltantes);
    if (Object.keys(faltantes).length) return;

    setCargando(true);
    try {
      if (esEdicion) await api.actualizar(recurso, item.id, datos);
      else await api.crear(recurso, datos);
      onGuardado(esEdicion ? "Registro actualizado." : "Registro creado.");
    } catch (err) {
      if (err.status === 401) return onSesionExpirada();
      if (err.status === 400 && err.datos) {
        const deServidor = {};
        Object.entries(err.datos).forEach(([k, v]) => (deServidor[k] = [].concat(v).join(" ")));
        setErrores(deServidor);
      } else setErrores({ general: err.message });
    } finally {
      setCargando(false);
    }
  };

  return (
    <Modal titulo={esEdicion ? "Editar" : "Nuevo registro"} onCerrar={onCerrar}>
      <form onSubmit={enviar}>
        {campos.map((c) => (
          <label key={c.name}>{c.label}
            <input value={datos[c.name]} onChange={(e) => setDatos({ ...datos, [c.name]: e.target.value })} />
            {errores[c.name] && <span className="error-campo">{errores[c.name]}</span>}
          </label>
        ))}
        {errores.general && <p className="error-campo">{errores.general}</p>}
        <div className="acciones">
          <button type="button" className="btn secundario" onClick={onCerrar}>Cancelar</button>
          <button className="btn" disabled={cargando}>{cargando ? "Guardando..." : "Guardar"}</button>
        </div>
      </form>
    </Modal>
  );
}
