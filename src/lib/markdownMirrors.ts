import { FORGE_GATE_SUMMARY, evaluateForgeGate } from "./instruments";
import {
  CONDUCTOR_PIPELINE,
  IP_SECURITY_NOTE,
  PRINCIPAL_PROFILE,
  SITE_URL,
  SUPPORTED_ERPS,
  SUPPORTED_ERPS_PROSE,
  buildEngineBayProofs,
} from "./siteConfig";
import {
  BENTO_SYSTEMS,
  INDEX_SYSTEMS,
  SYSTEMS_REGISTRY,
} from "./systemsRegistry";

export function normalizeMarkdownRoute(pathname: string): "/" | null {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (clean === "/" || clean === "/index.html" || clean === "/index") {
    return "/";
  }
  return null;
}

type MediaRange = { type: string; q: number };

function parseAcceptRanges(acceptHeader: string): MediaRange[] {
  return acceptHeader
    .split(",")
    .map((part) => {
      const [rawType, ...params] = part.trim().split(";");
      const type = (rawType ?? "").trim().toLowerCase();
      let q = 1.0;
      for (const param of params) {
        const [k, v] = param.trim().split("=");
        if (k?.trim().toLowerCase() === "q" && v !== undefined) {
          const parsed = Number.parseFloat(v);
          if (Number.isFinite(parsed)) {
            q = Math.max(0, Math.min(1, parsed));
          }
        }
      }
      return { type, q };
    })
    .filter((entry) => entry.type.length > 0);
}

export function shouldServeMarkdown(request: Request): boolean {
  try {
    const url = new URL(request.url);
    const format = url.searchParams.get("format")?.trim().toLowerCase();
    if (format === "md" || format === "markdown") {
      return true;
    }
  } catch {
    // Ignore malformed URLs cleanly.
  }

  const accept = request.headers.get("Accept") ?? "";
  if (!accept) return false;
  const ranges = parseAcceptRanges(accept);

  let exactMdQ: number | null = null;
  let exactHtmlQ: number | null = null;
  let textWildQ: number | null = null;
  let anyWildQ: number | null = null;

  for (const r of ranges) {
    if (r.type === "text/markdown") {
      exactMdQ = exactMdQ === null ? r.q : Math.max(exactMdQ, r.q);
    } else if (r.type === "text/html") {
      exactHtmlQ = exactHtmlQ === null ? r.q : Math.max(exactHtmlQ, r.q);
    } else if (r.type === "text/*") {
      textWildQ = textWildQ === null ? r.q : Math.max(textWildQ, r.q);
    } else if (r.type === "*/*") {
      anyWildQ = anyWildQ === null ? r.q : Math.max(anyWildQ, r.q);
    }
  }

  const mdQ = exactMdQ ?? textWildQ ?? anyWildQ ?? 0;
  const htmlQ = exactHtmlQ ?? textWildQ ?? anyWildQ ?? 0;
  return mdQ > 0 && mdQ > htmlQ;
}

export function estimateMarkdownTokens(markdown: string): number {
  return Math.ceil(markdown.length / 4);
}

export function renderPortfolioMarkdown(siteUrl: string = SITE_URL): string {
  const base = siteUrl.replace(/\/+$/, "");
  const pipelineLines = CONDUCTOR_PIPELINE.map(
    (s) => `- ${s.step} ${s.label}: ${s.detail}`,
  ).join("\n");

  const systemSections = SYSTEMS_REGISTRY.map((sys) => {
    const extraLinks = sys.externalUrl
      ? `\n- Live: ${sys.externalUrl} | ${PRINCIPAL_PROFILE.cupelxChallengeUrl} | ${PRINCIPAL_PROFILE.cupelxArchitectureUrl}`
      : "";
    return `## ${sys.num} / ${sys.title}

- Scope: ${sys.markdownLine}
- ${sys.schematic.boundary}${extraLinks}`;
  }).join("\n\n");

  return `# ${PRINCIPAL_PROFILE.name}

> ${PRINCIPAL_PROFILE.role} | ${PRINCIPAL_PROFILE.location}
> Canonical URL: ${base}
> Direct Contact: ${PRINCIPAL_PROFILE.email} | LinkedIn: ${PRINCIPAL_PROFILE.linkedin}
> CupelX Live Proofs: ${PRINCIPAL_PROFILE.cupelxChallengeUrl} | ${PRINCIPAL_PROFILE.cupelxArchitectureUrl}

## Engineering Premise

Shipping financial compliance engines, sovereign optimizers, outbound GTM systems, and executive BI across GCC, Europe, and US teams using Python, TypeScript, Rust, FastAPI, PostgreSQL, n8n, Claude Code, and MCP servers.

## Verification Pipeline

${pipelineLines}

${systemSections}

## Engineering Primitives

- Zero-Bump Arabic Kashida Shaper: Build-time IBM Plex Sans Arabic 600 contour extraction split at dy/dx == 0 and rendered as 1 closed SVG path (0 U+0640 tatweel).
- Static Agent Mirrors & WebMCP: Static mirrors (/llms.txt, /llms-full.txt, /index.md, /agents.json) plus read-only navigator.modelContext tools (document.modelContext fallback).

## Discovery Endpoints

- Endpoints: ${base}/llms.txt | ${base}/llms-full.txt | ${base}/agents.json | ${base}/index.md
- Terminal Fetch (llms.txt): curl -fsSL ${base}/llms.txt
- Terminal Fetch (index.md): curl -fsSL ${base}/index.md
- Terminal Fetch (llms-full.txt): curl -fsSL ${base}/llms-full.txt
- WebMCP Tools (navigator.modelContext with document.modelContext fallback): get_principal_systems_dossier, simulate_deterministic_audit_gate
`;
}

