import { CalendarioReserva } from "@/components/calendario-reserva";
import { Section, Eyebrow, Button } from "@/components/ui";
import { integrations, pasosReserva, site } from "@/lib/site";

/** Reserva: disponibilidad y precio en el sitio; la solicitud llega por WhatsApp. */
export function Booking() {
  return (
    <Section id="reservar" className="bg-selva text-arena">
      <div className="grid gap-12 md:grid-cols-2 md:items-start">
        <div>
          <Eyebrow className="text-oro-300">Reserva tu descanso</Eyebrow>
          <h2 className="display mt-4 text-4xl sm:text-5xl">
            {site.contact.whatsapp ? "Aparta" : "Encuentra"} tus días en Villa
            Areka
          </h2>
          <p className="text-arena/75 mt-5 max-w-md">
            Mira qué fechas están libres y cuánto cuesta tu estadía. La finca
            completa es para tu grupo.
          </p>
          {/* Los pasos incluyen escribir por WhatsApp: sin número no se pueden cumplir. */}
          {site.contact.whatsapp && (
            <ol className="mt-10 max-w-md space-y-6">
              {pasosReserva.map((paso, i) => (
                <li key={paso.titulo} className="flex gap-5">
                  <span
                    className="display text-oro w-5 shrink-0 text-3xl"
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold">{paso.titulo}</h3>
                    <p className="text-arena/75 mt-1 text-sm">{paso.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
          {integrations.airbnbUrl && (
            <Button
              href={integrations.airbnbUrl}
              variant="outline"
              className="mt-10"
            >
              Reservar en Airbnb
            </Button>
          )}
        </div>
        <CalendarioReserva />
      </div>
    </Section>
  );
}
