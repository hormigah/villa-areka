"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { diaLargo, enPesos, type Condiciones } from "@/lib/estadia";
import {
  enviarSolicitud,
  type Contacto,
  type Enviada,
  type EstadiaPedida,
} from "@/lib/solicitud";

const CAMPO =
  "bg-selva text-arena mt-1.5 w-full rounded-lg border border-white/20 px-3 py-2.5 text-base";

/** Datos de quien pide la reserva. Lo escrito se conserva si la persona cambia de fechas. */
export function FormularioSolicitud(props: {
  estadia: EstadiaPedida;
  condiciones: Condiciones;
  contacto: Contacto;
  alEscribir: (contacto: Contacto) => void;
  alEnviar: (enviada: Enviada) => void;
}) {
  const { estadia, contacto, alEscribir, alEnviar } = props;
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  // Si el precio cambió mientras la persona escribía, el siguiente envío acepta el nuevo.
  const [total, setTotal] = useState(estadia.total);
  // Igual con las condiciones: si cambiaron, se muestran las nuevas para aceptarlas.
  const [condiciones, setCondiciones] = useState(props.condiciones);
  const enCurso = useRef(false);

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    if (enCurso.current) return;
    enCurso.current = true;
    const formulario = new FormData(evento.currentTarget);
    setEnviando(true);
    setError("");
    const r = await enviarSolicitud({
      ...estadia,
      ...contacto,
      total,
      empresa: String(formulario.get("empresa") ?? ""),
      autoriza: formulario.get("autoriza") === "on",
      acepta: formulario.get("acepta") === "on",
      condiciones: condiciones.version,
    });
    enCurso.current = false;
    if ("codigo" in r) {
      const { nombre, telefono } = contacto;
      return alEnviar({
        ...estadia,
        total,
        nombre,
        telefono,
        codigo: r.codigo,
      });
    }
    setEnviando(false);
    if (r.total) setTotal(r.total);
    if (r.condiciones) setCondiciones(r.condiciones);
    setError(
      r.total
        ? `El precio de estas fechas cambió: ahora es ${enPesos(r.total)}. Si estás de acuerdo, envía de nuevo.`
        : r.error,
    );
  };

  const escribir = (campo: keyof Contacto) => ({
    name: campo,
    value: contacto[campo],
    onChange: (e: { target: { value: string } }) =>
      alEscribir({ ...contacto, [campo]: e.target.value }),
    className: CAMPO,
  });

  return (
    <form
      onSubmit={enviar}
      className="mt-6 space-y-4 border-t border-white/10 pt-6"
    >
      <h4 className="display text-xl">Pide tu reserva</h4>
      <Campo texto="Nombre">
        <input
          {...escribir("nombre")}
          required
          minLength={2}
          maxLength={100}
          autoComplete="name"
        />
      </Campo>
      <Campo texto="Celular">
        <input
          {...escribir("telefono")}
          required
          type="tel"
          maxLength={30}
          autoComplete="tel"
        />
      </Campo>
      <Campo texto="Correo (opcional)">
        <input
          {...escribir("correo")}
          type="email"
          maxLength={150}
          autoComplete="email"
        />
      </Campo>
      <Campo texto="¿Algo que debamos saber? (opcional)">
        <textarea {...escribir("mensaje")} rows={3} maxLength={500} />
      </Campo>
      {/* Trampa para programas: una persona no ve este campo. */}
      <div aria-hidden="true" className="hidden">
        <label>
          Empresa
          <input name="empresa" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <Desplegable titulo="Política de cancelación">
          {condiciones.politica.map((regla) => (
            <li key={regla}>{regla}</li>
          ))}
        </Desplegable>
        <Desplegable titulo="Reglas de la casa">
          {condiciones.reglas.map((r) => (
            <li key={r.titulo}>
              <strong>{r.titulo}:</strong> {r.texto}
            </li>
          ))}
        </Desplegable>
      </div>
      {/* Con otra versión la casilla vuelve a quedar sin marcar. */}
      <Casilla key={condiciones.version} nombre="acepta">
        Acepto las reglas de la casa y la política de cancelación.
      </Casilla>
      <Casilla
        nombre="autoriza"
        enlace={{ href: "/datos-personales", texto: "Cómo cuidamos tus datos" }}
      >
        Autorizo a Villa Areka a usar mis datos para responder esta solicitud y
        gestionar mi reserva.
      </Casilla>
      <button
        type="submit"
        disabled={enviando}
        className="bg-oro text-selva hover:bg-oro-300 min-h-12 w-full rounded-full px-6 py-3 text-sm font-semibold tracking-wide transition-colors disabled:opacity-60"
      >
        {enviando
          ? "Enviando…"
          : total === estadia.total
            ? "Enviar solicitud"
            : `Enviar solicitud por ${enPesos(total)}`}
      </button>
      <p role="alert" className="text-oro-300 text-sm empty:hidden">
        {error}
      </p>
      <p className="text-arena/70 text-sm">
        Enviar no tiene costo ni aparta la fecha. Te confirmamos si está libre
        antes de pedirte el anticipo.
      </p>
    </form>
  );
}

