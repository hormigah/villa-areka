/** Deja el número como lo pide wa.me: solo dígitos y con indicativo. Vacío si no es válido. */
export const numeroWhatsApp = (escrito: string | undefined): string => {
  const digitos = (escrito ?? "").replace(/\D/g, "");
  if (/^3\d{9}$/.test(digitos)) return `57${digitos}`;
  return /^\d{11,15}$/.test(digitos) ? digitos : "";
};
