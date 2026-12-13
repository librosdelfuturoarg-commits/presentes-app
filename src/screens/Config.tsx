import { useState } from "react";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { Logo } from "../components/ui";
import { useApp } from "../store/useApp";
import {
  LEVEL_LABEL,
  LEVEL_ORDER,
  type LevelId,
  type ModeConfig,
  type ModeType,
} from "../types";
import { MAX_NAME, namesValid } from "../utils/names";

const MODES: {
  type: ModeType;
  title: string;
  desc: string;
  tile: string;
  stroke: string;
  icon: string;
}[] = [
  {
    type: "fijo",
    title: "Nivel fijo",
    desc: "Todas las preguntas son del mismo nivel.",
    tile: "#ffca48",
    stroke: "#101521",
    icon: "M8 8h11v11H8zM5 16V5h11",
  },
  {
    type: "progresivo",
    title: "Progresivo",
    desc: "La profundidad aumenta de a poco.",
    tile: "#ff7859",
    stroke: "#101521",
    icon: "M3 19h5v-5h5V9h5V4h3M3 19h18",
  },
  {
    type: "aleatorio",
    title: "Aleatorio",
    desc: "Cada pregunta puede ser de un nivel diferente.",
    tile: "#2346be",
    stroke: "#fff8ed",
    icon: "M3 7h4c5 0 6 10 11 10h3M18 14l3 3-3 3M3 17h4c2 0 3-2 4-4M14 7h4M18 4l3 3-3 3",
  },
  {
    type: "manual",
    title: "Manual",
    desc: "Ustedes deciden cuándo cambiar de nivel.",
    tile: "#c8c3ba",
    stroke: "#101521",
    icon: "M4 6h16M4 12h16M4 18h16M9 4v4M15 10v4M8 16v4",
  },
];

/** Preguntas por nivel en modo progresivo: 1 a 10, inicial 5 (Master §3). */
const MIN_INTERVAL = 1;
const MAX_INTERVAL = 10;

function LevelPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: LevelId;
  onChange: (l: LevelId) => void;
}) {
  return (
    <div className="mode-opts fade">
      <span>
        {label}: <strong>{LEVEL_LABEL[value]}</strong>
      </span>
      <div className="pills n3" role="group" aria-label="Nivel">
        {LEVEL_ORDER.map((l) => (
          <button
            key={l}
            className={`lv-pill ${l} ${value === l ? "" : "dim"}`}
            aria-pressed={value === l}
            onClick={() => onChange(l)}
          >
            {LEVEL_LABEL[l]}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Config() {
  const remembered = useApp((s) => s.rememberedNames);
  const start = useApp((s) => s.start);
  const go = useApp((s) => s.go);
  const isSample = useApp((s) => !!s.content?.sample);
  const [names, setNames] = useState<[string, string]>(remembered);
  const [mode, setMode] = useState<ModeType | null>(null); // no se recuerda ni preselecciona
  const [level, setLevel] = useState<LevelId>("descubrir");
  const [interval, setInterval] = useState(5);
  const [touched, setTouched] = useState(false);

  const valid = namesValid(names);
  const ready = valid && (isSample || mode !== null);

  function submit() {
    setTouched(true);
    if (!ready) return;
    // Muestra gratis: un solo nivel (Descubrir), sin elegir modo.
    const cfg: ModeConfig = isSample
      ? { type: "fijo", level: "descubrir" }
      : mode === "fijo"
        ? { type: "fijo", level }
        : mode === "progresivo"
          ? { type: "progresivo", interval }
          : mode === "manual"
            ? { type: "manual", level }
            : { type: "aleatorio" };
    void start(names, cfg);
  }

  return (
    <main className="screen page config fade">
      <div className="logo-row">
        <Logo />
      </div>
      <h1 className="sr-only">Configuren su encuentro</h1>

      <section className="box" aria-labelledby="names-h">
        <h2 id="names-h" className="caps">
          ¿Cómo se llaman?
        </h2>
        <div className="names">
          {[0, 1].map((i) => (
            <div key={i} style={{ display: "flex", minWidth: 0 }}>
              <label htmlFor={`n${i}`} className="sr-only">
                Nombre {i + 1}
              </label>
              <input
                id={`n${i}`}
                className="input"
                placeholder={`Nombre ${i + 1} (opcional)`}
                value={names[i]}
                maxLength={MAX_NAME}
                autoComplete="off"
                onChange={(e) => {
                  const next: [string, string] = [...names];
                  next[i] = e.target.value;
                  setNames(next);
                }}
              />
            </div>
          ))}
        </div>
        {touched && !valid && (
          <p className="error" role="alert">
            Completen los dos nombres o dejen los dos vacíos.
          </p>
        )}
      </section>

      {isSample ? (
        <p className="banner" style={{ marginTop: 18 }}>
          Muestra gratis: 5 preguntas de Descubrir. El mazo completo tiene 30
          preguntas en tres niveles y cuatro formas de jugar.
        </p>
      ) : (
        <section className="box" aria-labelledby="mode-h">
          <h2 id="mode-h" className="caps">
            ¿Cómo quieren jugar?
          </h2>
          <div className="mode-list" role="radiogroup" aria-labelledby="mode-h">
            {MODES.map((m) => {
              const on = mode === m.type;
              return (
                <div key={m.type} className={`mode-card ${on ? "on" : ""}`}>
                  <button
                    className="mode-btn"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setMode(m.type)}
                  >
                    <span className="tile" aria-hidden="true" style={{ background: m.tile }}>
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={m.stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d={m.icon} />
                      </svg>
                    </span>
                    <span className="txt">
                      <strong>{m.title}</strong>
                      <span>{m.desc}</span>
                    </span>
                    <span className="ring" aria-hidden="true" />
                  </button>
                  {on && (m.type === "fijo" || m.type === "manual") && (
                    <LevelPicker
                      label={m.type === "fijo" ? "Nivel del encuentro" : "Nivel para empezar"}
                      value={level}
                      onChange={setLevel}
                    />
                  )}
                  {on && m.type === "progresivo" && (
                    <div className="mode-opts fade">
                      <span id="int-l">Preguntas por nivel</span>
                      <div className="stepper" aria-labelledby="int-l">
                        <button
                          className="circle"
                          aria-label="Menos"
                          disabled={interval <= MIN_INTERVAL}
                          onClick={() => setInterval(interval - 1)}
                        >
                          <Minus size={18} />
                        </button>
                        <output aria-live="polite">{interval}</output>
                        <button
                          className="circle"
                          aria-label="Más"
                          disabled={interval >= MAX_INTERVAL}
                          onClick={() => setInterval(interval + 1)}
                        >
                          <Plus size={18} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {touched && !mode && (
            <p className="error" role="alert">
              Elijan una forma de jugar.
            </p>
          )}
        </section>
      )}

      <div className="spacer-top" />
      <div className="actions divided">
        <button className="btn primary" onClick={submit} aria-disabled={!ready}>
          Comenzar encuentro <ArrowRight size={18} aria-hidden="true" />
        </button>
        <button className="btn-text" onClick={() => go("select")}>
          <span aria-hidden="true">← </span>Volver
        </button>
      </div>
    </main>
  );
}
