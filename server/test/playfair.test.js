// Pruebas de la lógica de playfair. Se corren con: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMatrix, prepareMessage, encrypt, decrypt } from "../src/playfair.js";

test("La matriz pone primero la clave sin letras repetidas", () => {
  const { matrix } = buildMatrix("SEGURIDAD");
  assert.deepEqual(matrix, [
    ["S", "E", "G", "U", "R"],
    ["I", "D", "A", "B", "C"],
    ["F", "H", "K", "L", "M"],
    ["N", "O", "P", "Q", "T"],
    ["V", "W", "X", "Y", "Z"],
  ]);
});

test("La matriz junta la j con la i y quita tildes y espacios", () => {
  const { matrix } = buildMatrix("Jóse ñu");
  assert.deepEqual(matrix[0], ["I", "O", "S", "E", "N"]);
  assert.equal(matrix.flat().includes("J"), false);
});

test("Una clave sin letras da error", () => {
  assert.throws(() => buildMatrix("123"), /clave/i);
});

test("Las letras repetidas se separan con x y una letra sola al final se completa con x", () => {
  assert.deepEqual(prepareMessage("LLEGAN REFUERZOS").pairs, ["LX", "LE", "GA", "NR", "EF", "UE", "RZ", "OS"]);
  assert.deepEqual(prepareMessage("HOLA").pairs, ["HO", "LA"]);
  assert.deepEqual(prepareMessage("ABC").pairs, ["AB", "CX"]);
});

test("El cifrado da el mismo resultado del ejemplo del documento", () => {
  const result = encrypt("LLEGAN REFUERZOS", "SEGURIDAD");
  assert.equal(result.output, "KYHUAKTSSHRGCRNE");
  assert.deepEqual(result.steps.map(s => s.rule), ["rectangle", "rectangle", "column", "rectangle", "rectangle", "row", "column", "rectangle"]);
});

test("Al llegar al borde de una fila o columna se vuelve al otro extremo", () => {
  // La r es la última de la fila 1, así que pasa a la s. La z es la última de la columna 5, así que pasa a la r
  assert.equal(encrypt("UR", "SEGURIDAD").output, "RS");
  assert.equal(encrypt("TZ", "SEGURIDAD").output, "ZR");
});

test("Descifrar devuelve el mensaje original", () => {
  const result = decrypt("KYHUAKTSSHRGCRNE", "SEGURIDAD");
  assert.equal(result.output, "LXLEGANREFUERZOS");
});

test("Un texto cifrado con cantidad impar de letras da error", () => {
  assert.throws(() => decrypt("ABC", "SEGURIDAD"), /par/i);
});

test("Un par cifrado con dos letras iguales da error", () => {
  assert.throws(() => decrypt("AABC", "SEGURIDAD"), /iguales/i);
});

test("Cada paso guarda la posición de las letras originales y de las nuevas", () => {
  const [first] = encrypt("LX", "SEGURIDAD").steps;
  assert.deepEqual(first.from, [[2, 3], [4, 2]]);
  assert.deepEqual(first.to, [[2, 2], [4, 3]]);
});
