/**
 * Envía al backend la solicitud de reserva, sin exponer su dirección. El backend valida
 * todo: aquí solo se limita el tamaño y se traduce una falla a un mensaje entendible.
 */
export const maxDuration = 30;

const TAMANO_MAXIMO = 4_000;

const responder = (estado: number, cuerpo: object) =>
  Response.json(cuerpo, {
    status: estado,
    headers: { "Cache-Control": "no-store" },
  });

export async function POST(peticion: Request) {
  const backend = process.env.BACKEND_URL;
  const noDisponible = () =>
    responder(503, {
      error: "No pudimos enviar tu solicitud. Intenta de nuevo en un minuto.",
    });
  if (!backend) return noDisponible();

  const cuerpo = await peticion.text();
  if (cuerpo.length > TAMANO_MAXIMO) {
    return responder(413, { error: "El mensaje es muy largo." });
  }
  try {
    const respuesta = await fetch(new URL("/api/solicitudes", backend), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: cuerpo,
      cache: "no-store",
      // Tras un rato sin uso, el panel tarda unos segundos en despertar.
      signal: AbortSignal.timeout(25_000),
    });
    const datos = await respuesta.json();
    if (respuesta.status >= 500) return noDisponible();
    return responder(respuesta.status, datos);
  } catch {
    return noDisponible();
  }
}
