# CLAUDE.md — Villa Areka

Guía para trabajar en el sitio de **Villa Areka**, una finca de descanso que se
alquila por días en la **vereda Apiay, Villavicencio (Meta), Colombia**.
Lema de marca: **_Naturaleza & Descanso_**.

## Qué es este proyecto

Portal de promoción de la finca (marketing + SEO) con reservas. La disponibilidad
y los precios vienen del backend (Payload, en la carpeta hermana `Backend/`); la
solicitud se envía con un formulario y llega al panel. Airbnb está preparado, pendiente del anuncio. El objetivo del sitio es promocionar la finca con
imágenes, videos y contenido indexable, y canalizar reservas. La finca es **solo
hospedaje**: no ofrecer eventos ni celebraciones en los textos.

Páginas:

- `/` (Home): promoción completa — hero, experiencia/amenidades, galería, video,
  ubicación, reserva y FAQ.
- `/la-casa`: historia de la finca, el origen del nombre y los valores.

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** (configuración por CSS en `src/app/globals.css` con `@theme`)
- Fuentes vía `next/font`: **Fraunces** (display) y **Hanken Grotesk** (cuerpo)
- Sin librerías de UI externas; componentes propios en `src/components`

## Comandos

El gestor de paquetes es **pnpm** (fijado en `packageManager` de `package.json`).
No usar `npm`/`yarn` (evita generar `package-lock.json`).

```bash
pnpm install       # instalar dependencias
pnpm dev           # desarrollo (http://localhost:3000)
pnpm build         # build de producción
pnpm start         # servir el build

pnpm lint          # ESLint
pnpm lint:fix      # ESLint con auto-fix
pnpm typecheck     # TypeScript sin emitir (tsc --noEmit)
pnpm format        # Prettier: formatea todo
pnpm format:check  # Prettier: verifica formato (no escribe)
pnpm test          # pruebas de fechas y precios (node --test)
pnpm check         # format:check + lint + typecheck (usar antes de commit/PR)

pnpm dlx react-doctor@latest src   # auditoría React (objetivo: 100/100)
```

Prettier ordena las clases de Tailwind automáticamente
(`prettier-plugin-tailwindcss`) y ESLint delega el formato a Prettier
(`eslint-config-prettier`), así que no compiten.

## Estructura

```
src/
  app/
    layout.tsx          # fuentes, metadatos globales, header/footer, JSON-LD del negocio
    page.tsx            # Home (ensambla las secciones)
    la-casa/page.tsx    # Historia de la finca
    api/disponibilidad/route.ts  # pasa los datos del backend, con caché de 5 min
    sitemap.ts, robots.ts
    globals.css         # tokens de diseño (@theme) + estilos base
  components/
    site-header.tsx     # header fijo con menú móvil ("use client")
    site-footer.tsx
    ui.tsx              # Button, Eyebrow, Section
    icons.tsx           # PalmFrond (firma) + iconos de amenidades
    media-placeholder.tsx  # marcador para fotos/videos aún no disponibles
    calendario-reserva.tsx # calendario con precio ("use client")
    json-ld.tsx         # inserta JSON-LD escapado (seguro contra XSS)
    sections/
      hero.tsx
      booking.tsx
  lib/
    site.ts             # ⭐ configuración central: marca, contacto, ubicación, amenidades, FAQ, integraciones
```

## Sistema de diseño

Derivado del letrero de la finca (`docs/areka-letrro.JPG`): madera cálida, reja
verde-noche, iluminación dorada y follaje de palma. **No es el look genérico
"crema + serif + terracota"**: el fondo dominante es verde-selva nocturno.

Colores (tokens Tailwind en `globals.css`): `selva` (base oscura), `palma`
(verde salvia), `oro` (ámbar dorado, acento cálido), `arena` (crema/fondo claro),
`madera` (nogal). Úsalos siempre como clases (`bg-selva`, `text-oro`, …) — no
metas hex sueltos.

Convenciones:

- Titulares: clase `.display` (Fraunces). Antetítulos: clase `.eyebrow`
  (mayúsculas muy espaciadas, eco del letrero).
