import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { playMechanicalTick } from "../lib/audioFoley";
import {
  AMIRFLOW_METRICS,
  type CupelxStage,
  type CupelxTrack,
  type ForgeScenario,
  type HermesScenario,
  KAMAVI_STEPS,
  type KamaviStage,
  MANSOUB_PRESETS,
  MANSOUB_VERIFIED_METRICS,
  type MansoubPresetKey,
  type MocxView,
  type QuantRegime,
  type StudioMode,
  type UiaTargetRef,
  cupelxReducer,
  evaluateAmirFlowStep,
  evaluateForensicsProbe,
  evaluateForgeGate,
  evaluateHermesPipeline,
  evaluateKamaviOnboarding,
  evaluateMocxOperations,
  evaluateQuantMicrostructure,
  evaluateStudioTimeline,
  runMansoubSimulation,
} from "../lib/instruments";
import { useSpringNumber } from "../lib/motion";
import { IP_SECURITY_NOTE, SUPPORTED_ERPS_PROSE } from "../lib/siteConfig";
import { SYSTEM_BY_ID, type SystemId } from "../lib/systemsRegistry";
import { IconArrowUpRight, IconClose } from "./Icons";
import { ForensicsPrismStage } from "./InstrumentForensics";
import { PatternSchematicPanel } from "./PatternSchematic";

export type SheetProjectId = SystemId;

interface EngineeringSheetProps {
  project: SheetProjectId | null;
  openerRef?: RefObject<HTMLElement | null>;
  paletteOpen: boolean;
  soundEnabled: boolean;
  onClose: () => void;
}

