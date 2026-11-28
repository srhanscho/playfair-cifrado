// Lógica del cifrado playfair.
// Aquí no hay nada de express ni de la página, solo funciones que reciben texto y devuelven resultados.

// Alfabeto de 25 letras: la j no está porque se junta con la i
const ALFABETO = "ABCDEFGHIKLMNOPQRSTUVWXYZ";
const TAMANO = 5;

// Limpia un texto para poder cifrarlo.
// Pasa todo a mayúsculas, quita las tildes (á queda a, ñ queda n),
// cambia la j por i y borra todo lo que no sea letra (espacios, números, signos).
export function normalize(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/J/g, "I")
    .replace(/[^A-Z]/g, "");
}

// Arma la matriz de 5x5.
// Primero van las letras de la clave sin repetir y después el resto del alfabeto en orden.
export function buildMatrix(clave) {
  const claveLimpia = normalize(clave);
  if (!claveLimpia) throw new Error("La clave debe tener al menos una letra.");

  // Vamos juntando letras en orden, saltando las que ya están
  let letras = "";
  for (const letra of claveLimpia + ALFABETO) {
    if (!letras.includes(letra)) letras += letra;
  }

  // Partimos las 25 letras en 5 filas de 5
  const matriz = [];
  for (let fila = 0; fila < TAMANO; fila++) {
    matriz.push(letras.slice(fila * TAMANO, fila * TAMANO + TAMANO).split(""));
  }

  return { cleanKey: claveLimpia, keyLetters: [...new Set(claveLimpia)], matrix: matriz };
}

// Divide el mensaje en pares de letras.
// Si un par tiene dos letras iguales (como LL) se mete una X en medio.
// Si al final queda una letra sola, se completa con X.
export function prepareMessage(mensaje) {
  const limpio = normalize(mensaje);
  if (!limpio) throw new Error("El mensaje debe tener al menos una letra.");

  const pares = [];
  let i = 0;
  while (i < limpio.length) {
    const primera = limpio[i];
    const segunda = limpio[i + 1];

    if (segunda === undefined || primera === segunda) {
      // Letra sola al final o letras repetidas: se completa con X y avanzamos solo una
      pares.push(primera + "X");
      i += 1;
    } else {
      // Par normal: tomamos las dos letras y avanzamos dos
      pares.push(primera + segunda);
      i += 2;
    }
  }

  return { clean: limpio, pairs: pares };
}

// Busca en qué fila y columna está una letra dentro de la matriz
function buscarPosicion(matriz, letra) {
  for (let fila = 0; fila < TAMANO; fila++) {
    const columna = matriz[fila].indexOf(letra);
    if (columna !== -1) return [fila, columna];
  }
  throw new Error(`La letra ${letra} no está en la matriz.`);
}

// Hace que una posición no se salga de la matriz.
// Por ejemplo, si estoy en la columna 4 (la última) y me muevo a la derecha, vuelvo a la 0.
function darVuelta(posicion) {
  return (posicion + TAMANO) % TAMANO;
}

// Aplica las tres reglas de playfair a un par de letras.
// direccion es 1 para cifrar (derecha o abajo) y -1 para descifrar (izquierda o arriba).
function transformarPar(matriz, par, direccion) {
  const [fila1, col1] = buscarPosicion(matriz, par[0]);
  const [fila2, col2] = buscarPosicion(matriz, par[1]);
  let destino;
  let regla;

  if (fila1 === fila2) {
    // Regla 1: las dos letras están en la misma fila, cada una se mueve de lado
    regla = "row";
    destino = [[fila1, darVuelta(col1 + direccion)], [fila2, darVuelta(col2 + direccion)]];
  } else if (col1 === col2) {
    // Regla 2: las dos letras están en la misma columna, cada una se mueve hacia arriba o abajo
    regla = "column";
    destino = [[darVuelta(fila1 + direccion), col1], [darVuelta(fila2 + direccion), col2]];
  } else {
    // Regla 3: forman un rectángulo, cada letra se queda en su fila y toma la columna de la otra
    regla = "rectangle";
    destino = [[fila1, col2], [fila2, col1]];
  }

  const resultado = destino.map(([fila, columna]) => matriz[fila][columna]).join("");
  return { input: par, output: resultado, rule: regla, from: [[fila1, col1], [fila2, col2]], to: destino };
}

// Pasa todos los pares por la matriz y junta el resultado
function procesar(pares, clave, direccion) {
  const { matrix, cleanKey, keyLetters } = buildMatrix(clave);
  const pasos = pares.map(par => transformarPar(matrix, par, direccion));
  const resultado = pasos.map(paso => paso.output).join("");
  return { key: cleanKey, keyLetters, matrix, pairs: pares, steps: pasos, output: resultado };
}

// Cifra un mensaje con una clave
export function encrypt(mensaje, clave) {
  const { clean, pairs } = prepareMessage(mensaje);
  return { mode: "encrypt", clean, ...procesar(pairs, clave, 1) };
}

// Descifra un mensaje que ya fue cifrado con playfair.
// Antes revisa que el texto tenga sentido: cantidad par de letras y ningún par con letras iguales.
export function decrypt(cifrado, clave) {
  const limpio = normalize(cifrado);
  if (!limpio) throw new Error("El mensaje cifrado debe tener al menos una letra.");
  if (limpio.length % 2 !== 0) throw new Error("El mensaje cifrado debe tener un número par de letras.");

  const pares = limpio.match(/../g);
  const parMalo = pares.find(par => par[0] === par[1]);
  if (parMalo) throw new Error(`El par ${parMalo} tiene dos letras iguales, así que no puede venir de playfair.`);

  return { mode: "decrypt", clean: limpio, ...procesar(pares, clave, -1) };
}
