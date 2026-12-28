import { useMemo, useState } from "react";
import { playMechanicalTick } from "../lib/audioFoley";
import {
  type CupelxStage,
  type CupelxTrack,
  cupelxReducer,
} from "../lib/instruments";
import { useSpringNumber } from "../lib/motion";
import { PRINCIPAL_PROFILE, SUPPORTED_ERPS } from "../lib/siteConfig";
import { SYSTEM_BY_ID } from "../lib/systemsRegistry";
import { IconArrowUpRight } from "./Icons";

interface InstrumentCupelXProps {
  soundEnabled: boolean;
  onOpenNotes: () => void;
}

function fmtUsd(value: number): string {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function InstrumentCupelX({ soundEnabled, onOpenNotes }: InstrumentCupelXProps) {
  const [track, setTrack] = useState<CupelxTrack>("freight");
  const [stage, setStage] = useState<CupelxStage>(2);
  const sys = SYSTEM_BY_ID.cupelx;

  const audit = useMemo(() => cupelxReducer("gate", track, stage), [track, stage]);
  const animatedNet = Math.max(
    0,
    useSpringNumber(audit.netPayableUsd, {
      stiffness: 260,
      damping: 33,
    }),
  );

  const isPharma = track === "pharma";
  const isHeld = isPharma && audit.heldOrCutUsd > 0;

  return (
    <article
      id={sys.domId}
      aria-labelledby="title-cupelx"
      className="gallery-card flex flex-col justify-between rounded-[22px] p-3.5 sm:p-4"
    >
      {/* Dense Obsidian Pre-Wire Financial Control Stage */}
      <div
        data-bento-stage="cupelx"
        className="relative flex min-h-[282px] w-full flex-col justify-between gap-3 overflow-hidden rounded-[14px] border border-[var(--hw-border)] bg-[#0b0d11] p-4 text-[#f4f4f6] md:flex-1"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Audit packet">
            <button
              type="button"
              data-testid="cupelx-track-freight"
              onClick={() => {
                playMechanicalTick("click", soundEnabled);
                setTrack("freight");
                setStage(2);
              }}
              className={`spring-btn min-h-[30px] rounded-full border px-2.5 font-mono text-[11px] font-medium ${
                track === "freight"
                  ? "border-[#f4f4f6] bg-[#f4f4f6] text-[#0a0b0d]"
                  : "border-white/15 bg-white/5 text-[#cbd1dc] hover:border-white/30"
              }`}
            >
              #MAEU992810
            </button>
            <button
              type="button"
              data-testid="cupelx-track-pharma"
              onClick={() => {
                playMechanicalTick("veto", soundEnabled);
                setTrack("pharma");
                setStage(2);
              }}
              className={`spring-btn min-h-[30px] rounded-full border px-2.5 font-mono text-[11px] font-medium ${
                track === "pharma"
                  ? "border-[#f4f4f6] bg-[#f4f4f6] text-[#0a0b0d]"
                  : "border-white/15 bg-white/5 text-[#cbd1dc] hover:border-white/30"
              }`}
            >
              #INV-2604
            </button>
          </div>

          <div className="flex items-center gap-1" role="tablist" aria-label="Verification sweep stage">
            {(
              [
                [0, "Raw"],
                [1, "Gate 1"],
                [2, "Verified"],
              ] as const
            ).map(([s, label]) => {
              const active = stage === s;
              return (
                <button
                  key={s}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`cupelx-stage-${s}`}
                  onClick={() => {
                    playMechanicalTick(s === 2 ? "seal" : "detent", soundEnabled);
                    setStage(s);
                  }}
                  className={`spring-btn min-h-[28px] rounded-full border px-2.5 font-mono text-[10px] font-medium ${
                    active
                      ? "border-[#34d399]/50 bg-[#34d399]/18 text-[#a7f3d0]"
                      : "border-white/12 bg-white/5 text-[#9ea5b3] hover:border-white/25"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reconciliation Header Strip */}
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-baseline gap-1.5 rounded-[10px] border border-white/10 bg-[#12161e] px-2.5 py-2.5 sm:gap-2 sm:p-3">
          <div className="min-w-0">
            <div className="font-mono text-[9.5px] uppercase tracking-wider text-[#9ea5b3] sm:text-[10px]">
              Billed
            </div>
            <div
              data-numeric-readout="true"
              className="mt-0.5 whitespace-nowrap font-mono text-xs font-semibold text-[#e5e7eb] tabular-nums sm:text-sm"
            >
              {fmtUsd(audit.billedTotalUsd)}
            </div>
          </div>

          <div className="min-w-0">
            <div className="font-mono text-[9.5px] uppercase tracking-wider text-[#9ea5b3] sm:text-[10px]">
              {isHeld ? "Wire Hold" : "Deductions"}
            </div>
            <div
              data-numeric-readout="true"
              className={`mt-0.5 whitespace-nowrap font-mono text-xs font-semibold tabular-nums sm:text-sm ${
                audit.heldOrCutUsd > 0 ? "text-[#fca5a5]" : "text-[#9ea5b3]"
              }`}
            >
              {audit.heldOrCutUsd > 0 ? `-${fmtUsd(audit.heldOrCutUsd)}` : "$0.00"}
            </div>
          </div>

          <div className="min-w-0 text-right">
            <div className="font-mono text-[9.5px] uppercase tracking-wider text-[#9ea5b3] sm:text-[10px]">
              Net Wire
            </div>
            <div
              data-testid="cupelx-stage-net"
              data-numeric-readout="true"
              className={`mt-0.5 whitespace-nowrap font-mono text-sm font-semibold leading-tight tabular-nums sm:text-lg ${
                isHeld ? "text-[#fca5a5]" : "text-[#6ee7b7]"
              }`}
            >
              {fmtUsd(animatedNet)}
            </div>
          </div>
        </div>

        {/* Page-Cited Evidence Line Items */}
        <div className="space-y-1.5">
          {audit.lines.map((line) => (
            <div
              key={line.id}
              className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-[9px] border px-3 py-2 text-xs ${
                line.flagged
                  ? "border-[#f87171]/35 bg-[#f87171]/10"
                  : "border-white/10 bg-[#08090c]"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2 overflow-hidden">
                <span className="shrink-0 rounded-[5px] border border-white/15 bg-[#151921] px-1.5 py-0.5 font-mono text-[10px] text-[#93c5fd]">
                  {line.pageRef}
                </span>
                <span className="truncate text-[11.5px] font-medium text-[#e5e7eb]">
                  {line.label}
                </span>
              </div>
              <span
                data-numeric-readout="true"
                className={`shrink-0 font-mono text-[11px] font-semibold tabular-nums ${
                  line.flagged ? "text-[#fca5a5]" : "text-[#a7f3d0]"
                }`}
              >
                {line.flagged ? `-${fmtUsd(line.billedUsd)}` : fmtUsd(line.approvedUsd)}
              </span>
            </div>
          ))}
        </div>

        {/* ERP Export & Gate Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 font-mono text-[10.5px] text-[#a5abb8]">
          <span>
            {isPharma
              ? "Lot 2604B1 vs CoA 260481 mismatch"
              : "20s Finance approval gate"}
          </span>
          <span className="text-[#dbeafe]">
            ERP: {SUPPORTED_ERPS.join(" · ")}
          </span>
        </div>
      </div>

      {/* Gallery Plaque */}
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 px-1">
        <div className="min-w-0">
          <h2
            id="title-cupelx"
            className="m-0 text-lg font-semibold tracking-[-0.02em] text-[var(--ink-primary)]"
          >
            {sys.title}
          </h2>
          <p className="mt-1 mb-0 text-sm text-[var(--ink-secondary)]">
            {sys.surfaceBlurb}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={PRINCIPAL_PROFILE.cupelxUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="spring-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3.5 text-xs font-medium text-[var(--ink-primary)] no-underline hover:border-[var(--border-strong)]"
          >
            <span>cupelx.com</span>
            <IconArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={() => {
              playMechanicalTick("snap", soundEnabled);
              onOpenNotes();
            }}
            className="spring-btn inline-flex min-h-[36px] items-center rounded-full border border-[var(--border-hairline)] bg-transparent px-3.5 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
          >
            Field notes
          </button>
        </div>
      </div>
    </article>
  );
}
