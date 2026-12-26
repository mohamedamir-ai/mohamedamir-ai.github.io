import { useMemo, useState } from "react";
import { playMechanicalTick } from "../lib/audioFoley";
import { type MocxView, evaluateMocxOperations } from "../lib/instruments";

interface InstrumentMocxProps {
  soundEnabled: boolean;
  theme: "light" | "dark";
  onOpenNotes: () => void;
}

const VIEWS: readonly { key: MocxView; label: string }[] = [
  { key: "sla", label: "SLA Ticketing" },
  { key: "kpi", label: "KPI Hubs" },
  { key: "enablement", label: "ToT Enable" },
];

export function InstrumentMocx({
  soundEnabled,
  theme,
  onOpenNotes,
}: InstrumentMocxProps) {
  const [view, setView] = useState<MocxView>("sla");
  const state = useMemo(() => evaluateMocxOperations(view), [view]);
  const isLight = theme === "light";

  return (
    <article
      id="work-mocx"
      aria-labelledby="title-mocx"
      className="gallery-card flex flex-col justify-between rounded-[22px] p-3.5 sm:p-4"
    >
      <div
        data-bento-stage="mocx"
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
            Arweqah Alreyadah · Riyadh
          </span>
          <span
            data-numeric-readout="true"
            className={`font-mono text-[11px] font-semibold tabular-nums ${
              isLight ? "text-[#1d4ed8]" : "text-[#60a5fa]"
            }`}
          >
            {state.metricValue}
          </span>
        </div>

        <div className="my-2 flex flex-wrap gap-1.5">
          {VIEWS.map((tab) => {
            const active = view === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                data-testid={`mocx-btn-${tab.key}`}
                onClick={() => {
                  playMechanicalTick("click", soundEnabled);
                  setView(tab.key);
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
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {state.nodes.map((node, i) => (
            <div
              key={node}
              className={`rounded-[8px] border px-2.5 py-2 font-mono text-[11px] ${
                isLight
                  ? "border-[#dcdad3] bg-white/90 text-[#121316]"
                  : "border-white/10 bg-[#0d1015] text-[#f4f4f6]"
              }`}
            >
              <span className={`mr-1.5 text-[10px] ${isLight ? "text-[#5d626e]" : "text-[#8d94a2]"}`}>
                0{i + 1}
              </span>
              <span className="font-medium">{node}</span>
            </div>
          ))}
        </div>

        <div
          className={`mt-2 font-mono text-[11px] leading-snug ${
            isLight ? "text-[#4b505a]" : "text-[#a5abb8]"
          }`}
        >
          {state.detail}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 px-1">
        <div className="min-w-0">
          <h2
            id="title-mocx"
            className="m-0 text-lg font-semibold tracking-[-0.02em] text-[var(--ink-primary)]"
          >
            Arweqah Alreyadah (Vision 2030 &amp; MoCX)
          </h2>
          <p className="mt-1 mb-0 text-sm text-[var(--ink-secondary)]">
            AI Solutions &amp; internal AI R&amp;D lead across 50+ Saudi Vision 2030 programs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playMechanicalTick("snap", soundEnabled);
            onOpenNotes();
          }}
          className="spring-btn inline-flex min-h-[36px] shrink-0 items-center rounded-full border border-[var(--border-hairline)] bg-transparent px-3.5 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
        >
          Field notes
        </button>
      </div>
    </article>
  );
}
