/** Fechas y precio de una estadía. Los días son textos AAAA-MM-DD, sin hora ni zona horaria. */

export type Noche = {
  dia: string;
  libre: boolean;
  precio: number;
  minimo: number;
};

/** Lo que se acepta al pedir la reserva. La versión cambia con cualquier corrección. */
export type Condiciones = {
  version: string;
  reglas: { titulo: string; texto: string }[];
  politica: string[];
};

/** Respuesta de /api/disponibilidad. La calcula el backend; el sitio solo suma. */
export type Disponibilidad = {
  capacidadMaxima: number;
  aseo: number;
  anticipoPorcentaje: number;
  condiciones: Condiciones;
  noches: Noche[];
};

const UN_DIA = 86_400_000;

export const sumarDias = (dia: string, n: number) =>
  new Date(Date.parse(`${dia}T00:00:00Z`) + n * UN_DIA)
    .toISOString()
    .slice(0, 10);

/**
 * Días en los que se puede salir si se llega ese día: todas las noches deben estar
 * libres y se debe cumplir el mínimo. Se puede salir el día en que llega otro grupo.
 */
export function salidasPosibles(llegada: string, noches: Noche[]): string[] {
  const inicio = noches.findIndex((n) => n.dia === llegada);
  const salidas: string[] = [];
  let minimo = 1;
  for (let i = inicio; i >= 0 && noches[i]?.libre; i++) {
    minimo = Math.max(minimo, noches[i].minimo);
    if (i - inicio + 1 >= minimo) salidas.push(sumarDias(noches[i].dia, 1));
  }
  return salidas;
}

/** Solo se ofrece llegar un día desde el que exista al menos una salida válida. */
export const llegadasPosibles = (noches: Noche[]): Set<string> =>
  new Set(
    noches
      .filter((n) => salidasPosibles(n.dia, noches).length > 0)
      .map((n) => n.dia),
  );

export function cotizar(
  llegada: string,
  salida: string,
  d: Pick<Disponibilidad, "noches" | "aseo" | "anticipoPorcentaje">,
) {
  const elegidas = d.noches.filter((n) => llegada <= n.dia && n.dia < salida);
  const hospedaje = elegidas.reduce((suma, n) => suma + n.precio, 0);
  const total = hospedaje + d.aseo;
  return {
    noches: elegidas.length,
    hospedaje,
    aseo: d.aseo,
    total,
    anticipo: Math.round((total * d.anticipoPorcentaje) / 100),
  };
}

export const diasDelMes = (mes: string): string[] => {
  const [anio, numero] = mes.split("-").map(Number);
  const cantidad = new Date(Date.UTC(anio, numero, 0)).getUTCDate();
  return Array.from({ length: cantidad }, (_, i) => sumarDias(`${mes}-01`, i));
};

/** Columna del día en un calendario que empieza en lunes: de 1 a 7. */
export const columnaDe = (dia: string) =>
  ((new Date(`${dia}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;

export const moverMes = (mes: string, n: number) => {
  const [anio, numero] = mes.split("-").map(Number);
  return new Date(Date.UTC(anio, numero - 1 + n, 1)).toISOString().slice(0, 7);
};

const formato = (opciones: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat("es-CO", { timeZone: "UTC", ...opciones });
  return (dia: string) =>
    f.format(new Date(`${dia}T12:00:00Z`)).replace(",", "");
};

export const nombreDelMes = (mes: string) =>
  formato({ month: "long", year: "numeric" })(`${mes}-01`);
export const diaLargo = formato({
  weekday: "long",
  day: "numeric",
  month: "long",
});
export const diaConAnio = formato({
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const numero = new Intl.NumberFormat("es-CO");
export const enPesos = (valor: number) => `$${numero.format(valor)}`;

export const enNoches = (n: number) => `${n} ${n === 1 ? "noche" : "noches"}`;

export const mensajeDeReserva = (s: {
  llegada: string;
  salida: string;
  noches: number;
  personas: number;
  total: number;
}) =>
  `¡Hola! Quiero reservar Villa Areka.

Llegada: ${diaConAnio(s.llegada)}
Salida: ${diaConAnio(s.salida)} (${enNoches(s.noches)})
Personas: ${s.personas}
Total que vi en el sitio: ${enPesos(s.total)}, con aseo

¿Me confirman la fecha?`;
