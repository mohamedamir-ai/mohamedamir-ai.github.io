export const SITE_URL = (
  (typeof import.meta !== "undefined" &&
    (import.meta as { env?: Record<string, string | undefined> }).env?.["VITE_SITE_URL"]) ||
  "https://mohamedamir-ai.github.io"
).replace(/\/+$/, "");

export const CONTENT_SIGNAL_HEADER = "search=yes, ai-input=yes, ai-train=no";

export const SUPPORTED_ERPS = [
  "Odoo",
  "SAP Business One",
  "Dynamics 365",
] as const;

export const PRINCIPAL_PROFILE = {
  name: "Mohamed Amir El-Metwally",
  shortName: "Mohamed Amir",
  role: "AI Systems, GTM & Forward-Deployed Workflow Architect",
  location: "Cairo, Egypt (UTC+2)",
  regionLine: "GCC (Dubai/Riyadh) · Europe (CET) · Global Remote",
  email: "amir@cupelx.com",
  phone: "+20 155 622 8801",
  phoneHref: "tel:+201556228801",
  linkedin: "https://www.linkedin.com/in/itsmohamedamir",
  github: "https://github.com/mohamedamir-ai",
  portfolioRepo: "https://github.com/mohamedamir-ai/mohamedamir-ai.github.io",
  cupelxUrl: "https://cupelx.com",
} as const;

export interface DownloadableBrief {
  id: string;
  title: string;
  subtitle: string;
  filename: string;
  href: string;
  badge: string;
}

export const DOWNLOADABLE_BRIEFS: readonly DownloadableBrief[] = [
  {
    id: "dossier",
    title: "Systems Proof-of-Work Architecture Dossier",
    subtitle: "1-page A4 architecture specs across 4 shipped production systems.",
    filename: "Mohamed_Amir_ElMetwally_Systems_Proof_Dossier.pdf",
    href: "/docs/Mohamed_Amir_ElMetwally_Systems_Proof_Dossier.pdf",
    badge: "PDF · 1 Page A4",
  },
  {
    id: "ai-agent-cv",
    title: "AI Agent & Forward-Deployed Workflow Engineer CV",
    subtitle: "Claude Code, Antigravity, Custom Claude Skills, MCP Servers, Deterministic Evals.",
    filename: "Mohamed_Amir_ElMetwally_AI_Agent_Engineer_CV.pdf",
    href: "/docs/Mohamed_Amir_ElMetwally_AI_Agent_Engineer_CV.pdf",
    badge: "PDF · 1 Page A4",
  },
  {
    id: "gtm-cv",
    title: "GTM Engineer CV",
    subtitle: "Outbound signal engines, Clay, Apollo, HubSpot, n8n, Make.com, RFC-2822 MIME.",
    filename: "Mohamed_Amir_ElMetwally_GTM_Engineer_CV.pdf",
    href: "/docs/Mohamed_Amir_ElMetwally_GTM_Engineer_CV.pdf",
    badge: "PDF · 1 Page A4",
  },
  {
    id: "founders-associate-cv",
    title: "Founder's Associate - AI & Venture Operations CV",
    subtitle: "0-to-1 AI products, Studio Pulse executive BI, NIGSD ToT enablement.",
    filename: "Mohamed_Amir_ElMetwally_Founders_Associate_AI_CV.pdf",
    href: "/docs/Mohamed_Amir_ElMetwally_Founders_Associate_AI_CV.pdf",
    badge: "PDF · 1 Page A4",
  },
] as const;

export const CONDUCTOR_PIPELINE = [
  {
    step: "01",
    label: "Scout",
    detail: "Isolate read-only codebase reconnaissance into bounded slices with exact line citations.",
  },
  {
    step: "02",
    label: "Partition",
    detail: "Split probabilistic parsing from typed computation and explicit refusal boundaries.",
  },
  {
    step: "03",
    label: "Solver",
    detail: "Run monetary math, fiscal equations, and protocol checks in deterministic code.",
  },
  {
    step: "04",
    label: "3-Vendor Critic",
    detail: "Audit non-trivial diffs across independent frontier model families before commit.",
  },
  {
    step: "05",
    label: "Twin Gate",
    detail: "Lock regressions with deterministic unit tests, browser craft audits, and clean-room scans.",
  },
] as const;
