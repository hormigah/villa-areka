/**
 * Configuración central de Villa Areka.
 * Un único lugar para editar marca, contacto, ubicación e integraciones.
 * Los valores marcados como PENDIENTE se completan cuando el negocio los defina.
 */

import { numeroWhatsApp } from "./whatsapp";

export const site = {
  name: "Villa Areka",
  tagline: "Naturaleza & Descanso",
  // Frase de una línea para metadatos y redes.
  description:
    "Finca y casa de descanso con piscina en la vereda Apiay, Villavicencio (Meta). Alquiler por días en los Llanos Orientales: naturaleza, tranquilidad y el descanso del piedemonte llanero, ideal para estancias cortas en familia.",
  // URL pública del sitio (ajústala al dominio real cuando exista).
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://villaareka.com",
  locale: "es_CO",

  location: {
    vereda: "Vereda Apiay",
    city: "Villavicencio",
    region: "Meta",
    country: "Colombia",
    // Coordenadas aproximadas de Apiay — AJUSTAR a la ubicación exacta de la finca.
    lat: 4.0736,
    lng: -73.5589,
    // Referencia útil para el visitante.
    fromBogota: "≈ 3 horas por la vía al Llano (Bogotá – Villavicencio)",
  },

  // Vacío = no se muestra. No poner datos de relleno: el sitio está en línea.
  contact: {
    /** Se define en NEXT_PUBLIC_WHATSAPP. Al ponerlo aparecen los botones. */
    whatsapp: numeroWhatsApp(process.env.NEXT_PUBLIC_WHATSAPP),
    email: "", // PENDIENTE: requiere comprar el dominio
  },

  /**
   * Responsable de los datos personales (Ley 1581 de 2012). Sale en /datos-personales.
   * PENDIENTE: nombre completo o razón social, y un correo o teléfono de contacto.
   * No publicar el formulario sin estos datos.
   */
  responsable: {
    nombre: "",
    correo: "",
    telefono: "",
    direccion: "vereda Apiay, Villavicencio (Meta), Colombia",
  },

  social: {
    instagram: "", // PENDIENTE: usuario real
    facebook: "", // PENDIENTE
  },
};

/** Enlace que abre WhatsApp con el mensaje ya escrito, o null si aún no hay número. */
export const enlaceWhatsApp = (mensaje: string): string | null =>
  site.contact.whatsapp
    ? `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(mensaje)}`
    : null;

/**
 * Integraciones externas. El enlace de Airbnb se toma de una variable de entorno para no tocar código
 * cuando se publique el anuncio.
 */
export const integrations = {
  /** URL del anuncio en Airbnb. Definir en NEXT_PUBLIC_AIRBNB_URL. */
  airbnbUrl: process.env.NEXT_PUBLIC_AIRBNB_URL ?? "",
} as const;

export type NavItem = { label: string; href: string };

export const nav: NavItem[] = [
  { label: "Inicio", href: "/" },
  { label: "La Casa", href: "/la-casa" },
  { label: "Galería", href: "/#galeria" },
  { label: "Ubicación", href: "/#ubicacion" },
  { label: "Reservar", href: "/#reservar" },
];

export type Amenity = {
  title: string;
  description: string;
  icon: "pool" | "leaf" | "sun" | "fire" | "wifi" | "bed";
};

export const amenities: Amenity[] = [
  {
    title: "Piscina al aire libre",
    description:
      "Refréscate bajo el sol del Llano en una piscina rodeada de verde y descanso.",
    icon: "pool",
  },
  {
    title: "Naturaleza llanera",
    description:
      "Palmas, jardines y el canto de los pájaros: la calma de los Llanos Orientales.",
    icon: "leaf",
  },
  {
    title: "Atardeceres únicos",
    description:
      "El cielo abierto de Villavicencio regala unos de los atardeceres más bellos de Colombia.",
    icon: "sun",
  },
  {
    title: "Zona de asados",
    description:
      "Espacio para preparar la mamona o un buen asado y compartir en familia.",
    icon: "fire",
  },
  {
    title: "Descanso pleno",
    description:
      "Habitaciones cómodas y frescas para recargar energías lejos del ruido de la ciudad.",
    icon: "bed",
  },
  {
    title: "Espacios para reunirse",
    description:
      "Zonas sociales amplias, ideales para compartir en familia o con amigos.",
    icon: "wifi",
  },
];

/** Cómo se reserva, en orden. */
export const pasosReserva = [
  {
    titulo: "Elige tus fechas",
    texto: "El calendario muestra los días libres y el precio total, con aseo.",
  },
  {
    titulo: "Envía la solicitud",
    texto: "Déjanos tu nombre y tu celular. Te confirmamos si sigue libre.",
  },
  {
    titulo: "Paga el anticipo",
    texto: "Con el anticipo, la reserva queda confirmada a tu nombre.",
  },
];

export type Faq = { q: string; a: string };

export const faqs: Faq[] = [
  {
    q: "¿Dónde queda Villa Areka?",
    a: "En la vereda Apiay, en Villavicencio (Meta), a unas 3 horas de Bogotá por la vía al Llano. Es un entorno rural, tranquilo y rodeado de naturaleza.",
  },
  {
    q: "¿Cómo puedo reservar?",
    a: "Elige tus fechas en el calendario de este sitio, mira el precio total y envía la solicitud con tu nombre y tu celular. Te respondemos si la fecha sigue libre, y la reserva queda confirmada cuando recibimos el anticipo.",
  },
  {
    q: "¿Puedo cancelar o cambiar la fecha?",
    a: "Sí. Lo que se devuelve depende de los días que falten para tu llegada. Al elegir fechas en el calendario verás la política completa, antes de pagar.",
  },
  {
    q: "¿Cuántas personas se pueden hospedar?",
    a: "Hasta 12 personas, en 4 habitaciones. El precio es por la finca completa, sin importar cuántos sean.",
  },
  {
    q: "¿Se alquila por días?",
    a: "Sí. Villa Areka se alquila por días para estadías de descanso, en familia o con amigos. Tu grupo tiene la finca completa.",
  },
];
