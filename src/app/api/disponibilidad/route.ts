/**
 * Pasa al navegador la disponibilidad del backend, sin exponer su dirección.
 * La red de distribución guarda la respuesta 5 minutos: así cada visita no gasta
 * créditos del backend. No se usa la caché de Next porque, después de un rato sin
 * visitas, mostraría primero los datos viejos.
 */
export const dynamic = "force-dynamic";

const sinDatos = () =>
  Response.json(
    { error: "No se pudo consultar la disponibilidad." },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );

export async function GET() {
  const backend = process.env.BACKEND_URL;
  if (!backend) return sinDatos();
  try {
    const respuesta = await fetch(new URL("/api/disponibilidad", backend), {
      cache: "no-store",
      signal: AbortSignal.timeout(9_000),
    });
    if (!respuesta.ok) return sinDatos();
    const datos = await respuesta.json();
    if (!Array.isArray(datos?.noches)) return sinDatos();
    return Response.json(datos, {
      headers: { "Cache-Control": "public, max-age=0, s-maxage=300" },
    });
  } catch {
    return sinDatos();
  }
}
