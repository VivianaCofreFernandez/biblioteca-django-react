// Indicador de carga (la API gratuita de Render puede tardar ~50 s en "despertar")
export default function Spinner({ texto = "Cargando..." }) {
  return (
    <div className="spinner-caja">
      <div className="spinner" />
      <p>{texto}</p>
    </div>
  );
}