function formatCurrency(usd: number): string {
  return `$${usd.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function EngineeringSheet({
  project,
  openerRef,
  paletteOpen,
  soundEnabled,
  onClose,
}: EngineeringSheetProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const capturedOpenerRef = useRef<HTMLElement | null>(null);
  const prevProjectRef = useRef<SheetProjectId | null>(null);
  const paletteOpenRef = useRef(paletteOpen);
  const onCloseRef = useRef(onClose);
  paletteOpenRef.current = paletteOpen;
  onCloseRef.current = onClose;

  const [cupelxTrack, setCupelxTrack] = useState<CupelxTrack>("freight");
  const [cupelxStage, setCupelxStage] = useState<CupelxStage>(2);
  const [mansoubPreset, setMansoubPreset] = useState<MansoubPresetKey>("post_imf");
  const [hermesScenario, setHermesScenario] = useState<HermesScenario>("qualified");
  const [kamaviStage, setKamaviStage] = useState<KamaviStage>(3);
  const [mocxView, setMocxView] = useState<MocxView>("sla");
  const [quantRegime, setQuantRegime] = useState<QuantRegime>("pocket");
  const [forgeScenario, setForgeScenario] = useState<ForgeScenario>("verified");
  const [studioMode, setStudioMode] = useState<StudioMode>("cinema");
  const [flipSig, setFlipSig] = useState(true);
  const [dsmlLeak, setDsmlLeak] = useState(false);
  const [tokenClamp, setTokenClamp] = useState(false);
  const [uiaTarget, setUiaTarget] = useState<UiaTargetRef>("edit_04");

  useEffect(() => {
    const wasOpen = prevProjectRef.current !== null;
    prevProjectRef.current = project;

    if (!project) {
      if (wasOpen) {
        const target = capturedOpenerRef.current;
        capturedOpenerRef.current = null;
        if (target && target.isConnected) {
          const inertAncestor = target.closest("[inert]");
          if (inertAncestor) {
            inertAncestor.removeAttribute("inert");
          }
          try {
            target.focus({ preventScroll: true });
          } catch {
            // Ignore focus restoration errors.
          }
        }
      }
      return;
    }

    if (!wasOpen) {
      capturedOpenerRef.current =
        openerRef?.current ?? (document.activeElement as HTMLElement | null);
    }
    const timer = window.setTimeout(() => closeBtnRef.current?.focus({ preventScroll: true }), 0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (paletteOpenRef.current) return;
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => !el.hasAttribute("disabled"));
        if (focusables.length === 0) return;
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [project, openerRef]);

  const cupelxState = useMemo(
    () => cupelxReducer("gate", cupelxTrack, cupelxStage),
    [cupelxTrack, cupelxStage],
  );
  const animatedPayable = Math.max(
    0,
    useSpringNumber(cupelxState.netPayableUsd, {
      stiffness: 260,
      damping: 33,
    }),
  );

  const mansoubSim = useMemo(
    () => runMansoubSimulation(MANSOUB_PRESETS[mansoubPreset]),
    [mansoubPreset],
  );

  const quantSim = useMemo(
    () => evaluateQuantMicrostructure(quantRegime, 0.46),
    [quantRegime],
  );

  const forgeSim = useMemo(() => evaluateForgeGate(forgeScenario), [forgeScenario]);
  const hermesSim = useMemo(() => evaluateHermesPipeline(hermesScenario), [hermesScenario]);
  const kamaviSim = useMemo(() => evaluateKamaviOnboarding(kamaviStage), [kamaviStage]);
  const mocxSim = useMemo(() => evaluateMocxOperations(mocxView), [mocxView]);
  const studioSim = useMemo(() => evaluateStudioTimeline(0.62, studioMode), [studioMode]);

  const forensicsVerdict = useMemo(
    () =>
      evaluateForensicsProbe({
        mode: "gate",
        flipSignatureByte: flipSig,
        injectDsmlLeak: dsmlLeak,
        starveThinkingBudget: tokenClamp,
      }),
    [flipSig, dsmlLeak, tokenClamp],
  );

  const amirFlowState = useMemo(
    () => evaluateAmirFlowStep("gate", 2, uiaTarget),
    [uiaTarget],
  );

  if (!project) return null;

  const meta = SYSTEM_BY_ID[project];

  return (
    <div
      id={`engineering-sheet-${project}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheet-title"
      data-testid="engineering-sheet"
      data-sheet-project={project}
      className="fixed inset-0 z-[45] flex justify-end bg-[rgba(10,11,13,0.62)] backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="sheet-panel-enter flex h-full w-full max-w-[560px] flex-col overflow-y-auto border-l border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-secondary)]">
              Engineering Field Notes · {meta.num}
            </div>
            <h2
              id="sheet-title"
              className="mt-1 mb-0 text-xl font-semibold tracking-[-0.02em] text-[var(--ink-primary)]"
            >
              {meta.sheetTitle}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            data-testid="sheet-close-btn"
            onClick={() => {
              playMechanicalTick("click", soundEnabled);
              onClose();
            }}
            aria-label="Close engineering sheet"
            className="spring-btn inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-well)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
          >
            <IconClose className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 mb-0 text-sm leading-relaxed text-[var(--ink-secondary)]">
          {meta.sheetSummary}
        </p>

        {/* 01 / Problem & Exposure */}
        <section
          aria-label="Problem and exposure"
          className="mt-4 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-3"
        >
          <div className="font-mono text-[10.5px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
            01 / Problem &amp; Exposure
          </div>
          <p className="mt-1.5 mb-0 text-[13px] leading-relaxed text-[var(--ink-primary)]">
            {meta.problemExposure}
          </p>
        </section>

        {/* 02 / Bespoke Vector Topology */}
        <div className="mt-4">
          <div className="mb-1.5 font-mono text-[10.5px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
            02 / Bespoke Vector Topology
          </div>
          <PatternSchematicPanel kind={project} />
        </div>

        {/* 03 / Deterministic Guardrails (Live Workbench) */}
        <div className="mt-4 mb-1.5 font-mono text-[10.5px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
          03 / Deterministic Guardrails
        </div>
        <div className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
          {project === "cupelx" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-[var(--ink-primary)]">
                  Deterministic Voucher Check
                </span>
                <div className="flex gap-1.5" role="tablist" aria-label="CupelX voucher packet">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={cupelxTrack === "freight"}
                    onClick={() => {
                      playMechanicalTick("click", soundEnabled);
                      setCupelxTrack("freight");
                      setCupelxStage(2);
                    }}
                    className={`min-h-[32px] rounded-full px-3 font-mono text-[11px] font-medium ${
                      cupelxTrack === "freight"
                        ? "bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
                        : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    #MAEU992810
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={cupelxTrack === "pharma"}
                    onClick={() => {
                      playMechanicalTick("veto", soundEnabled);
                      setCupelxTrack("pharma");
                      setCupelxStage(2);
                    }}
                    className={`min-h-[32px] rounded-full px-3 font-mono text-[11px] font-medium ${
                      cupelxTrack === "pharma"
                        ? "bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
                        : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    #INV-2604
                  </button>
                </div>
              </div>

              <div className="flex items-baseline justify-between rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5">
                <span className="font-mono text-xs text-[var(--ink-secondary)]">Net Approved</span>
                <span
                  data-testid="cupelx-net-payable"
                  data-numeric-readout="true"
                  className="font-mono text-lg font-semibold text-[var(--ink-primary)] tabular-nums"
                >
                  {formatCurrency(animatedPayable)}
                </span>
              </div>

              <div className="space-y-1.5">
                {cupelxState.lines.map((line) => (
                  <div
                    key={line.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-start gap-1.5">
                        <span className="shrink-0 whitespace-nowrap rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-well)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-secondary)]">
                          {line.pageRef}
                        </span>
                        <span className="min-w-0 break-words font-medium leading-snug text-[var(--ink-primary)]">
                          {line.label}
                        </span>
                      </div>
                      <div className="mt-0.5 break-words font-mono text-[11px] leading-snug text-[var(--ink-secondary)]">
                        {line.note}
                      </div>
                    </div>
                    <div
                      data-numeric-readout="true"
                      className="font-mono text-xs font-semibold text-[var(--ink-primary)] tabular-nums"
                    >
                      {formatCurrency(line.approvedUsd)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="font-mono text-[11px] text-[var(--ink-secondary)]">
                Supported ERPs: {SUPPORTED_ERPS_PROSE}
              </div>
            </div>
          ) : null}

          {project === "mansoub" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Mansoub fiscal scenario">
                {(
                  [
                    ["baseline", "Baseline"],
                    ["post_imf", "Post-IMF"],
                    ["oil_rate", "Oil & Rates"],
                    ["severe", "Severe"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={mansoubPreset === key}
                    onClick={() => {
                      playMechanicalTick("click", soundEnabled);
                      setMansoubPreset(key);
                    }}
                    className={`min-h-[32px] rounded-full px-3 font-mono text-[11px] font-medium ${
                      mansoubPreset === key
                        ? "bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
                        : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
                <div className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2">
                  <div className="text-[10px] text-[var(--ink-secondary)]">FY30 Debt</div>
                  <div data-numeric-readout="true" className="mt-0.5 font-semibold tabular-nums">
                    {mansoubSim.fy30DebtPct.toFixed(1)}%
                  </div>
                </div>
                <div className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2">
                  <div className="text-[10px] text-[var(--ink-secondary)]">DaR95 Tail</div>
                  <div data-numeric-readout="true" className="mt-0.5 font-semibold tabular-nums">
                    {mansoubSim.fy30Dar95Pct.toFixed(1)}%
                  </div>
                </div>
                <div className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2">
                  <div className="text-[10px] text-[var(--ink-secondary)]">Core Solve</div>
                  <div data-numeric-readout="true" className="mt-0.5 font-semibold tabular-nums">
                    {MANSOUB_VERIFIED_METRICS.solveTimeMs} ms
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {project === "hermes" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Hermes qualification scenario">
                {(
                  [
                    ["qualified", "Qualified ICP"],
                    ["under_headcount", "Low Headcount"],
                    ["out_of_icp", "Out of ICP"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={hermesScenario === key}
                    onClick={() => {
                      playMechanicalTick(key === "qualified" ? "snap" : "veto", soundEnabled);
                      setHermesScenario(key);
                    }}
                    className={`min-h-[32px] rounded-full px-3 font-mono text-[11px] font-medium ${
                      hermesScenario === key
                        ? "bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
                        : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 font-mono text-xs text-[var(--ink-primary)]">
                {hermesSim.verdictCode}: {hermesSim.reason}
              </div>
              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                <div className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2">
                  <div className="text-[10px] text-[var(--ink-secondary)]">GCC Scope (USD / SAR)</div>
                  <div data-numeric-readout="true" className="mt-0.5 font-semibold tabular-nums">
                    {hermesSim.qualified
                      ? `$${hermesSim.scopeUsd.toLocaleString("en-US")} / ${hermesSim.scopeSar.toLocaleString("en-US")} SAR`
                      : "Hold ($0)"}
                  </div>
                </div>
                <div className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2">
                  <div className="text-[10px] text-[var(--ink-secondary)]">Output</div>
                  <div className="mt-0.5 font-semibold">
                    {hermesSim.qualified ? hermesSim.channels.join(" + ") : "Blocked"}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {project === "kamavi" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Kamavi onboarding stage">
                {KAMAVI_STEPS.map((step) => (
                  <button
                    key={step.stage}
                    type="button"
                    role="tab"
                    aria-selected={kamaviStage === step.stage}
                    onClick={() => {
                      playMechanicalTick("detent", soundEnabled);
                      setKamaviStage(step.stage);
                    }}
                    className={`min-h-[32px] rounded-full px-3 font-mono text-[11px] font-medium ${
                      kamaviStage === step.stage
                        ? "bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
                        : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    0{step.stage + 1} {step.shortLabel}
                  </button>
                ))}
              </div>
              <div className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 font-mono text-xs text-[var(--ink-primary)]">
                {kamaviSim.gateState} (t+{kamaviSim.elapsedSec}s): {kamaviSim.title} - {kamaviSim.detail}
              </div>
              <div className="font-mono text-[11px] text-[var(--ink-secondary)]">
                Studio Pulse BI tracks: {kamaviSim.studioPulseMetrics.join(" · ")}
              </div>
            </div>
          ) : null}

          {project === "mocx" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Arweqah operational view">
                {(
                  [
                    ["sla", "SLA Ticketing"],
                    ["kpi", "Executive KPIs"],
                    ["enablement", "NIGSD ToT"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={mocxView === key}
                    onClick={() => {
                      playMechanicalTick("click", soundEnabled);
                      setMocxView(key);
                    }}
                    className={`min-h-[32px] rounded-full px-3 font-mono text-[11px] font-medium ${
                      mocxView === key
                        ? "bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
                        : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 font-mono text-xs text-[var(--ink-primary)]">
                {mocxSim.title}: {mocxSim.detail}
              </div>
              <div className="font-mono text-[11px] text-[var(--ink-secondary)]">
                Flow: {mocxSim.nodes.join(" -> ")}
              </div>
            </div>
          ) : null}

          {project === "quant" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Microstructure regime">
                {(
                  [
                    ["pocket", "HVN Pocket"],
                    ["sweep", "Stoikov Lift"],
                    ["veto", "VPIN / Hawkes Veto"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={quantRegime === key}
                    onClick={() => {
                      playMechanicalTick(key === "veto" ? "veto" : "click", soundEnabled);
                      setQuantRegime(key);
                    }}
                    className={`min-h-[32px] rounded-full px-3 font-mono text-[11px] font-medium ${
                      quantRegime === key
                        ? "bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
                        : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
                <div className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2">
                  <div className="text-[10px] text-[var(--ink-secondary)]">OBI Balance</div>
                  <div data-numeric-readout="true" className="mt-0.5 font-semibold tabular-nums">
                    {quantSim.orderImbalancePct > 0 ? "+" : ""}
                    {quantSim.orderImbalancePct}%
                  </div>
                </div>
                <div className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2">
                  <div className="text-[10px] text-[var(--ink-secondary)]">VPIN Toxicity</div>
                  <div data-numeric-readout="true" className="mt-0.5 font-semibold tabular-nums">
                    {quantSim.flowToxicityPct}%
                  </div>
                </div>
                <div className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2">
                  <div className="text-[10px] text-[var(--ink-secondary)]">Gate State</div>
                  <div className="mt-0.5 font-semibold">
                    {quantSim.vetoActive ? "VETO" : "OPEN"}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {project === "forge" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5" role="tablist" aria-label="Auto-Forge scenario">
                  {(
                    [
                      ["verified", "Verified Patch"],
                      ["breach", "Boundary Breach"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={forgeScenario === key}
                      onClick={() => {
                        playMechanicalTick(key === "breach" ? "veto" : "seal", soundEnabled);
                        setForgeScenario(key);
                      }}
                      className={`min-h-[32px] rounded-full px-3 font-mono text-[11px] font-medium ${
                        forgeScenario === key
                          ? "bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
                          : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <span data-numeric-readout="true" className="font-mono text-[11px] font-semibold text-[var(--ink-primary)] tabular-nums">
                  {forgeSim.passedCount}/{forgeSim.gateCount} PASS
                </span>
              </div>
              <div className="space-y-1.5">
                {forgeSim.gates.map((gate) => (
                  <div
                    key={gate.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-[11px]"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-[var(--ink-primary)]">
                        {gate.num} {gate.label}
                      </div>
                      <div className="truncate text-[10.5px] text-[var(--ink-secondary)]">
                        {gate.checkCmd}
                      </div>
                    </div>
                    <span className="font-semibold text-[var(--ink-primary)]">
                      {gate.passed ? "PASS" : "BLOCKED"}
                    </span>
                  </div>
                ))}
              </div>
              <div className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-xs text-[var(--ink-primary)]">
                {forgeSim.verdictCode}: {forgeSim.mainStatus}
              </div>
            </div>
          ) : null}

          {project === "studio" ? (
            <div className="space-y-3">
              <div className="flex gap-1.5" role="tablist" aria-label="Studio timeline mode">
                {(
                  [
                    ["cinema", "60fps Cinema Seeker"],
                    ["voice", "Voice-Diff Pass"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={studioMode === key}
                    onClick={() => {
                      playMechanicalTick("harmonic", soundEnabled);
                      setStudioMode(key);
                    }}
                    className={`min-h-[32px] rounded-full px-3 font-mono text-[11px] font-medium ${
                      studioMode === key
                        ? "bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
                        : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div
                data-numeric-readout="true"
                className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 font-mono text-xs text-[var(--ink-primary)] tabular-nums"
              >
                {studioSim.activePassLabel} · Frame {studioSim.frameNumber} ({studioSim.timecode}) ·{" "}
                {studioSim.voiceRulesCount} voice / {studioSim.visualRulesCount} visual rules
              </div>
            </div>
          ) : null}

          {project === "forensics" ? (
            <div className="space-y-4">
              <ForensicsPrismStage soundEnabled={soundEnabled} />

              <div className="flex flex-wrap gap-2">
                {[
                  ["Signature Tamper", flipSig, () => setFlipSig((v) => !v)],
                  ["Wire Leak", dsmlLeak, () => setDsmlLeak((v) => !v)],
                  ["Token Clamp", tokenClamp, () => setTokenClamp((v) => !v)],
                ].map(([label, active, toggle]) => (
                  <button
                    key={String(label)}
                    type="button"
                    role="switch"
                    aria-checked={Boolean(active)}
                    onClick={() => {
                      playMechanicalTick("switch", soundEnabled);
                      (toggle as () => void)();
                    }}
                    className={`min-h-[32px] rounded-full px-3 font-mono text-[11px] font-medium ${
                      active
                        ? "bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
                        : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    {String(label)}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-xs">
                <span className="text-[var(--ink-secondary)]">Verdict</span>
                <span
                  data-testid="forensics-verdict"
                  data-numeric-readout="true"
                  className="font-semibold text-[var(--ink-primary)] tabular-nums"
                >
                  {forensicsVerdict.verdict} (HTTP {forensicsVerdict.statusCode})
                </span>
              </div>

              <div className="space-y-1.5">
                {forensicsVerdict.checks.map((c) => (
                  <div
                    key={c.probeId}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-[11px]"
                  >
                    <div className="min-w-0 truncate text-[var(--ink-secondary)]">
                      <span className="font-semibold text-[var(--ink-primary)]">{c.label}:</span>{" "}
                      {c.observed}
                    </div>
                    <span className="font-semibold text-[var(--ink-primary)]">
                      {c.passed ? "PASS" : "BLOCKED"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {project === "amirflow" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="AmirFlow UIA target">
                <button
                  type="button"
                  role="tab"
                  aria-selected={uiaTarget === "edit_04"}
                  onClick={() => {
                    playMechanicalTick("click", soundEnabled);
                    setUiaTarget("edit_04");
                  }}
                  className={`min-h-[32px] rounded-full px-3 font-mono text-[11px] font-medium ${
                    uiaTarget === "edit_04"
                      ? "bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
                      : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                  }`}
                >
                  Standard Editor (@ref:edit_04)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={uiaTarget === "pwd_01"}
                  onClick={() => {
                    playMechanicalTick("veto", soundEnabled);
                    setUiaTarget("pwd_01");
                  }}
                  className={`min-h-[32px] rounded-full px-3 font-mono text-[11px] font-medium ${
                    uiaTarget === "pwd_01"
                      ? "bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
                      : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                  }`}
                >
                  Password Input (IsPassword=true)
                </button>
              </div>

              <div className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 font-mono text-xs text-[var(--ink-primary)]">
                {amirFlowState.uiaAction}: {amirFlowState.uiaNote}
              </div>

              <div className="font-mono text-[11px] text-[var(--ink-secondary)]">
                {AMIRFLOW_METRICS.installerMb} MB installer · {AMIRFLOW_METRICS.idleRamMb} MB RAM ·{" "}
                {AMIRFLOW_METRICS.alignmentMs} ms alignment · {AMIRFLOW_METRICS.rustTestsPassed}/
                {AMIRFLOW_METRICS.rustTestsTotal} Rust tests
              </div>
            </div>
          ) : null}

        </div>

        {/* Guardrail Invariants */}
        <div className="mt-3 space-y-1.5">
          {meta.invariants.map((inv) => (
            <div
              key={inv}
              className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3 py-2 font-mono text-[11px] text-[var(--ink-secondary)]"
            >
              {inv}
            </div>
          ))}
        </div>

        {/* 04 / Measured Production Outcome */}
        <section
          aria-label="Measured production outcome"
          className="mt-4 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5"
        >
          <div className="font-mono text-[10.5px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
            04 / Measured Production Outcome
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {meta.specs.map((spec) => (
              <div
                key={spec.label}
                className="rounded-[9px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2"
              >
                <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
                  {spec.label}
                </div>
                <div
                  data-numeric-readout="true"
                  className="mt-0.5 font-mono text-xs font-semibold text-[var(--ink-primary)] tabular-nums"
                >
                  {spec.value}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-2.5 mb-0 text-[13px] leading-relaxed text-[var(--ink-primary)]">
            {meta.productionOutcome}
          </p>
        </section>

        <p
          data-testid="sheet-ip-note"
          className="mt-3 mb-0 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-[var(--ink-secondary)]"
        >
          {IP_SECURITY_NOTE}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          {meta.sourceProofUrl ? (
            <a
              href={meta.sourceProofUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="sheet-source-proof"
              className="spring-btn inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3 font-mono text-[11px] font-medium text-[var(--ink-primary)] no-underline hover:border-[var(--border-strong)]"
            >
              <span>{meta.sourceProofLabel}</span>
              <IconArrowUpRight className="h-3 w-3" />
            </a>
          ) : (
            <span />
          )}

          <div className="flex flex-wrap items-center justify-end gap-2">
            {meta.secondaryLinks?.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="spring-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-xs font-medium text-[var(--ink-primary)] no-underline"
              >
                <span>{link.label}</span>
                <IconArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ))}
            {meta.externalUrl ? (
              <a
                href={meta.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="spring-btn inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[var(--control-active-bg)] px-4 text-xs font-medium text-[var(--control-active-ink)] no-underline"
              >
                <span>{meta.externalLabel}</span>
                <IconArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
