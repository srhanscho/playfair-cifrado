// Muestra la fila de pares del mensaje.
// Arriba va el par original y abajo el par resultado. Al hacer clic en uno se selecciona ese paso.
export default function Pares({ pasos, seleccionado, alSeleccionar }) {
  return (
    <ol className="pares">
      {pasos.map((paso, i) => (
        <li key={i}>
          <button
            type="button"
            className={i === seleccionado ? "par activo" : "par"}
            onClick={() => alSeleccionar(i)}
            aria-label={`Paso ${i + 1}: ${paso.input} se convierte en ${paso.output}`}
          >
            <span className="par-entrada">{paso.input}</span>
            <span className="par-salida">{paso.output}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}
