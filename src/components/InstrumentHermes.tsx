import { useMemo, useState } from "react";
import { playMechanicalTick } from "../lib/audioFoley";
import { type HermesScenario, evaluateHermesPipeline } from "../lib/instruments";
import { SYSTEM_BY_ID } from "../lib/systemsRegistry";

interface InstrumentHermesProps {
  soundEnabled: boolean;
  theme: "light" | "dark";
  notesOpen: boolean;
  onOpenNotes: (triggerEl?: HTMLElement | null) => void;
}

const SCENARIOS: readonly { key: HermesScenario; label: string }[] = [
  { key: "qualified", label: "Qualified ICP" },
  { key: "under_headcount", label: "Low Headcount" },
  { key: "out_of_icp", label: "Out of ICP" },
];

export function InstrumentHermes({
  soundEnabled,
  theme,
  notesOpen,
  onOpenNotes,
}: InstrumentHermesProps) {
  const [scenario, setScenario] = useState<HermesScenario>("qualified");
  const state = useMemo(() => evaluateHermesPipeline(scenario), [scenario]);
  const sys = SYSTEM_BY_ID.hermes;
  const isLight = theme === "light";

  return (
    <article
      id={sys.domId}
      aria-labelledby="title-hermes"
      className="gallery-card flex flex-col justify-between rounded-[22px] p-3.5 sm:p-4"
    >
      <div
        data-bento-stage="hermes"
        className={`relative flex min-h-[258px] w-full flex-col justify-between gap-2 overflow-hidden rounded-[14px] border p-4 md:flex-1 ${
          isLight
            ? "border-[var(--border-hairline)] bg-[#f1f0ec] text-[#121316]"
            : "border-white/12 bg-[#14171d] text-[#f4f4f6]"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`font-mono text-[11px] uppercase tracking-wider ${
              isLight ? "text-[#4b505a]" : "text-[#a5abb8]"
            }`}
          >
            Account Intelligence · 3.75 Peg
          </span>
          <span
            data-testid="hermes-verdict-badge"
            className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
              state.qualified
                ? isLight
                  ? "border-[#047857]/30 bg-[#ecfdf5] text-[#065f46]"
                  : "border-[#34d399]/35 bg-[#34d399]/15 text-[#6ee7b7]"
                : isLight
                  ? "border-[#b91c1c]/30 bg-[#fef2f2] text-[#991b1b]"
                  : "border-[#f87171]/35 bg-[#f87171]/15 text-[#fca5a5]"
            }`}
          >
            {state.qualified ? "QUEUED" : "BLOCKED"}
          </span>
        </div>

        <div className="my-2 space-y-2.5">
          <div
            className="flex flex-wrap gap-1.5"
            role="tablist"
            aria-label="Hermes qualification scenarios"
          >
            {SCENARIOS.map((item) => {
              const active = scenario === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`hermes-btn-${item.key}`}
                  onClick={() => {
                    playMechanicalTick(item.key === "qualified" ? "snap" : "veto", soundEnabled);
                    setScenario(item.key);
                  }}
                  className={`spring-btn min-h-[32px] rounded-full border px-2.5 font-mono text-[11px] font-medium ${
                    active
                      ? isLight
                        ? "border-[#121316] bg-[#121316] text-[#f8f8f6]"
                        : "border-[#f4f4f6] bg-[#f4f4f6] text-[#0a0b0d]"
                      : isLight
                        ? "border-[#d4d2cb] bg-white/80 text-[#3f444d] hover:border-[#9b9990]"
                        : "border-white/15 bg-white/5 text-[#cbd1dc] hover:border-white/30"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div
            className={`rounded-[10px] border p-3 ${
              isLight
                ? "border-[#dcdad3] bg-white/90"
                : "border-white/10 bg-[#0d1015]"
            }`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <div
                data-testid="hermes-company-name"
                className="min-w-0 text-xs font-semibold leading-snug"
              >
                {state.companySample}
              </div>
              <div
                data-testid="hermes-staff-count"
                data-numeric-readout="true"
                className={`shrink-0 whitespace-nowrap font-mono text-[11px] tabular-nums ${
                  isLight ? "text-[#4b505a]" : "text-[#a5abb8]"
                }`}
              >
                {state.headcount} staff
              </div>
            </div>
            <div
              className={`mt-1 flex flex-wrap items-center justify-between gap-1 font-mono text-[10.5px] ${
                isLight ? "text-[#4b505a]" : "text-[#a5abb8]"
              }`}
            >
              <span>{state.erpReadiness}</span>
              <span data-numeric-readout="true" className="tabular-nums">
                Score {state.signalScore}/100
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-current/10 pt-2 font-mono text-[11px] md:grid-cols-1 lg:grid-cols-2">
              <div>
                <div className={`text-[10px] ${isLight ? "text-[#5d626e]" : "text-[#8d94a2]"}`}>
                  GCC Scope (USD / SAR)
                </div>
                <div
                  data-testid="hermes-scope-readout"
                  data-numeric-readout="true"
                  className="mt-0.5 font-semibold tabular-nums"
                >
                  {state.qualified
                    ? `$${state.scopeUsd.toLocaleString("en-US")} / ${state.scopeSar.toLocaleString("en-US")} SAR`
                    : "Hold ($0)"}
                </div>
              </div>
              <div className="text-right md:text-left lg:text-right">
                <div className={`text-[10px] ${isLight ? "text-[#5d626e]" : "text-[#8d94a2]"}`}>
                  Output
                </div>
                <div className="mt-0.5 font-semibold">
                  {state.qualified ? state.channels.join(" + ") : "Refused"}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          className={`font-mono text-[11px] leading-snug ${
            isLight ? "text-[#4b505a]" : "text-[#a5abb8]"
          }`}
        >
          {state.reason}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 px-1">
        <div className="min-w-0">
          <h2
            id="title-hermes"
            className="m-0 text-lg font-semibold tracking-[-0.02em] text-[var(--ink-primary)]"
          >
            {sys.shortTitle}
          </h2>
          <p className="mt-1 mb-0 text-sm text-[var(--ink-secondary)]">
            {sys.surfaceBlurb}
          </p>
        </div>

        <button
          type="button"
          data-testid="field-notes-hermes"
          aria-expanded={notesOpen}
          aria-controls="engineering-sheet-hermes"
          aria-haspopup="dialog"
          onClick={(e) => {
            playMechanicalTick("snap", soundEnabled);
            onOpenNotes(e.currentTarget);
          }}
          className="spring-btn inline-flex min-h-[36px] shrink-0 items-center rounded-full border border-[var(--border-hairline)] bg-transparent px-3.5 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
        >
          Field notes
        </button>
      </div>
    </article>
  );
}