- Elemento firma: `<PalmFrond />` (hoja de palma Areca).
- Envolver bloques en `<Section>` para ancho y padding consistentes.
- Alternar fondos claros (`bg-arena`) y oscuros (`bg-selva`/`bg-selva-800`).
- Accesibilidad: foco visible, `prefers-reduced-motion` respetado, contraste
  cuidado. Mantenerlo al agregar componentes.

## Contenido y datos

**Edita el contenido del negocio en `src/lib/site.ts`** (nombre, contacto,
WhatsApp, redes, ubicación, amenidades, FAQ). Casi todo el texto de marketing sale
de ahí; evita hardcodear datos de contacto o ubicación en los componentes.

El idioma del sitio es **español (es-CO)**. El tono: cálido, cercano, sin
tecnicismos; vender el descanso, no "features".

## Medios (imágenes y videos)

Aún no hay material real. Los espacios usan `<MediaPlaceholder>` con una etiqueta
que describe qué va en cada lugar. Al recibir el material:

1. Poner los archivos en `public/` (ej. `public/gallery/piscina.jpg`).
2. Reemplazar `<MediaPlaceholder>` por `<Image>` de `next/image` (definir `alt`
   descriptivo en español para SEO).
3. Crear `public/og.jpg` (1200×630) para las tarjetas sociales.
4. Para videos: usar `<video>` local o incrustar (YouTube/Vimeo) en el Hero y en
   la sección "En movimiento".

## Integraciones

Configuradas en `src/lib/site.ts` (`integrations`) y por variables de entorno
(ver `.env.local.example`):

- **Airbnb**: define `NEXT_PUBLIC_AIRBNB_URL` con la URL del anuncio y aparecen
  automáticamente los botones "Ver/Reservar en Airbnb".
- **Disponibilidad y precios**: definir `BACKEND_URL` (solo servidor). El navegador
  pide `/api/disponibilidad` al acercarse al calendario. **Las reglas de tarifas
  viven en el backend**; `src/lib/estadia.ts` solo suma noches. Si el backend no
  responde, el sitio invita a escribir por WhatsApp.
- **Solicitudes**: el formulario envía a `/api/solicitudes`, que las pasa al backend.
  El backend valida todo y fija el precio. El sitio **no aparta fechas**: las aparta el
  dueño al aceptar la solicitud en el panel.
- **Reglas y política**: se cambian en el panel (`Reglas de la casa` y `Ajustes`). El
  sitio las muestra en `/reglas` y en el formulario; no escribirlas aquí.
- **Datos personales**: `/datos-personales` usa `site.responsable`. Completarlo antes
  de publicar el formulario.
- **WhatsApp**: definir `NEXT_PUBLIC_WHATSAPP` y volver a publicar. Sin esa variable
  no aparecen botones ni teléfono. No usar números de relleno.

## SEO

- Metadatos por página con `metadata` (App Router); plantilla de título en
  `layout.tsx`.
- JSON-LD: `LodgingBusiness` (global) y `FAQPage` (home) vía `<JsonLd>` — **usar
  siempre ese componente**, que escapa el JSON (no `dangerouslySetInnerHTML`
  directo).
- `sitemap.ts` y `robots.ts` generan `/sitemap.xml` y `/robots.txt`. Al agregar
  páginas, añadirlas al sitemap.
- Definir `NEXT_PUBLIC_SITE_URL` con el dominio real (afecta canónicas, OG y
  sitemap).

## Reglas al contribuir

- Antes de dar por terminada una tarea: `pnpm check` (format + lint + types),
  `pnpm build` y `pnpm dlx react-doctor src` deben pasar (todo limpio, doctor 100/100).
- No introducir `dangerouslySetInnerHTML` sin escapar; usar `<JsonLd>`.
- Mantener el contenido en `site.ts`, el diseño en tokens y el español como idioma.
- Skills de referencia (diseño y patrones Next.js): **frontend-design**,
  **web-design-guidelines**, **nextjs-app-router-patterns**. Se versionan vía
  `skills-lock.json` (los archivos materializados en `.agents/`/`.claude/skills/`
  están en `.gitignore`). Para restaurarlos: `pnpm dlx skills experimental_install`.
