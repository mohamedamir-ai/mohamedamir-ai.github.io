import { useEffect, useMemo, useRef, useState } from "react";
import { playMechanicalTick } from "../lib/audioFoley";
import {
  type CupelxStage,
  type CupelxTrack,
  cupelxReducer,
} from "../lib/instruments";
import { useSpringNumber } from "../lib/motion";
import { PRINCIPAL_PROFILE, SUPPORTED_ERPS } from "../lib/siteConfig";
import { SYSTEM_BY_ID } from "../lib/systemsRegistry";
import { IconArrowUpRight, IconPause, IconPlay } from "./Icons";

interface InstrumentCupelXProps {
  soundEnabled: boolean;
  notesOpen: boolean;
  onOpenNotes: (triggerEl?: HTMLElement | null) => void;
}

function fmtUsd(value: number): string {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function InstrumentCupelX({
  soundEnabled,
  notesOpen,
  onOpenNotes,
}: InstrumentCupelXProps) {
  const [prefersReducedMotion] = useState<boolean>(() =>
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches),
  );
  const [stageMode, setStageMode] = useState<"cinema" | "sim">("cinema");
  const [paused, setPaused] = useState<boolean>(prefersReducedMotion);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [track, setTrack] = useState<CupelxTrack>("freight");
  const [stage, setStage] = useState<CupelxStage>(2);
  const sys = SYSTEM_BY_ID.cupelx;

  useEffect(() => {
    if (stageMode !== "cinema") return;
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    if (prefersReducedMotion) {
      video.pause();
      setPaused(true);
      return;
    }
    setPaused(false);
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        setPaused(true);
      });
    }
  }, [stageMode, prefersReducedMotion]);

  const togglePlayback = () => {
    const video = videoRef.current;
    playMechanicalTick("click", soundEnabled);
    if (!video) return;
    if (video.paused) {
      video.muted = true;
      setPaused(false);
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          setPaused(true);
        });
      }
    } else {
      video.pause();
      setPaused(true);
    }
  };

  const handleStageMode = (next: "cinema" | "sim") => {
    if (next === stageMode) return;
    playMechanicalTick("detent", soundEnabled);
    setStageMode(next);
    if (next === "cinema") {
      setPaused(prefersReducedMotion);
    }
  };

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

  const renderModeSwitch = (surface: "cinema" | "sim") => {
    const isCinema = surface === "cinema";
    return (
      <div
        role="tablist"
        aria-label="CupelX stage mode"
        className={`inline-flex items-center rounded-full border p-[2px] ${
          isCinema
            ? "border-white/15 bg-[#0e1014]/85 backdrop-blur-sm"
            : "border-[var(--stage-tab-border)] bg-[var(--stage-card)]"
        }`}
      >
        <button
          type="button"
          role="tab"
          aria-selected={stageMode === "cinema"}
          aria-controls="cupelx-stage-panel"
          data-testid="cupelx-mode-cinema"
          onClick={() => handleStageMode("cinema")}
          className={`spring-btn min-h-[26px] rounded-full px-2.5 font-mono text-[10.5px] font-medium ${
            stageMode === "cinema"
              ? isCinema
                ? "bg-[#f4f4f6] text-[#0a0b0d]"
                : "bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
              : isCinema
                ? "text-[#cbd1dc] hover:text-[#f4f4f6]"
                : "text-[var(--stage-tab-ink)] hover:text-[var(--stage-ink)]"
          }`}
        >
          Cinema
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={stageMode === "sim"}
          aria-controls="cupelx-stage-panel"
          data-testid="cupelx-mode-sim"
          onClick={() => handleStageMode("sim")}
          className={`spring-btn min-h-[26px] rounded-full px-2.5 font-mono text-[10.5px] font-medium ${
            stageMode === "sim"
              ? isCinema
                ? "bg-[#f4f4f6] text-[#0a0b0d]"
                : "bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
              : isCinema
                ? "text-[#cbd1dc] hover:text-[#f4f4f6]"
                : "text-[var(--stage-tab-ink)] hover:text-[var(--stage-ink)]"
          }`}
        >
          Audit Sim
        </button>
      </div>
    );
  };

  return (
    <article
      id={sys.domId}
      aria-labelledby="title-cupelx"
      className="gallery-card flex flex-col justify-between rounded-[22px] p-3.5 sm:p-4"
    >
      {stageMode === "cinema" ? (
        /* Flagship 60fps Obsidian Cinema Stage */
        <div
          id="cupelx-stage-panel"
          role="tabpanel"
          data-bento-stage="cupelx"
          data-stage-mode="cinema"
          className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-[var(--hw-border)] bg-[#08090c] md:flex-1"
        >
          <video
            ref={videoRef}
            data-testid="cupelx-cinema-video"
            src="/media/cupelx-cinema-loop.mp4"
            poster="/media/cupelx-cinema-poster.webp"
            muted
            loop
            playsInline
            autoPlay={!prefersReducedMotion}
            preload={prefersReducedMotion ? "metadata" : "auto"}
            onPlay={() => setPaused(false)}
            onPause={() => setPaused(true)}
            aria-label="CupelX 60fps pre-wire trade and pharma audit cinema loop"
            className="h-full w-full object-cover"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[14px] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
          />

          <div className="pointer-events-none absolute inset-x-2.5 top-2.5 z-10 flex items-center justify-between gap-2 sm:inset-x-3 sm:top-3">
            <div className="pointer-events-auto">{renderModeSwitch("cinema")}</div>
            <div className="pointer-events-auto flex items-center gap-1.5">
              <span className="inline-flex min-h-[30px] items-center rounded-full border border-white/15 bg-[#0e1014]/85 px-2 font-mono text-[10px] font-medium text-[#cbd1dc] backdrop-blur-sm">
                60fps
              </span>
              <button
                type="button"
                data-testid="cupelx-video-toggle"
                onClick={togglePlayback}
                aria-label={paused ? "Play cinema loop" : "Pause cinema loop"}
                aria-pressed={paused}
                className="spring-btn inline-flex min-h-[30px] items-center gap-1 rounded-full border border-white/18 bg-[#0e1014]/88 px-2.5 font-mono text-[10.5px] font-medium text-[#f4f4f6] backdrop-blur-sm hover:border-white/35"
              >
                {paused ? <IconPlay className="h-3 w-3" /> : <IconPause className="h-3 w-3" />}
                <span>{paused ? "Play" : "Pause"}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Theme-Reactive Pre-Wire Financial Control Stage (Audit Sim) */
        <div
          id="cupelx-stage-panel"
          role="tabpanel"
          data-bento-stage="cupelx"
          data-stage-mode="sim"
          className="relative flex min-h-[282px] w-full flex-col justify-between gap-2.5 overflow-hidden rounded-[14px] border border-[var(--stage-well-border)] bg-[var(--stage-well)] p-3.5 text-[var(--stage-ink)] sm:p-4 md:flex-1"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            {renderModeSwitch("sim")}
            <span className="font-mono text-[10px] text-[var(--stage-muted)]">
              {isPharma ? "CoA lot verification" : "Pre-wire audit ledger"}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Audit packet">
              <button
                type="button"
                role="tab"
                aria-selected={track === "freight"}
                data-testid="cupelx-track-freight"
                onClick={() => {
                  playMechanicalTick("click", soundEnabled);
                  setTrack("freight");
                  setStage(2);
                }}
                className={`spring-btn min-h-[28px] rounded-full border px-2.5 font-mono text-[11px] font-medium ${
                  track === "freight"
                    ? "border-[var(--control-active-bg)] bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
                    : "border-[var(--stage-tab-border)] bg-[var(--stage-tab-bg)] text-[var(--stage-tab-ink)] hover:border-[var(--stage-tab-hover)]"
                }`}
              >
                #MAEU992810
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={track === "pharma"}
                data-testid="cupelx-track-pharma"
                onClick={() => {
                  playMechanicalTick("veto", soundEnabled);
                  setTrack("pharma");
                  setStage(2);
                }}
                className={`spring-btn min-h-[28px] rounded-full border px-2.5 font-mono text-[11px] font-medium ${
                  track === "pharma"
                    ? "border-[var(--control-active-bg)] bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
                    : "border-[var(--stage-tab-border)] bg-[var(--stage-tab-bg)] text-[var(--stage-tab-ink)] hover:border-[var(--stage-tab-hover)]"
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
                        ? "border-[var(--stage-emerald-border)] bg-[var(--stage-emerald-bg)] text-[var(--stage-emerald-ink)]"
                        : "border-[var(--stage-tab-border)] bg-[var(--stage-tab-bg)] text-[var(--stage-muted)] hover:border-[var(--stage-tab-hover)] hover:text-[var(--stage-ink)]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reconciliation Header Strip */}
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-baseline gap-1.5 rounded-[10px] border border-[var(--stage-card-border)] bg-[var(--stage-card)] px-2.5 py-2 sm:gap-2 sm:p-2.5">
            <div className="min-w-0">
              <div className="font-mono text-[9.5px] uppercase tracking-wider text-[var(--stage-muted)] sm:text-[10px]">
                Billed
              </div>
              <div
                data-numeric-readout="true"
                className="mt-0.5 whitespace-nowrap font-mono text-xs font-semibold text-[var(--stage-ink)] tabular-nums sm:text-sm"
              >
                {fmtUsd(audit.billedTotalUsd)}
              </div>
            </div>

            <div className="min-w-0">
              <div className="font-mono text-[9.5px] uppercase tracking-wider text-[var(--stage-muted)] sm:text-[10px]">
                {isHeld ? "Wire Hold" : "Deductions"}
              </div>
              <div
                data-numeric-readout="true"
                className={`mt-0.5 whitespace-nowrap font-mono text-xs font-semibold tabular-nums sm:text-sm ${
                  audit.heldOrCutUsd > 0 ? "text-[var(--stage-crimson-ink)]" : "text-[var(--stage-muted)]"
                }`}
              >
                {audit.heldOrCutUsd > 0 ? `-${fmtUsd(audit.heldOrCutUsd)}` : "$0.00"}
              </div>
            </div>

            <div className="min-w-0 text-right">
              <div className="font-mono text-[9.5px] uppercase tracking-wider text-[var(--stage-muted)] sm:text-[10px]">
                Net Wire
              </div>
              <div
                data-testid="cupelx-stage-net"
                data-numeric-readout="true"
                className={`mt-0.5 whitespace-nowrap font-mono text-sm font-semibold leading-tight tabular-nums sm:text-lg ${
                  isHeld ? "text-[var(--stage-crimson-ink)]" : "text-[var(--stage-emerald-ink)]"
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
                data-testid="cupelx-evidence-row"
                className={`grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 rounded-[9px] border px-2.5 py-2 text-xs sm:px-3 sm:py-1.5 ${
                  line.flagged
                    ? "border-[var(--stage-crimson-border)] bg-[var(--stage-crimson-bg)]"
                    : "border-[var(--stage-card-border)] bg-[var(--stage-card)]"
                }`}
              >
                <div className="flex min-w-0 items-start gap-2">
                  <span className="mt-[1px] shrink-0 whitespace-nowrap rounded-[5px] border border-[var(--stage-accent-border)] bg-[var(--stage-accent-bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--stage-accent)]">
                    {line.pageRef}
                  </span>
                  <span
                    data-testid="cupelx-evidence-label"
                    className="min-w-0 break-words text-[11.5px] font-medium leading-snug text-[var(--stage-ink)]"
                  >
                    {line.label}
                  </span>
                </div>
                <span
                  data-numeric-readout="true"
                  className={`mt-[1px] shrink-0 whitespace-nowrap text-right font-mono text-[11px] font-semibold tabular-nums ${
                    line.flagged ? "text-[var(--stage-crimson-ink)]" : "text-[var(--stage-emerald-ink)]"
                  }`}
                >
                  {line.flagged ? `-${fmtUsd(line.billedUsd)}` : fmtUsd(line.approvedUsd)}
                </span>
              </div>
            ))}
          </div>

          {/* ERP Export & Gate Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--stage-well-border)] pt-2 font-mono text-[10.5px] text-[var(--stage-muted)]">
            <span>
              {isPharma
                ? "Lot 2604B1 vs CoA 260481 mismatch"
                : "20s Finance approval gate"}
            </span>
            <span className="text-[var(--stage-ink)]">
              ERP: {SUPPORTED_ERPS.join(", ")}
            </span>
          </div>
        </div>
      )}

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

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={PRINCIPAL_PROFILE.cupelxChallengeUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="cupelx-live-audit-link"
            className="spring-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[var(--control-active-bg)] px-3.5 text-xs font-medium text-[var(--control-active-ink)] no-underline"
          >
            <span>30s Live Audit</span>
            <IconArrowUpRight className="h-3.5 w-3.5" />
          </a>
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
            data-testid="field-notes-cupelx"
            aria-expanded={notesOpen}
            aria-controls="engineering-sheet-cupelx"
            aria-haspopup="dialog"
            onClick={(e) => {
              playMechanicalTick("snap", soundEnabled);
              onOpenNotes(e.currentTarget);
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
