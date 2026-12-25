/** Solicitud de reserva: lo que escribe la persona y el envío a /api/solicitudes. */

export type Contacto = {
  nombre: string;
  telefono: string;
  correo: string;
  mensaje: string;
};

export const CONTACTO_VACIO: Contacto = {
  nombre: "",
  telefono: "",
  correo: "",
  mensaje: "",
};

export type EstadiaPedida = {
  llegada: string;
  salida: string;
  personas: number;
  total: number;
};

export type Enviada = EstadiaPedida & {
  codigo: string | null;
  nombre: string;
  telefono: string;
};

type Resultado =
  | { codigo: string | null }
  /** Con `total`, el precio cambió desde que la persona abrió el calendario. */
  | { error: string; total?: number };

export async function enviarSolicitud(
  datos: EstadiaPedida & Contacto & { empresa: string; autoriza: boolean },
): Promise<Resultado> {
  try {
    const r = await fetch("/api/solicitudes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    if (!r.ok) {
      const falla = (await r.json()) as { error?: string; total?: number };
      return {
        error:
          falla.error ?? "No pudimos enviar tu solicitud. Intenta de nuevo.",
        total: falla.total,
      };
    }
    const { codigo } = (await r.json()) as { codigo?: string | null };
    return { codigo: codigo ?? null };
  } catch {
    return { error: "No hay conexión. Revisa tu internet y envía de nuevo." };
  }
}
