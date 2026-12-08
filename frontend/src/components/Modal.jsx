// Ventana modal genérica: muestra su contenido (children) sobre un fondo oscuro
export default function Modal({ titulo, onCerrar, children }) {
  return (
    <div className="fondo-modal" onClick={onCerrar}>
      {/* stopPropagation evita cerrar el modal al hacer clic dentro de él */}
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-cabecera">
          <h2>{titulo}</h2>
          <button onClick={onCerrar} aria-label="Cerrar">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
