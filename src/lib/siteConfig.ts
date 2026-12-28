export const SITE_URL = (
  (typeof import.meta !== "undefined" &&
    (import.meta as { env?: Record<string, string | undefined> }).env?.["VITE_SITE_URL"]) ||
  "https://mohamedamir-ai.github.io"
).replace(/\/+$/, "");

export const CONTENT_SIGNAL_HEADER = "search=yes, ai-input=yes, ai-train=no";

export const SUPPORTED_ERPS = [
  "Odoo",
  "SAP Business One",
  "NetSuite",
] as const;

export const PRINCIPAL_PROFILE = {
  name: "Mohamed Amir El-Metwally",
  shortName: "Mohamed Amir",
  role: "AI Systems, GTM & Forward-Deployed Workflow Architect",
  location: "Cairo, Egypt (UTC+2)",
  regionLine: "Cairo (UTC+2) · GCC (Dubai / Riyadh) · EU & US Overlap",
  email: "amir@cupelx.com",
  linkedin: "https://www.linkedin.com/in/itsmohamedamir",
  github: "https://github.com/mohamedamir-ai",
  portfolioRepo: "https://github.com/mohamedamir-ai/mohamedamir-ai.github.io",
  cupelxUrl: "https://cupelx.com",
} as const;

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
