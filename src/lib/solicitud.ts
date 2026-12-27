/** Solicitud de reserva: lo que escribe la persona y el envío a /api/solicitudes. */

import type { Condiciones } from "./estadia";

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

/** Trae `total` o `condiciones` si cambiaron desde que la persona abrió el calendario. */
type Falla = { error: string; total?: number; condiciones?: Condiciones };

type Resultado = { codigo: string | null } | Falla;

export async function enviarSolicitud(
  datos: EstadiaPedida &
    Contacto & {
      empresa: string;
      autoriza: boolean;
      acepta: boolean;
      condiciones: string;
    },
): Promise<Resultado> {
  try {
    const r = await fetch("/api/solicitudes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    if (!r.ok) {
      const falla = (await r.json()) as Partial<Falla>;
      return {
        ...falla,
        error:
          falla.error ?? "No pudimos enviar tu solicitud. Intenta de nuevo.",
      };
    }
    const { codigo } = (await r.json()) as { codigo?: string | null };
    return { codigo: codigo ?? null };
  } catch {
    return { error: "No hay conexión. Revisa tu internet y envía de nuevo." };
  }
}
