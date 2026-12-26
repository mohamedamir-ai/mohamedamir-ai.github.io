import {
  AMIRFLOW_METRICS,
  FORGE_VERIFIED_METRICS,
  HERMES_VERIFIED_METRICS,
  KAMAVI_VERIFIED_METRICS,
  MANSOUB_VERIFIED_METRICS,
  MOCX_VERIFIED_METRICS,
  QUANT_VERIFIED_METRICS,
  STUDIO_VERIFIED_METRICS,
} from "./instruments";
import { PRINCIPAL_PROFILE } from "./siteConfig";

export type SystemId =
  | "cupelx"
  | "mansoub"
  | "hermes"
  | "kamavi"
  | "mocx"
  | "forge"
  | "quant"
  | "amirflow"
  | "forensics"
  | "studio";

export type SchematicVariant = "pipeline" | "branch" | "loop" | "cascade";

export interface SystemSpecItem {
  label: string;
  value: string;
}

export interface SystemSchematicSpec {
  title: string;
  nodes: readonly [string, string, string, string];
  boundary: string;
  variant: SchematicVariant;
}

export interface SystemEntry {
  id: SystemId;
  num: string;
  placement: "bento" | "index";
  domId: string;
  title: string;
  shortTitle: string;
  surfaceBlurb: string;
  indexBadge?: string;
  sheetTitle: string;
  sheetSummary: string;
  schematic: SystemSchematicSpec;
  specs: readonly SystemSpecItem[];
  invariants: readonly string[];
  markdownLine: string;
  externalLabel?: string;
  externalUrl?: string;
  schemaCategory: string;
  operatingSystem: string;
}

