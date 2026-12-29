export const SITE_URL = (
  (typeof import.meta !== "undefined" &&
    (import.meta as { env?: Record<string, string | undefined> }).env?.["VITE_SITE_URL"]) ||
  "https://mohamedamir-ai.github.io"
).replace(/\/+$/, "");

export const CONTENT_SIGNAL_HEADER = "search=yes, ai-input=yes, ai-train=no";

export const SUPPORTED_ERPS = [
  "Odoo",
  "SAP Business One",
  "Oracle NetSuite",
  "QuickBooks Online",
] as const;

export const SUPPORTED_ERPS_PROSE =
  "Odoo, SAP Business One, Oracle NetSuite, and QuickBooks Online";

export const CANONICAL_LOCATION =
  "Cairo, Egypt (UTC+2) | GCC (Dubai / Riyadh) | EU & US Overlap";

export const PRINCIPAL_PROFILE = {
  name: "Mohamed Amir El-Metwally",
  shortName: "Mohamed Amir",
  role: "AI Systems, GTM & Forward-Deployed Workflow Architect",
  location: CANONICAL_LOCATION,
  regionLine: CANONICAL_LOCATION,
  email: "amir@cupelx.com",
  linkedin: "https://www.linkedin.com/in/itsmohamedamir",
  github: "https://github.com/mohamedamir-ai",
  portfolioRepo: "https://github.com/mohamedamir-ai/mohamedamir-ai.github.io",
  cupelxUrl: "https://cupelx.com",
  cupelxChallengeUrl: "https://cupelx.com/challenge",
  cupelxArchitectureUrl: "https://cupelx.com/architecture",
} as const;

export const ENGINE_BAY_PROOFS = {
  instruments:
    "https://github.com/mohamedamir-ai/mohamedamir-ai.github.io/blob/main/src/lib/instruments.ts",
  kashidaCompiler:
    "https://github.com/mohamedamir-ai/mohamedamir-ai.github.io/blob/main/scripts/extract-bayan-kashida.py",
  webmcp:
    "https://github.com/mohamedamir-ai/mohamedamir-ai.github.io/blob/main/src/lib/webmcp.ts",
  qaHarness:
    "https://github.com/mohamedamir-ai/mohamedamir-ai.github.io/blob/main/scripts/verify_portfolio_qa.py",
} as const;

export async function copyTextResilient(
  text: string,
): Promise<"copied" | "failed"> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return "copied";
    } catch {
      // Fall through to hidden textarea fallback when permissions block clipboard API.
    }
  }
  if (typeof document === "undefined" || !document.body) {
    return "failed";
  }
  const previousActive = document.activeElement as HTMLElement | null;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "-9999px";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  document.body.appendChild(textarea);
  try {
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok =
      typeof document.execCommand === "function" &&
      document.execCommand("copy");
    return ok ? "copied" : "failed";
  } catch {
    return "failed";
  } finally {
    document.body.removeChild(textarea);
    try {
      previousActive?.focus?.({ preventScroll: true });
    } catch {
      // Ignore focus restore denial.
    }
  }
}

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
