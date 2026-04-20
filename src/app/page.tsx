"use client";

import { useEffect, useMemo, useState } from "react";
import {
  buildAnalysisPrompt,
  buildIdentityPrompt,
  buildPackagingPrompt,
  buildLandingPrompt,
  buildScriptsPrompt,
  PACKAGING_STYLES,
  LANDING_ANGLES,
  SCRIPT_STRUCTURES,
} from "./prompts";

type State = {
  productUrl: string;
  productNotes: string;
  brandName: string;
  brandColors: string;
  packagingStyle: string;
  packagingExtras: string;
  landingAngle: string;
  landingPrice: string;
  scriptStructure: string;
};

const EMPTY: State = {
  productUrl: "",
  productNotes: "",
  brandName: "",
  brandColors: "",
  packagingStyle: PACKAGING_STYLES[0].id,
  packagingExtras: "",
  landingAngle: LANDING_ANGLES[0].id,
  landingPrice: "",
  scriptStructure: SCRIPT_STRUCTURES[0].id,
};

const PHASES = [
  { id: 1, tag: "01", label: "Análisis", short: "URL → insights" },
  { id: 2, tag: "02", label: "Identidad", short: "30 nombres DTC" },
  { id: 3, tag: "03", label: "Empaque", short: "Prompt Midjourney" },
  { id: 4, tag: "04", label: "Landing", short: "HTML persuasiva" },
  { id: 5, tag: "05", label: "Guiones", short: "5 guiones + hooks" },
] as const;

type Project = {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  state: State;
};

type ProjectsRecord = Record<string, Project>;

const LEGACY_KEY = "brand-builder-wl:v1";
const PROJECTS_KEY = "brand-builder-wl:projects:v2";
const CURRENT_KEY = "brand-builder-wl:current:v2";

function genId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 10);
}

function makeProject(name: string, base: State = EMPTY): Project {
  const now = Date.now();
  return { id: genId(), name, createdAt: now, updatedAt: now, state: base };
}