function Desplegable(props: { titulo: string; children: ReactNode }) {
  return (
    <details className="text-arena/80 text-sm">
      <summary className="hover:text-oro flex min-h-11 cursor-pointer items-center underline underline-offset-4">
        {props.titulo}
      </summary>
      <ul className="list-disc space-y-2 pb-3 pl-5">{props.children}</ul>
    </details>
  );
}

function Casilla(props: {
  nombre: string;
  enlace?: { href: string; texto: string };
  children: ReactNode;
}) {
  const { nombre, enlace, children } = props;
  return (
    <div className="flex gap-3 text-sm">
      <input
        id={nombre}
        name={nombre}
        type="checkbox"
        required
        className="accent-oro mt-0.5 h-5 w-5 shrink-0"
      />
      <p className="text-arena/80">
        <label htmlFor={nombre}>{children}</label>{" "}
        {enlace && (
          <Link
            href={enlace.href}
            target="_blank"
            className="hover:text-oro underline underline-offset-4"
          >
            {enlace.texto}
          </Link>
        )}
      </p>
    </div>
  );
}

function Campo({ texto, children }: { texto: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span>{texto}</span>
      {children}
    </label>
  );
}

export function SolicitudEnviada(props: {
  enviada: Enviada;
  alPedirOtra: () => void;
}) {
  const { enviada: e, alPedirOtra } = props;
  return (
    // Recibe el foco para que un lector de pantalla anuncie el resultado.
    <div tabIndex={-1} ref={enfocar} className="outline-none">
      <h3 className="display text-3xl">Recibimos tu solicitud</h3>
      <p className="mt-4">
        {e.nombre}, te escribiremos al {e.telefono} para confirmarte si la fecha
        sigue libre y cómo pagar el anticipo.
      </p>
      <dl className="mt-6 space-y-2 border-y border-white/10 py-5 text-sm">
        {e.codigo && <Dato nombre="Código" valor={e.codigo} />}
        <Dato nombre="Llegada" valor={diaLargo(e.llegada)} />
        <Dato nombre="Salida" valor={diaLargo(e.salida)} />
        <Dato nombre="Personas" valor={String(e.personas)} />
        <Dato nombre="Total" valor={enPesos(e.total)} />
      </dl>
      <p className="text-arena/80 mt-5 text-sm">
        La fecha todavía no está apartada. No pagues nada hasta que te
        confirmemos.
      </p>
      <button
        type="button"
        onClick={alPedirOtra}
        className="text-arena/80 hover:text-oro mt-4 min-h-11 text-sm underline underline-offset-4"
      >
        Ver otras fechas
      </button>
    </div>
  );
}

const enfocar = (elemento: HTMLDivElement | null) => {
  elemento?.focus({ preventScroll: true });
  elemento?.scrollIntoView({ block: "center" });
};

function Dato({ nombre, valor }: { nombre: string; valor: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-arena/80">{nombre}</dt>
      <dd className="text-right tabular-nums">{valor}</dd>
    </div>
  );
}
