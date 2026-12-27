import type { Metadata } from "next";
import { Section } from "@/components/ui";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: `Tratamiento de datos personales | ${site.name}`,
  description:
    "Qué datos guarda Villa Areka cuando pides una reserva, para qué los usa y cómo pedir que los corrija o los borre.",
  path: "/datos-personales",
  imageAlt: `${site.name}, finca de descanso en Villavicencio`,
});

const { nombre, correo, telefono, direccion } = site.responsable;
const medios = [correo, telefono].filter(Boolean).join(" o ");

const apartados = [
  {
    titulo: "Quién es responsable",
    texto: [
      `${nombre || site.name}, ${direccion}.`,
      medios
        ? `Para cualquier tema sobre tus datos, escríbenos a ${medios}.`
        : "Para cualquier tema sobre tus datos, responde al mensaje con el que te contactamos.",
    ],
  },
  {
    titulo: "Qué datos guardamos",
    texto: [
      "Tu nombre y tu celular, el correo y el mensaje si los escribes, y las fechas y el número de personas de la estadía. También guardamos la fecha en que nos autorizaste y las condiciones que aceptaste.",
      "No pedimos datos sensibles ni datos de tarjetas en este sitio.",
    ],
  },
  {
    titulo: "Para qué los usamos",
    texto: [
      "Para responder tu solicitud, gestionar tu reserva y sus pagos, atenderte durante la estadía y cumplir las obligaciones legales del hospedaje.",
      "No los vendemos ni los usamos para enviarte publicidad.",
    ],
  },
  {
    titulo: "Quién más los ve",
    texto: [
      "Las personas que administran y cuidan la finca, y los servicios tecnológicos donde funciona este sitio y se guarda la información, que pueden estar fuera de Colombia. También las autoridades, cuando la ley lo exija.",
    ],
  },
  {
    titulo: "Cuáles son tus derechos",
    texto: [
      "Puedes conocer, actualizar y corregir tus datos, pedir prueba de tu autorización, saber cómo los hemos usado, retirar la autorización y pedir que los borremos si no hay una obligación legal o contractual de conservarlos.",
      "Respondemos las consultas en máximo 10 días hábiles y los reclamos en máximo 15. Si no quedas conforme, puedes acudir a la Superintendencia de Industria y Comercio.",
    ],
  },
  {
    titulo: "Cuánto tiempo los conservamos",
    texto: [
      "El tiempo necesario para los fines anteriores y el que exijan las normas contables, tributarias y de turismo.",
    ],
  },
];

export default function DatosPersonales() {
  return (
    <>
      {/* Fondo oscuro: el encabezado del sitio es claro y va encima. */}
      <Section className="bg-selva text-arena pt-36 sm:pt-44">
        <h1 className="display text-4xl sm:text-5xl">
          Cómo cuidamos tus datos
        </h1>
        <p className="text-arena/80 mt-5 max-w-2xl">
          Política de tratamiento de datos personales de {site.name}, según la
          Ley 1581 de 2012. Vigente desde el 25 de diciembre de 2026.
        </p>
      </Section>
      <Section className="bg-arena">
        <div className="max-w-2xl space-y-10">
          {apartados.map((a) => (
            <section key={a.titulo}>
              <h2 className="display text-2xl">{a.titulo}</h2>
              {a.texto.map((parrafo) => (
                <p key={parrafo} className="text-tinta/80 mt-3 leading-relaxed">
                  {parrafo}
                </p>
              ))}
            </section>
          ))}
        </div>
      </Section>
    </>
  );
}
