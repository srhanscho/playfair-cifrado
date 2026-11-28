// Explica con palabras qué regla se usó en el paso seleccionado

// Nombre de cada regla para mostrar en pantalla
const NOMBRES = {
  row: "Misma fila",
  column: "Misma columna",
  rectangle: "Rectángulo",
};

// Arma la frase según la regla y si estamos cifrando o descifrando
function armarFrase(paso, cifrando) {
  const [a, b] = paso.input;
  const [x, y] = paso.output;

  if (paso.rule === "row") {
    const lado = cifrando ? "derecha" : "izquierda";
    return `${a} y ${b} están en la misma fila. Cada una se cambia por la letra de su ${lado}: ${a} pasa a ${x} y ${b} pasa a ${y}. Si una letra está en el borde, vuelve al otro extremo de la fila.`;
  }
  if (paso.rule === "column") {
    const lado = cifrando ? "abajo" : "arriba";
    return `${a} y ${b} están en la misma columna. Cada una se cambia por la letra de ${lado}: ${a} pasa a ${x} y ${b} pasa a ${y}. Si una letra está en el borde, vuelve al otro extremo de la columna.`;
  }
  return `${a} y ${b} están en filas y columnas distintas, así que forman las esquinas de un rectángulo. Cada letra se queda en su fila y toma la esquina de la otra columna: ${a} pasa a ${x} y ${b} pasa a ${y}.`;
}

export default function Explicacion({ paso, numero, total, cifrando }) {
  return (
    <div className="explicacion" aria-live="polite">
      <p className="explicacion-titulo">
        Paso {numero} de {total} · <strong>{NOMBRES[paso.rule]}</strong>
      </p>
      <p>{armarFrase(paso, cifrando)}</p>
    </div>
  );
}