export default function Page() {
  const [projects, setProjects] = useState<ProjectsRecord>({});
  const [currentId, setCurrentId] = useState<string>("");
  const [phase, setPhase] = useState<number>(1);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loaded)
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [phase, loaded]);

  useEffect(() => {
    let initial: ProjectsRecord = {};
    let selected = "";

    try {
      const raw = localStorage.getItem(PROJECTS_KEY);
      if (raw) initial = JSON.parse(raw) as ProjectsRecord;
    } catch {}

    // Migración desde v1 si existe y no hay proyectos aún
    if (Object.keys(initial).length === 0) {
      try {
        const legacy = localStorage.getItem(LEGACY_KEY);
        if (legacy) {
          const legacyState = { ...EMPTY, ...JSON.parse(legacy) } as State;
          const migrated = makeProject(
            legacyState.brandName?.trim() || "Mi primera marca",
            legacyState
          );
          initial[migrated.id] = migrated;
          selected = migrated.id;
          localStorage.removeItem(LEGACY_KEY);
        }
      } catch {}
    }

    // Proyecto por defecto si sigue vacío
    if (Object.keys(initial).length === 0) {
      const p = makeProject("Mi marca");
      initial[p.id] = p;
      selected = p.id;
    }

    const storedCurrent = localStorage.getItem(CURRENT_KEY);
    if (storedCurrent && initial[storedCurrent]) selected = storedCurrent;
    if (!selected) selected = Object.keys(initial)[0];

    setProjects(initial);
    setCurrentId(selected);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
    localStorage.setItem(CURRENT_KEY, currentId);
  }, [projects, currentId, loaded]);

  const current = currentId ? projects[currentId] : null;
  const state = current?.state ?? EMPTY;

  const update = <K extends keyof State>(key: K, value: State[K]) => {
    if (!currentId) return;
    setProjects((p) => {
      const proj = p[currentId];
      if (!proj) return p;
      return {
        ...p,
        [currentId]: {
          ...proj,
          state: { ...proj.state, [key]: value },
          updatedAt: Date.now(),
        },
      };
    });
  };

  const resetCurrent = () => {
    if (!currentId) return;
    setProjects((p) => ({
      ...p,
      [currentId]: { ...p[currentId], state: { ...EMPTY }, updatedAt: Date.now() },
    }));
  };

  const createProject = (name: string) => {
    const proj = makeProject(name.trim() || "Nueva marca");
    setProjects((p) => ({ ...p, [proj.id]: proj }));
    setCurrentId(proj.id);
    setPhase(1);
  };

  const renameProject = (id: string, name: string) => {
    const clean = name.trim();
    if (!clean) return;
    setProjects((p) =>
      p[id] ? { ...p, [id]: { ...p[id], name: clean, updatedAt: Date.now() } } : p
    );
  };

  const deleteProject = (id: string) => {
    setProjects((p) => {
      const rest = { ...p };
      delete rest[id];
      if (Object.keys(rest).length === 0) {
        const fallback = makeProject("Mi marca");
        rest[fallback.id] = fallback;
        setCurrentId(fallback.id);
        setPhase(1);
      } else if (id === currentId) {
        const first = Object.values(rest).sort(
          (a, b) => b.updatedAt - a.updatedAt
        )[0];
        setCurrentId(first.id);
        setPhase(1);
      }
      return rest;
    });
  };

  const readyForNext = useMemo(() => {
    const url = state.productUrl.trim().length > 5;
    const brand = state.brandName.trim().length >= 2;
    const price = state.landingPrice.trim().length > 0;
    if (phase === 1) return url;
    if (phase === 2) return brand;
    if (phase === 3) return brand;
    if (phase === 4) return brand && price;
    return false;
  }, [state, phase]);

  const nextHint = useMemo(() => {
    if (phase === 1) return "Pegá la URL del producto";
    if (phase === 2) return "Escribí el nombre de marca confirmado";
    if (phase === 3) return "Confirmá el nombre en Fase 02";
    if (phase === 4) return "Confirmá marca y precio";
    return "";
  }, [phase]);

  return (
    <main className="flex-1 flex flex-col">
      <Header
        projects={projects}
        currentId={currentId}
        onSelect={(id) => {
          setCurrentId(id);
          setPhase(1);
        }}
        onNew={() => {
          const name = window.prompt("Nombre del nuevo proyecto:", "Nueva marca");
          if (name !== null) createProject(name);
        }}
        onRename={() => {
          if (!current) return;
          const name = window.prompt("Renombrar proyecto:", current.name);
          if (name !== null) renameProject(current.id, name);
        }}
        onDelete={() => {
          if (!current) return;
          if (
            window.confirm(
              `¿Eliminar "${current.name}"? Esta acción no se puede deshacer.`
            )
          ) {
            deleteProject(current.id);
          }
        }}
        onReset={resetCurrent}
      />

      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 py-8 flex-1 flex flex-col gap-8">
        <Hero />
        <PhaseNav active={phase} onSelect={setPhase} />

        <div key={phase} className="relative phase-enter">
          {phase === 1 && <PhaseOne state={state} update={update} />}
          {phase === 2 && <PhaseTwo state={state} update={update} />}
          {phase === 3 && <PhaseThree state={state} update={update} />}
          {phase === 4 && <PhaseFour state={state} update={update} />}
          {phase === 5 && <PhaseFive state={state} update={update} />}
        </div>

        <NavButtons
          phase={phase}
          setPhase={setPhase}
          ready={readyForNext}
          hint={nextHint}
        />

        <Footer />
      </div>
    </main>
  );
}

