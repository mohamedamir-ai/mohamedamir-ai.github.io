import {
  AMIRFLOW_METRICS,
  FORGE_GATE_SUMMARY,
  FORGE_VERIFIED_METRICS,
  HERMES_VERIFIED_METRICS,
  KAMAVI_VERIFIED_METRICS,
  MANSOUB_VERIFIED_METRICS,
  MOCX_VERIFIED_METRICS,
  QUANT_VERIFIED_METRICS,
  STUDIO_VERIFIED_METRICS,
} from "./instruments";
import {
  ENGINE_BAY_PROOFS,
  PRINCIPAL_PROFILE,
  SUPPORTED_ERPS_PROSE,
} from "./siteConfig";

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
  problemExposure: string;
  productionOutcome: string;
  schematic: SystemSchematicSpec;
  specs: readonly SystemSpecItem[];
  invariants: readonly string[];
  markdownLine: string;
  externalLabel?: string;
  externalUrl?: string;
  secondaryLinks?: readonly { label: string; url: string }[];
  sourceProofLabel?: string;
  sourceProofUrl?: string;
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
    surfaceBlurb:
      "Page-cited PDF extraction, code-verified ERP landed-cost math, and 20-second Finance approval gates.",
    sheetTitle: "CupelX Pre-Wire Trade & Pharma Control Engine",
    sheetSummary:
      `End-to-end multimodal trade, customs, and pharma pre-wire compliance engine pairing page-cited PDF extraction with exact rational landed-cost math and 20-second Finance approval gates across ${SUPPORTED_ERPS_PROSE}.`,
    problemExposure:
      "Importers and pharma buyers wire five- and six-figure invoices before reconciling EIR gate-out dates, pass-through receipts, or Certificate of Analysis lot codes. A single OCR homoglyph (2604B1 read as 260481) or silent 8% markup slips straight into accounts payable and won't surface until quarterly close.",
    productionOutcome:
      `Freight audit #MAEU992810 cuts $902.00 ($340.00 detention + $562.00 unbacked markup) down to a $7,548.00 net wire, while #INV-2604 holds a full $48,000.00 batch pending lab verification. Every discrepancy links to its source page box and exports clean landed-cost entries to ${SUPPORTED_ERPS_PROSE}.`,
    schematic: {
      title: "CupelX Partition: Page-Cited PDF -> Exact Rational Math -> Approval Gate -> ERP",
      nodes: [
        "Page-Cited PDF",
        "Exact Rational Math",
        "20s Finance Gate",
        "ERP Landed Cost",
      ],
      boundary:
        "Refusal: Holds wire release on lot mismatch or missing voucher proof; it doesn't let an LLM touch payment arithmetic.",
      variant: "pipeline",
    },
    specs: [
      { label: "Freight Hold", value: "-$902.00 -> $7,548.00 net" },
      { label: "Pharma Hold", value: "$48,000.00 / 2,400 vials" },
      { label: "Approval Gate", value: "20s Finance sign-off" },
      { label: "Target ERPs", value: SUPPORTED_ERPS_PROSE },
    ],
    invariants: [
      "Exact rational arithmetic eliminates floating-point drift and LLM math errors on landed-cost splits.",
      `Every flagged deduction carries source page citations before draft export to ${SUPPORTED_ERPS_PROSE}.`,
    ],
    markdownLine:
      `Multimodal trade and pharma pre-wire control engine pairing page-cited PDF extraction, exact rational landed-cost math, 20-second Finance approval gates, and exports for ${SUPPORTED_ERPS_PROSE}, presented with a 60fps cinema loop and inline pre-wire audit simulator.`,
    externalLabel: "Open cupelx.com",
    externalUrl: PRINCIPAL_PROFILE.cupelxUrl,
    secondaryLinks: [
      { label: "30s Live Audit", url: PRINCIPAL_PROFILE.cupelxChallengeUrl },
      { label: "Architecture", url: PRINCIPAL_PROFILE.cupelxArchitectureUrl },
    ],
    sourceProofLabel: "Systems spec (/llms-full.txt)",
    sourceProofUrl: ENGINE_BAY_PROOFS.fullSystemsSpec,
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
    surfaceBlurb:
      "Sovereign macro-fiscal HiGHS LP/MIP optimizer grounded in 54 official filings across 14 institutions.",
    sheetTitle: "Mansoub Macro-Fiscal Policy Simulation Platform",
    sheetSummary:
      "Sub-15ms (5.6ms) sovereign macro-fiscal HiGHS LP/MIP optimizer grounded in 54 official filings across 14 institutions, indexed into 782 SQLite FTS5 nodes with 63 page-grounded bounding-box proofs and 18 fiscal-calendar bridges exporting 4-page bilingual (AR/EN) executive briefs.",
    problemExposure:
      "Policy teams regularly reconcile conflicting debt, subsidy, and financing tables published under different fiscal calendars across ministries, central banks, and multilateral lenders. Free-form LLM summaries invent headroom numbers and can't prove how oil hedges or rate hikes move the FY2030 debt ratio.",
    productionOutcome:
      "Solves Debt Law of Motion, oil collar bounds, and Skewed-t DaR95 tail risk in 5.6ms against the 69.5% FY2030 ceiling, returning 4-page bilingual AR/EN briefs where every figure cites its source filing page.",
    schematic: {
      title: "Mansoub Partition: 54 Filings -> 782-Node FTS5 -> HiGHS LP/MIP (5.6ms) -> AR/EN Brief",
      nodes: [
        "54 Filings / 14 Bodies",
        "782-Node FTS5 Index",
        "HiGHS LP/MIP (5.6ms)",
        "4-Page AR/EN Brief",
      ],
      boundary:
        "Refusal: Zero LLM arithmetic; 63 bounding-box proofs tie every published ratio to its official filing page.",
      variant: "pipeline",
    },
    specs: [
      { label: "Core Solve", value: `${MANSOUB_VERIFIED_METRICS.solveTimeMs} ms (${MANSOUB_VERIFIED_METRICS.solverEngine})` },
      { label: "Archive Scale", value: `${MANSOUB_VERIFIED_METRICS.officialDocuments} filings / ${MANSOUB_VERIFIED_METRICS.tocNodes} nodes` },
      { label: "Grounded Proofs", value: `${MANSOUB_VERIFIED_METRICS.pdfProofs} bboxes / ${MANSOUB_VERIFIED_METRICS.reconciledDivergences} bridges` },
      { label: "Brief Output", value: `${MANSOUB_VERIFIED_METRICS.bilingualPages}-page bilingual AR/EN` },
    ],
    invariants: [
      "Debt Law of Motion, oil collar hedges, and the 69.5% FY2030 ceiling solve deterministically inside SciPy / HiGHS.",
      "Hybrid SQLite FTS5 archive spans 14 institutions and reconciles 18 fiscal-calendar divergences.",
    ],
    markdownLine:
      "Sovereign macro-fiscal HiGHS LP/MIP optimizer (5.6ms) grounded in 54 official filings across 14 institutions (782 SQLite FTS5 nodes, 63 bounding-box proofs) exporting 4-page bilingual AR/EN briefs.",
    sourceProofLabel: "Systems spec (/llms-full.txt)",
    sourceProofUrl: ENGINE_BAY_PROOFS.fullSystemsSpec,
    schemaCategory: "FinanceApplication",
    operatingSystem: "Web",
  },
  {
    id: "hermes",
    num: "03",
    placement: "bento",
    domId: "work-hermes",
    title: "Hermes Account Intelligence & Qualification Engine",
    shortTitle: "Hermes Intelligence",
    surfaceBlurb:
      "Multi-signal account scoring, ERP readiness gates, and GCC multi-currency scoping.",
    sheetTitle: "Hermes Account Intelligence & Qualification Engine",
    sheetSummary:
      "Rust/Tauri + Python account intelligence system executing multi-signal account scoring, ERP readiness and headcount qualification gates, and exact GCC USD/SAR scoping outside LLM generation.",
    problemExposure:
      "Technical sales teams burn hours writing proposals for companies that don't run a real ERP, lack headcount to deploy workflows, or sit outside the target B2B sector. Letting an LLM estimate scope or FX conversion introduces quoting errors on high-ticket GCC engagements.",
    productionOutcome:
      "Rejects under-headcount and out-of-ICP records before any brief drafts. Qualifying accounts like GCC Industrial Distribution (140 staff, Odoo / SAP B1 verified, 92/100 score) lock an exact $1,500 USD / 5,625 SAR scope at the 3.75 peg before entering executive review.",
    schematic: {
      title: "Hermes Partition: Signal Scoring -> ERP & Headcount Gate -> USD/SAR Scope -> Brief",
      nodes: [
        "Signal Ingestion",
        "ERP & Headcount Gate",
        "GCC USD/SAR Scope",
        "Account Brief",
      ],
      boundary:
        "Refusal: Accounts missing ERP readiness or the 25-staff floor stop before pricing or brief generation.",
      variant: "branch",
    },
    specs: [
      { label: "Runtime", value: HERMES_VERIFIED_METRICS.stack },
      { label: "Qualification", value: HERMES_VERIFIED_METRICS.gateMode },
      { label: "Scoping", value: HERMES_VERIFIED_METRICS.currencies },
      { label: "Output", value: HERMES_VERIFIED_METRICS.channels },
    ],
    invariants: [
      "Hard ERP readiness and 25-staff floors block unfit accounts before scoping runs.",
      "USD/SAR pricing computes outside LLM prose at the exact 3.75 peg ($1,500 / 5,625 SAR fixture).",
    ],
    markdownLine:
      "Rust/Tauri + Python account intelligence engine running multi-signal account scoring, ERP readiness and headcount qualification gates, and exact GCC USD/SAR scoping ($1,500 USD / 5,625 SAR at the 3.75 peg).",
    sourceProofLabel: "Systems spec (/llms-full.txt)",
    sourceProofUrl: ENGINE_BAY_PROOFS.fullSystemsSpec,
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
    surfaceBlurb:
      "30-second provisioning, 14-to-1 step collapse, ISO-32000 PDFs, and executive BI.",
    sheetTitle: "Kamavi Studio Onboarding & Studio Pulse Executive BI",
    sheetSummary:
      "Inbox-native Google Workspace Add-on pairing a raw RFC-2822 MIME HTML compiler, Stripe + Notion verification state machine, and binary ISO-32000 4-page PDF contract stamper alongside Studio Pulse BI tracking MRR, pipeline value, and sprint capacity.",
    problemExposure:
      "Client studios routinely juggle 14 manual handoff steps across email, spreadsheets, contract tools, and billing boards. That friction delays kickoffs by days, triggers duplicate invoices, and adds recurring e-signature seat fees as headcount scales.",
    productionOutcome:
      "Collapses 14 manual steps into 1 verified trigger with 30-second provisioning, $0 e-signature seat cost via native ISO-32000 stamping, and 50%+ fewer handoff errors across distributed teams.",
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
      { label: "Provisioning", value: `${KAMAVI_VERIFIED_METRICS.onboardingSeconds}s` },
      { label: "Manual Steps", value: `${KAMAVI_VERIFIED_METRICS.manualStepsBefore} -> ${KAMAVI_VERIFIED_METRICS.manualStepsAfter}` },
      { label: "Handoff Errors", value: `-${KAMAVI_VERIFIED_METRICS.handoffErrorCutPct}%+` },
      { label: "Executive BI", value: "MRR, Pipeline, Sprint, Ledger" },
    ],
    invariants: [
      "State machine blocks duplicate or unpaid onboarding packets before stamping 4-page ISO-32000 contracts.",
      "Studio Pulse unifies MRR, pipeline value, sprint capacity, and tax-ready ledger views for leadership.",
    ],
    markdownLine:
      "Google Workspace Add-on, raw RFC-2822 MIME HTML compiler, Stripe + Notion state gate, and binary ISO-32000 4-page PDF stamper (30s provisioning, 14 -> 1 manual steps, -50%+ handoff errors).",
    sourceProofLabel: "Systems spec (/llms-full.txt)",
    sourceProofUrl: ENGINE_BAY_PROOFS.fullSystemsSpec,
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
    surfaceBlurb:
      "AI Solutions Architect & internal AI R&D lead across 50+ Saudi Vision 2030 programs.",
    sheetTitle: "Arweqah Alreyadah (Saudi Vision 2030 & MoCX Programs)",
    sheetSummary:
      "AI Solutions & Workflow Architect (Client Contract, Riyadh, Remote, Dec 2025 - Present). Expanded Oct 2026 to AI Solutions Architect & Internal AI R&D Lead across 50+ Vision 2030 social enterprises and national programs using n8n, webhook buses, Slack, Notion, and LLM APIs.",
    problemExposure:
      "Coordinating 50+ national impact programs manually creates SLA blind spots, lagging executive reporting, and brittle single-person processes that stall whenever staff rotate.",
    productionOutcome:
      "Automated SLA ticketing and live KPI hubs cut admin overhead by 40% to 50%, backed by NIGSD ToT training playbooks and NDA-clean program runbooks so operations stay self-sufficient after handoff.",
    schematic: {
      title: "Arweqah Loop: Intake Form -> n8n / Webhook Bus -> SLA Triage -> NDA-Clean Runbook",
      nodes: [
        "Notion OS Hubs",
        "n8n / Webhook Bus",
        "SLA & LLM Triage",
        "NDA-Clean Runbooks",
      ],
      boundary:
        "Refusal: Structured SOP gates and SLA escalation paths stop silent task drops across 50+ programs.",
      variant: "loop",
    },
    specs: [
      { label: "Contract Role", value: "AI Solutions & Workflow Architect" },
      { label: "Scope (Oct 2026)", value: MOCX_VERIFIED_METRICS.scope },
      { label: "Staff Enablement", value: MOCX_VERIFIED_METRICS.accreditation },
      { label: "Core Stack", value: "n8n, Webhook Bus, Slack, Notion" },
    ],
    invariants: [
      "Expanded Oct 2026 to lead internal AI R&D and architecture across 50+ Vision 2030 social enterprises and national programs.",
      "Every automation ships with NDA-clean program runbooks and SLA escalation rules so non-technical teams can run it safely.",
    ],
    markdownLine:
      "AI Solutions & Workflow Architect at Arweqah Alreyadah (Saudi Vision 2030 & MoCX Programs, Riyadh, Remote, Dec 2025 - Present): expanded Oct 2026 to AI Solutions Architect & Internal AI R&D Lead across 50+ Vision 2030 social enterprises and national programs (n8n, Webhook Bus, Slack, Notion, LLM APIs, NDA-clean runbooks).",
    sourceProofLabel: "Systems spec (/llms-full.txt)",
    sourceProofUrl: ENGINE_BAY_PROOFS.fullSystemsSpec,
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
    surfaceBlurb:
      "17,275 LOC Rust/Python agent runtime sealed by 5 deterministic release gates.",
    sheetTitle: "Auto-Forge & Sovereign Agent OS",
    sheetSummary:
      `Production agent orchestration runtime uniting 17,275 LOC of Rust and Python with Claude Code, MCP servers, isolated Git worktrees, secret fences, dual-family diff critics, and a 5-gate verification harness (${FORGE_GATE_SUMMARY}).`,
    problemExposure:
      "Autonomous coding agents break production when they edit main directly, leak environment keys into diffs, or rely on the same model family to grade its own math and security changes.",
    productionOutcome:
      `Forces every patch through 5 explicit gates (${FORGE_GATE_SUMMARY}). Breaches quarantine off main automatically, keeping production deployments reproducible and clean.`,
    schematic: {
      title: "Forge Partition: Worktree -> Secret & Test -> Cross-Critic -> Twin Gate -> main",
      nodes: [
        "01 Worktree + Fence",
        "02-03 Test Suite",
        "04-05 Critic + Twin",
        "Sealed main Commit",
      ],
      boundary:
        "Invariant: A recorded statement doesn't itself authorize execution. Failed gates quarantine off main.",
      variant: "branch",
    },
    specs: [
      { label: "Core Runtime", value: `${FORGE_VERIFIED_METRICS.rustLoc.toLocaleString("en-US")} LOC Rust + Python` },
      { label: "Agent Stack", value: "Claude Code, MCP Servers" },
      { label: "Release Gates", value: `${FORGE_VERIFIED_METRICS.twinGates} deterministic gates` },
      { label: "Isolation", value: "Git Worktree + Dual-LLM DMZ" },
    ],
    invariants: [
      "A recorded statement doesn't itself authorize execution.",
      "Unverified patches stay quarantined in detached worktrees and never touch main without all 5 gates passing.",
    ],
    markdownLine:
      `17,275 LOC Rust + Python runtime uniting Claude Code, MCP servers, isolated Git worktrees, secret fences, dual-family diff critics, and 5 deterministic release gates (${FORGE_GATE_SUMMARY}).`,
    sourceProofLabel: "Systems spec (/llms-full.txt)",
    sourceProofUrl: ENGINE_BAY_PROOFS.fullSystemsSpec,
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
    surfaceBlurb:
      "Order imbalance, Stoikov microprice, VPIN vetoes, and purged calibration.",
    indexBadge: "51 DNA profiles",
    sheetTitle: "Adaptive Market Microstructure & Asset-DNA",
    sheetSummary:
      "Multi-horizon liquidity and flow-toxicity engine combining 7-timeframe alignment (1m..1wk), Volume-Profile HVN/LVN pockets, Order-Book Imbalance, Avellaneda-Stoikov Microprice, VPIN flow toxicity, and Hawkes intensity with purged walk-forward Bayesian calibration.",
    problemExposure:
      "Static indicator stacks overfit thin-liquidity regimes and fire entries directly into toxic order-flow sweeps where adverse selection wipes out expected edge.",
    productionOutcome:
      "Evaluates 15,000 L2 ticks and 65,040 bars across 51 Behavioral DNA profiles under a 60/40 purged walk-forward split, halting emissions whenever VPIN or Hawkes intensity breaches threshold.",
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
    sourceProofLabel: "Systems spec (/llms-full.txt)",
    sourceProofUrl: ENGINE_BAY_PROOFS.fullSystemsSpec,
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
    surfaceBlurb:
      "<9 MB Rust/Tauri bilingual Arabic-English voice engine, 21ms Win11 UIA password refusal.",
    indexBadge: "<9 MB · 21ms UIA",
    sheetTitle: "AmirFlow Bilingual Voice Capsule",
    sheetSummary:
      "Sub-9 MB native Rust and Tauri v2 bilingual Arabic-English desktop voice engine pairing 10ms forced acoustic alignment with 21ms headless Windows 11 UIA injection and hardware password-field refusal.",
    problemExposure:
      "Bilingual engineers dictation-switching between Egyptian Arabic and English code terms get phonetic garbling, bloated Electron shells, and blind clipboard pastes that risk dumping text straight into password prompts.",
    productionOutcome:
      "Ships as a 3.5 MB installer (4.1 MB portable, <9 MB cap, 33 MB idle RAM, 31/31 Rust tests) restoring exact Latin terms inside RTL text while refusing writes in 21ms whenever Windows 11 UIA flags IsPassword=true.",
    schematic: {
      title: "AmirFlow Partition: 16 kHz Audio -> 10ms Aligner -> IsPassword Veto -> UIA Inject",
      nodes: [
        "Raw Bilingual Audio",
        "10ms Cohere Align",
        "IsPassword=true Veto",
        "21ms UIA Inject",
      ],
      boundary:
        "Refusal: Hardware password-field check blocks buffer injection whenever Windows 11 UIA reports IsPassword=true.",
      variant: "pipeline",
    },
    specs: [
      { label: "Footprint", value: `${AMIRFLOW_METRICS.installerMb} MB / ${AMIRFLOW_METRICS.portableMb} MB (<${AMIRFLOW_METRICS.footprintCapMb} MB)` },
      { label: "Idle RAM", value: `${AMIRFLOW_METRICS.idleRamMb} MB` },
      { label: "Alignment / UIA", value: `${AMIRFLOW_METRICS.alignmentMs}ms / ${AMIRFLOW_METRICS.uiaProbeMs}ms` },
      { label: "Rust Suite", value: `${AMIRFLOW_METRICS.rustTestsPassed}/${AMIRFLOW_METRICS.rustTestsTotal} pass` },
    ],
    invariants: [
      "10ms forced alignment restores Latin engineering terms inside Egyptian Arabic RTL flow.",
      "21ms headless Windows 11 UIA guard blocks writes on IsPassword=true fields with zero mouse hijacking.",
    ],
    markdownLine:
      "<9 MB native Rust/Tauri bilingual Arabic-English voice engine (3.5 MB installer, 33 MB RAM, 31/31 Rust tests) with 10ms forced alignment and 21ms Win11 UIA password-field refusal.",
    sourceProofLabel: "Systems spec (/llms-full.txt)",
    sourceProofUrl: ENGINE_BAY_PROOFS.fullSystemsSpec,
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
    surfaceBlurb:
      "Catches spoofed gateways via signature and tool-wire probes.",
    indexBadge: "282 probes",
    sheetTitle: "API-Forensics & Multi-Pool Router",
    sheetSummary:
      "Six-probe cryptographic verifier and multi-pool router executing 282 probes across 35 fingerprints, checking thinking.signature mutations (HTTP 400 expected), internal DSML wire leaks, and max_tokens=5 billing clamps.",
    problemExposure:
      "Third-party LLM relays quietly downgrade models, strip reasoning signatures, leak internal tool-call XML tags, or over-bill truncated outputs behind green 'Say hello' health checks.",
    productionOutcome:
      "Runs 282 tamper probes across 35 fingerprints, quarantining any route that returns HTTP 200 on a mutated signature byte, leaks wire delimiters, or fails max_tokens=5 clamping.",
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
    sourceProofLabel: "Systems spec (/llms-full.txt)",
    sourceProofUrl: ENGINE_BAY_PROOFS.fullSystemsSpec,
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
    surfaceBlurb:
      "Frame-locked 60fps render pipeline with HarfBuzz Arabic shaping and edit-diff voice memory.",
    indexBadge: "60fps engine",
    sheetTitle: "Motion & Voice-Diff Studio",
    sheetSummary:
      "Frame-locked 60fps render pipeline combining optical-flow dissection, Playwright frame seeking, 48kHz procedural stereo foley, HarfBuzz Arabic shaping, and edit-diff voice memory distilled from real founder rewrites.",
    problemExposure:
      "Generic video pipelines stutter at 30fps, break cursive Arabic glyphs when animating letter widths, and drift into robotic phrasing that ignores how the founder actually edits drafts.",
    productionOutcome:
      "Renders frame-locked 60fps assets with HarfBuzz Arabic contour geometry, 48kHz procedural audio, 153 voice rules mined from 66 edit diffs, and 178 visual rules across 150 design audits.",
    schematic: {
      title: "Studio Loop: HarfBuzz & Edit Diffs -> 60fps Seeker -> Critic Memory -> 48kHz Render",
      nodes: [
        "OpenCV & HarfBuzz",
        "60fps GSAP Seeker",
        "153 / 178 Critics",
        "48kHz Stereo Render",
      ],
      boundary:
        "Refusal: Blocks robotic phrasing and clipped Arabic frames using rules mined from real edit diffs.",
      variant: "loop",
    },
    specs: [
      { label: "Motion Engine", value: `${STUDIO_VERIFIED_METRICS.fps}fps GSAP + Playwright` },
      { label: "Audio Render", value: `${STUDIO_VERIFIED_METRICS.audioKhz}kHz procedural foley` },
      { label: "Voice Memory", value: `${STUDIO_VERIFIED_METRICS.voiceRules} rules / ${STUDIO_VERIFIED_METRICS.humanDiffs} edit diffs` },
      { label: "Visual Memory", value: `${STUDIO_VERIFIED_METRICS.visualRules} rules / ${STUDIO_VERIFIED_METRICS.designAudits} audits` },
    ],
    invariants: [
      "Frame-locked seeking and HarfBuzz Arabic shaping render cursive contours cleanly with zero broken joins.",
      "Compounding memory distills 153 voice rules from 66 founder edit diffs and 178 visual rules across 150 audits.",
    ],
    markdownLine:
      "Frame-locked 60fps render pipeline with HarfBuzz Arabic shaping, optical-flow dissection, 48kHz procedural foley, and edit-diff voice memory (153 voice rules from 66 edit diffs, 178 visual rules across 150 audits).",
    sourceProofLabel: "Systems spec (/llms-full.txt)",
    sourceProofUrl: ENGINE_BAY_PROOFS.fullSystemsSpec,
    schemaCategory: "MultimediaApplication",
    operatingSystem: "Linux",
  },
] as const;

export const BENTO_SYSTEMS = SYSTEMS_REGISTRY.filter((s) => s.placement === "bento");
export const INDEX_SYSTEMS = SYSTEMS_REGISTRY.filter((s) => s.placement === "index");

export const SYSTEM_BY_ID: Record<SystemId, SystemEntry> = Object.fromEntries(
  SYSTEMS_REGISTRY.map((entry) => [entry.id, entry]),
) as Record<SystemId, SystemEntry>;
