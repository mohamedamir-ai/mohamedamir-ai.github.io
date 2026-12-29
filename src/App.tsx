import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ContactSection } from "./components/ContactSection";
import { CommandPalette } from "./components/CommandPalette";
import { CraftExplorations } from "./components/CraftExplorations";
import { EngineeringSheet, type SheetProjectId } from "./components/EngineeringSheet";
import { FloatingDock } from "./components/FloatingDock";
import {
  IconArrowUpRight,
  IconCodeFile,
  IconCopy,
  IconMoon,
  IconSun,
} from "./components/Icons";
import { InstrumentCupelX } from "./components/InstrumentCupelX";
import { InstrumentForge } from "./components/InstrumentForge";
import { InstrumentHermes } from "./components/InstrumentHermes";
import { InstrumentKamavi } from "./components/InstrumentKamavi";
import { InstrumentMansoub } from "./components/InstrumentMansoub";
import { InstrumentMocx } from "./components/InstrumentMocx";
import { SystemsIndex } from "./components/SystemsIndex";
import { playMechanicalTick } from "./lib/audioFoley";
import { estimateMarkdownTokens, renderPortfolioMarkdown } from "./lib/markdownMirrors";
import { PRINCIPAL_PROFILE, SITE_URL, copyTextResilient } from "./lib/siteConfig";
import { registerPortfolioWebMcpTools } from "./lib/webmcp";

function resolveInitialTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  try {
    const param = new URLSearchParams(window.location.search).get("theme");
    if (param === "dark" || param === "light") return param;
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") return attr;
  } catch {
    // Ignore storage/URL restrictions cleanly.
  }
  return "light";
}

function formatCairoClock(): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Cairo",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "00:00";
  }
}

