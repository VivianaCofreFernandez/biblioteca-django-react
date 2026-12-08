import { useState } from "react";
import { api } from "../api.js";
import Modal from "./Modal.jsx";

// Formulario de creación/edición de libros (con validación en el cliente)
export default function LibroForm({ libro, categorias, autores, onGuardado, onCerrar, onSesionExpirada }) {
  // Si recibimos un libro, estamos EDITANDO; si no, CREANDO
  const [datos, setDatos] = useState({
    titulo: libro?.titulo ?? "",
    isbn: libro?.isbn ?? "",
    anio_publicacion: libro?.anio_publicacion ?? "",
    stock: libro?.stock ?? 1,
    categoria: libro?.categoria ?? "",
    autores: libro?.autores ?? [],
  });
  const [errores, setErrores] = useState({}); // errores por campo
  const [cargando, setCargando] = useState(false);

  const cambiar = (campo, valor) => setDatos({ ...datos, [campo]: valor });

  // Alterna un autor en la lista de seleccionados (relación N:M)
  const alternarAutor = (id) =>
    cambiar("autores", datos.autores.includes(id) ? datos.autores.filter((a) => a !== id) : [...datos.autores, id]);

  // Validaciones previas al envío para dar retroalimentación inmediata
  const validar = () => {
    const e = {};
    if (!datos.titulo.trim()) e.titulo = "El título es obligatorio.";
    if (!datos.isbn.trim()) e.isbn = "El ISBN es obligatorio.";
    const anio = Number(datos.anio_publicacion);
    if (!anio || anio < 1000 || anio > new Date().getFullYear()) e.anio_publicacion = "Ingrese un año válido.";
    if (Number(datos.stock) < 0) e.stock = "El stock no puede ser negativo.";
    if (!datos.categoria) e.categoria = "Seleccione una categoría.";
    if (datos.autores.length === 0) e.autores = "Seleccione al menos un autor.";
    return e;
  };

  const enviar = async (ev) => {
    ev.preventDefault();
    const e = validar();
    setErrores(e);
    if (Object.keys(e).length > 0) return;

    const cuerpo = { ...datos, anio_publicacion: Number(datos.anio_publicacion), stock: Number(datos.stock), categoria: Number(datos.categoria) };
    setCargando(true);
    try {
      // PUT si edita, POST si crea
      if (libro) await api.actualizar("libros", libro.id, cuerpo);
      else await api.crear("libros", cuerpo);
      onGuardado(libro ? "Libro actualizado correctamente." : "Libro creado correctamente.");
    } catch (err) {
      if (err.status === 401) return onSesionExpirada();
      // Errores 400 de validación del servidor: se muestran bajo cada campo
      if (err.status === 400 && err.datos) {
        const deServidor = {};
        Object.entries(err.datos).forEach(([k, v]) => (deServidor[k] = [].concat(v).join(" ")));
        setErrores(deServidor);
      } else {
        setErrores({ general: err.message });
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <Modal titulo={libro ? "Editar libro" : "Nuevo libro"} onCerrar={onCerrar}>
      <form onSubmit={enviar}>
        <label>Título
          <input value={datos.titulo} onChange={(e) => cambiar("titulo", e.target.value)} />
          {errores.titulo && <span className="error-campo">{errores.titulo}</span>}
        </label>
        <div className="fila">
          <label>ISBN
            <input value={datos.isbn} onChange={(e) => cambiar("isbn", e.target.value)} />
            {errores.isbn && <span className="error-campo">{errores.isbn}</span>}
          </label>
          <label>Año
            <input type="number" value={datos.anio_publicacion} onChange={(e) => cambiar("anio_publicacion", e.target.value)} />
            {errores.anio_publicacion && <span className="error-campo">{errores.anio_publicacion}</span>}
          </label>
          <label>Stock
            <input type="number" min="0" value={datos.stock} onChange={(e) => cambiar("stock", e.target.value)} />
            {errores.stock && <span className="error-campo">{errores.stock}</span>}
          </label>
        </div>
        <label>Categoría
          <select value={datos.categoria} onChange={(e) => cambiar("categoria", e.target.value)}>
            <option value="">-- Seleccione --</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
          {errores.categoria && <span className="error-campo">{errores.categoria}</span>}
        </label>
        <fieldset>
          <legend>Autores</legend>
          <div className="checks">
            {autores.map((a) => (
              <label key={a.id} className="check">
                <input type="checkbox" checked={datos.autores.includes(a.id)} onChange={() => alternarAutor(a.id)} />
                {a.nombre}
              </label>
            ))}
          </div>
          {errores.autores && <span className="error-campo">{errores.autores}</span>}
        </fieldset>
        {errores.general && <p className="error-campo">{errores.general}</p>}
        <div className="acciones">
          <button type="button" className="btn secundario" onClick={onCerrar}>Cancelar</button>
          <button className="btn" disabled={cargando}>{cargando ? "Guardando..." : "Guardar"}</button>
        </div>
      </form>
    </Modal>
  );
}
