import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { describe, expect, it, vi } from "vitest";
import { onRequest } from "../functions/_middleware";
import { playMechanicalTick } from "../src/lib/audioFoley";
import {
  AMIRFLOW_METRICS,
  FORGE_VERIFIED_METRICS,
  KAMAVI_VERIFIED_METRICS,
  MANSOUB_PRESETS,
  QUANT_VERIFIED_METRICS,
  STUDIO_VERIFIED_METRICS,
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
} from "../src/lib/instruments";
import { buildBayanKashidaSvg } from "../src/lib/kashida";
import {
  estimateMarkdownTokens,
  renderPortfolioMarkdown,
  shouldServeMarkdown,
} from "../src/lib/markdownMirrors";
import { stepSpring } from "../src/lib/motion";
import { buildSchemaGraph } from "../src/lib/schemaGraph";
import {
  CONTENT_SIGNAL_HEADER,
  PRINCIPAL_PROFILE,
  SITE_URL,
} from "../src/lib/siteConfig";
import {
  BENTO_SYSTEMS,
  INDEX_SYSTEMS,
  SYSTEMS_REGISTRY,
} from "../src/lib/systemsRegistry";
import {
  executeGetPrincipalSystemsDossier,
  registerPortfolioWebMcpTools,
} from "../src/lib/webmcp";

const ROOT = path.resolve(import.meta.dirname, "..");

const BANNED_SLOP_WORDS = [
  "delve",
  "crucial",
  "robust",
  "tapestry",
  "underscore",
  "pivotal",
  "meticulous",
  "intricate",
  "garner",
  "bolstered",
  "vibrant",
  "testament",
  "foster",
  "showcase",
  "seamless",
  "seamlessly",
  "elevate",
  "unlock",
  "streamline",
  "utilize",
  "facilitate",
  "synergy",
  "groundbreaking",
  "renowned",
  "stunning",
  "transformative",
  "revolutionize",
];

