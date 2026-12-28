#!/usr/bin/env python3
"""Playwright QA harness for /home/amir/amir-portfolio/dist.

Sensor 1: Zoomed 2x DPR pixel proof for the single-contour "بيان" Arabic kashida
          across 0%, 50%, and 100% stretch in Light & Dark modes, checking full
          horizontal continuity (0 air gaps) and flat collinear top/bottom edges
          across BOTH seam transition zones (max deviation <= 1 px, max step <= 1 px).
Sensor 2: Full interactive state-delta & accessibility walk across all 6 Bento cards
          (including all 5 Auto-Forge gates), all 6 Field notes drawers, all 4 SystemsIndex
          rows, بيان slider/presets, Agent Markdown/WebMCP tabs, Ctrl+K Palette, and theme toggle.
Sensor 3: Multi-viewport layout/hygiene audit at 375x812, 768x1024, 1280x900, and 1440x900
          in Light and Dark themes (0 overflow, unclipped dock, 0 console/page/CSP/HTTP errors).
"""

from __future__ import annotations

import functools
import http.server
import json
import re
import socketserver
import threading
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT / "dist"
QA_DIR = ROOT / "artifacts" / "qa"
BAYAN_DIR = Path("/tmp/portfolio_qa_bayan")

EMOJI_RE = re.compile(
    "["
    "\U0001F300-\U0001F5FF"
    "\U0001F600-\U0001F64F"
    "\U0001F680-\U0001F6FF"
    "\U0001F700-\U0001FAFF"
    "\U00002600-\U000027BF"
    "\U0000FE0F"
    "\U000020E3"
    "]"
)

FORBIDDEN_TEXT = [
    "notionbyamir",
    ".pages.dev",
    "100 560 5299",
    "1005605299",
    "155 622 8801",
    "1556228801",
    "/docs/",
    "low-maintenance",
    "low maintenance",
    "seeking full-time",
    "endto--end",
    "endto",
    "watchmaker foley",
    "117,000 egp",
    "117,600 egp",
    "54-regulatory",
    "python fraction checks",
    "mena pharma distributor",
    "directory harvesting",
    "make.com",
    "custom claude skills",
    "three small studies",
    "wispr",
]

PDF_FILES = [
    "Mohamed_Amir_ElMetwally_Systems_Proof_Dossier.pdf",
    "Mohamed_Amir_ElMetwally_AI_Agent_Engineer_CV.pdf",
    "Mohamed_Amir_ElMetwally_GTM_Engineer_CV.pdf",
    "Mohamed_Amir_ElMetwally_Founders_Associate_AI_CV.pdf",
]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args) -> None:  # noqa: A002
        pass


