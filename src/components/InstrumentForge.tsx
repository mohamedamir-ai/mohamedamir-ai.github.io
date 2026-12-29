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
      {/* Obsidian Fail-Closed 5-Gate Worktree Stage */}
      <div
        data-bento-stage="forge"
        className="relative flex min-h-[258px] w-full flex-col justify-between gap-2.5 overflow-hidden rounded-[14px] border border-[var(--hw-border)] bg-[#0b0d11] p-4 text-[#f4f4f6] md:flex-1"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              data-testid="forge-status"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-medium ${
                quarantined
                  ? "border-red-400/35 bg-red-500/15 text-[#fecaca]"
                  : "border-emerald-400/35 bg-emerald-500/15 text-[#a7f3d0]"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  quarantined ? "bg-[#f87171]" : "bg-[#34d399]"
                }`}
              />
              <span>{quarantined ? "Quarantined" : "Sealed"}</span>
            </span>

            <span
              data-testid="forge-gate-badge"
              data-numeric-readout="true"
              className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[10.5px] font-medium text-[#dbeafe] tabular-nums"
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
            className="spring-btn inline-flex min-h-[32px] items-center rounded-full border border-white/18 bg-[#151921] px-3.5 font-mono text-[11px] font-medium text-[#f4f4f6] hover:border-white/35"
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
                      ? "border-[#34d399]/70 bg-[#34d399]/16 text-[#ecfdf5]"
                      : "border-[#f87171]/70 bg-[#f87171]/16 text-[#fef2f2]"
                    : gate.passed
                      ? "border-white/12 bg-[#12161e] text-[#cbd1dc] hover:border-white/25"
                      : "border-[#f87171]/35 bg-[#f87171]/8 text-[#fecaca] hover:border-[#f87171]/60"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-1 text-[10px]">
                  <span className="opacity-70">{gate.num}</span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      gate.passed ? "bg-[#34d399]" : "bg-[#f87171]"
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
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="20" cy="38" r="3.5" fill="#93c5fd" />
          <circle
            cx="440"
            cy="38"
            r="4"
            fill={quarantined ? "#64748b" : "#34d399"}
          />
          <path
            d="M 40 38 C 56 38, 60 16, 80 16 L 380 16"
            fill="none"
            stroke={quarantined ? "rgba(248,113,113,0.45)" : "rgba(52,211,153,0.5)"}
            strokeWidth="1.75"
          />
          {quarantined ? (
            <line
              x1="380"
              y1="8"
              x2="380"
              y2="24"
              stroke="#f87171"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M 380 16 C 402 16, 408 38, 424 38"
              fill="none"
              stroke="#34d399"
              strokeWidth="2"
            />
          )}
          {state.gates.map((gate, idx) => {
            const cx = 86 + idx * 72;
            const color = gate.passed ? "#34d399" : "#f87171";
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
                  fill="#141820"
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
          className="rounded-[9px] border border-white/10 bg-[#08090c] px-3 py-2 font-mono text-[11px]"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-semibold text-[#f4f4f6]">
              {activeGate.num} {activeGate.label} · {activeGate.passed ? "PASS" : "BLOCKED"}
            </span>
            <span className="truncate text-[10px] text-[#93c5fd]">{activeGate.checkCmd}</span>
          </div>
          <div className="mt-1 leading-snug text-[#a5abb8]">{activeGate.detail}</div>
        </div>

        <div className="flex items-center justify-between font-mono text-[11px] text-[#b4bac6]">
          <span>Detached sandbox</span>
          <span className={quarantined ? "text-[#fecaca]" : "text-[#a7f3d0]"}>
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