function NavButtons({
  phase,
  setPhase,
  ready,
  hint,
}: {
  phase: number;
  setPhase: (n: number) => void;
  ready: boolean;
  hint: string;
}) {
  const isFirst = phase === 1;
  const isLast = phase === 5;
  return (
    <div className="flex items-center justify-between gap-3 -mt-2">
      <button
        onClick={() => setPhase(phase - 1)}
        disabled={isFirst}
        className="text-xs uppercase tracking-[0.2em] px-4 py-3 rounded-[var(--radius-md)] border border-[color:var(--border)] bg-[color:var(--background-elevated)] text-[color:var(--muted)] hover:text-[color:var(--foreground)] hover:border-[color:var(--border-strong)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        ← Anterior
      </button>

      <div className="flex-1 flex items-center justify-end gap-3">
        {!ready && !isLast && (
          <span className="text-[11px] text-[color:var(--muted)] italic">
            {hint}
          </span>
        )}
        <button
          onClick={() => setPhase(phase + 1)}
          disabled={isLast || !ready}
          className={[
            "text-xs uppercase tracking-[0.25em] font-semibold px-6 py-3 rounded-[var(--radius-md)]",
            ready && !isLast
              ? "gold-btn"
              : "bg-[color:var(--background-elevated)] text-[color:var(--muted)] border border-[color:var(--border)] cursor-not-allowed",
          ].join(" ")}
        >
          <span className="relative z-10">
            {isLast ? "✓ Pipeline completo" : "Siguiente →"}
          </span>
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- header / nav */

function Hero() {
  return (
    <section className="text-center py-6 sm:py-10 relative">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[color:var(--background-elevated)] border border-[color:var(--border-strong)] mb-5">
        <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--gold-bright)] pulse-gold" />
        <span className="text-[10px] uppercase tracking-[0.3em] text-[color:var(--muted)]">
          Pipeline activo · 5 fases
        </span>
      </div>
      <h1 className="font-display text-5xl sm:text-7xl leading-[0.95] tracking-tight">
        <span className="gold-animated">Construí tu marca</span>
        <br />
        <span className="text-[color:var(--foreground)]">en 15 minutos.</span>
      </h1>
      <p className="mt-5 max-w-xl mx-auto text-sm sm:text-base text-[color:var(--muted)] leading-relaxed">
        De una URL a identidad completa: análisis, 30 nombres, empaque, landing
        y guiones. Prompts pulidos, listos para pegar en IA.
      </p>
      <div className="mt-6 divider-gold text-[10px] uppercase tracking-[0.35em]">
        <span>◆</span>
      </div>
    </section>
  );
}

function Logo() {
  const [err, setErr] = useState(false);
  if (err) {
    return (
      <div className="w-10 h-10 rounded-md gold-gradient grid place-items-center shrink-0">
        <span className="font-display text-xl text-[color:var(--gold-foreground)]">
          W
        </span>
      </div>
    );
  }
  return (
    <img
      src="/logo.png"
      alt="Bodega Élite Colombia"
      width={40}
      height={40}
      onError={() => setErr(true)}
      className="w-10 h-10 rounded-full object-contain shrink-0 drop-shadow-[0_0_12px_rgba(212,175,53,0.35)]"
    />
  );
}

function Header({
  projects,
  currentId,
  onSelect,
  onNew,
  onRename,
  onDelete,
  onReset,
}: {
  projects: ProjectsRecord;
  currentId: string;
  onSelect: (id: string) => void;
  onNew: () => void;
  onRename: () => void;
  onDelete: () => void;
  onReset: () => void;
}) {
  return (
    <header className="border-b border-[color:var(--border)] sticky top-0 z-50 glass">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Logo />
          <div className="leading-tight min-w-0">
            <div className="font-display text-lg tracking-wide">
              BRAND BUILDER
            </div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-[color:var(--muted)]">
              Bodega Élite · Colombia
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ProjectSelector
            projects={projects}
            currentId={currentId}
            onSelect={onSelect}
            onNew={onNew}
            onRename={onRename}
            onDelete={onDelete}
            onReset={onReset}
          />
        </div>
      </div>
    </header>
  );
}