def start_server() -> tuple[socketserver.TCPServer, int]:
    handler = functools.partial(QuietHandler, directory=str(DIST_DIR))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def analyze_bayan_seam(png_path: Path, geom: dict, theme: str) -> dict:
    """Measure per-column [y_top, y_bottom] ink bounds across the entire flat kashida span
    INCLUDING left and right transition seams (inset slightly inward from curving tooth walls).
    """
    img = np.asarray(Image.open(png_path).convert("RGB"), dtype=np.float32)
    h, w, _ = img.shape
    luma = 0.2126 * img[:, :, 0] + 0.7152 * img[:, :, 1] + 0.0722 * img[:, :, 2]

    if theme == "light":
        # Light surface (#fff) with dark ink (#121316)
        ink_mask = luma < 140
    else:
        # Dark surface (#111215) with light ink (#f4f4f6)
        ink_mask = luma > 130

    vb_w = float(geom["vbW"])
    vb_h = float(geom["vbH"])
    flat_left = float(geom["flatLeft"])
    flat_right = float(geom["flatRight"])
    y_top_svg = float(geom["yTop"])
    y_bot_svg = float(geom["yBottom"])

    # SVG uses uniform preserveAspectRatio="xMidYMid meet"
    scale = min(w / vb_w, h / vb_h)
    pad_x = (w - vb_w * scale) / 2.0
    pad_y = (h - vb_h * scale) / 2.0

    # Cover the ENTIRE flat bridge including both left/right seam joins up to tooth tangent points
    # Inset by 1 font unit (~0.17 px at 2x DPR) so we strictly measure inside the flat domain [1253, 1314+dx]
    x_start = int(np.ceil(pad_x + (flat_left + 2) * scale))
    x_end = int(np.floor(pad_x + (flat_right - 2) * scale))
    y_band_top = max(0, int(np.floor(pad_y + (y_top_svg - 80) * scale)))
    y_band_bot = min(h - 1, int(np.ceil(pad_y + (y_bot_svg + 80) * scale)))

    top_ys: list[int] = []
    bot_ys: list[int] = []
    gap_cols = 0

    for x in range(max(0, x_start), min(w, x_end + 1)):
        col = ink_mask[y_band_top : y_band_bot + 1, x]
        ys = np.nonzero(col)[0]
        if ys.size == 0:
            gap_cols += 1
        else:
            top_ys.append(int(y_band_top + ys[0]))
            bot_ys.append(int(y_band_top + ys[-1]))

    if not top_ys:
        return {
            "ok": False,
            "reason": "no_ink_detected",
            "x_range": [x_start, x_end],
            "gap_cols": gap_cols,
        }

    top_arr = np.asarray(top_ys)
    bot_arr = np.asarray(bot_ys)
    med_top = float(np.median(top_arr))
    med_bot = float(np.median(bot_arr))
    max_top_dev = float(np.max(np.abs(top_arr - med_top)))
    max_bot_dev = float(np.max(np.abs(bot_arr - med_bot)))
    max_top_step = float(np.max(np.abs(np.diff(top_arr)))) if top_arr.size > 1 else 0.0
    max_bot_step = float(np.max(np.abs(np.diff(bot_arr)))) if bot_arr.size > 1 else 0.0

    ok = (
        gap_cols == 0
        and max_top_dev <= 1.0
        and max_bot_dev <= 1.0
        and max_top_step <= 1.0
        and max_bot_step <= 1.0
    )

    return {
        "ok": ok,
        "theme": theme,
        "stretchPct": geom["stretchPct"],
        "cols_checked": int(top_arr.size),
        "x_range_px": [x_start, x_end],
        "gap_cols": gap_cols,
        "median_top_px": med_top,
        "median_bot_px": med_bot,
        "max_top_dev_px": max_top_dev,
        "max_bot_dev_px": max_bot_dev,
        "max_top_step_px": max_top_step,
        "max_bot_step_px": max_bot_step,
    }


