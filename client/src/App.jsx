// Componente principal de la aplicación.
// Guarda el estado (clave, mensaje, resultado, paso seleccionado) y reparte los datos a los demás componentes.
import { useEffect, useState } from "react";
import { obtenerMatriz, procesarMensaje } from "./api.js";
import Matriz from "./components/Matriz.jsx";
import Pares from "./components/Pares.jsx";
import Explicacion from "./components/Explicacion.jsx";

// Tiempo que dura cada paso cuando se reproduce solo (en milisegundos)
const TIEMPO_POR_PASO = 1800;

export default function App() {
  const [modo, setModo] = useState("encrypt");
  const [clave, setClave] = useState("SEGURIDAD");
  const [mensaje, setMensaje] = useState("LLEGAN REFUERZOS");
  const [matriz, setMatriz] = useState(null);
  const [resultado, setResultado] = useState(null);
  const [seleccionado, setSeleccionado] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [error, setError] = useState("");
  const [copiado, setCopiado] = useState(false);

  const cifrando = modo === "encrypt";

  // Cada vez que cambia la clave pedimos la matriz nueva.
  // Esperamos 250 ms para no hacer una petición por cada letra que se escribe.
  useEffect(() => {
    const espera = setTimeout(() => {
      obtenerMatriz(clave)
        .then(datos => {
          setMatriz(datos);
          setError("");
        })
        .catch(e => setError(e.message));
    }, 250);
    return () => clearTimeout(espera);
  }, [clave]);

  // Si cambia la clave, el mensaje o el modo, el resultado anterior ya no sirve
  useEffect(() => {
    setResultado(null);
    setReproduciendo(false);
  }, [clave, mensaje, modo]);

  // Reproducción automática: avanza un paso cada cierto tiempo y se detiene en el último
  useEffect(() => {
    if (!reproduciendo || !resultado) return;
    if (seleccionado >= resultado.steps.length - 1) {
      setReproduciendo(false);
      return;
    }
    const temporizador = setTimeout(() => setSeleccionado(s => s + 1), TIEMPO_POR_PASO);
    return () => clearTimeout(temporizador);
  }, [reproduciendo, seleccionado, resultado]);

  // Envía el mensaje al servidor y arranca la animación desde el primer paso
  async function enviar(evento) {
    evento.preventDefault();
    try {
      const datos = await procesarMensaje(modo, mensaje, clave);
      setResultado(datos);
      setSeleccionado(0);
      setReproduciendo(true);
      setError("");
    } catch (e) {
      setError(e.message);
      setResultado(null);
    }
  }

  // Toma el texto cifrado y lo pone como mensaje para descifrarlo (sirve para comprobar que vuelve al original)
  function descifrarResultado() {
    setModo("decrypt");
    setMensaje(resultado.output);
  }

  // Copia el resultado al portapapeles
  async function copiar() {
    await navigator.clipboard.writeText(resultado.output);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1500);
  }

  // Mueve el paso seleccionado hacia adelante o hacia atrás sin salirse de la lista
  function moverPaso(cantidad) {
    setReproduciendo(false);
    setSeleccionado(s => Math.min(Math.max(s + cantidad, 0), resultado.steps.length - 1));
  }

  const paso = resultado ? resultado.steps[seleccionado] : null;

  return (
    <div className="pagina">
      <header className="cabecera">
        <p className="cabecera-curso">Actividad 10 % · Desarrollo Web Full Stack</p>
        <h1>Playfair</h1>
        <p className="cabecera-texto">
          El cifrado de pares de letras que usó el ejército británico desde 1854. Escribe una clave y un mensaje, y
          mira cómo cada par se mueve dentro de la matriz.
        </p>
      </header>

      <main className="tablero">
        <form className="panel" onSubmit={enviar}>
          <div className="modos" role="tablist" aria-label="Modo">
            <button type="button" role="tab" aria-selected={cifrando} className={cifrando ? "modo activo" : "modo"} onClick={() => setModo("encrypt")}>
              Cifrar
            </button>
            <button type="button" role="tab" aria-selected={!cifrando} className={!cifrando ? "modo activo" : "modo"} onClick={() => setModo("decrypt")}>
              Descifrar
            </button>
          </div>

          <label className="campo">
            <span>Clave</span>
            <input value={clave} onChange={e => setClave(e.target.value)} placeholder="Ejemplo: SEGURIDAD" />
          </label>

          <label className="campo">
            <span>{cifrando ? "Mensaje original" : "Mensaje cifrado"}</span>
            <textarea value={mensaje} onChange={e => setMensaje(e.target.value)} rows={3} />
          </label>

          <button className="boton-principal" type="submit">
            {cifrando ? "Cifrar mensaje" : "Descifrar mensaje"}
          </button>

          {error && <p className="error" role="alert">{error}</p>}

          <ul className="leyenda">
            <li><span className="muestra muestra-clave" /> Letra de la clave</li>
            <li><span className="muestra muestra-origen" /> Par original</li>
            <li><span className="muestra muestra-destino" /> Par resultado</li>
          </ul>
        </form>

        <section className="escenario" aria-label="Matriz de 5 por 5">
          {matriz && <Matriz matriz={matriz.matrix} letrasClave={matriz.keyLetters} paso={paso} />}

          {resultado && (
            <div className="controles">
              <button type="button" onClick={() => moverPaso(-1)} disabled={seleccionado === 0}>Anterior</button>
              <button
                type="button"
                onClick={() => {
                  // Si ya terminó, vuelve a empezar desde el primer paso
                  if (seleccionado === resultado.steps.length - 1) setSeleccionado(0);
                  setReproduciendo(!reproduciendo);
                }}
              >
                {reproduciendo ? "Pausar" : "Reproducir"}
              </button>
              <button type="button" onClick={() => moverPaso(1)} disabled={seleccionado === resultado.steps.length - 1}>Siguiente</button>
            </div>
          )}
        </section>
      </main>

      {resultado && (
        <section className="recorrido">
          <Pares pasos={resultado.steps} seleccionado={seleccionado} alSeleccionar={i => { setReproduciendo(false); setSeleccionado(i); }} />
          <Explicacion paso={paso} numero={seleccionado + 1} total={resultado.steps.length} cifrando={cifrando} />

          <div className="resultado">
            <p className="resultado-etiqueta">{cifrando ? "Mensaje cifrado" : "Mensaje recuperado"}</p>
            <p className="resultado-texto">{resultado.output}</p>
            {!cifrando && resultado.output.includes("X") && (
              <p className="resultado-nota">Las X que no tengan sentido son de relleno y se quitan al leer el mensaje.</p>
            )}
            <div className="resultado-acciones">
              <button type="button" onClick={copiar}>{copiado ? "Copiado" : "Copiar"}</button>
              {cifrando && <button type="button" onClick={descifrarResultado}>Descifrar este resultado</button>}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