function ProjectSelector({
  projects,
  currentId,
  onSelect,
  onNew,
  onRename,
  onDelete,
  onReset,
}: {
  projects: ProjectsRecord;
  currentId: string;
  onSelect: (id: string) => void;
  onNew: () => void;
  onRename: () => void;
  onDelete: () => void;
  onReset: () => void;
}) {
  const [open, setOpen] = useState(false);
  const current = projects[currentId];
  const sorted = Object.values(projects).sort(
    (a, b) => b.updatedAt - a.updatedAt
  );
  const canDelete = Object.keys(projects).length > 1;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 px-3 py-2 rounded-[var(--radius-md)] bg-[color:var(--background-elevated)] border border-[color:var(--border)] hover:border-[color:var(--gold)] transition-colors text-sm max-w-[200px]"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--gold-bright)] shrink-0" />
        <span className="truncate font-medium">
          {current?.name ?? "Sin proyecto"}
        </span>
        <span
          className={`text-[color:var(--muted)] text-xs transition-transform ${
            open ? "rotate-180" : ""
          }`}
        >
          ▼
        </span>
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div className="absolute right-0 top-full mt-2 w-72 rounded-[var(--radius-lg)] bg-[color:var(--background-elevated)] border border-[color:var(--gold)]/30 shadow-[0_20px_60px_-10px_rgba(0,0,0,0.8),0_0_40px_-10px_rgba(212,175,53,0.25)] z-50 overflow-hidden">
            <div className="p-2 max-h-64 overflow-auto">
              <div className="text-[9px] uppercase tracking-[0.3em] text-[color:var(--muted)] px-2 py-1">
                Proyectos ({sorted.length})
              </div>
              {sorted.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    onSelect(p.id);
                    setOpen(false);
                  }}
                  className={[
                    "w-full text-left px-3 py-2 rounded-md text-sm flex items-center justify-between gap-2 transition-colors",
                    p.id === currentId
                      ? "bg-[color:var(--gold)]/15 text-[color:var(--gold-bright)]"
                      : "hover:bg-[color:var(--background)]",
                  ].join(" ")}
                >
                  <span className="truncate">{p.name}</span>
                  {p.id === currentId && (
                    <span className="text-[color:var(--gold-bright)] text-xs">
                      ●
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="border-t border-[color:var(--border)] p-2 flex flex-col gap-1">
              <button
                onClick={() => {
                  onNew();
                  setOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-md text-sm hover:bg-[color:var(--background)] text-[color:var(--gold-bright)] flex items-center gap-2"
              >
                <span>＋</span> Nuevo proyecto
              </button>
              <button
                onClick={() => {
                  onRename();
                  setOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-md text-sm hover:bg-[color:var(--background)] flex items-center gap-2"
              >
                <span>✎</span> Renombrar
              </button>
              <button
                onClick={() => {
                  onReset();
                  setOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-md text-sm hover:bg-[color:var(--background)] flex items-center gap-2 text-[color:var(--muted)]"
              >
                <span>↺</span> Limpiar datos
              </button>
              {canDelete && (
                <button
                  onClick={() => {
                    onDelete();
                    setOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-md text-sm hover:bg-[color:var(--destructive)]/10 text-[color:var(--destructive)] flex items-center gap-2"
                >
                  <span>×</span> Eliminar proyecto
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function PhaseNav({
  active,
  onSelect,
}: {
  active: number;
  onSelect: (n: number) => void;
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
      {PHASES.map((p) => {
        const isActive = active === p.id;
        return (
          <button
            key={p.id}
            onClick={() => onSelect(p.id)}
            className={[
              "group relative text-left rounded-[var(--radius-lg)] p-3.5 border transition-all duration-300 overflow-hidden",
              isActive
                ? "bg-[color:var(--background-elevated)] border-[color:var(--gold)] shadow-[0_0_24px_-4px_rgba(212,175,53,0.35)]"
                : "bg-[color:var(--background-elevated)]/40 border-[color:var(--border)] hover:border-[color:var(--gold)]/50 hover:bg-[color:var(--background-elevated)] hover:-translate-y-0.5",
            ].join(" ")}
          >
            <div
              className={[
                "font-mono text-[10px] tracking-widest",
                isActive
                  ? "text-[color:var(--gold-bright)]"
                  : "text-[color:var(--muted)]",
              ].join(" ")}
            >
              [{p.tag}]
            </div>
            <div className="font-display text-base mt-1">{p.label}</div>
            <div className="text-[11px] text-[color:var(--muted)] mt-0.5">
              {p.short}
            </div>
          </button>
        );
      })}
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t border-[color:var(--border)] mt-auto pt-6 pb-4">
      <div className="flex items-center justify-between gap-4 text-[10px] uppercase tracking-[0.25em] text-[color:var(--muted)]">
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Bodega Élite"
            width={28}
            height={28}
            className="w-7 h-7 rounded-full object-contain opacity-80"
          />
          <span>bodega élite · brand builder</span>
        </div>
        <span>{PHASES.length} fases · prompts listos</span>
      </div>
    </footer>
  );
}

/* ---------------------------------------------------------- phase 1 */

function PhaseOne({
  state,
  update,
}: {
  state: State;
  update: <K extends keyof State>(k: K, v: State[K]) => void;
}) {
  const prompt = useMemo(
    () => buildAnalysisPrompt(state.productUrl, state.productNotes),
    [state.productUrl, state.productNotes]
  );
  const ready = state.productUrl.trim().length > 5;

  return (
    <Card tag="01" title="Análisis de producto" subtitle="URL → ángulos, beneficios, competidores, audiencia.">
      <Field label="URL del producto *">
        <input
          type="url"
          value={state.productUrl}
          onChange={(e) => update("productUrl", e.target.value)}
          placeholder="https://ejemplo.com/producto"
          className={inputCx}
        />
      </Field>
      <Field label="Notas adicionales (opcional)">
        <textarea
          rows={3}
          value={state.productNotes}
          onChange={(e) => update("productNotes", e.target.value)}
          placeholder="Público, país, precio esperado, ventaja clave…"
          className={inputCx}
        />
      </Field>
      <PromptOutput ready={ready} prompt={prompt} locked="Ingresa la URL del producto" />
    </Card>
  );
}

/* ---------------------------------------------------------- phase 2 */

function PhaseTwo({
  state,
  update,
}: {
  state: State;
  update: <K extends keyof State>(k: K, v: State[K]) => void;
}) {
  const prompt = useMemo(
    () => buildIdentityPrompt(state.productUrl, state.productNotes),
    [state.productUrl, state.productNotes]
  );
  const ready = state.productUrl.trim().length > 5;

  return (
    <Card tag="02" title="Identidad — 30 nombres virales" subtitle="Prompt que genera 30 nombres DTC listos para dominio.com">
      <Field label="URL producto (heredada)">
        <input value={state.productUrl} readOnly className={`${inputCx} opacity-70`} />
      </Field>
      <PromptOutput ready={ready} prompt={prompt} locked="Completa la Fase 01 primero" />

      <div className="mt-6 border-t border-[color:var(--border)] pt-4 space-y-2">
        <Field label="Confirma nombre final (para fases 03–05)">
          <input
            value={state.brandName}
            onChange={(e) => update("brandName", e.target.value)}
            placeholder="Ej: LUMINA, Apex, Solveq…"
            className={inputCx}
          />
        </Field>
        {state.brandName && (
          <div className="text-xs text-[color:var(--success)] flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--success)] pulse-gold" />
            Marca confirmada: <span className="font-semibold">{state.brandName}</span>
          </div>
        )}
      </div>
    </Card>
  );
}

/* ---------------------------------------------------------- phase 3 */

function PhaseThree({
  state,
  update,
}: {
  state: State;
  update: <K extends keyof State>(k: K, v: State[K]) => void;
}) {
  const prompt = useMemo(
    () =>
      buildPackagingPrompt(
        state.brandName,
        state.productUrl,
        state.packagingStyle,
        state.brandColors,
        state.packagingExtras
      ),
    [state.brandName, state.productUrl, state.packagingStyle, state.brandColors, state.packagingExtras]
  );
  const ready = state.brandName.trim().length >= 2;

  return (
    <Card tag="03" title="Empaque — prompt Midjourney" subtitle="Brief visual completo para mockup de producto.">
      <Field label="Estructura visual">
        <div className="grid sm:grid-cols-3 gap-2">
          {PACKAGING_STYLES.map((s) => (
            <OptionPill
              key={s.id}
              active={state.packagingStyle === s.id}
              onClick={() => update("packagingStyle", s.id)}
              title={s.label}
              desc={s.desc}
            />
          ))}
        </div>
      </Field>
      <Field label="Colores de marca (opcional)">
        <input
          value={state.brandColors}
          onChange={(e) => update("brandColors", e.target.value)}
          placeholder="Ej: negro + dorado, verde neón + crema…"
          className={inputCx}
        />
      </Field>
      <Field label="Detalles extra (opcional)">
        <textarea
          rows={3}
          value={state.packagingExtras}
          onChange={(e) => update("packagingExtras", e.target.value)}
          placeholder="Material, acabado, tipografía deseada…"
          className={inputCx}
        />
      </Field>
      <PromptOutput ready={ready} prompt={prompt} locked="Confirma el nombre de marca en Fase 02" />
    </Card>
  );
}

/* ---------------------------------------------------------- phase 4 */

function PhaseFour({
  state,
  update,
}: {
  state: State;
  update: <K extends keyof State>(k: K, v: State[K]) => void;
}) {
  const prompt = useMemo(
    () =>
      buildLandingPrompt(
        state.brandName,
        state.productUrl,
        state.landingAngle,
        state.landingPrice,
        state.productNotes
      ),
    [state.brandName, state.productUrl, state.landingAngle, state.landingPrice, state.productNotes]
  );
  const ready = state.brandName.trim().length >= 2 && state.landingPrice.trim().length > 0;

  return (
    <Card tag="04" title="Landing page persuasiva" subtitle="Prompt que devuelve HTML completo listo para COD.">
      <Field label="Ángulo comercial">
        <div className="grid sm:grid-cols-3 gap-2">
          {LANDING_ANGLES.map((a) => (
            <OptionPill
              key={a.id}
              active={state.landingAngle === a.id}
              onClick={() => update("landingAngle", a.id)}
              title={a.label}
              desc={a.desc}
            />
          ))}
        </div>
      </Field>
      <Field label="Precio COD *">
        <input
          value={state.landingPrice}
          onChange={(e) => update("landingPrice", e.target.value)}
          placeholder="Ej: $99.900 COP, S/149 soles…"
          className={inputCx}
        />
      </Field>
      <PromptOutput
        ready={ready}
        prompt={prompt}
        locked="Requiere marca confirmada (Fase 02) y precio"
      />
    </Card>
  );
}

/* ---------------------------------------------------------- phase 5 */

function PhaseFive({
  state,
  update,
}: {
  state: State;
  update: <K extends keyof State>(k: K, v: State[K]) => void;
}) {
  const prompt = useMemo(
    () =>
      buildScriptsPrompt(
        state.brandName,
        state.productUrl,
        state.scriptStructure,
        state.landingAngle
      ),
    [state.brandName, state.productUrl, state.scriptStructure, state.landingAngle]
  );
  const ready = state.brandName.trim().length >= 2;

  return (
    <Card tag="05" title="Guiones de video (5 × 3 hooks)" subtitle="15 hooks + 5 guiones por estructura narrativa.">
      <Field label="Estructura narrativa">
        <div className="grid sm:grid-cols-2 gap-2">
          {SCRIPT_STRUCTURES.map((s) => (
            <OptionPill
              key={s.id}
              active={state.scriptStructure === s.id}
              onClick={() => update("scriptStructure", s.id)}
              title={s.label}
              desc={s.desc}
            />
          ))}
        </div>
      </Field>
      <PromptOutput ready={ready} prompt={prompt} locked="Confirma la marca en Fase 02" />
    </Card>
  );
}

/* ---------------------------------------------------------- primitives */

const inputCx =
  "input-premium w-full bg-[color:var(--background)]/60 border border-[color:var(--border)] rounded-[var(--radius-md)] px-4 py-3 text-sm text-[color:var(--foreground)] placeholder:text-[color:var(--muted)] focus:outline-none focus:border-[color:var(--gold)] transition-all duration-300";

function Card({
  tag,
  title,
  subtitle,
  children,
}: {
  tag: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="relative luxury-card rounded-[var(--radius-xl)] p-6 sm:p-10 overflow-hidden">
      <span className="phase-watermark">{tag}</span>
      <span className="corner tl" aria-hidden />
      <span className="corner tr" aria-hidden />
      <span className="corner bl" aria-hidden />
      <span className="corner br" aria-hidden />
      <header className="mb-8 relative z-10">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-[color:var(--gold-bright)]">
          <span className="w-6 h-[1px] bg-[color:var(--gold)]" />
          <span>FASE {tag}</span>
        </div>
        <h2 className="font-display text-3xl sm:text-4xl mt-2 leading-tight">
          {title}
        </h2>
        <p className="text-sm text-[color:var(--muted)] mt-2 max-w-xl">
          {subtitle}
        </p>
      </header>
      <div className="space-y-5 relative z-10">{children}</div>
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-[11px] uppercase tracking-[0.2em] text-[color:var(--muted)] mb-2">
        {label}
      </span>
      {children}
    </label>
  );
}

function OptionPill({
  active,
  onClick,
  title,
  desc,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  desc: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "text-left rounded-[var(--radius-md)] p-3.5 border transition-all duration-300",
        active
          ? "bg-[color:var(--gold)]/10 border-[color:var(--gold)] shadow-[0_0_20px_-6px_rgba(212,175,53,0.4)]"
          : "bg-[color:var(--background)]/60 border-[color:var(--border)] hover:border-[color:var(--gold)]/60 hover:bg-[color:var(--background-elevated)] hover:-translate-y-px",
      ].join(" ")}
    >
      <div
        className={[
          "text-sm font-semibold",
          active ? "text-[color:var(--foreground)]" : "",
        ].join(" ")}
      >
        {title}
      </div>
      <div className="text-[11px] text-[color:var(--muted)] mt-1 leading-relaxed">
        {desc}
      </div>
    </button>
  );
}

const AI_LAUNCHERS = [
  { id: "chatgpt", label: "ChatGPT", url: "https://chatgpt.com/" },
  { id: "claude", label: "Claude", url: "https://claude.ai/new" },
  { id: "gemini", label: "Gemini", url: "https://gemini.google.com/app" },
] as const;

function PromptOutput({
  ready,
  prompt,
  locked,
}: {
  ready: boolean;
  prompt: string;
  locked: string;
}) {
  const [copied, setCopied] = useState(false);
  const [launched, setLaunched] = useState<string | null>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      alert("No se pudo copiar. Selecciona manualmente.");
    }
  };

  const launch = async (target: (typeof AI_LAUNCHERS)[number]) => {
    try {
      await navigator.clipboard.writeText(prompt);
      setLaunched(target.id);
      setTimeout(() => setLaunched(null), 2500);
      window.open(target.url, "_blank", "noopener,noreferrer");
    } catch {
      alert("No se pudo copiar el prompt. Copialo manualmente primero.");
    }
  };

  if (!ready) {
    return (
      <div className="rounded-[var(--radius-md)] border border-dashed border-[color:var(--border-strong)] p-8 text-center text-sm text-[color:var(--muted)]">
        <div className="text-2xl mb-2 opacity-50">◈</div>
        {locked}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <span className="text-[11px] uppercase tracking-[0.25em] text-[color:var(--gold-bright)] flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--gold-bright)]" />
          Prompt listo · pegá en ChatGPT / Claude / Gemini
        </span>
        <button
          onClick={copy}
          className="gold-btn text-xs uppercase tracking-[0.2em] font-semibold px-5 py-2.5 rounded-[var(--radius-md)]"
        >
          <span className="relative z-10">
            {copied ? "✓ Copiado" : "Copiar prompt"}
          </span>
        </button>
      </div>
      <pre className="breathe whitespace-pre-wrap text-xs text-[color:var(--foreground)] bg-[color:var(--background)]/80 border border-[color:var(--gold)]/30 rounded-[var(--radius-md)] p-5 max-h-96 overflow-auto font-mono leading-relaxed">
        {prompt}
      </pre>

      <div className="pt-2">
        <div className="text-[10px] uppercase tracking-[0.3em] text-[color:var(--muted)] mb-2">
          Abrir directo en →
        </div>
        <div className="grid grid-cols-3 gap-2">
          {AI_LAUNCHERS.map((t) => (
            <button
              key={t.id}
              onClick={() => launch(t)}
              className="group relative rounded-[var(--radius-md)] border border-[color:var(--border)] bg-[color:var(--background-elevated)]/60 hover:border-[color:var(--gold)] hover:bg-[color:var(--background-elevated)] transition-all px-3 py-3 text-sm font-medium flex items-center justify-center gap-2 overflow-hidden"
            >
              <span className="relative z-10">
                {launched === t.id ? (
                  <span className="text-[color:var(--success)] flex items-center gap-1.5">
                    <span>✓</span>
                    <span className="text-xs">Pegá con Ctrl+V</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <span className="text-[color:var(--gold-bright)]">↗</span>
                    <span>{t.label}</span>
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>
        <div className="text-[10px] text-[color:var(--muted)] mt-2 italic">
          Copia el prompt al portapapeles y abre la IA en pestaña nueva. Pegá con Ctrl+V / Cmd+V.
        </div>
      </div>
    </div>
  );
}
