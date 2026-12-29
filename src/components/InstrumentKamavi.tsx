import { useMemo, useState } from "react";
import { playMechanicalTick } from "../lib/audioFoley";
import {
  KAMAVI_STEPS,
  type KamaviStage,
  evaluateKamaviOnboarding,
} from "../lib/instruments";
import { SYSTEM_BY_ID } from "../lib/systemsRegistry";

interface InstrumentKamaviProps {
  soundEnabled: boolean;
  notesOpen: boolean;
  onOpenNotes: (triggerEl?: HTMLElement | null) => void;
}

export function InstrumentKamavi({
  soundEnabled,
  notesOpen,
  onOpenNotes,
}: InstrumentKamaviProps) {
  const [stage, setStage] = useState<KamaviStage>(3);
  const state = useMemo(() => evaluateKamaviOnboarding(stage), [stage]);

  return (
    <article
      id="work-kamavi"
      aria-labelledby="title-kamavi"
      className="gallery-card flex flex-col justify-between rounded-[22px] p-3.5 sm:p-4"
    >
      <div
        data-bento-stage="kamavi"
        className="relative flex min-h-[270px] w-full flex-col justify-between gap-2.5 overflow-hidden rounded-[14px] border border-[var(--stage-well-border)] bg-[var(--stage-well)] p-4 text-[var(--stage-ink)] md:flex-1"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--stage-muted)]">
            Inbox-Native Onboarding &amp; Studio Pulse BI
          </span>
          <span className="rounded-full border border-[var(--stage-emerald-border)] bg-[var(--stage-emerald-bg)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--stage-emerald-ink)]">
            {state.gateState}
          </span>
        </div>

        <div className="my-2 grid grid-cols-4 gap-1.5" role="tablist" aria-label="Kamavi onboarding stages">
          {KAMAVI_STEPS.map((step) => {
            const active = stage === step.stage;
            const passed = stage >= step.stage;
            return (
              <button
                key={step.stage}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`kamavi-stage-${step.stage}`}
                onClick={() => {
                  playMechanicalTick(step.stage === 3 ? "seal" : "detent", soundEnabled);
                  setStage(step.stage);
                }}
                className={`spring-btn flex min-h-[38px] flex-col items-start justify-center rounded-[9px] border px-2 py-1.5 text-left font-mono text-[10px] transition-colors ${
                  active
                    ? "border-[var(--control-active-bg)] bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
                    : passed
                      ? "border-[var(--stage-accent-border)] bg-[var(--stage-accent-bg)] text-[var(--stage-accent)]"
                      : "border-[var(--stage-tab-border)] bg-[var(--stage-tab-bg)] text-[var(--stage-tab-ink)] hover:border-[var(--stage-tab-hover)]"
                }`}
              >
                <span
                  className={
                    active
                      ? "text-[var(--control-active-ink)]"
                      : passed
                        ? "text-[var(--stage-accent)]"
                        : "text-[var(--stage-muted)]"
                  }
                >
                  0{step.stage + 1}
                </span>
                <span className="font-semibold">{step.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="rounded-[10px] border border-[var(--stage-card-border)] bg-[var(--stage-card)] p-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--stage-ink)]">{state.title}</span>
            <span data-numeric-readout="true" className="font-mono text-[11px] text-[var(--stage-accent)] tabular-nums">
              t+{state.elapsedSec}s / {state.totalSeconds}s
            </span>
          </div>
          <p className="mt-1 mb-0 font-mono text-[11px] leading-snug text-[var(--stage-muted)]">
            {state.detail}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-1.5 font-mono min-[440px]:grid-cols-3 sm:gap-2">
          <div
            data-testid="kamavi-metric-chip"
            className="flex min-w-0 items-baseline justify-between gap-2 rounded-[8px] border border-[var(--stage-card-border)] bg-[var(--stage-chip)] px-2.5 py-1.5 min-[440px]:block"
          >
            <div className="text-[10px] text-[var(--stage-muted)]">Provisioning</div>
            <div data-numeric-readout="true" className="whitespace-nowrap text-xs font-semibold text-[var(--stage-ink)] tabular-nums">
              {state.totalSeconds}s
            </div>
          </div>
          <div
            data-testid="kamavi-metric-chip"
            className="flex min-w-0 items-baseline justify-between gap-2 rounded-[8px] border border-[var(--stage-card-border)] bg-[var(--stage-chip)] px-2.5 py-1.5 min-[440px]:block"
          >
            <div className="text-[10px] text-[var(--stage-muted)]">Manual Steps</div>
            <div data-numeric-readout="true" className="whitespace-nowrap text-xs font-semibold text-[var(--stage-emerald-ink)] tabular-nums">
              {state.manualStepsBefore} -&gt; {state.manualStepsAfter}
            </div>
          </div>
          <div
            data-testid="kamavi-metric-chip"
            className="flex min-w-0 items-baseline justify-between gap-2 rounded-[8px] border border-[var(--stage-card-border)] bg-[var(--stage-chip)] px-2.5 py-1.5 min-[440px]:block"
          >
            <div className="text-[10px] text-[var(--stage-muted)]">Handoff Errors</div>
            <div data-numeric-readout="true" className="whitespace-nowrap text-xs font-semibold text-[var(--stage-ink)] tabular-nums">
              -{state.handoffErrorCutPct}%+
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 px-1">
        <div className="min-w-0">
          <h2
            id="title-kamavi"
            className="m-0 text-lg font-semibold tracking-[-0.02em] text-[var(--ink-primary)]"
          >
            {SYSTEM_BY_ID.kamavi.title}
          </h2>
          <p className="mt-1 mb-0 text-sm text-[var(--ink-secondary)]">
            {SYSTEM_BY_ID.kamavi.surfaceBlurb}
          </p>
        </div>

        <button
          type="button"
          data-testid="field-notes-kamavi"
          aria-expanded={notesOpen}
          aria-controls="engineering-sheet-kamavi"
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
