import assert from "node:assert/strict";
import { test } from "node:test";
import {
  columnaDe,
  cotizar,
  diasDelMes,
  llegadasPosibles,
  mensajeDeReserva,
  salidasPosibles,
  sumarDias,
  type Noche,
} from "./estadia.ts";

/** Una letra por noche desde el 1 de marzo de 2027: b = baja, A = alta (mínimo 2), x = ocupada. */
const noches = (patron: string): Noche[] =>
  [...patron].map((letra, i) => ({
    dia: sumarDias("2027-03-01", i),
    libre: letra !== "x",
    precio: letra === "A" ? 1_200_000 : 700_000,
    minimo: letra === "A" ? 2 : 1,
  }));

test("se puede salir el día en que llega otro grupo, pero no después", () => {
  assert.deepEqual(salidasPosibles("2027-03-01", noches("bbxb")), [
    "2027-03-02",
    "2027-03-03",
  ]);
});

test("en temporada alta no se ofrece una sola noche", () => {
  assert.deepEqual(salidasPosibles("2027-03-01", noches("AAx")), [
    "2027-03-03",
  ]);
});

test("al entrar a temporada alta rige el mínimo mayor", () => {
  assert.deepEqual(salidasPosibles("2027-03-01", noches("bAx")), [
    "2027-03-02",
    "2027-03-03",
  ]);
});

test("no se puede llegar un día ocupado ni a un hueco menor que el mínimo", () => {
  assert.deepEqual([...llegadasPosibles(noches("xAxbx"))], ["2027-03-04"]);
  assert.deepEqual(salidasPosibles("2030-01-01", noches("b")), []);
});

test("cotiza noche por noche, con aseo y anticipo", () => {
  const d = {
    capacidadMaxima: 12,
    aseo: 150_000,
    anticipoPorcentaje: 50,
    noches: noches("bAAb"),
  };
  assert.deepEqual(cotizar("2027-03-01", "2027-03-04", d), {
    noches: 3,
    hospedaje: 3_100_000,
    aseo: 150_000,
    total: 3_250_000,
    anticipo: 1_625_000,
  });
});

test("el calendario empieza en lunes y tiene todos los días", () => {
  assert.equal(columnaDe("2027-03-01"), 1);
  assert.equal(columnaDe("2027-05-01"), 6);
  assert.equal(columnaDe("2027-08-01"), 7);
  assert.equal(diasDelMes("2027-02").at(-1), "2027-02-28");
  assert.equal(diasDelMes("2028-02").at(-1), "2028-02-29");
  assert.equal(diasDelMes("2027-12").length, 31);
});

test("el mensaje lleva fechas con año, personas y total", () => {
  const texto = mensajeDeReserva({
    llegada: "2027-01-08",
    salida: "2027-01-11",
    noches: 3,
    personas: 8,
    total: 3_750_000,
  });
  assert.match(texto, /Llegada: viernes 8 de enero de 2027/);
  assert.match(texto, /\(3 noches\)\nPersonas: 8/);
  assert.match(texto, /\$3\.750\.000/);
});
