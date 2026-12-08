import Modal from "./Modal.jsx";

// Confirmación antes de eliminar un registro
export default function Confirmacion({ mensaje, cargando, onConfirmar, onCancelar }) {
  return (
    <Modal titulo="Confirmar eliminación" onCerrar={onCancelar}>
      <p>{mensaje}</p>
      <div className="acciones">
        <button className="btn secundario" onClick={onCancelar} disabled={cargando}>Cancelar</button>
        <button className="btn peligro" onClick={onConfirmar} disabled={cargando}>
          {cargando ? "Eliminando..." : "Eliminar"}
        </button>
      </div>
    </Modal>
  );
}