export function App() {
  const [theme, setTheme] = useState<"light" | "dark">(resolveInitialTheme);
  const [viewMode, setViewMode] = useState<"human" | "markdown">("human");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activeSheet, setActiveSheet] = useState<SheetProjectId | null>(null);
  const [copiedNotice, setCopiedNotice] = useState("");
  const [activeSection, setActiveSection] = useState("work-section");
  const [cairoTime, setCairoTime] = useState<string>(formatCairoClock);
  const sheetOpenerRef = useRef<HTMLElement | null>(null);
  const paletteOpenerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCairoTime(formatCairoClock());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      window.localStorage.setItem("amir_portfolio_theme", theme);
    } catch {
      // Ignore storage denial.
    }
  }, [theme]);

  useEffect(() => {
    return registerPortfolioWebMcpTools();
  }, []);

  useEffect(() => {
    if (viewMode !== "human" || typeof IntersectionObserver === "undefined") return;
    const ids = ["work-section", "systems-index", "primitives"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-30% 0px -45% 0px", threshold: 0.05 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [viewMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => {
          if (!prev) {
            paletteOpenerRef.current = document.activeElement as HTMLElement | null;
          }
          return !prev;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const markdownContent = useMemo(() => renderPortfolioMarkdown(SITE_URL), []);
  const markdownTokens = useMemo(() => estimateMarkdownTokens(markdownContent), [markdownContent]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  }, []);

  const handleToggleViewMode = useCallback(() => {
    setActiveSheet(null);
    setViewMode((prev) => (prev === "human" ? "markdown" : "human"));
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        playMechanicalTick("snap", true);
      }
      return next;
    });
  }, []);

  const handleOpenSheet = useCallback((id: SheetProjectId, triggerEl?: HTMLElement | null) => {
    sheetOpenerRef.current = triggerEl ?? (document.activeElement as HTMLElement | null);
    setActiveSheet(id);
  }, []);

  const handleCloseSheet = useCallback(() => {
    setActiveSheet(null);
  }, []);

  const handleOpenPalette = useCallback((triggerEl?: HTMLElement | null) => {
    paletteOpenerRef.current = triggerEl ?? (document.activeElement as HTMLElement | null);
    setPaletteOpen(true);
  }, []);

  const handleClosePalette = useCallback(() => {
    setPaletteOpen(false);
  }, []);

  const handleCopyText = useCallback(async (text: string, label: string): Promise<boolean> => {
    const result = await copyTextResilient(text);
    if (result === "copied") {
      setCopiedNotice(`Copied ${label}`);
      window.setTimeout(() => setCopiedNotice(""), 2400);
      return true;
    }
    setCopiedNotice(`Clipboard blocked for ${label}`);
    window.setTimeout(() => setCopiedNotice(""), 3200);
    return false;
  }, []);

  const handleJumpSection = useCallback(
    (id: string) => {
      setActiveSection(id);
      setActiveSheet(null);
      if (viewMode === "markdown") {
        setViewMode("human");
        window.setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        }, 40);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }
    },
    [viewMode],
  );

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <div className="mx-auto max-w-[1040px] px-4 sm:px-8">
        <header aria-labelledby="hero-title" className="pt-5 pb-4 sm:pt-7 sm:pb-5">
          <div className="flex items-center gap-3.5">
            <div className="h-[60px] w-[60px] shrink-0 overflow-hidden rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] p-[2px] shadow-xs">
              <img
                src="/images/founder-portrait.webp"
                alt="Mohamed Amir El-Metwally"
                width={60}
                height={60}
                className="h-full w-full rounded-full object-cover object-[50%_20%]"
              />
            </div>

            <div className="min-w-0">
              <h1
                id="hero-title"
                className="m-0 text-xl font-semibold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[22px]"
              >
                {PRINCIPAL_PROFILE.name}
              </h1>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-[var(--ink-secondary)]">
                <span>{PRINCIPAL_PROFILE.role}</span>
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 font-mono text-[11px] text-[var(--ink-secondary)]">
                <span>{PRINCIPAL_PROFILE.location}</span>
                <span className="hidden sm:inline" aria-hidden="true">|</span>
                <bdi dir="ltr" data-numeric-readout="true" className="whitespace-nowrap tabular-nums">
                  {cairoTime} EET
                </bdi>
              </div>
            </div>
          </div>

          <p className="mt-3 mb-0 max-w-[26ch] text-[26px] font-semibold leading-[1.14] tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[36px]">
            Production AI systems built with{" "}
            <span className="font-display italic font-semibold">deterministic gates</span> and
            measured outcomes.
          </p>

          <p
            data-intro-copy="true"
            className="mt-2 mb-0 max-w-[64ch] text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-[15px]"
          >
            Shipping financial compliance engines, sovereign optimizers, outbound GTM systems, and
            executive BI across GCC, Europe, and US teams using Python, TypeScript, Rust, FastAPI,
            PostgreSQL, n8n, Claude Code, and MCP servers.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <a
              href={`mailto:${PRINCIPAL_PROFILE.email}`}
              onClick={() => playMechanicalTick("click", soundEnabled)}
              className="spring-btn inline-flex min-h-[40px] items-center rounded-full bg-[var(--control-active-bg)] px-4 font-mono text-xs font-medium text-[var(--control-active-ink)] no-underline"
            >
              {PRINCIPAL_PROFILE.email}
            </a>
            <button
              type="button"
              onClick={() => {
                playMechanicalTick("click", soundEnabled);
                handleJumpSection("contact");
              }}
              className="spring-btn inline-flex min-h-[40px] items-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--ink-primary)]"
            >
              Contact
            </button>
            <button
              type="button"
              data-testid="hero-agent-md"
              onClick={() => {
                playMechanicalTick("snap", soundEnabled);
                setActiveSheet(null);
                setViewMode("markdown");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="spring-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3.5 font-mono text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
            >
              <IconCodeFile className="h-3.5 w-3.5" />
              <span>Agent .md</span>
            </button>
            <a
              href={PRINCIPAL_PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="spring-btn inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3.5 font-mono text-xs font-medium text-[var(--ink-primary)] no-underline hover:border-[var(--border-strong)]"
            >
              <span>GitHub</span>
              <IconArrowUpRight className="h-3 w-3" />
            </a>
            <a
              href={PRINCIPAL_PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="spring-btn inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3.5 font-mono text-xs font-medium text-[var(--ink-primary)] no-underline hover:border-[var(--border-strong)]"
            >
              <span>LinkedIn</span>
              <IconArrowUpRight className="h-3 w-3" />
            </a>
            <button
              type="button"
              data-testid="hero-theme-toggle"
              aria-pressed={theme === "dark"}
              aria-label={theme === "dark" ? "Switch to Light mode" : "Switch to Dark mode"}
              onClick={() => {
                playMechanicalTick("click", soundEnabled);
                handleToggleTheme();
              }}
              className="spring-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-well)] px-3.5 font-mono text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
            >
              {theme === "dark" ? <IconSun className="h-3.5 w-3.5" /> : <IconMoon className="h-3.5 w-3.5" />}
              <span>{theme === "dark" ? "Light" : "Dark"}</span>
            </button>
          </div>
        </header>

        <main>
          {viewMode === "markdown" ? (
            <section
              aria-label="Agent Markdown representation"
              className="gallery-card rounded-[22px] p-5 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
                <div>
                  <div
                    data-numeric-readout="true"
                    className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--ink-primary)] tabular-nums"
                  >
                    Static Markdown Dossier ({markdownTokens} tokens)
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-[var(--ink-secondary)]">
                    curl -fsSL {SITE_URL}/index.md
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playMechanicalTick("snap", soundEnabled);
                      void handleCopyText(markdownContent, "Markdown dossier");
                    }}
                    className="spring-btn inline-flex min-h-[38px] items-center gap-2 rounded-full bg-[var(--control-active-bg)] px-4 font-mono text-xs font-medium text-[var(--control-active-ink)]"
                  >
                    <IconCopy className="h-3.5 w-3.5" />
                    <span>Copy Markdown</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playMechanicalTick("click", soundEnabled);
                      setViewMode("human");
                    }}
                    className="spring-btn inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-well)] px-4 font-mono text-xs font-medium text-[var(--ink-primary)]"
                  >
                    <IconCodeFile className="h-3.5 w-3.5" />
                    <span>Back to Gallery</span>
                  </button>
                </div>
              </div>
              <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 font-mono text-xs leading-relaxed text-[var(--ink-primary)]">
                {markdownContent}
              </pre>
            </section>
          ) : (
            <>
              <section id="work-section" aria-labelledby="work-heading">
                <div className="mb-3 flex items-baseline justify-between gap-4">
                  <h2
                    id="work-heading"
                    className="m-0 text-xl font-semibold tracking-[-0.02em] text-[var(--ink-primary)]"
                  >
                    Selected{" "}
                    <span className="font-display italic font-semibold">Systems</span>
                  </h2>
                  <span className="font-mono text-xs text-[var(--ink-secondary)]">
                    Six interactive builds
                  </span>
                </div>

                {/* 3-Row Asymmetric Checkerboard Bento (7/5, 5/7, 5/7) */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
                  <div className="flex md:col-span-7">
                    <div className="flex w-full [&>article]:w-full">
                      <InstrumentCupelX
                        soundEnabled={soundEnabled}
                        notesOpen={activeSheet === "cupelx"}
                        onOpenNotes={(el) => handleOpenSheet("cupelx", el)}
                      />
                    </div>
                  </div>
                  <div className="flex md:col-span-5">
                    <div className="flex w-full [&>article]:w-full">
                      <InstrumentMansoub
                        soundEnabled={soundEnabled}
                        theme={theme}
                        notesOpen={activeSheet === "mansoub"}
                        onOpenNotes={(el) => handleOpenSheet("mansoub", el)}
                      />
                    </div>
                  </div>
                  <div className="flex md:col-span-5">
                    <div className="flex w-full [&>article]:w-full">
                      <InstrumentHermes
                        soundEnabled={soundEnabled}
                        theme={theme}
                        notesOpen={activeSheet === "hermes"}
                        onOpenNotes={(el) => handleOpenSheet("hermes", el)}
                      />
                    </div>
                  </div>
                  <div className="flex md:col-span-7">
                    <div className="flex w-full [&>article]:w-full">
                      <InstrumentKamavi
                        soundEnabled={soundEnabled}
                        notesOpen={activeSheet === "kamavi"}
                        onOpenNotes={(el) => handleOpenSheet("kamavi", el)}
                      />
                    </div>
                  </div>
                  <div className="flex md:col-span-5">
                    <div className="flex w-full [&>article]:w-full">
                      <InstrumentMocx
                        soundEnabled={soundEnabled}
                        theme={theme}
                        notesOpen={activeSheet === "mocx"}
                        onOpenNotes={(el) => handleOpenSheet("mocx", el)}
                      />
                    </div>
                  </div>
                  <div className="flex md:col-span-7">
                    <div className="flex w-full [&>article]:w-full">
                      <InstrumentForge
                        soundEnabled={soundEnabled}
                        notesOpen={activeSheet === "forge"}
                        onOpenNotes={(el) => handleOpenSheet("forge", el)}
                      />
                    </div>
                  </div>
                </div>
              </section>

              <SystemsIndex
                soundEnabled={soundEnabled}
                activeSheet={activeSheet}
                onOpenNotes={handleOpenSheet}
              />

              <CraftExplorations
                theme={theme}
                onOpenMarkdown={() => {
                  playMechanicalTick("snap", soundEnabled);
                  setViewMode("markdown");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                onCopyCurl={() => {
                  playMechanicalTick("click", soundEnabled);
                  return handleCopyText(
                    `curl -fsSL ${SITE_URL}/llms.txt`,
                    "curl command",
                  );
                }}
              />

              <ContactSection soundEnabled={soundEnabled} />
            </>
          )}
        </main>

        <footer className="mt-14 border-t border-[var(--border-hairline)] pt-6 pb-[calc(128px+env(safe-area-inset-bottom,0px))]">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--ink-secondary)]">
            <span className="font-medium text-[var(--ink-primary)]">
              {PRINCIPAL_PROFILE.name} | {PRINCIPAL_PROFILE.location}
            </span>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px]">
              {copiedNotice ? (
                <span className="text-[var(--ink-primary)]">{copiedNotice}</span>
              ) : (
                <>
                  <a
                    href={PRINCIPAL_PROFILE.cupelxUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--ink-secondary)] no-underline hover:text-[var(--ink-primary)]"
                  >
                    <span>CupelX</span>
                    <IconArrowUpRight className="h-3 w-3" />
                  </a>
                  <a
                    href={PRINCIPAL_PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--ink-secondary)] no-underline hover:text-[var(--ink-primary)]"
                  >
                    <span>GitHub</span>
                    <IconArrowUpRight className="h-3 w-3" />
                  </a>
                  <a
                    href={PRINCIPAL_PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--ink-secondary)] no-underline hover:text-[var(--ink-primary)]"
                  >
                    <span>LinkedIn</span>
                    <IconArrowUpRight className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      playMechanicalTick("snap", soundEnabled);
                      void handleCopyText(PRINCIPAL_PROFILE.email, "email");
                    }}
                    className="inline-flex items-center gap-1 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  >
                    <span>{PRINCIPAL_PROFILE.email}</span>
                    <IconCopy className="h-3 w-3" />
                  </button>
                </>
              )}
            </div>
          </div>
        </footer>
      </div>

      <FloatingDock
        theme={theme}
        viewMode={viewMode}
        soundEnabled={soundEnabled}
        activeSection={activeSection}
        hidden={activeSheet !== null || paletteOpen}
        onToggleTheme={handleToggleTheme}
        onToggleViewMode={handleToggleViewMode}
        onToggleSound={handleToggleSound}
        onOpenPalette={handleOpenPalette}
        onJumpSection={handleJumpSection}
      />

      <EngineeringSheet
        project={activeSheet}
        openerRef={sheetOpenerRef}
        paletteOpen={paletteOpen}
        soundEnabled={soundEnabled}
        onClose={handleCloseSheet}
      />

      <CommandPalette
        open={paletteOpen}
        openerRef={paletteOpenerRef}
        theme={theme}
        viewMode={viewMode}
        soundEnabled={soundEnabled}
        onClose={handleClosePalette}
        onJumpSection={handleJumpSection}
        onOpenSheet={handleOpenSheet}
        onToggleTheme={handleToggleTheme}
        onToggleViewMode={handleToggleViewMode}
        onToggleSound={handleToggleSound}
        onCopyEmail={() => void handleCopyText(PRINCIPAL_PROFILE.email, "email")}
      />
    </div>
  );
}
