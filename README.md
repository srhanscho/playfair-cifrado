# Playfair, cifrado paso a paso

Aplicación web para la actividad 10 % de Desarrollo Web Full Stack.
Cifra y descifra mensajes con el cifrado de playfair y muestra cada paso dentro de la matriz de 5x5.

Autor: Han's Sebastián De Ávila Sánchez

## Qué hace

- Arma la matriz de 5x5 a partir de la clave que escribas.
- Divide el mensaje en pares de letras.
- Cifra o descifra cada par y dibuja en la matriz qué letras se usaron y en cuáles se convirtieron.
- Explica con palabras qué regla se aplicó en cada paso (misma fila, misma columna o rectángulo).
- Puede reproducir los pasos solos, uno detrás de otro.

## Tecnologías

- Frontend: react con vite.
- Backend: node con express.
- Pruebas: el módulo de pruebas que ya trae node (`node --test`).

## Estructura de carpetas

```
playfair-app/
├── api/
│   └── index.js             Entrada para vercel, usa la misma app de express
├── vercel.json              Configuración del despliegue en vercel
├── server/                  Backend (api)
│   ├── src/
│   │   ├── playfair.js      Lógica del cifrado (matriz, pares y reglas)
│   │   ├── app.js           App de express con las rutas de la api
│   │   └── index.js         Arranca el servidor en el computador
│   └── test/
│       └── playfair.test.js Pruebas de la lógica
└── client/                  Frontend (react)
    ├── index.html
    ├── vite.config.js       Manda las peticiones /api al servidor
    └── src/
        ├── App.jsx          Componente principal, guarda el estado
        ├── api.js           Funciones que llaman al servidor
        ├── styles.css       Estilos de toda la página
        └── components/
            ├── Matriz.jsx       Dibuja la matriz y las flechas
            ├── Pares.jsx        Lista de pares del mensaje
            └── Explicacion.jsx  Explica la regla de cada paso
```

## Cómo ejecutarla

Necesitas tener node instalado (versión 18 o más nueva).

1. Instalar las dependencias de todo el proyecto:

```
npm run install:all
```

2. Arrancar el servidor y la página al mismo tiempo:

```
npm run dev
```

3. Abrir en el navegador: http://localhost:5173

El servidor queda en el puerto 3001 y la página en el 5173.

## Cómo correr las pruebas

```
npm test
```

Las pruebas revisan, entre otras cosas, que el ejemplo del documento dé el resultado correcto:
la clave SEGURIDAD con el mensaje LLEGAN REFUERZOS debe dar KYHUAKTSSHRGCRNE.

## Rutas de la api

| Método | Ruta | Qué recibe | Qué devuelve |
|---|---|---|---|
| GET | `/api/matrix?key=SEGURIDAD` | La clave en la url | La matriz de 5x5 |
| POST | `/api/encrypt` | `{ "message": "...", "key": "..." }` | Los pares, cada paso y el mensaje cifrado |
| POST | `/api/decrypt` | `{ "message": "...", "key": "..." }` | Los pares, cada paso y el mensaje descifrado |

Si algo está mal (por ejemplo una clave sin letras), la api responde con error 400 y un mensaje que explica el problema.
