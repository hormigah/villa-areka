"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  FormularioSolicitud,
  SolicitudEnviada,
} from "@/components/formulario-solicitud";
import { Button } from "@/components/ui";
import {
  columnaDe,
  cotizar,
  diaLargo,
  diasDelMes,
  enNoches,
  enPesos,
  llegadasPosibles,
  mensajeDeReserva,
  moverMes,
  nombreDelMes,
  salidasPosibles,
  type Disponibilidad,
} from "@/lib/estadia";
import { enlaceWhatsApp } from "@/lib/site";
import { CONTACTO_VACIO, type Contacto, type Enviada } from "@/lib/solicitud";

const DIAS_SEMANA = ["lu", "ma", "mi", "ju", "vi", "sá", "do"];

type Carga = Disponibilidad | "cargando" | "error";

/** Pide los datos solo cuando la persona se acerca al calendario. */
function useDisponibilidad() {
  const ref = useRef<HTMLDivElement>(null);
  const [carga, setCarga] = useState<Carga>("cargando");

  useEffect(() => {
    const control = new AbortController();
    const pedir = async () => {
      try {
        const r = await fetch("/api/disponibilidad", {
          signal: control.signal,
        });
        setCarga(r.ok ? ((await r.json()) as Disponibilidad) : "error");
      } catch {
        if (!control.signal.aborted) setCarga("error");
      }
    };
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        observador.disconnect();
        void pedir();
      },
      { rootMargin: "800px" },
    );
    if (ref.current) observador.observe(ref.current);
    return () => {
      observador.disconnect();
      control.abort();
    };
  }, []);

  return { ref, carga };
}

/** Calendario con precio. No aparta la fecha: la solicitud llega al panel. */
export function CalendarioReserva() {
  const { ref, carga } = useDisponibilidad();
  return (
    <div
      ref={ref}
      className="bg-selva-700/60 min-h-[30rem] rounded-2xl border border-white/10 p-5 sm:p-8"
    >
      {carga === "cargando" && (
        <p role="status" className="text-arena/70 text-sm">
          Consultando fechas disponibles…
        </p>
      )}
      {carga === "error" && <SinCalendario />}
      {typeof carga === "object" && <Selector datos={carga} />}
    </div>
  );
}

function SinCalendario() {
  const enlace = enlaceWhatsApp(
    "¡Hola! Quiero reservar Villa Areka. ¿Qué fechas tienen disponibles?",
  );
  return (
    <div role="status">
      <h3 className="display text-2xl">El calendario no cargó</h3>
      <p className="text-arena/75 mt-3">
        {enlace
          ? "Escríbenos las fechas que buscas y te decimos si están libres y cuánto cuesta la estadía."
          : "Recarga la página en unos minutos para ver las fechas libres y los precios."}
      </p>
      {enlace && (
        <Button
          href={enlace}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6"
        >
          Preguntar por WhatsApp
        </Button>
      )}
    </div>
  );
}

