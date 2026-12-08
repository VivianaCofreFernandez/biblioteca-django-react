import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import Confirmacion from "./Confirmacion.jsx";
import LibroForm from "./LibroForm.jsx";
import Spinner from "./Spinner.jsx";

// Vista principal: tabla de libros con búsqueda, creación, edición y eliminación
export default function Libros({ puedeEditar, avisar, onSesionExpirada }) {
  const [libros, setLibros] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [autores, setAutores] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [formAbierto, setFormAbierto] = useState(false);
  const [libroEditando, setLibroEditando] = useState(null);
  const [libroABorrar, setLibroABorrar] = useState(null);
  const [borrando, setBorrando] = useState(false);

  // Trae libros (con la búsqueda actual) y las listas para el formulario
  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      const [l, c, a] = await Promise.all([
        api.listar("libros", busqueda),
        api.listar("categorias"),
        api.listar("autores"),
      ]);
      setLibros(l);
      setCategorias(c);
      setAutores(a);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, [busqueda]);

  // Recarga con "debounce": espera 400 ms tras dejar de escribir
  useEffect(() => {
    const t = setTimeout(cargar, 400);
    return () => clearTimeout(t);
  }, [cargar]);

  const abrirNuevo = () => { setLibroEditando(null); setFormAbierto(true); };
  const abrirEditar = (libro) => { setLibroEditando(libro); setFormAbierto(true); };

  const alGuardar = (mensaje) => {
    setFormAbierto(false);
    avisar("ok", mensaje);
    cargar();
  };

  const eliminar = async () => {
    setBorrando(true);
    try {
      await api.eliminar("libros", libroABorrar.id);
      avisar("ok", `Libro "${libroABorrar.titulo}" eliminado.`);
      setLibroABorrar(null);
      cargar();
    } catch (err) {
      if (err.status === 401) return onSesionExpirada();
      avisar("error", err.message);
      setLibroABorrar(null);
    } finally {
      setBorrando(false);
    }
  };

  return (
    <section>
      <div className="herramientas">
        <input
          className="buscador"
          placeholder="Buscar por título, ISBN o autor..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        {puedeEditar && <button className="btn" onClick={abrirNuevo}>+ Nuevo libro</button>}
      </div>

      {cargando && <Spinner texto="Cargando libros (si el servidor estaba dormido puede tardar ~1 minuto)..." />}
      {error && !cargando && (
        <div className="alerta error">
          {error} <button className="btn secundario" onClick={cargar}>Reintentar</button>
        </div>
      )}

      {!cargando && !error && (
        <div className="tabla-caja">
          <table>
            <thead>
              <tr>
                <th>Título</th><th>Autor(es)</th><th>Categoría</th><th>Año</th><th>ISBN</th><th>Stock</th>
                {puedeEditar && <th>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {libros.length === 0 && (
                <tr><td colSpan={7} className="vacio">No se encontraron libros.</td></tr>
              )}
              {libros.map((l) => (
                <tr key={l.id}>
                  <td>{l.titulo}</td>
                  <td>{l.autores_detalle.map((a) => a.nombre).join(", ")}</td>
                  <td><span className="etiqueta">{l.categoria_nombre}</span></td>
                  <td>{l.anio_publicacion}</td>
                  <td>{l.isbn}</td>
                  <td>{l.stock}</td>
                  {puedeEditar && (
                    <td className="celda-acciones">
                      <button className="btn pequeno" onClick={() => abrirEditar(l)}>Editar</button>
                      <button className="btn pequeno peligro" onClick={() => setLibroABorrar(l)}>Eliminar</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formAbierto && (
        <LibroForm
          libro={libroEditando}
          categorias={categorias}
          autores={autores}
          onGuardado={alGuardar}
          onCerrar={() => setFormAbierto(false)}
          onSesionExpirada={onSesionExpirada}
        />
      )}
      {libroABorrar && (
        <Confirmacion
          mensaje={`¿Eliminar el libro "${libroABorrar.titulo}"? Esta acción no se puede deshacer.`}
          cargando={borrando}
          onConfirmar={eliminar}
          onCancelar={() => setLibroABorrar(null)}
        />
      )}
    </section>
  );
}
