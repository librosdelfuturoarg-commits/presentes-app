import { useState } from "react";
import { Minus, Plus } from "lucide-react";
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

const MODES: { type: ModeType; title: string; desc: string }[] = [
  {
    type: "fijo",
    title: "Nivel fijo",
    desc: "Juegan todo el encuentro en el nivel que elijan.",
  },
  {
    type: "progresivo",
    title: "Progresivo",
    desc: "Empiezan liviano y van profundizando de a poco.",
  },
  {
    type: "aleatorio",
    title: "Aleatorio",
    desc: "Cada pregunta puede venir de cualquier nivel.",
  },
  {
    type: "manual",
    title: "Manual",
    desc: "Ustedes eligen el nivel y lo cambian cuando quieran.",
  },
];

function LevelPicker({
  value,
  onChange,
}: {
  value: LevelId;
  onChange: (l: LevelId) => void;
}) {
  return (
    <div className="seg" role="group" aria-label="Nivel">
      {LEVEL_ORDER.map((l) => (
        <button key={l} aria-pressed={value === l} onClick={() => onChange(l)}>
          {LEVEL_LABEL[l]}
        </button>
      ))}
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
    <main className="screen fade" style={{ gap: 28 }}>
      <div className="logo-row">
        <Logo />
      </div>
      <h1 className="title">Configuren su encuentro.</h1>

      <section className="stack" aria-labelledby="names-h">
        <h2 id="names-h" style={{ fontSize: 18 }}>
          ¿Cómo se llaman?
        </h2>
        {[0, 1].map((i) => (
          <div className="field" key={i}>
            <label htmlFor={`n${i}`}>Nombre {i + 1}</label>
            <input
              id={`n${i}`}
              className="input"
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
        <p
          className="small muted"
          role={touched && !valid ? "alert" : undefined}
          style={touched && !valid ? { color: "#b3261e" } : undefined}
        >
          Es opcional: completen los dos nombres o dejen los dos vacíos.
        </p>
      </section>

      {isSample ? (
        <p className="banner">
          Muestra gratis: 5 preguntas de Descubrir. El mazo completo tiene 30
          preguntas en tres niveles y cuatro formas de jugar.
        </p>
      ) : (
        <section className="stack" aria-labelledby="mode-h">
          <h2 id="mode-h" style={{ fontSize: 18 }}>
            ¿Cómo quieren jugar?
          </h2>
          <div
            className="stack"
            role="radiogroup"
            aria-labelledby="mode-h"
            style={{ gap: 10 }}
          >
            {MODES.map((m) => (
              <button
                key={m.type}
                className="mode"
                role="radio"
                aria-checked={mode === m.type}
                onClick={() => setMode(m.type)}
              >
                <strong>{m.title}</strong>
                <span>{m.desc}</span>
              </button>
            ))}
          </div>
          {touched && !mode && (
            <p className="small" role="alert" style={{ color: "#b3261e" }}>
              Elijan una forma de jugar.
            </p>
          )}
          {(mode === "fijo" || mode === "manual") && (
            <div className="field fade">
              <label>
                {mode === "fijo" ? "Nivel del encuentro" : "Nivel para empezar"}
              </label>
              <LevelPicker value={level} onChange={setLevel} />
            </div>
          )}
          {mode === "progresivo" && (
            <div className="field fade">
              <label id="int-l">Preguntas por nivel</label>
              <div className="stepper" aria-labelledby="int-l">
                <button
                  className="circle"
                  aria-label="Menos"
                  disabled={interval <= 1}
                  onClick={() => setInterval(interval - 1)}
                >
                  <Minus size={18} />
                </button>
                <output aria-live="polite">{interval}</output>
                <button
                  className="circle"
                  aria-label="Más"
                  disabled={interval >= 10}
                  onClick={() => setInterval(interval + 1)}
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      <div className="stack" style={{ gap: 8, marginTop: "auto" }}>
        <button className="btn primary" onClick={submit} aria-disabled={!ready}>
          Comenzar encuentro
        </button>
        <button className="btn-text" onClick={() => go("select")}>
          Volver
        </button>
      </div>
    </main>
  );
}
