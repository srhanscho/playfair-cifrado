// Dibuja la matriz de 5x5.
// Encima de las letras hay un svg que dibuja flechas desde las letras originales hasta las letras nuevas,
// y en la regla del rectángulo también dibuja el rectángulo que forman.

// Medidas en "unidades de casilla": cada casilla mide 1 y el espacio entre casillas mide 0.14.
// Así el svg y la cuadrícula siempre coinciden sin importar el tamaño de la pantalla.
const ESPACIO = 0.14;
const TOTAL = 5 + 4 * ESPACIO;

// Calcula el centro de una casilla dentro del svg
function centro(indice) {
  return indice * (1 + ESPACIO) + 0.5;
}

// Revisa si una posición [fila, columna] está dentro de una lista de posiciones
function estaEn(lista, fila, columna) {
  return lista.some(([f, c]) => f === fila && c === columna);
}

export default function Matriz({ matriz, letrasClave, paso }) {
  const origen = paso ? paso.from : [];
  const destino = paso ? paso.to : [];

  return (
    <div className="matriz" style={{ "--espacio": `${(ESPACIO / TOTAL) * 100}%` }}>
      <div className="matriz-celdas">
        {matriz.map((fila, f) =>
          fila.map((letra, c) => {
            // Cada casilla recibe clases según su papel: letra de la clave, letra original o letra resultado
            let clase = "celda";
            if (letrasClave.includes(letra)) clase += " es-clave";
            if (estaEn(origen, f, c)) clase += " es-origen";
            if (estaEn(destino, f, c)) clase += " es-destino";

            return (
              <div
                // La key incluye la clave para que, al cambiarla, las casillas se vuelvan a crear y se animen
                key={letrasClave.join("") + letra}
                className={clase}
                // El retraso hace que las letras aparezcan una por una al cambiar la clave
                style={{ animationDelay: `${(f * 5 + c) * 22}ms` }}
              >
                {letra}
              </div>
            );
          })
        )}
      </div>

      {paso && (
        // La key con el número del paso hace que react vuelva a crear el svg y la animación se repita
        <svg key={paso.input + paso.output} className="matriz-trazos" viewBox={`0 0 ${TOTAL} ${TOTAL}`}>
          <defs>
            <marker id="punta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" className="punta" />
            </marker>
          </defs>

          {paso.rule === "rectangle" && (
            <rect
              className="rectangulo"
              x={Math.min(origen[0][1], origen[1][1]) * (1 + ESPACIO) - 0.06}
              y={Math.min(origen[0][0], origen[1][0]) * (1 + ESPACIO) - 0.06}
              width={(Math.abs(origen[0][1] - origen[1][1]) + 1) * (1 + ESPACIO) - ESPACIO + 0.12}
              height={(Math.abs(origen[0][0] - origen[1][0]) + 1) * (1 + ESPACIO) - ESPACIO + 0.12}
              rx="0.12"
            />
          )}

          {origen.map(([f, c], i) => {
            const [fd, cd] = destino[i];
            // Recortamos la flecha para que salga del borde de la casilla y no tape las letras
            const dx = centro(cd) - centro(c);
            const dy = centro(fd) - centro(f);
            const largo = Math.hypot(dx, dy);
            const ux = dx / largo;
            const uy = dy / largo;
            return (
              <line
                key={i}
                className="flecha"
                pathLength="1"
                x1={centro(c) + ux * 0.32}
                y1={centro(f) + uy * 0.32}
                x2={centro(cd) - ux * 0.38}
                y2={centro(fd) - uy * 0.38}
                markerEnd="url(#punta)"
                style={{ animationDelay: `${i * 180}ms` }}
              />
            );
          })}
        </svg>
      )}
    </div>
  );
}
