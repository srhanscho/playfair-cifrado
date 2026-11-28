// Aquí se crea la aplicación de express con sus rutas.
// Está separada de index.js para poder usarla en dos lugares:
// en el computador (index.js la pone a escuchar en un puerto) y en vercel (api/index.js la exporta).
import express from "express";
import { buildMatrix, encrypt, decrypt } from "./playfair.js";

const app = express();

// Permite leer el cuerpo de las peticiones cuando viene en json
app.use(express.json());

// Función de ayuda para no repetir el try/catch en cada ruta.
// Si algo sale mal (por ejemplo una clave vacía) responde con error 400 y el mensaje explicando qué pasó.
function responder(funcion) {
  return (req, res) => {
    try {
      res.json(funcion(req));
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  };
}

// Devuelve la matriz de una clave. Ejemplo: /api/matrix?key=SEGURIDAD
app.get("/api/matrix", responder(req => buildMatrix(req.query.key)));

// Cifra un mensaje. Recibe { message, key }
app.post("/api/encrypt", responder(req => encrypt(req.body.message, req.body.key)));

// Descifra un mensaje. Recibe { message, key }
app.post("/api/decrypt", responder(req => decrypt(req.body.message, req.body.key)));

export default app;