function Selector({ datos }: { datos: Disponibilidad }) {
  const { noches } = datos;
  const primerMes = noches[0].dia.slice(0, 7);
  const ultimoMes = noches[noches.length - 1].dia.slice(0, 7);
  const [mes, setMes] = useState(primerMes);
  const [llegada, setLlegada] = useState<string | null>(null);
  const [salida, setSalida] = useState<string | null>(null);
  const [personas, setPersonas] = useState(2);
  const [contacto, setContacto] = useState<Contacto>(CONTACTO_VACIO);
  const [enviada, setEnviada] = useState<Enviada | null>(null);

  const porDia = useMemo(
    () => new Map(noches.map((n) => [n.dia, n])),
    [noches],
  );
  const llegadas = useMemo(() => llegadasPosibles(noches), [noches]);
  const salidas = useMemo(
    () => new Set(llegada && !salida ? salidasPosibles(llegada, noches) : []),
    [llegada, salida, noches],
  );

  const minimo = llegada ? (porDia.get(llegada)?.minimo ?? 1) : 1;
  const primeraSalida = [...salidas][0];
  const cantidades = Array.from(
    { length: datos.capacidadMaxima },
    (_, i) => i + 1,
  );
  const quitarFechas = () => {
    setLlegada(null);
    setSalida(null);
  };

  const elegir = (dia: string) => {
    if (salidas.has(dia)) return setSalida(dia);
    setLlegada(dia);
    setSalida(null);
  };

  /** Mientras se elige la salida, los días que no cumplen el mínimo quedan inactivos. */
  const sePuedeElegir = (dia: string) =>
    salidas.has(dia) ||
    (llegadas.has(dia) &&
      !(llegada && primeraSalida && llegada < dia && dia < primeraSalida));

  const describir = (dia: string) => {
    if (dia === llegada) return "llegada";
    if (dia === salida) return "salida";
    if (salidas.has(dia)) return "disponible para salir";
    return sePuedeElegir(dia) ? "disponible para llegar" : "no disponible";
  };

  if (enviada) {
    return (
      <SolicitudEnviada
        enviada={enviada}
        alPedirOtra={() => {
          setEnviada(null);
          quitarFechas();
        }}
      />
    );
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <CambiarMes
          texto="Mes anterior"
          signo="‹"
          inactivo={mes <= primerMes}
          alTocar={() => setMes(moverMes(mes, -1))}
        />
        <h3
          aria-live="polite"
          className="display text-2xl first-letter:uppercase"
        >
          {nombreDelMes(mes)}
        </h3>
        <CambiarMes
          texto="Mes siguiente"
          signo="›"
          inactivo={mes >= ultimoMes}
          alTocar={() => setMes(moverMes(mes, 1))}
        />
      </div>

      <div
        aria-hidden="true"
        className="text-arena/60 mt-5 grid grid-cols-7 text-center text-xs"
      >
        {DIAS_SEMANA.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-7 gap-y-1">
        {diasDelMes(mes).map((dia, i) => {
          const extremo = dia === llegada || dia === salida;
          const dentro = llegada && salida && llegada <= dia && dia <= salida;
          const activo = sePuedeElegir(dia);
          return (
            <div
              key={dia}
              className="relative h-11"
              style={i === 0 ? { gridColumnStart: columnaDe(dia) } : undefined}
            >
              {/* Se llega a mitad de un día y se sale a mitad de otro. */}
              {dentro && (
                <span
                  className={`bg-oro/25 absolute inset-y-1 ${dia === llegada ? "left-1/2" : "left-0"} ${dia === salida ? "right-1/2" : "right-0"}`}
                />
              )}
              <button
                type="button"
                disabled={!activo && !extremo}
                aria-pressed={extremo}
                aria-label={`${diaLargo(dia)}, ${describir(dia)}`}
                onClick={() => elegir(dia)}
                className={`relative mx-auto flex h-11 w-11 max-w-full items-center justify-center rounded-full text-sm tabular-nums transition-colors ${
                  extremo
                    ? "bg-oro text-selva font-bold"
                    : activo || dentro
                      ? "text-arena hover:bg-white/10"
                      : "text-arena/40 cursor-not-allowed line-through"
                }`}
              >
                {Number(dia.slice(8))}
              </button>
            </div>
          );
        })}
      </div>

      <label className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-5 text-sm">
        <span>Personas</span>
        <select
          value={personas}
          onChange={(e) => setPersonas(Number(e.target.value))}
          className="bg-selva text-arena h-11 rounded-lg border border-white/20 px-3 text-base"
        >
          {cantidades.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>

      <div aria-live="polite" className="mt-5">
        {llegada && salida ? (
          <Resumen datos={datos} llegada={llegada} salida={salida} />
        ) : (
          <p className="text-arena/80 text-sm">
            {llegada
              ? `Llegas el ${diaLargo(llegada)}. Ahora elige el día de salida${minimo > 1 ? `; en estas fechas son mínimo ${enNoches(minimo)}` : ""}.`
              : `Elige el día de llegada. Desde ${enPesos(Math.min(...noches.map((n) => n.precio)))} la noche, la finca completa.`}
          </p>
        )}
      </div>
      {llegada && (
        <button
          type="button"
          onClick={quitarFechas}
          className="text-arena/80 hover:text-oro mt-2 min-h-11 text-sm underline underline-offset-4"
        >
          Quitar fechas
        </button>
      )}
      {llegada && salida && (
        <Pedido
          key={`${llegada} ${salida}`}
          datos={datos}
          llegada={llegada}
          salida={salida}
          personas={personas}
          contacto={contacto}
          alEscribir={setContacto}
          alEnviar={setEnviada}
        />
      )}
    </>
  );
}

function CambiarMes(props: {
  texto: string;
  signo: string;
  inactivo: boolean;
  alTocar: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={props.texto}
      disabled={props.inactivo}
      onClick={props.alTocar}
      className="hover:text-oro flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-2xl leading-none transition-colors disabled:opacity-30"
    >
      <span aria-hidden="true">{props.signo}</span>
    </button>
  );
}

function Resumen(props: {
  datos: Disponibilidad;
  llegada: string;
  salida: string;
}) {
  const { datos, llegada, salida } = props;
  const c = cotizar(llegada, salida, datos);
  return (
    <>
      <p className="text-sm">
        Del {diaLargo(llegada)} al {diaLargo(salida)}
      </p>
      <dl className="mt-3 space-y-1.5 text-sm">
        <Renglon nombre={enNoches(c.noches)} valor={c.hospedaje} />
        <Renglon nombre="Aseo" valor={c.aseo} />
        <div className="flex items-baseline justify-between border-t border-white/10 pt-2.5">
          <dt className="font-semibold">Total</dt>
          <dd className="display text-oro-300 text-3xl tabular-nums">
            {enPesos(c.total)}
          </dd>
        </div>
      </dl>
      <p className="text-arena/75 mt-2 text-sm">
        Reservas con un anticipo de {enPesos(c.anticipo)}.
      </p>
      {datos.politica && (
        <details className="text-arena/80 mt-2 text-sm">
          <summary className="hover:text-oro flex min-h-11 cursor-pointer items-center underline underline-offset-4">
            Política de cancelación
          </summary>
          <ul className="list-disc space-y-2 pb-2 pl-5">
            {datos.politica.map((regla) => (
              <li key={regla}>{regla}</li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

/** El formulario y, si ya hay número, WhatsApp para quien prefiera escribir. */
function Pedido(props: {
  datos: Disponibilidad;
  llegada: string;
  salida: string;
  personas: number;
  contacto: Contacto;
  alEscribir: (contacto: Contacto) => void;
  alEnviar: (enviada: Enviada) => void;
}) {
  const { datos, llegada, salida, personas } = props;
  const c = cotizar(llegada, salida, datos);
  const enlace = enlaceWhatsApp(
    mensajeDeReserva({ ...c, llegada, salida, personas }),
  );
  return (
    <>
      <FormularioSolicitud
        estadia={{ llegada, salida, personas, total: c.total }}
        contacto={props.contacto}
        alEscribir={props.alEscribir}
        alEnviar={props.alEnviar}
      />
      {enlace && (
        <Button
          href={enlace}
          target="_blank"
          rel="noopener noreferrer"
          variant="outline"
          className="mt-4 w-full"
        >
          Prefiero escribir por WhatsApp
        </Button>
      )}
    </>
  );
}

function Renglon({ nombre, valor }: { nombre: string; valor: number }) {
  return (
    <div className="flex justify-between">
      <dt className="text-arena/80">{nombre}</dt>
      <dd className="tabular-nums">{enPesos(valor)}</dd>
    </div>
  );
}