const PURGED_PATTERNS: readonly { label: string; regex: RegExp }[] = [
  { label: "NotionByAmir", regex: /notionbyamir/i },
  { label: "pages.dev", regex: /\.pages\.dev/i },
  { label: "legacy phone", regex: /100[\s-]*560[\s-]*5299/ },
  { label: "private phone", regex: /155[\s-]*622[\s-]*8801/ },
  { label: "public docs pdf", regex: /\/docs\//i },
  { label: "low-maintenance", regex: /low[-\s]maintenance/i },
  { label: "seeking full-time", regex: /seeking full[-\s]time/i },
  { label: "Endto typo", regex: /\bendto\b|endto--end/i },
  { label: "DVM", regex: /\bDVM\b/i },
  { label: "Dr.", regex: /\bDr\./i },
  { label: "veterinary", regex: /veterinary/i },
  { label: "Amir Systems", regex: /Amir Systems/i },
  { label: "Open to Work", regex: /Open to Work/i },
  { label: "Hire Me", regex: /Hire Me/i },
  { label: "Resume", regex: /(?<!\.)\bResume\b/i },
  { label: "#C94B35", regex: /#C94B35/i },
  { label: "#F3F0E8", regex: /#F3F0E8/i },
  { label: "Wispr", regex: /Wispr/i },
  { label: "Thndr", regex: /thndr/i },
  { label: "9222", regex: /:9222\b|\b9222\b/ },
  { label: "OmeTV", regex: /ometv/i },
  { label: "camctl", regex: /camctl/i },
  { label: "sniperctl", regex: /sniperctl/i },
  { label: "100.114.", regex: /100\.114\./ },
  { label: "Watchmaker Foley", regex: /watchmaker\s+foley/i },
  { label: "117,000 EGP", regex: /117,000\s*EGP/i },
  { label: "117,600 EGP", regex: /117,600\s*EGP/i },
  { label: "54-regulatory", regex: /54-regulatory/i },
  { label: "Python Fraction checks", regex: /python fraction checks/i },
  { label: "MENA Pharma Distributor", regex: /mena pharma distributor/i },
  { label: "Directory harvesting", regex: /directory harvesting/i },
  { label: "Make.com", regex: /make\.com/i },
  { label: "Custom Claude Skills", regex: /custom claude skills/i },
  { label: "Three small studies", regex: /three small studies/i },
];

function walkFiles(dir: string, exts: string[]): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "dist" || entry.name === "artifacts") continue;
      out.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

describe("Flagship 2026 Deterministic Evaluators", () => {
  it("steps CupelX freight and pharma packs deterministically", () => {
    const s2 = cupelxReducer("gate", "freight", 2);
    expect(s2.netPayableUsd).toBe(7548);
    expect(s2.heldOrCutUsd).toBe(902);
    const pharma = cupelxReducer("gate", "pharma", 2);
    expect(pharma.netPayableUsd).toBe(0);
    expect(pharma.heldOrCutUsd).toBe(48000);
  });

  it("evaluates Mansoub 5.6ms macro-fiscal debt paths", () => {
    const base = runMansoubSimulation(MANSOUB_PRESETS.baseline);
    const severe = runMansoubSimulation(MANSOUB_PRESETS.severe);
    expect(base.fy30DebtPct).toBeLessThan(69.5);
    expect(severe.exceedsCeiling).toBe(true);
  });

  it("evaluates Hermes account intelligence ICP, ERP & GCC USD/SAR scope gate", () => {
    const ok = evaluateHermesPipeline("qualified");
    const low = evaluateHermesPipeline("under_headcount");
    const out = evaluateHermesPipeline("out_of_icp");
    expect(ok.qualified).toBe(true);
    expect(ok.scopeUsd).toBe(1500);
    expect(ok.scopeSar).toBe(5625);
    expect(ok.scopeSar / ok.scopeUsd).toBe(3.75);
    expect(ok.companySample).toBe("GCC Industrial Distribution");
    expect(low.qualified).toBe(false);
    expect(low.verdictCode).toBe("REJECTED_HEADCOUNT_FLOOR");
    expect(out.qualified).toBe(false);
    expect(out.verdictCode).toBe("REJECTED_OUT_OF_ICP");
  });

  it("evaluates Kamavi 30s onboarding state machine and Studio Pulse BI", () => {
    const s0 = evaluateKamaviOnboarding(0);
    const s3 = evaluateKamaviOnboarding(3);
    expect(s0.gateState).toBe("READY");
    expect(s3.gateState).toBe("STAMPED");
    expect(s3.elapsedSec).toBe(30);
    expect(s3.manualStepsBefore).toBe(14);
    expect(s3.manualStepsAfter).toBe(1);
    expect(s3.esignSeatCostUsd).toBe(0);
    expect(KAMAVI_VERIFIED_METRICS.handoffErrorCutPct).toBeGreaterThanOrEqual(50);
  });

  it("evaluates Arweqah / MoCX operational views", () => {
    expect(evaluateMocxOperations("sla").nodes).toHaveLength(4);
    expect(evaluateMocxOperations("kpi").metricValue).toBe("40%-50%");
    expect(evaluateMocxOperations("enablement").metricValue).toBe("NIGSD ToT");
  });
});

describe("Unified 10-System Registry & Archive Evaluators", () => {
  it("exposes 10 unique systems (6 Bento + 4 Index) with complete specs", () => {
    expect(SYSTEMS_REGISTRY).toHaveLength(10);
    expect(BENTO_SYSTEMS).toHaveLength(6);
    expect(INDEX_SYSTEMS).toHaveLength(4);
    const ids = new Set(SYSTEMS_REGISTRY.map((s) => s.id));
    expect(ids.size).toBe(10);
    for (const sys of SYSTEMS_REGISTRY) {
      expect(sys.schematic.nodes).toHaveLength(4);
      expect(sys.schematic.boundary.length).toBeGreaterThan(12);
      expect(sys.specs.length).toBeGreaterThanOrEqual(4);
    }
    for (const idxSys of INDEX_SYSTEMS) {
      const words = idxSys.surfaceBlurb.trim().split(/\s+/).length;
      expect(words).toBeLessThanOrEqual(13);
    }
  });

  it("verifies Quant, Auto-Forge, Motion Studio, Forensics, and AmirFlow evaluators", () => {
    expect(evaluateQuantMicrostructure("veto", 0.5).vetoActive).toBe(true);
    expect(QUANT_VERIFIED_METRICS.assetProfiles).toBe(51);
    const breach = evaluateForgeGate("breach");
    expect(breach.quarantined).toBe(true);
    expect(breach.gateCount).toBe(5);
    expect(breach.gates).toHaveLength(5);
    expect(breach.passedCount).toBe(3);
    expect(breach.gates.map((g) => g.id)).toEqual([
      "worktree",
      "secret_fence",
      "test_suite",
      "cross_critic",
      "twin_gate",
    ]);
    expect(FORGE_VERIFIED_METRICS.rustLoc).toBe(17275);
    expect(FORGE_VERIFIED_METRICS.twinGates).toBe(5);
    expect(evaluateStudioTimeline(0.5, "cinema").voiceRulesCount).toBe(STUDIO_VERIFIED_METRICS.voiceRules);
    expect(evaluateForensicsProbe({ mode: "gate", flipSignatureByte: true, injectDsmlLeak: false, starveThinkingBudget: false }).statusCode).toBe(400);
    expect(evaluateAmirFlowStep("gate", 2, "pwd_01").uiaAction).toBe("REFUSED_PASSWORD_FIELD");
    expect(AMIRFLOW_METRICS.rustTestsPassed).toBe(31);
  });
});

describe("Spring physics, Edge Markdown & WebMCP", () => {
  it("converges spring cleanly", () => {
    let state = { value: 8450, velocity: 0, settled: false };
    for (let i = 0; i < 120; i++) {
      state = stepSpring(state, 7548, 0.25);
      if (state.settled) break;
    }
    expect(state.settled).toBe(true);
    expect(state.value).toBe(7548);
  });

  it("serves Markdown with Vary: Accept and Content-Signal when requested", async () => {
    const mdReq = new Request("https://mohamedamir-ai.github.io/", {
      headers: { Accept: "text/markdown, text/html;q=0.8" },
    });
    expect(shouldServeMarkdown(mdReq)).toBe(true);
    const res = await onRequest({
      request: mdReq,
      next: async () => new Response("<html></html>", { headers: { "Content-Type": "text/html" } }),
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/markdown");
    expect(res.headers.get("Vary")).toContain("Accept");
    expect(res.headers.get("Content-Signal")).toBe(CONTENT_SIGNAL_HEADER);
    const body = await res.text();
    expect(estimateMarkdownTokens(body)).toBeLessThan(2200);
  });

  it("registers 2 read-only tools via navigator.modelContext and document.modelContext", () => {
    const navRegister = vi.fn();
    const docRegister = vi.fn();
    const fakeNav = { modelContext: { registerTool: navRegister } } as unknown as Navigator;
    const fakeDoc = { modelContext: { registerTool: docRegister } } as unknown as Document;
    const cleanup = registerPortfolioWebMcpTools(fakeDoc, fakeNav);
    expect(navRegister).toHaveBeenCalledTimes(2);
    expect(docRegister).toHaveBeenCalledTimes(2);
    expect(navRegister.mock.calls[0]?.[0]?.annotations?.readOnlyHint).toBe(true);
    cleanup();
    expect(navRegister.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
    expect(docRegister.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
  });
});

describe("Content hygiene, public commercial safety, manifests & bundle constraints", () => {
  it("contains zero em/en dashes, zero emojis, zero slop words, zero NotionByAmir, and zero needy copy", () => {
    const files = [
      path.join(ROOT, "index.html"),
      path.join(ROOT, "README.md"),
      ...walkFiles(path.join(ROOT, "src"), [".ts", ".tsx", ".css"]),
      ...walkFiles(path.join(ROOT, "public"), [".txt", ".json", ".xml", ".svg"]),
    ];

    const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

    for (const file of files) {
      const text = fs.readFileSync(file, "utf8");
      expect(text, `em-dash in ${file}`).not.toContain("\u2014");
      expect(text, `en-dash in ${file}`).not.toContain("\u2013");
      expect(text, `tatweel in ${file}`).not.toContain("\u0640");
      expect(emojiRegex.test(text), `emoji in ${file}`).toBe(false);

      for (const pattern of PURGED_PATTERNS) {
        expect(pattern.regex.test(text), `purged term '${pattern.label}' in ${file}`).toBe(false);
      }

      if (file.endsWith(".tsx") || file.endsWith("markdownMirrors.ts")) {
        const lower = text.toLowerCase();
        for (const slop of BANNED_SLOP_WORDS) {
          const hit = new RegExp(`\\b${slop}\\b`, "i").test(lower);
          expect(hit, `banned slop word '${slop}' in ${file}`).toBe(false);
        }
      }

      if (file.endsWith(".txt") || file.endsWith("README.md") || file.endsWith("markdownMirrors.ts")) {
        const stripped = text.replace(/```[\s\S]*?```/g, "").replace(/<!--[\s\S]*?-->/g, "");
        expect(/\w--\w/.test(stripped), `double-hyphen in prose in ${file}`).toBe(false);
      }
    }

    const md = renderPortfolioMarkdown(SITE_URL);
    expect(estimateMarkdownTokens(md)).toBeLessThan(2200);
    for (const pattern of PURGED_PATTERNS) {
      expect(pattern.regex.test(md), `purged term '${pattern.label}' in markdown mirror`).toBe(false);
    }
  });

  it("validates public/agents.json, JSON-LD graph, and absence of public PDF rack", () => {
    const rawAgents = fs.readFileSync(path.join(ROOT, "public/agents.json"), "utf8");
    const parsed = JSON.parse(rawAgents.replaceAll("__SITE_URL__", SITE_URL)) as Record<string, unknown>;
    expect(parsed["name"]).toBe(PRINCIPAL_PROFILE.name);
    expect(parsed["contact"]).toBe("amir@cupelx.com");
    expect(parsed["phone"]).toBeUndefined();

    const graph = buildSchemaGraph(SITE_URL);
    expect(graph["@graph"]).toHaveLength(12);
    expect(JSON.stringify(graph).toLowerCase()).not.toContain("notionbyamir");

    const dossier = executeGetPrincipalSystemsDossier();
    expect(dossier.systems).toHaveLength(10);
    expect(fs.existsSync(path.join(ROOT, "public/docs"))).toBe(false);
  });

  it("keeps client JS gzipped size strictly below 150 KB when dist/ exists", () => {
    const assetsDir = path.join(ROOT, "dist/assets");
    if (!fs.existsSync(assetsDir)) return;
    let totalGz = 0;
    for (const f of fs.readdirSync(assetsDir)) {
      if (!f.endsWith(".js")) continue;
      totalGz += zlib.gzipSync(fs.readFileSync(path.join(assetsDir, f)), { level: 9 }).length;
    }
    expect(totalGz).toBeLessThan(153600);
  });

  it("produces a single-contour zero-bump Arabic kashida SVG path with zero tatweel", () => {
    const g0 = buildBayanKashidaSvg(0);
    const g50 = buildBayanKashidaSvg(50);
    const g100 = buildBayanKashidaSvg(100);
    expect(g0.word).toBe("بيان");
    expect(g0.pathCount).toBe(1);
    expect(g0.tatweelCount).toBe(0);
    expect(g0.pathD).not.toContain("\u0640");
    expect(g100.pathD).not.toContain("\u0640");
    expect(g0.yTopSvg).toBe(649);
    expect(g0.yBottomSvg).toBe(780);
    expect(g50.stretchUnits).toBeGreaterThan(g0.stretchUnits);
    expect(g100.stretchUnits).toBeGreaterThan(g50.stretchUnits);
    expect(g100.flatRightSvg - g100.flatLeftSvg).toBeGreaterThan(
      g0.flatRightSvg - g0.flatLeftSvg,
    );
    const contourSize = fs.statSync(path.join(ROOT, "src/lib/bayanContour.ts")).size;
    expect(contourSize).toBeLessThan(4096);
    expect(() => playMechanicalTick("click", true)).not.toThrow();
  });
});
