import { useMemo, useRef, useState } from "react";
import { playMechanicalTick } from "../lib/audioFoley";
import { buildBayanKashidaSvg } from "../lib/kashida";
import {
  estimateMarkdownTokens,
  renderLlmsTxt,
  renderPortfolioMarkdown,
} from "../lib/markdownMirrors";
import { useSpringNumber } from "../lib/motion";
import { ENGINE_BAY_PROOFS, SITE_URL, copyTextResilient } from "../lib/siteConfig";
import {
  PORTFOLIO_WEBMCP_TOOL_NAMES,
  executeSimulateDeterministicAuditGate,
} from "../lib/webmcp";
import { IconArrowUpRight, IconCodeFile, IconCopy, IconPlay } from "./Icons";

interface CraftExplorationsProps {
  theme: "light" | "dark";
  onOpenMarkdown: () => void;
  onCopyCurl: () => Promise<boolean>;
}

type AgentTab = "llms" | "md" | "webmcp";

const KASHIDA_PRESETS = [0, 50, 100] as const;

export function CraftExplorations({
  theme,
  onOpenMarkdown,
  onCopyCurl,
}: CraftExplorationsProps) {
  const [stretchTarget, setStretchTarget] = useState(25);
  const [agentTab, setAgentTab] = useState<AgentTab>("webmcp");
  const [curlStatus, setCurlStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [mdStatus, setMdStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [sampleOutput, setSampleOutput] = useState<string | null>(null);
  const scrubberRef = useRef<HTMLDivElement | null>(null);
  const previewPreRef = useRef<HTMLPreElement | null>(null);

  const animatedStretch = useSpringNumber(stretchTarget, {
    stiffness: 260,
    damping: 26,
  });

  const geom = useMemo(
    () => buildBayanKashidaSvg(animatedStretch),
    [animatedStretch],
  );

  const llmsSample = useMemo(() => renderLlmsTxt(SITE_URL), []);
  const markdownSample = useMemo(() => renderPortfolioMarkdown(SITE_URL), []);
  const markdownTokens = useMemo(
    () => estimateMarkdownTokens(markdownSample),
    [markdownSample],
  );

  const updateStretchFromPointer = (clientX: number) => {
    const rect = scrubberRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    // Right-to-left drag feels natural for Arabic baseline extension
    const ratio = Math.max(0, Math.min(1, (rect.right - clientX) / rect.width));
    setStretchTarget(Math.round(ratio * 100));
  };

  const handleCopyMarkdown = async () => {
    const result = await copyTextResilient(markdownSample);
    if (result === "copied") {
      setMdStatus("copied");
      window.setTimeout(() => setMdStatus("idle"), 1800);
      return;
    }
    if (previewPreRef.current && typeof window !== "undefined") {
      try {
        const range = document.createRange();
        range.selectNodeContents(previewPreRef.current);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      } catch {
        // Ignore selection errors.
      }
    }
    setMdStatus("failed");
    window.setTimeout(() => setMdStatus("idle"), 2800);
  };

  const handleRunWebMcpSample = () => {
    playMechanicalTick("snap", false);
    const out = executeSimulateDeterministicAuditGate({
      system: "cupelx",
      track: "freight",
      stage: 2,
    });
    setSampleOutput(JSON.stringify(out, null, 2));
  };

  const inkColor = theme === "dark" ? "#f4f4f6" : "#121316";

  return (
    <section id="primitives" aria-labelledby="primitives-heading" className="mt-14">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2
          id="primitives-heading"
          className="m-0 text-xl font-semibold tracking-[-0.02em] text-[var(--ink-primary)]"
        >
          Engineering{" "}
          <span className="font-display italic font-semibold">Primitives</span>
        </h2>
        <span className="shrink-0 text-right font-mono text-xs text-[var(--ink-secondary)]">
          Two production protocols
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Primitive 01: Zero-Bump Single-Contour Arabic Kashida Vector Shaper */}
        <article className="gallery-card flex flex-col justify-between rounded-[20px] p-4">
          <div className="flex flex-1 flex-col justify-between gap-3 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-well)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--ink-secondary)]">
                Single-Contour Vector Shaper
              </span>
              <div className="flex items-center gap-1" role="group" aria-label="Kashida stretch presets">
                {KASHIDA_PRESETS.map((pct) => {
                  const active = Math.abs(stretchTarget - pct) < 4;
                  return (
                    <button
                      key={pct}
                      type="button"
                      aria-pressed={active}
                      data-testid={`kashida-preset-${pct}`}
                      onClick={() => setStretchTarget(pct)}
                      className={`spring-btn min-h-[26px] rounded-full border px-2 font-mono text-[10px] font-medium tabular-nums ${
                        active
                          ? "border-[var(--control-active-bg)] bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {pct}%
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              ref={scrubberRef}
              role="slider"
              tabIndex={0}
              data-testid="kashida-scrubber"
              aria-label="Stretch Arabic calligraphy baseline"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(stretchTarget)}
              onPointerDown={(e) => {
                updateStretchFromPointer(e.clientX);
              }}
              onPointerMove={(e) => {
                if (e.buttons === 1) {
                  updateStretchFromPointer(e.clientX);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                  e.preventDefault();
                  setStretchTarget((v) => Math.min(100, v + 10));
                } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                  e.preventDefault();
                  setStretchTarget((v) => Math.max(0, v - 10));
                }
              }}
              className="flex min-h-[126px] cursor-ew-resize flex-col items-center justify-center rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-3 select-none touch-pan-y"
            >
              <svg
                data-testid="kashida-svg"
                role="img"
                aria-label="بيان"
                viewBox={geom.viewBox}
                data-stretch-pct={geom.stretchPct.toFixed(1)}
                data-stretch-dx-px={geom.stretchPx.toFixed(1)}
                data-stretch-units={geom.stretchUnits.toFixed(1)}
                data-x-cut={geom.xCutSvg.toFixed(1)}
                data-y-top={String(geom.yTopSvg)}
                data-y-bottom={String(geom.yBottomSvg)}
                data-flat-left={geom.flatLeftSvg.toFixed(1)}
                data-flat-right={geom.flatRightSvg.toFixed(1)}
                data-vb-w={String(geom.viewBoxWidth)}
                data-vb-h={String(geom.viewBoxHeight)}
                data-path-count={String(geom.pathCount)}
                data-tatweel-count={String(geom.tatweelCount)}
                className="block h-[88px] w-full max-w-[360px]"
                style={{ color: inkColor }}
              >
                <path
                  data-testid="kashida-path"
                  d={geom.pathD}
                  fill="currentColor"
                />
              </svg>
              <span className="mt-1 font-mono text-[10.5px] text-[var(--ink-secondary)]">
                Drag right-to-left, click a preset, or use arrow keys
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  data-testid="kashida-readout-dx"
                  data-numeric-readout="true"
                  className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-medium text-[var(--ink-primary)] tabular-nums"
                >
                  +{geom.stretchPx.toFixed(1)} px
                </span>
                <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[var(--ink-secondary)]">
                  1 closed &lt;path&gt;
                </span>
                <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[var(--ink-secondary)]">
                  0 U+0640 Tatweel
                </span>
              </div>

              <a
                href={ENGINE_BAY_PROOFS.kashidaCompiler}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10.5px] text-[var(--ink-secondary)] no-underline hover:text-[var(--ink-primary)]"
              >
                <span>extract-bayan-kashida.py</span>
                <IconArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div className="mt-3.5 px-0.5 md:min-h-[88px]">
            <h3 className="m-0 text-sm font-semibold text-[var(--ink-primary)]">
              Zero-Bump Arabic Kashida Shaper
            </h3>
            <p className="mt-1 mb-0 text-xs leading-relaxed text-[var(--ink-secondary)]">
              Extracts the IBM Plex Sans Arabic contour at build time, splits the horizontal
              baseline where slope is zero, and glides one closed vector path so copy-paste and
              RTL search stay clean.
            </p>
          </div>
        </article>

        {/* Primitive 02: Static Agent Mirrors & WebMCP Surface */}
        <article className="gallery-card flex flex-col justify-between rounded-[20px] p-4">
          <div className="flex flex-1 flex-col justify-between gap-3 rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-well)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1" role="tablist" aria-label="Agent surface inspector">
                {(
                  [
                    ["llms", "llms.txt"],
                    ["md", "index.md"],
                    ["webmcp", "WebMCP"],
                  ] as const
                ).map(([tab, label]) => {
                  const active = agentTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls="agent-surface-panel"
                      data-testid={`agent-tab-${tab}`}
                      onClick={() => setAgentTab(tab)}
                      className={`spring-btn min-h-[26px] rounded-full border px-2.5 font-mono text-[10.5px] font-medium ${
                        active
                          ? "border-[var(--control-active-bg)] bg-[var(--control-active-bg)] text-[var(--control-active-ink)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              <span
                data-numeric-readout="true"
                className="font-mono text-[10.5px] text-[var(--ink-secondary)] tabular-nums"
              >
                {markdownTokens} tok
              </span>
            </div>

            <div
              id="agent-surface-panel"
              role="tabpanel"
              className="min-h-[126px] rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 font-mono text-[11px] leading-relaxed text-[var(--ink-secondary)]"
            >
              {agentTab === "llms" ? (
                <pre
                  ref={previewPreRef}
                  data-testid="agent-preview-llms"
                  className="m-0 max-h-[120px] overflow-auto whitespace-pre-wrap font-mono text-[10.5px] leading-snug text-[var(--ink-primary)]"
                >
                  {llmsSample}
                </pre>
              ) : agentTab === "md" ? (
                <pre
                  ref={previewPreRef}
                  data-testid="agent-preview-md"
                  className="m-0 max-h-[120px] overflow-auto whitespace-pre-wrap font-mono text-[10.5px] leading-snug text-[var(--ink-primary)]"
                >
                  {markdownSample}
                </pre>
              ) : (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--ink-primary)]">
                      navigator.modelContext
                    </span>
                    <button
                      type="button"
                      data-testid="webmcp-run-sample"
                      onClick={handleRunWebMcpSample}
                      className="spring-btn inline-flex min-h-[26px] items-center gap-1 rounded-full border border-[var(--border-strong)] bg-[var(--bg-well)] px-2.5 font-mono text-[10px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]"
                    >
                      <IconPlay className="h-2.5 w-2.5" />
                      <span>Run tool</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {PORTFOLIO_WEBMCP_TOOL_NAMES.map((name) => (
                      <span
                        key={name}
                        className="rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-well)] px-1.5 py-0.5 text-[10px] text-[var(--ink-primary)]"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                  {sampleOutput ? (
                    <pre
                      data-testid="webmcp-sample-output"
                      className="m-0 max-h-[68px] overflow-auto rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-well)] p-2 text-[10px] leading-tight text-[var(--ink-primary)]"
                    >
                      {sampleOutput}
                    </pre>
                  ) : (
                    <div className="text-[10.5px]">
                      Click Run tool to execute CupelX freight audit (#MAEU992810) in-browser.
                    </div>
                  )}
                </div>
              )}
            </div>

            <div
              data-testid="agent-curl-cmd"
              className="break-all rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-[10.5px] leading-snug text-[var(--ink-primary)]"
            >
              curl -fsSL {SITE_URL}/llms.txt
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="craft-open-md"
                onClick={onOpenMarkdown}
                className="spring-btn inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[var(--control-active-bg)] px-3 font-mono text-[11px] font-medium text-[var(--control-active-ink)]"
              >
                <IconCodeFile className="h-3.5 w-3.5" />
                <span>Open .md</span>
              </button>

              <button
                type="button"
                data-testid="craft-copy-md"
                onClick={() => void handleCopyMarkdown()}
                className="spring-btn inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 font-mono text-[11px] font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
              >
                <IconCopy className="h-3.5 w-3.5" />
                <span>
                  {mdStatus === "copied"
                    ? "Copied .md"
                    : mdStatus === "failed"
                      ? "Select text to copy"
                      : "Copy .md"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  void onCopyCurl().then((ok) => {
                    setCurlStatus(ok ? "copied" : "failed");
                    window.setTimeout(() => setCurlStatus("idle"), ok ? 1800 : 2400);
                  });
                }}
                className="spring-btn inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 font-mono text-[11px] font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
              >
                <IconCopy className="h-3.5 w-3.5" />
                <span>
                  {curlStatus === "copied"
                    ? "Copied"
                    : curlStatus === "failed"
                      ? "Copy failed"
                      : "Copy curl"}
                </span>
              </button>

              <a
                href="/llms.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1 px-1.5 font-mono text-[11px] text-[var(--ink-secondary)] no-underline hover:text-[var(--ink-primary)]"
                aria-label="Open raw llms.txt"
              >
                <span>/llms.txt</span>
                <IconArrowUpRight className="h-3 w-3" />
              </a>

              <a
                href="/index.md"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1 px-1.5 font-mono text-[11px] text-[var(--ink-secondary)] no-underline hover:text-[var(--ink-primary)]"
                aria-label="Open raw index.md"
              >
                <span>/index.md</span>
                <IconArrowUpRight className="h-3 w-3" />
              </a>

              <a
                href="/agents.json"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1 px-1.5 font-mono text-[11px] text-[var(--ink-secondary)] no-underline hover:text-[var(--ink-primary)]"
                aria-label="Open raw agents.json"
              >
                <span>/agents.json</span>
                <IconArrowUpRight className="h-3 w-3" />
              </a>

              <a
                href={ENGINE_BAY_PROOFS.webmcp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1 px-1.5 font-mono text-[11px] text-[var(--ink-secondary)] no-underline hover:text-[var(--ink-primary)]"
              >
                <span>webmcp.ts</span>
                <IconArrowUpRight className="h-3 w-3" />
              </a>

              <a
                href={ENGINE_BAY_PROOFS.qaHarness}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1 px-1.5 font-mono text-[11px] text-[var(--ink-secondary)] no-underline hover:text-[var(--ink-primary)]"
              >
                <span>verify_portfolio_qa.py</span>
                <IconArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div className="mt-3.5 px-0.5 md:min-h-[88px]">
            <h3 className="m-0 text-sm font-semibold text-[var(--ink-primary)]">
              Static Agent Mirrors &amp; WebMCP
            </h3>
            <p className="mt-1 mb-0 text-xs leading-relaxed text-[var(--ink-secondary)]">
              Both engineers and autonomous agents inspect the same single-source static endpoints
              via /llms.txt, /index.md, /llms-full.txt, /agents.json, and read-only WebMCP tool
              contracts.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
