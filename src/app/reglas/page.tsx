import type { Metadata } from "next";
import { Button, Section } from "@/components/ui";
import type { Disponibilidad } from "@/lib/estadia";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: `Reglas y condiciones | ${site.name}`,
  description:
    "Horas de llegada y salida, mascotas, visitas, música y piscina en Villa Areka, y qué pasa si cancelas o cambias la fecha.",
  path: "/reglas",
  imageAlt: `${site.name}, finca de descanso en Villavicencio`,
});

// Las reglas se cambian en el panel: no se fijan al compilar el sitio.
export const dynamic = "force-dynamic";
export const maxDuration = 30;

async function leer(): Promise<Disponibilidad | null> {
  const backend = process.env.BACKEND_URL;
  if (!backend) return null;
  try {
    const r = await fetch(new URL("/api/disponibilidad", backend), {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(20_000),
    });
    if (!r.ok) return null;
    const datos = (await r.json()) as Disponibilidad;
    return datos.condiciones ? datos : null;
  } catch {
    return null;
  }
}

export default async function Reglas() {
  const datos = await leer();
  return (
    <>
      {/* Fondo oscuro: el encabezado del sitio es claro y va encima. */}
      <Section className="bg-selva text-arena pt-36 sm:pt-44">
        <h1 className="display text-4xl sm:text-5xl">Reglas y condiciones</h1>
        <p className="text-arena/80 mt-5 max-w-2xl">
          Lo que aceptas al pedir una reserva en {site.name}.
        </p>
      </Section>
      <Section className="bg-arena">
        {datos ? (
          <Contenido datos={datos} />
        ) : (
          <p className="max-w-2xl">
            No pudimos cargar las reglas. Recarga la página en unos minutos.
          </p>
        )}
      </Section>
    </>
  );
}

function Contenido({ datos }: { datos: Disponibilidad }) {
  const { reglas, politica } = datos.condiciones;
  return (
    <div className="max-w-2xl space-y-14">
      <section>
        <h2 className="display text-3xl">Reglas de la casa</h2>
        <dl className="border-tinta/15 mt-6 border-t">
          {reglas.map((r) => (
            <div
              key={r.titulo}
              className="border-tinta/15 grid gap-1 border-b py-4 sm:grid-cols-[10rem_1fr]"
            >
              <dt className="font-semibold">{r.titulo}</dt>
              <dd className="text-tinta/80 whitespace-pre-line">{r.texto}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h2 className="display text-3xl">Precio y anticipo</h2>
        <p className="text-tinta/80 mt-4 leading-relaxed">
          El precio es por la finca completa, para máximo{" "}
          {datos.capacidadMaxima} personas, e incluye el aseo. La reserva queda
          confirmada cuando recibimos el anticipo del {datos.anticipoPorcentaje}{" "}
          %.
        </p>
      </section>
      <section>
        <h2 className="display text-3xl">Cancelaciones y cambios de fecha</h2>
        <ul className="text-tinta/80 mt-4 list-disc space-y-3 pl-5 leading-relaxed">
          {politica.map((regla) => (
            <li key={regla}>{regla}</li>
          ))}
        </ul>
      </section>
      <Button href="/#reservar">Ver fechas y precios</Button>
    </div>
  );
}