export function renderLlmsTxt(siteUrl: string = SITE_URL): string {
  const base = siteUrl.replace(/\/+$/, "");
  const proofs = buildEngineBayProofs(base);
  const bentoLines = BENTO_SYSTEMS.map((sys) => {
    const linkPart = sys.externalUrl
      ? ` (${sys.externalUrl} | ${PRINCIPAL_PROFILE.cupelxChallengeUrl} | ${PRINCIPAL_PROFILE.cupelxArchitectureUrl})`
      : "";
    return `- ${sys.num} ${sys.title}${linkPart}: ${sys.markdownLine}`;
  }).join("\n");

  const indexLines = INDEX_SYSTEMS.map(
    (sys) => `- ${sys.num} ${sys.title}: ${sys.markdownLine}`,
  ).join("\n");

  return `# ${PRINCIPAL_PROFILE.name}

> ${PRINCIPAL_PROFILE.role} | ${PRINCIPAL_PROFILE.location}

Canonical URL: ${base}
Contact: ${PRINCIPAL_PROFILE.email}
LinkedIn: ${PRINCIPAL_PROFILE.linkedin}
CupelX Live Audit: ${PRINCIPAL_PROFILE.cupelxChallengeUrl}
CupelX Architecture: ${PRINCIPAL_PROFILE.cupelxArchitectureUrl}

## Selected Production Systems (Interactive Bento)

${bentoLines}

## Systems & Research Index

${indexLines}

## Engineering Primitives

- Zero-Bump Arabic Kashida Shaper: Build-time IBM Plex Sans Arabic contour extraction with exact dy/dx == 0 baseline split and 1 closed SVG path (0 U+0640 tatweel).
- Static Agent Mirrors & WebMCP: Static Markdown and JSON endpoints served directly on GitHub Pages plus read-only navigator.modelContext tools (document.modelContext fallback).

## Live Production & Specification Proofs

- CupelX Production Platform: ${proofs.cupelxPlatform}
- 30s Zero-Login Pre-Wire Audit Sandbox: ${proofs.cupelxChallenge}
- Zero-Egress Bilingual Ingestion & SQL Control Spec: ${proofs.cupelxArchitecture}
- Full Machine-Readable Systems Specification: ${proofs.fullSystemsSpec}

## Agent Endpoints

- [Structured Markdown Dossier](${base}/index.md): Full brief (< 2,200 tokens).
- [Extended Technical Context](${base}/llms-full.txt): Specs, invariants, and WebMCP descriptors.
- [Machine Discovery Manifest](${base}/agents.json): Static mirror metadata and navigator.modelContext tools.
- Terminal Fetch (llms.txt): curl -fsSL ${base}/llms.txt
- Terminal Fetch (index.md): curl -fsSL ${base}/index.md
- Terminal Fetch (llms-full.txt): curl -fsSL ${base}/llms-full.txt
`;
}

