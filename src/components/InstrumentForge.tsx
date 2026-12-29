import { useMemo, useState } from "react";
import { playMechanicalTick } from "../lib/audioFoley";
import {
  type ForgeGateId,
  type ForgeScenario,
  evaluateForgeGate,
} from "../lib/instruments";
import { SYSTEM_BY_ID } from "../lib/systemsRegistry";

interface InstrumentForgeProps {
  soundEnabled: boolean;
  notesOpen: boolean;
  onOpenNotes: (triggerEl?: HTMLElement | null) => void;
}

export function InstrumentForge({
  soundEnabled,
  notesOpen,
  onOpenNotes,
}: InstrumentForgeProps) {
  const [scenario, setScenario] = useState<ForgeScenario>("verified");
  const [selectedGate, setSelectedGate] = useState<ForgeGateId>("cross_critic");
  const state = useMemo(() => evaluateForgeGate(scenario), [scenario]);
  const quarantined = state.quarantined;
  const sys = SYSTEM_BY_ID.forge;

  const activeGate = state.gates.find((g) => g.id === selectedGate) ?? state.gates[0]!;

  return (
    <article
      id={sys.domId}
      aria-labelledby="title-forge"
      className="gallery-card flex flex-col justify-between rounded-[22px] p-3.5 sm:p-4"
    >
      {/* Theme-Reactive Fail-Closed 5-Gate Worktree Stage */}
      <div
        data-bento-stage="forge"
        className="relative flex min-h-[258px] w-full flex-col justify-between gap-2.5 overflow-hidden rounded-[14px] border border-[var(--stage-well-border)] bg-[var(--stage-well)] p-4 text-[var(--stage-ink)] md:flex-1"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              data-testid="forge-status"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-medium ${
                quarantined
                  ? "border-[var(--stage-crimson-border)] bg-[var(--stage-crimson-bg)] text-[var(--stage-crimson-ink)]"
                  : "border-[var(--stage-emerald-border)] bg-[var(--stage-emerald-bg)] text-[var(--stage-emerald-ink)]"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  quarantined ? "bg-[var(--stage-crimson-dot)]" : "bg-[var(--stage-emerald-dot)]"
                }`}
              />
              <span>{quarantined ? "Quarantined" : "Sealed"}</span>
            </span>

            <span
              data-testid="forge-gate-badge"
              data-numeric-readout="true"
              className="rounded-full border border-[var(--stage-tab-border)] bg-[var(--stage-card)] px-2.5 py-1 font-mono text-[10.5px] font-medium text-[var(--stage-accent)] tabular-nums"
            >
              {state.gateCount} GATES · {state.passedCount}/{state.gateCount}
            </span>
          </div>

          <button
            type="button"
            aria-pressed={quarantined}
            aria-label={
              quarantined
                ? "Switch Auto-Forge to Verified state"
                : "Simulate Auto-Forge boundary breach"
            }
            data-testid="forge-toggle"
            onClick={() => {
              const next: ForgeScenario = quarantined ? "verified" : "breach";
              playMechanicalTick(next === "breach" ? "veto" : "seal", soundEnabled);
              setScenario(next);
            }}
            className="spring-btn inline-flex min-h-[32px] items-center rounded-full border border-[var(--stage-tab-border)] bg-[var(--stage-tab-bg)] px-3.5 font-mono text-[11px] font-medium text-[var(--stage-ink)] hover:border-[var(--stage-tab-hover)]"
          >
            {quarantined ? "Breach" : "Verified"}
          </button>
        </div>

        {/* 5 Interactive Clickable Gates */}
        <div
          className="grid grid-cols-2 gap-1.5 sm:grid-cols-5"
          role="tablist"
          aria-label="Auto-Forge 5 release gates"
        >
          {state.gates.map((gate) => {
            const active = gate.id === activeGate.id;
            return (
              <button
                key={gate.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`forge-gate-${gate.id}`}
                onClick={() => {
                  playMechanicalTick(gate.passed ? "detent" : "veto", soundEnabled);
                  setSelectedGate(gate.id);
                }}
                className={`spring-btn flex min-h-[54px] flex-col items-start justify-between rounded-[9px] border px-2 py-1.5 text-left font-mono transition-colors ${
                  active
                    ? gate.passed
                      ? "border-[var(--stage-emerald-dot)] bg-[var(--stage-emerald-bg)] text-[var(--stage-emerald-ink)]"
                      : "border-[var(--stage-crimson-dot)] bg-[var(--stage-crimson-bg)] text-[var(--stage-crimson-ink)]"
                    : gate.passed
                      ? "border-[var(--stage-card-border)] bg-[var(--stage-card)] text-[var(--stage-ink)] hover:border-[var(--stage-tab-hover)]"
                      : "border-[var(--stage-crimson-border)] bg-[var(--stage-crimson-bg)] text-[var(--stage-crimson-ink)] hover:border-[var(--stage-crimson-dot)]"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1 text-[10px]">
                  <span
                    className={
                      active || !gate.passed ? "text-current" : "text-[var(--stage-muted)]"
                    }
                  >
                    {gate.num}
                  </span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      gate.passed ? "bg-[var(--stage-emerald-dot)]" : "bg-[var(--stage-crimson-dot)]"
                    }`}
                  />
                </div>
                <span className="text-[10.5px] font-semibold leading-tight">
                  {gate.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Continuous 5-Node Rail Visualization */}
        <svg
          viewBox="0 0 460 54"
          className="h-[46px] w-full overflow-visible"
          role="img"
          aria-label={
            quarantined
              ? "Patch passed 3 of 5 gates and stopped before main"
              : "Patch passed all 5 release gates and sealed to main"
          }
        >
          <line
            x1="20"
            y1="38"
            x2="440"
            y2="38"
            stroke="var(--stage-rail-track)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="20" cy="38" r="3.5" fill="var(--stage-accent)" />
          <circle
            cx="440"
            cy="38"
            r="4"
            fill={quarantined ? "var(--stage-rail-quarantine)" : "var(--stage-emerald-dot)"}
          />
          <path
            d="M 40 38 C 56 38, 60 16, 80 16 L 380 16"
            fill="none"
            stroke={quarantined ? "var(--stage-crimson-dot)" : "var(--stage-emerald-dot)"}
            strokeOpacity="0.65"
            strokeWidth="1.75"
          />
          {quarantined ? (
            <line
              x1="380"
              y1="8"
              x2="380"
              y2="24"
              stroke="var(--stage-crimson-dot)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M 380 16 C 402 16, 408 38, 424 38"
              fill="none"
              stroke="var(--stage-emerald-dot)"
              strokeWidth="2"
            />
          )}
          {state.gates.map((gate, idx) => {
            const cx = 86 + idx * 72;
            const color = gate.passed ? "var(--stage-emerald-dot)" : "var(--stage-crimson-dot)";
            const isSel = gate.id === activeGate.id;
            return (
              <g key={gate.id}>
                {isSel ? (
                  <circle cx={cx} cy={16} r="10" fill={color} fillOpacity="0.22" />
                ) : null}
                <circle
                  cx={cx}
                  cy={16}
                  r="6"
                  fill="var(--stage-rail-node-bg)"
                  stroke={color}
                  strokeWidth={isSel ? "2" : "1.5"}
                />
                <circle cx={cx} cy={16} r="2.2" fill={color} />
              </g>
            );
          })}
        </svg>

        {/* Active Gate Verification Readout */}
        <div
          data-testid="forge-gate-detail"
          className="rounded-[9px] border border-[var(--stage-card-border)] bg-[var(--stage-card)] px-3 py-2 font-mono text-[11px]"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-semibold text-[var(--stage-ink)]">
              {activeGate.num} {activeGate.label} · {activeGate.passed ? "PASS" : "BLOCKED"}
            </span>
            <span className="truncate text-[10px] text-[var(--stage-accent)]">{activeGate.checkCmd}</span>
          </div>
          <div className="mt-1 leading-snug text-[var(--stage-muted)]">{activeGate.detail}</div>
        </div>

        <div className="flex items-center justify-between font-mono text-[11px] text-[var(--stage-muted)]">
          <span>Detached sandbox</span>
          <span className={quarantined ? "text-[var(--stage-crimson-ink)]" : "text-[var(--stage-emerald-ink)]"}>
            {state.mainStatus}
          </span>
        </div>
      </div>

      {/* Gallery Plaque */}
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 px-1">
        <div className="min-w-0">
          <h2
            id="title-forge"
            className="m-0 text-lg font-semibold tracking-[-0.02em] text-[var(--ink-primary)]"
          >
            {sys.title}
          </h2>
          <p className="mt-1 mb-0 text-sm text-[var(--ink-secondary)]">{sys.surfaceBlurb}</p>
        </div>

        <button
          type="button"
          data-testid="field-notes-forge"
          aria-expanded={notesOpen}
          aria-controls="engineering-sheet-forge"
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