def main() -> int:
    QA_DIR.mkdir(parents=True, exist_ok=True)
    BAYAN_DIR.mkdir(parents=True, exist_ok=True)
    httpd, port = start_server()
    base = f"http://127.0.0.1:{port}"
    failures: list[str] = []
    bayan_proofs: list[dict] = []

    try:
        # Confirm public PDF rack is removed (HTTP 404)
        for pdf in PDF_FILES:
            url = f"{base}/docs/{pdf}"
            req = urllib.request.Request(url, method="HEAD")
            try:
                with urllib.request.urlopen(req, timeout=5) as resp:
                    failures.append(f"PDF should be 404 but returned HTTP {resp.status}: {pdf}")
            except urllib.error.HTTPError as e:
                if e.code != 404:
                    failures.append(f"PDF expected 404 but returned HTTP {e.code}: {pdf}")

        with sync_playwright() as p:
            browser = p.chromium.launch()

            # Sensor 3: Multi-viewport layout & hygiene audit
            viewports = [
                ("mobile-375", 375, 812, ["light", "dark"]),
                ("tablet-768", 768, 1024, ["light"]),
                ("desktop-1280", 1280, 900, ["light", "dark"]),
                ("desktop-1440", 1440, 900, ["light", "dark"]),
            ]

            for label, w, h, themes in viewports:
                for theme in themes:
                    ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
                    page = ctx.new_page()
                    console_errs: list[str] = []
                    page_errs: list[str] = []
                    bad_reqs: list[str] = []

                    page.on("console", lambda m: console_errs.append(m.text) if m.type == "error" else None)
                    page.on("pageerror", lambda e: page_errs.append(str(e)))
                    page.on("response", lambda r: bad_reqs.append(f"{r.status} {r.url}") if r.status >= 400 else None)

                    page.goto(f"{base}/?theme={theme}", wait_until="networkidle", timeout=20000)
                    page.wait_for_timeout(450)

                    overflow = page.evaluate("() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })")
                    if overflow["sw"] > overflow["cw"]:
                        failures.append(f"Horizontal overflow at {label}-{theme}: scrollWidth={overflow['sw']} > clientWidth={overflow['cw']}")

                    body_text = page.evaluate("() => document.body.innerText")
                    low = body_text.lower()
                    for tok in FORBIDDEN_TEXT:
                        if tok in low:
                            failures.append(f"Forbidden string '{tok}' in rendered text at {label}-{theme}")
                    if "\u2014" in body_text or "\u2013" in body_text:
                        failures.append(f"Em/en-dash in rendered text at {label}-{theme}")
                    if "\u0640" in body_text:
                        failures.append(f"U+0640 tatweel in rendered text at {label}-{theme}")
                    if EMOJI_RE.search(body_text):
                        failures.append(f"Emoji in rendered text at {label}-{theme}")

                    dock_overflow = page.evaluate("""() => {
                        const d = document.querySelector('[data-testid="floating-dock"]');
                        if (!d) return false;
                        const r = d.getBoundingClientRect();
                        return r.left < 0 || r.right > window.innerWidth + 1 || d.scrollWidth > d.clientWidth + 1;
                    }""")
                    if dock_overflow:
                        failures.append(f"Floating dock clipped viewport at {label}-{theme}")

                    out_png = QA_DIR / f"{label}-{theme}.png"
                    page.screenshot(path=str(out_png), full_page=True)

                    if console_errs:
                        failures.append(f"Console errors at {label}-{theme}: {console_errs}")
                    if page_errs:
                        failures.append(f"Page errors at {label}-{theme}: {page_errs}")
                    if bad_reqs:
                        failures.append(f"Failed requests at {label}-{theme}: {bad_reqs}")
                    ctx.close()

            # Sensor 1: Zoomed 2x DPR "بيان" seam-zone flatness & continuity gate
            for theme in ["light", "dark"]:
                ctx = browser.new_context(viewport={"width": 1280, "height": 900}, device_scale_factor=2)
                page = ctx.new_page()
                page.goto(f"{base}/?theme={theme}", wait_until="networkidle", timeout=20000)
                page.locator("#primitives").scroll_into_view_if_needed()
                page.wait_for_timeout(300)

                canvas_count = page.locator("#primitives canvas").count()
                if canvas_count != 0:
                    failures.append(f"Expected 0 <canvas> in #primitives ({theme}), found {canvas_count}")
                path_count = page.locator('[data-testid="kashida-svg"] path').count()
                if path_count != 1:
                    failures.append(f"Expected 1 <path> inside kashida-svg ({theme}), found {path_count}")
                aria_lbl = page.locator('[data-testid="kashida-svg"]').get_attribute("aria-label")
                if aria_lbl != "بيان":
                    failures.append(f"Expected kashida-svg aria-label='بيان', got {aria_lbl!r}")

                for pct in [0, 50, 100]:
                    page.click(f'[data-testid="kashida-preset-{pct}"]')
                    # Wait for spring animation to settle completely
                    page.wait_for_timeout(750)
                    svg_el = page.locator('[data-testid="kashida-svg"]')
                    geom = page.evaluate("""() => {
                        const s = document.querySelector('[data-testid="kashida-svg"]');
                        return {
                            stretchPct: Number(s.dataset.stretchPct),
                            vbW: Number(s.dataset.vbW),
                            vbH: Number(s.dataset.vbH),
                            flatLeft: Number(s.dataset.flatLeft),
                            flatRight: Number(s.dataset.flatRight),
                            yTop: Number(s.dataset.yTop),
                            yBottom: Number(s.dataset.yBottom),
                            dxPx: Number(s.dataset.stretchDxPx),
                        };
                    }""")
                    crop_path = BAYAN_DIR / f"bayan-{theme}-{pct}.png"
                    svg_el.screenshot(path=str(crop_path))
                    proof = analyze_bayan_seam(crop_path, geom, theme)
                    bayan_proofs.append(proof)
                    if not proof["ok"]:
                        failures.append(f"Bayan seam check failed ({theme}, {pct}%): {proof}")

                ctx.close()

            # Sensor 2: Full interactive state-delta & accessibility walk (1280x900)
            ctx = browser.new_context(viewport={"width": 1280, "height": 900})
            page = ctx.new_page()
            ix_console_errs: list[str] = []
            ix_page_errs: list[str] = []
            page.on("console", lambda m: ix_console_errs.append(m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: ix_page_errs.append(str(e)))
            page.goto(f"{base}/?theme=light", wait_until="networkidle", timeout=20000)

            # CupelX packet switch & 3-stage sweep delta (wait for critically-damped odometer settle)
            cupel_freight = page.text_content('[data-testid="cupelx-stage-net"]') or ""
            page.click('[data-testid="cupelx-stage-0"]')
            page.wait_for_function(
                "() => document.querySelector('[data-testid=\"cupelx-stage-net\"]')?.textContent === '$8,450.00'",
                timeout=4000,
            )
            cupel_raw = page.text_content('[data-testid="cupelx-stage-net"]') or ""
            page.click('[data-testid="cupelx-stage-1"]')
            page.wait_for_function(
                "() => document.querySelector('[data-testid=\"cupelx-stage-net\"]')?.textContent === '$8,110.00'",
                timeout=4000,
            )
            cupel_g1 = page.text_content('[data-testid="cupelx-stage-net"]') or ""
            page.click('[data-testid="cupelx-stage-2"]')
            page.wait_for_function(
                "() => document.querySelector('[data-testid=\"cupelx-stage-net\"]')?.textContent === '$7,548.00'",
                timeout=4000,
            )
            page.click('[data-testid="cupelx-track-pharma"]')
            page.wait_for_function(
                "() => document.querySelector('[data-testid=\"cupelx-stage-net\"]')?.textContent === '$0.00'",
                timeout=4000,
            )
            cupel_pharma = page.text_content('[data-testid="cupelx-stage-net"]') or ""
            if not (cupel_freight == "$7,548.00" and cupel_raw == "$8,450.00" and cupel_g1 == "$8,110.00" and cupel_pharma == "$0.00"):
                failures.append(f"CupelX state delta failed: freight={cupel_freight}, raw={cupel_raw}, g1={cupel_g1}, pharma={cupel_pharma}")
            page.click('[data-testid="cupelx-track-freight"]')

            # Mansoub vernier preset delta
            debt_before = page.text_content('[data-testid="mansoub-fy30-debt"]') or ""
            page.click('[data-testid="mansoub-preset-severe"]')
            page.wait_for_timeout(500)
            debt_after = page.text_content('[data-testid="mansoub-fy30-debt"]') or ""
            if debt_before == debt_after:
                failures.append(f"Mansoub debt did not update: {debt_before} -> {debt_after}")

            # Hermes OpSec & exact pegged SAR math delta
            scope_ok = page.text_content('[data-testid="hermes-scope-readout"]') or ""
            if "$1,500" not in scope_ok or "5,625 SAR" not in scope_ok:
                failures.append(f"Hermes USD/SAR scope mismatch: {scope_ok}")
            page.click('[data-testid="hermes-btn-under_headcount"]')
            if page.text_content('[data-testid="hermes-verdict-badge"]') != "BLOCKED":
                failures.append("Hermes low-headcount gate did not switch to BLOCKED")
            page.click('[data-testid="hermes-btn-out_of_icp"]')
            if page.text_content('[data-testid="hermes-verdict-badge"]') != "BLOCKED":
                failures.append("Hermes out-of-icp gate did not switch to BLOCKED")
            page.click('[data-testid="hermes-btn-qualified"]')
            if page.text_content('[data-testid="hermes-verdict-badge"]') != "QUEUED":
                failures.append("Hermes qualified gate did not switch to QUEUED")

            # Kamavi 4-step tabs & clear metrics
            kamavi_text = page.text_content('#work-kamavi') or ""
            for req_tok in ["Provisioning", "30s", "Manual Steps", "14 -> 1", "Handoff Errors", "-50%+"]:
                if req_tok not in kamavi_text:
                    failures.append(f"Kamavi missing metric token {req_tok!r}")
            for s in [0, 1, 2, 3]:
                page.click(f'[data-testid="kamavi-stage-{s}"]')

            # Arweqah views & node 02 check
            mocx_sla = page.text_content('#work-mocx') or ""
            if "n8n / Webhook Bus" not in mocx_sla:
                failures.append("Arweqah node 02 missing 'n8n / Webhook Bus'")
            page.click('[data-testid="mocx-btn-kpi"]')
            page.click('[data-testid="mocx-btn-enablement"]')
            page.click('[data-testid="mocx-btn-sla"]')

            # Auto-Forge 5/5 gates + breach quarantine delta
            forge_badge = page.text_content('[data-testid="forge-gate-badge"]') or ""
            if "5 GATES" not in forge_badge or "5/5" not in forge_badge:
                failures.append(f"Auto-Forge badge mismatch: {forge_badge}")
            gate_ids = ["worktree", "secret_fence", "test_suite", "cross_critic", "twin_gate"]
            seen_details: set[str] = set()
            for gid in gate_ids:
                page.click(f'[data-testid="forge-gate-{gid}"]')
                seen_details.add(page.text_content('[data-testid="forge-gate-detail"]') or "")
            if len(seen_details) != 5:
                failures.append(f"Expected 5 distinct Auto-Forge gate detail panels, got {len(seen_details)}")
            page.click('[data-testid="forge-toggle"]')
            if page.text_content('[data-testid="forge-status"]') != "Quarantined":
                failures.append("Auto-Forge did not switch to Quarantined on breach toggle")
            if "3/5" not in (page.text_content('[data-testid="forge-gate-badge"]') or ""):
                failures.append("Auto-Forge badge did not drop to 3/5 on breach toggle")

            # All 6 Bento Field notes drawers
            for sec_id in ["#work-cupelx", "#work-mansoub", "#work-hermes", "#work-kamavi", "#work-mocx", "#work-forge"]:
                page.locator(f"{sec_id} button", has_text="Field notes").click()
                page.wait_for_selector('[data-testid="engineering-sheet"]', timeout=4000)
                sheet_txt = page.text_content('[data-testid="engineering-sheet"]') or ""
                for marker in ["01 / Problem & Exposure", "02 / Bespoke Vector Topology", "03 / Deterministic Guardrails", "04 / Measured Production Outcome"]:
                    if marker not in sheet_txt:
                        failures.append(f"Drawer for {sec_id} missing dossier section {marker!r}")
                page.click('[data-testid="sheet-close-btn"]')

            # All 4 SystemsIndex rows
            for idx_id in ["quant", "amirflow", "forensics", "studio"]:
                page.click(f'[data-testid="index-row-{idx_id}"]')
                page.wait_for_selector('[data-testid="engineering-sheet"]', timeout=4000)
                page.click('[data-testid="sheet-close-btn"]')

            # Agent-Native Markdown & WebMCP primitive interactions
            page.click('[data-testid="agent-tab-llms"]')
            page.click('[data-testid="agent-tab-md"]')
            page.click('[data-testid="agent-tab-webmcp"]')
            page.click('[data-testid="webmcp-run-sample"]')
            sample_out = page.text_content('[data-testid="webmcp-sample-output"]') or ""
            if "7548" not in sample_out:
                failures.append(f"WebMCP sample tool did not return CupelX net 7548: {sample_out}")

            # Open full Agent .md view via hero CTA and return
            page.click('[data-testid="hero-agent-md"]')
            page.wait_for_selector('section[aria-label="Agent Markdown representation"]', timeout=4000)
            md_txt = page.text_content('section[aria-label="Agent Markdown representation"] pre') or ""
            if "mohamedamir-ai.github.io" not in md_txt or "notionbyamir" in md_txt.lower():
                failures.append("Agent .md view missing canonical URL or leaked NotionByAmir")
            page.click('button:has-text("Back to Gallery")')

            # Ctrl+K Command Palette
            page.keyboard.press("Control+k")
            page.wait_for_selector('[data-testid="command-palette"]', timeout=4000)
            page.keyboard.type("Kashida")
            pal_txt = page.text_content('[data-testid="command-palette"]') or ""
            if "Engineering Primitives" not in pal_txt or "Foley" in pal_txt:
                failures.append(f"Command palette mismatch: {pal_txt}")
            page.keyboard.press("Escape")

            # Theme toggle button check
            theme_before = page.get_attribute("html", "data-theme")
            page.click('button[aria-label="Switch to Dark mode"]')
            theme_after = page.get_attribute("html", "data-theme")
            if theme_before == theme_after or theme_after != "dark":
                failures.append(f"Theme toggle failed: {theme_before} -> {theme_after}")

            if ix_console_errs:
                failures.append(f"Interactive console errors: {ix_console_errs}")
            if ix_page_errs:
                failures.append(f"Interactive page errors: {ix_page_errs}")
            ctx.close()
            browser.close()
    finally:
        httpd.shutdown()

    summary = {
        "status": "PASS" if not failures else "FAIL",
        "failures": failures,
        "bayan_seam_proof": bayan_proofs,
        "screenshots": sorted(p.name for p in QA_DIR.glob("*.png")),
        "bayan_crops": sorted(p.name for p in BAYAN_DIR.glob("*.png")),
    }
    print(json.dumps(summary, indent=2))
    return 0 if not failures else 1


if __name__ == "__main__":
    raise SystemExit(main())