export function renderLlmsFullTxt(siteUrl: string = SITE_URL): string {
  const base = siteUrl.replace(/\/+$/, "");
  const proofs = buildEngineBayProofs(base);
  const systemBlocks = SYSTEMS_REGISTRY.map((sys) => {
    const linkSuffix = sys.externalUrl
      ? ` (${sys.externalUrl} | ${PRINCIPAL_PROFILE.cupelxChallengeUrl} | ${PRINCIPAL_PROFILE.cupelxArchitectureUrl})`
      : "";
    const specLine = sys.specs.map((sp) => `${sp.label}: ${sp.value}`).join(" | ");
    const invLines = sys.invariants.map((inv) => `- Invariant: ${inv}`).join("\n");
    return `### ${sys.num} / ${sys.title}${linkSuffix}
- Summary: ${sys.sheetSummary}
- Outcome: ${sys.productionOutcome}
- Specs: ${specLine}
${invLines}`;
  }).join("\n\n");

  return `# ${PRINCIPAL_PROFILE.name} | Extended Architecture & Verification Context

Canonical URL: ${base}
Author: ${PRINCIPAL_PROFILE.name}
Role: ${PRINCIPAL_PROFILE.role}
Base: ${PRINCIPAL_PROFILE.location}
Email: ${PRINCIPAL_PROFILE.email}
LinkedIn: ${PRINCIPAL_PROFILE.linkedin}
CupelX Supported ERPs: ${SUPPORTED_ERPS_PROSE}
Auto-Forge 5 Gates: ${FORGE_GATE_SUMMARY}

## 1. Governing Architectural Principle

Shipping financial compliance engines, sovereign optimizers, outbound GTM systems, and executive BI across GCC, Europe, and US teams using Python, TypeScript, Rust, FastAPI, PostgreSQL, n8n, Claude Code, and MCP servers. Every monetary calculation, qualification gate, and optimization routine runs outside LLM generation with explicit refusal boundaries.

## 2. Ten Curated Production Systems

${systemBlocks}

## 3. Engineering Primitives & Production Proofs

- Zero-Bump Arabic Kashida Shaper: Build-time IBM Plex Sans Arabic 600 contour table welded across a dy/dx == 0 horizontal baseline rail, rendered as 1 closed SVG path with 0 U+0640 tatweel.
- Static Agent Mirrors & WebMCP: Static files served directly on GitHub Pages (/llms.txt, /index.md, /llms-full.txt, /agents.json) plus read-only tools registered on navigator.modelContext (document.modelContext fallback).
- CupelX Production Platform: ${proofs.cupelxPlatform}
- 30s Zero-Login Pre-Wire Audit Sandbox: ${proofs.cupelxChallenge}
- Zero-Egress Bilingual Ingestion & SQL Control Spec: ${proofs.cupelxArchitecture}
- Full Machine-Readable Systems Specification: ${proofs.fullSystemsSpec}
- IP & Security Boundary: ${IP_SECURITY_NOTE}

## 4. Terminal Fetch & WebMCP Read-Only Tools

- curl -fsSL ${base}/llms.txt
- curl -fsSL ${base}/index.md
- curl -fsSL ${base}/llms-full.txt
- Tool: get_principal_systems_dossier
- Tool: simulate_deterministic_audit_gate
`;
}

export function buildAgentsManifest(siteUrl: string = SITE_URL) {
  const base = siteUrl.replace(/\/+$/, "");
  const autoForgeGates = evaluateForgeGate("verified").gates.map(
    (g) => `${g.num} ${g.label}`,
  );
  return {
    schemaVersion: "2026-12-29",
    name: PRINCIPAL_PROFILE.name,
    role: PRINCIPAL_PROFILE.role,
    location: PRINCIPAL_PROFILE.location,
    regions: ["Cairo, Egypt (UTC+2)", "GCC (Dubai / Riyadh)", "EU & US Overlap"],
    url: base,
    contact: PRINCIPAL_PROFILE.email,
    staticMirrors: {
      hosting: "GitHub Pages static files",
      llmsTxt: `${base}/llms.txt`,
      llmsFullTxt: `${base}/llms-full.txt`,
      indexMd: `${base}/index.md`,
      agentsJson: `${base}/agents.json`,
      curlCommands: [
        `curl -fsSL ${base}/llms.txt`,
        `curl -fsSL ${base}/index.md`,
        `curl -fsSL ${base}/llms-full.txt`,
      ],
    },
    supportedErps: [...SUPPORTED_ERPS],
    autoForgeGates,
    systemsCount: SYSTEMS_REGISTRY.length,
    primitives: [
      "Zero-Bump Single-Contour Arabic Kashida Vector Shaper",
      "Static Agent Mirrors & WebMCP Surface",
    ],
    webmcp: {
      surface: "navigator.modelContext.registerTool",
      fallbackSurface: "document.modelContext.registerTool",
      tools: [
        {
          name: "get_principal_systems_dossier",
          readOnly: true,
          description:
            "Return Mohamed Amir El-Metwally's 10-system verified architecture dossier across Bento instruments and Research Index.",
        },
        {
          name: "simulate_deterministic_audit_gate",
          readOnly: true,
          description:
            "Run deterministic evaluators for CupelX, Mansoub, Hermes, Kamavi, MoCX, Auto-Forge, Quant, Studio, or API-Forensics.",
        },
      ],
    },
    artifacts: {
      llmsTxt: `${base}/llms.txt`,
      llmsFullTxt: `${base}/llms-full.txt`,
      indexMd: `${base}/index.md`,
      cupelx: PRINCIPAL_PROFILE.cupelxUrl,
      cupelxChallenge: PRINCIPAL_PROFILE.cupelxChallengeUrl,
      cupelxArchitecture: PRINCIPAL_PROFILE.cupelxArchitectureUrl,
      linkedin: PRINCIPAL_PROFILE.linkedin,
      productionProofs: buildEngineBayProofs(base),
      ipSecurityNote: IP_SECURITY_NOTE,
    },
  };
}

export function renderAgentsJson(siteUrl: string = SITE_URL): string {
  return `${JSON.stringify(buildAgentsManifest(siteUrl), null, 2)}\n`;
}
