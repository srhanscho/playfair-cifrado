// Funciones para hablar con el servidor.
// Gracias al proxy de vite, /api se manda a http://localhost:3001

// Hace la petición y, si el servidor responde con error, lanza ese mensaje para mostrarlo en pantalla
async function pedir(url, opciones) {
  const respuesta = await fetch(url, opciones);
  const datos = await respuesta.json();
  if (!respuesta.ok) throw new Error(datos.error);
  return datos;
}

// Pide la matriz de 5x5 para una clave
export function obtenerMatriz(clave) {
  return pedir(`/api/matrix?key=${encodeURIComponent(clave)}`);
}

// Cifra o descifra según el modo ("encrypt" o "decrypt")
export function procesarMensaje(modo, mensaje, clave) {
  return pedir(`/api/${modo}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: mensaje, key: clave }),
  });
}