export const SYSTEMS_REGISTRY: readonly SystemEntry[] = [
  {
    id: "cupelx",
    num: "01",
    placement: "bento",
    domId: "work-cupelx",
    title: "CupelX",
    shortTitle: "CupelX",
    surfaceBlurb: "Trade and pharma pre-wire compliance with exact Python Fraction checks.",
    sheetTitle: "CupelX Multimodal Compliance Engine",
    sheetSummary:
      "End-to-end multimodal trade, customs, and pharma pre-wire compliance engine verifying commercial invoices, bills of lading, and certificates of analysis using Python Fraction (Zero-LLM-Math) reconciliation with bounding-box citations and Odoo, SAP Business One, and Dynamics 365 ERP exports.",
    schematic: {
      title: "CupelX Partition: PDF Bounding Boxes -> Python Fraction -> ERP Draft",
      nodes: [
        "PDF Bounding Boxes",
        "Python Fraction Math",
        "Wire Hold Veto",
        "ERP Draft Export",
      ],
      boundary:
        "Refusal: Holds wire release on lot mismatch or missing receipt proof; zero LLM arithmetic.",
      variant: "pipeline",
    },
    specs: [
      { label: "Freight Hold", value: "-$902.00 -> $7,548.00 net" },
      { label: "Pharma Hold", value: "$48,000.00 / 2,400 vials" },
      { label: "Math Engine", value: "Python Fraction (Zero-LLM-Math)" },
      { label: "Target ERPs", value: "Odoo, SAP B1, Dynamics 365" },
    ],
    invariants: [
      "Exact rational arithmetic via Python Fraction eliminates floating-point and LLM calculation errors.",
      "Every flagged line item carries page bounding-box coordinates before Odoo, SAP B1, or Dynamics 365 export.",
    ],
    markdownLine:
      "Multimodal trade and pharma compliance engine using Python Fraction (Zero-LLM-Math) reconciliation, bounding-box citations, and Odoo, SAP Business One, and Dynamics 365 exports.",
    externalLabel: "Open cupelx.com",
    externalUrl: PRINCIPAL_PROFILE.cupelxUrl,
    schemaCategory: "BusinessApplication",
    operatingSystem: "Web",
  },
  {
    id: "mansoub",
    num: "02",
    placement: "bento",
    domId: "work-mansoub",
    title: "Mansoub",
    shortTitle: "Mansoub",
    surfaceBlurb: "5.6ms SciPy / HiGHS fiscal optimizer over 782 indexed nodes.",
    sheetTitle: "Mansoub Macro-Fiscal Policy Simulation Platform",
    sheetSummary:
      "Sub-15ms (5.6ms) deterministic SciPy / HiGHS MILP policy optimizer paired with a 14-institution, 54-document, 782-node SQLite FTS5 hybrid retrieval archive (63 page-grounded bounding-box proofs, 18 bridged fiscal-calendar divergences) exporting 4-page bilingual (AR/EN) executive briefs.",
    schematic: {
      title: "Mansoub Partition: 782-Node FTS5 Archive -> SciPy / HiGHS -> AR/EN Brief",
      nodes: [
        "54 Docs / 14 Bodies",
        "782-Node FTS5 Index",
        "HiGHS MILP (5.6ms)",
        "4-Page AR/EN Brief",
      ],
      boundary:
        "Refusal: Zero LLM arithmetic; 63 bounding-box proofs ground every quantitative claim to source pages.",
      variant: "pipeline",
    },
    specs: [
      { label: "Core Solve", value: `${MANSOUB_VERIFIED_METRICS.solveTimeMs} ms (${MANSOUB_VERIFIED_METRICS.solverEngine})` },
      { label: "Archive Scale", value: `${MANSOUB_VERIFIED_METRICS.officialDocuments} docs / ${MANSOUB_VERIFIED_METRICS.tocNodes} nodes` },
      { label: "Grounded Proofs", value: `${MANSOUB_VERIFIED_METRICS.pdfProofs} bboxes / ${MANSOUB_VERIFIED_METRICS.reconciledDivergences} bridges` },
      { label: "Brief Output", value: `${MANSOUB_VERIFIED_METRICS.bilingualPages}-page bilingual AR/EN` },
    ],
    invariants: [
      "Debt Law of Motion, oil collar hedges, and fiscal ceilings solve deterministically inside SciPy / HiGHS.",
      "Hybrid SQLite FTS5 archive spans 14 institutions and reconciles 18 fiscal-calendar divergences.",
    ],
    markdownLine:
      "Sub-15ms (5.6ms) SciPy / HiGHS MILP optimizer + 14-institution, 54-document, 782-node SQLite FTS5 hybrid retrieval archive (63 bounding-box proofs) exporting 4-page bilingual AR/EN briefs.",
    schemaCategory: "FinanceApplication",
    operatingSystem: "Web",
  },
  {
    id: "hermes",
    num: "03",
    placement: "bento",
    domId: "work-hermes",
    title: "Hermes GTM Signal Engine",
    shortTitle: "Hermes GTM",
    surfaceBlurb: "Multi-node directory harvesting, ICP gates, and dual-currency scoping.",
    sheetTitle: "Hermes Multi-Node Outbound GTM Signal Engine",
    sheetSummary:
      "Rust/Tauri + Python outbound GTM engine executing regional directory harvesting, deterministic ICP and headcount qualification gates, dual-currency commercial scoping outside LLM generation, and controlled multi-channel email and LinkedIn sequencing.",
    schematic: {
      title: "Hermes Partition: Directory Harvest -> ICP Gate -> Dual-Currency -> Sequence",
      nodes: [
        "Directory Harvest",
        "ICP & Headcount Gate",
        "Dual-Currency Scope",
        "Email & LinkedIn",
      ],
      boundary:
        "Refusal: Non-qualifying accounts fail the deterministic ICP and headcount floor before entering any sequence.",
      variant: "branch",
    },
    specs: [
      { label: "Runtime", value: HERMES_VERIFIED_METRICS.stack },
      { label: "Qualification", value: HERMES_VERIFIED_METRICS.gateMode },
      { label: "Scoping", value: HERMES_VERIFIED_METRICS.currencies },
      { label: "Execution", value: HERMES_VERIFIED_METRICS.channels },
    ],
    invariants: [
      "Hard ICP and headcount floors block unfit accounts before scoping or outbound queueing.",
      "Dual-currency commercial pricing computes strictly in deterministic code outside LLM prose.",
    ],
    markdownLine:
      "Rust/Tauri + Python outbound GTM signal engine executing directory harvesting, deterministic ICP and headcount gates, dual-currency scoping, and email/LinkedIn sequencing.",
    schemaCategory: "BusinessApplication",
    operatingSystem: "Linux, Windows",
  },
  {
    id: "kamavi",
    num: "04",
    placement: "bento",
    domId: "work-kamavi",
    title: "Kamavi Onboarding & Studio Pulse",
    shortTitle: "Kamavi & BI",
    surfaceBlurb: "30-second inbox onboarding, ISO-32000 PDFs, and executive BI cockpits.",
    sheetTitle: "Kamavi Studio Onboarding & Studio Pulse Executive BI",
    sheetSummary:
      "Inbox-native Google Workspace Add-on pairing a raw RFC-2822 MIME HTML compiler, binary ISO-32000 4-page PDF contract stamper, and Make.com + Stripe + Notion verification state machine alongside Studio Pulse BI tracking MRR, pipeline value, and sprint capacity.",
    schematic: {
      title: "Kamavi Partition: Workspace Add-on -> MIME Compiler -> Stripe Gate -> PDF Stamp",
      nodes: [
        "Workspace Add-on",
        "RFC-2822 MIME HTML",
        "Stripe + Notion Gate",
        "ISO-32000 4p PDF",
      ],
      boundary:
        "Refusal: Unverified Stripe payments or missing Notion records block binary PDF stamping and dispatch.",
      variant: "pipeline",
    },
    specs: [
      { label: "Onboarding Cycle", value: `${KAMAVI_VERIFIED_METRICS.onboardingSeconds} seconds` },
      { label: "E-Sign Seat Cost", value: `$${KAMAVI_VERIFIED_METRICS.esignSeatCostUsd} (native ISO-32000)` },
      { label: "Handoff Errors", value: `${KAMAVI_VERIFIED_METRICS.handoffErrorCutPct}%+ reduction` },
      { label: "Executive BI", value: "MRR, Pipeline, Sprint, Ledger" },
    ],
    invariants: [
      "Verification state machine blocks duplicate or unpaid onboarding packets before stamping 4-page ISO-32000 contracts.",
      "Studio Pulse unifies MRR, pipeline value, sprint capacity, and tax-ready ledger governance across distributed US teams.",
    ],
    markdownLine:
      "Google Workspace Add-on, raw RFC-2822 MIME HTML compiler, binary ISO-32000 4-page PDF stamper, Make.com + Stripe + Notion verification state machine, and Studio Pulse BI cutting handoff errors by over 50%.",
    schemaCategory: "BusinessApplication",
    operatingSystem: "Web",
  },
  {
    id: "mocx",
    num: "05",
    placement: "bento",
    domId: "work-mocx",
    title: "Arweqah Alreyadah (Vision 2030 & MoCX)",
    shortTitle: "Arweqah Alreyadah",
    surfaceBlurb: "AI Solutions & internal AI R&D lead across 50+ Saudi Vision 2030 programs.",
    sheetTitle: "Arweqah Alreyadah (Saudi Vision 2030 & MoCX Programs)",
    sheetSummary:
      "AI Solutions & Workflow Architect (Client Contract, Riyadh, Remote, Dec 2025 - Present). Expanded Oct 2026 to AI Solutions Architect & internal AI R&D lead across 50+ Vision 2030 social enterprises and national programs, building SLA hubs, KPI views, and Make.com, n8n, Slack, Notion, and LLM API workflows.",
    schematic: {
      title: "Arweqah Loop: Program Intake -> n8n / Make.com -> KPI & SLA -> Team Enablement",
      nodes: [
        "Notion OS Hubs",
        "n8n / Make.com",
        "SLA & LLM Triage",
        "NIGSD ToT Training",
      ],
      boundary:
        "Refusal: Structured SOP gates and SLA escalation paths prevent silent task drops across 50+ programs.",
      variant: "loop",
    },
    specs: [
      { label: "Contract Role", value: "AI Solutions & Workflow Architect" },
      { label: "Scope (Oct 2026)", value: MOCX_VERIFIED_METRICS.scope },
      { label: "Staff Enablement", value: MOCX_VERIFIED_METRICS.accreditation },
      { label: "Core Stack", value: "Make.com, n8n, Slack, Notion" },
    ],
    invariants: [
      "Expanded Oct 2026 to lead internal AI R&D and architecture across 50+ Vision 2030 social enterprises and national programs.",
      "Automated SLA ticketing integrates Make.com, n8n, Slack, Notion, and LLM APIs with executive KPI visibility.",
    ],
    markdownLine:
      "AI Solutions & Workflow Architect at Arweqah Alreyadah (Saudi Vision 2030 & MoCX Programs, Riyadh, Remote, Dec 2025 - Present): expanded Oct 2026 to AI Solutions Architect & internal AI R&D lead across 50+ Vision 2030 social enterprises and national programs (Make.com, n8n, Slack, Notion, LLM APIs).",
    schemaCategory: "BusinessApplication",
    operatingSystem: "Web",
  },
  {
    id: "forge",
    num: "06",
    placement: "bento",
    domId: "work-forge",
    title: "Auto-Forge & Agent OS",
    shortTitle: "Auto-Forge OS",
    surfaceBlurb: "Claude Code, Custom Skills, MCP servers, and isolated 8-Gate evals.",
    sheetTitle: "Auto-Forge & Sovereign Agent OS",
    sheetSummary:
      "Production agent orchestration runtime uniting 17,275 LOC of Rust and Python with Claude Code, Antigravity, Custom Claude Skills, MCP Servers, Dual-LLM DMZ isolation, isolated Git worktrees, cross-family critics, and an 8-Gate deterministic verification harness.",
    schematic: {
      title: "Forge Partition: Isolated Worktree -> Dual-LLM DMZ -> Cross-Critic -> 8-Gate Twin",
      nodes: [
        "Isolated Worktree",
        "MCP & Claude Skills",
        "8-Gate Twin",
        "Sealed main Commit",
      ],
      boundary:
        "Invariant: A recorded statement does not itself authorize execution. Boundary violations quarantine off main.",
      variant: "branch",
    },
    specs: [
      { label: "Core Runtime", value: `${FORGE_VERIFIED_METRICS.rustLoc.toLocaleString("en-US")} LOC Rust + Python` },
      { label: "Agent Stack", value: "Claude Code, MCP, Skills" },
      { label: "Verification", value: `${FORGE_VERIFIED_METRICS.twinGates}-Gate Deterministic Eval` },
      { label: "Isolation", value: "Git Worktree + Dual-LLM DMZ" },
    ],
    invariants: [
      "A recorded statement does not itself authorize execution.",
      "Unverified patches stay quarantined in isolated worktrees and never mutate main without 8-Gate + critic sign-off.",
    ],
    markdownLine:
      "17,275 LOC Rust + Python runtime uniting Claude Code, Antigravity, Custom Claude Skills, MCP Servers, Dual-LLM DMZ isolation, Git worktrees, and an 8-Gate deterministic harness.",
    schemaCategory: "DeveloperApplication",
    operatingSystem: "Linux, Windows",
  },
  {
    id: "quant",
    num: "07",
    placement: "index",
    domId: "index-quant",
    title: "Market Microstructure & Asset-DNA",
    shortTitle: "Microstructure & DNA",
    surfaceBlurb: "Order imbalance, Stoikov microprice, VPIN vetoes, and purged calibration.",
    indexBadge: "51 DNA profiles",
    sheetTitle: "Adaptive Market Microstructure & Asset-DNA",
    sheetSummary:
      "Multi-horizon liquidity and flow-toxicity engine combining 7-timeframe alignment (1m..1wk), Volume-Profile HVN/LVN pockets, Order-Book Imbalance, Avellaneda-Stoikov Microprice, VPIN flow toxicity, and Hawkes intensity with purged walk-forward Bayesian calibration.",
    schematic: {
      title: "Microstructure Partition: 7-TF Alignment -> Stoikov/VPIN Gate -> Purged Walk-Forward",
      nodes: [
        "7-TF & HVN/LVN",
        "Stoikov & OBI",
        "VPIN / Hawkes Veto",
        "60/40 Purged DNA",
      ],
      boundary:
        "Refusal: Halts signal emission whenever VPIN flow toxicity or Hawkes arrival burst exceeds threshold.",
      variant: "branch",
    },
    specs: [
      { label: "Asset Profiles", value: `${QUANT_VERIFIED_METRICS.assetProfiles} Behavioral DNA` },
      { label: "Tape & Bars", value: `${QUANT_VERIFIED_METRICS.l2TapeTicks.toLocaleString("en-US")} L2 ticks / ${QUANT_VERIFIED_METRICS.historicalBars.toLocaleString("en-US")} bars` },
      { label: "Macro Panel", value: `${QUANT_VERIFIED_METRICS.macroAssets} assets / ${QUANT_VERIFIED_METRICS.macroSources} sources` },
      { label: "Live Weights", value: `${QUANT_VERIFIED_METRICS.bayesianWeights} Bayesian (${QUANT_VERIFIED_METRICS.walkForwardSplit})` },
    ],
    invariants: [
      "60/40 purged walk-forward validation enforces a 3-bar purge gap between train and out-of-sample evaluation.",
      "3-horizon counterfactual post-exit autopsies update 30 Bayesian weights across 51 per-asset profiles.",
    ],
    markdownLine:
      "7-timeframe Volume-Profile HVN/LVN, OBI, Stoikov microprice, VPIN, Hawkes intensity, 51 Behavioral DNA profiles, 15,000 L2 ticks, and 60/40 purged walk-forward calibration.",
    schemaCategory: "FinanceApplication",
    operatingSystem: "Linux",
  },
  {
    id: "amirflow",
    num: "08",
    placement: "index",
    domId: "index-amirflow",
    title: "AmirFlow Bilingual Voice Capsule",
    shortTitle: "AmirFlow",
    surfaceBlurb: "Native Rust voice capsule with password-field UIA refusal.",
    indexBadge: "33 MB RAM",
    sheetTitle: "AmirFlow Bilingual Voice Capsule",
    sheetSummary:
      "Native Rust and Tauri v2 Windows desktop voice capsule pairing 10 ms forced acoustic alignment for Arabic-English speech with a 21 ms headless Windows 11 UIA guard that refuses password fields.",
    schematic: {
      title: "AmirFlow Partition: 16 kHz Audio -> 10 ms Aligner -> Headless UIA @ref",
      nodes: [
        "Raw Bilingual Audio",
        "10 ms Cohere Align",
        "IsPassword=true Veto",
        "Zero-Hijack Inject",
      ],
      boundary:
        "Refusal: Blocks clipboard or buffer injection whenever Windows 11 UIA reports IsPassword=true.",
      variant: "pipeline",
    },
    specs: [
      { label: "Footprint", value: `${AMIRFLOW_METRICS.installerMb} MB / ${AMIRFLOW_METRICS.portableMb} MB` },
      { label: "Idle RAM", value: `${AMIRFLOW_METRICS.idleRamMb} MB` },
      { label: "Alignment / UIA", value: `${AMIRFLOW_METRICS.alignmentMs} ms / ${AMIRFLOW_METRICS.uiaProbeMs} ms` },
      { label: "Rust Suite", value: `${AMIRFLOW_METRICS.rustTestsPassed}/${AMIRFLOW_METRICS.rustTestsTotal} pass` },
    ],
    invariants: [
      "10 ms forced alignment restores Latin engineering terms inside Egyptian Arabic RTL flow.",
      "21 ms headless Windows 11 UIA guard blocks writes on IsPassword=true fields with zero mouse hijacking.",
    ],
    markdownLine:
      "Native Rust + Tauri v2 Windows voice capsule (3.5 MB installer, 33 MB RAM, 31/31 Rust tests) pairing 10 ms forced alignment with 21 ms UIA password-field refusal.",
    schemaCategory: "UtilitiesApplication",
    operatingSystem: "Windows 11",
  },
  {
    id: "forensics",
    num: "09",
    placement: "index",
    domId: "index-forensics",
    title: "API-Forensics & Multi-Pool Router",
    shortTitle: "API-Forensics",
    surfaceBlurb: "Catches spoofed gateways via signature and tool-wire probes.",
    indexBadge: "282 probes",
    sheetTitle: "API-Forensics & Multi-Pool Router",
    sheetSummary:
      "Six-probe cryptographic verifier and multi-pool router executing 282 probes across 35 fingerprints, checking thinking.signature mutations (HTTP 400 expected), internal DSML wire leaks, and max_tokens=5 billing clamps.",
    schematic: {
      title: "Forensics Partition: Mutation Probes -> Stream Scanner -> Dual-Slot Critic",
      nodes: [
        "Mutate Sig Byte",
        "Scan DSML Leak",
        "Clamp tokens=5",
        "2-Slot Diff Audit",
      ],
      boundary:
        "Refusal: Quarantines any upstream route returning HTTP 200 on tampered signature bytes or leaking tool-wire tags.",
      variant: "pipeline",
    },
    specs: [
      { label: "Probe Suite", value: "282 probes / 35 fingerprints" },
      { label: "Signature Gate", value: "HTTP 400 on mutated byte" },
      { label: "Wire Scan", value: "0 DSML / tool_call leaks" },
      { label: "Token Clamp", value: "max_tokens=5 <= 25 billed" },
    ],
    invariants: [
      "Flips middle byte ('A'/'B') of thinking.signature and quarantines any upstream returning HTTP 200 OK.",
      "Detects raw tool-wire stream leaks and reasoning budget starvation before pool routing.",
    ],
    markdownLine:
      "Cryptographic model authenticity suite running 282 probes across 35 fingerprints: thinking.signature mutation checks, stream leak scans, and max_tokens=5 billing clamps.",
    schemaCategory: "SecurityApplication",
    operatingSystem: "Linux",
  },
  {
    id: "studio",
    num: "10",
    placement: "index",
    domId: "index-studio",
    title: "Motion & Voice-Diff Studio",
    shortTitle: "Motion Studio",
    surfaceBlurb: "60fps frame-locked motion engine paired with human-diff critics.",
    indexBadge: "60fps engine",
    sheetTitle: "Motion & Voice-Diff Studio",
    sheetSummary:
      "Voice-grounded authoring, 60fps deterministic motion engine, and compounding critic architecture combining optical-flow dissection, Playwright frame seeking, 48kHz procedural stereo foley, HarfBuzz Bezier calligraphy, and rule learning from human diffs.",
    schematic: {
      title: "Studio Loop: Optical Flow & Voice Diffs -> 60fps Seeker -> Critic Rule Memory",
      nodes: [
        "OpenCV & HarfBuzz",
        "60fps GSAP Seeker",
        "153 / 178 Critics",
        "48kHz Stereo Render",
      ],
      boundary:
        "Refusal: Rejects ungrounded phrasing and sub-threshold layouts via rules mined from real human diffs.",
      variant: "loop",
    },
    specs: [
      { label: "Motion Engine", value: `${STUDIO_VERIFIED_METRICS.fps}fps GSAP + Playwright` },
      { label: "Audio Render", value: `${STUDIO_VERIFIED_METRICS.audioKhz}kHz procedural foley` },
      { label: "Voice Memory", value: `${STUDIO_VERIFIED_METRICS.voiceRules} rules / ${STUDIO_VERIFIED_METRICS.humanDiffs} human diffs` },
      { label: "Visual Memory", value: `${STUDIO_VERIFIED_METRICS.visualRules} rules / ${STUDIO_VERIFIED_METRICS.designAudits} audits` },
    ],
    invariants: [
      "Optical-flow dissection and HarfBuzz Bezier calligraphy render deterministically frame-by-frame.",
      "Compounding memory distills 153 voice rules from 66 human diffs and 178 visual rules across 150 audits.",
    ],
    markdownLine:
      "60fps deterministic motion engine with optical-flow dissection, 48kHz foley, HarfBuzz calligraphy, 153 voice rules (66 human diffs), and 178 visual rules (150 audits).",
    schemaCategory: "MultimediaApplication",
    operatingSystem: "Linux",
  },
] as const;

export const BENTO_SYSTEMS = SYSTEMS_REGISTRY.filter((s) => s.placement === "bento");
export const INDEX_SYSTEMS = SYSTEMS_REGISTRY.filter((s) => s.placement === "index");

export const SYSTEM_BY_ID: Record<SystemId, SystemEntry> = Object.fromEntries(
  SYSTEMS_REGISTRY.map((entry) => [entry.id, entry]),
) as Record<SystemId, SystemEntry>;
