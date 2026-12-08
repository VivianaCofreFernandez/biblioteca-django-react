// Mensaje de retroalimentación (éxito / error) que se cierra con la X
export default function Alerta({ alerta, onCerrar }) {
  if (!alerta) return null;
  return (
    <div className={`alerta ${alerta.tipo}`} role="alert">
      <span>{alerta.texto}</span>
      <button onClick={onCerrar} aria-label="Cerrar">×</button>
    </div>
  );
}
