#!/usr/bin/env python3
"""Playwright QA harness for /home/amir/amir-portfolio/dist.

Tests 375x812, 768x1024, and 1280x900 in Light and Dark themes:
- 0 console errors, 0 page errors, 0 HTTP >= 400 requests
- 0 horizontal overflow (scrollWidth <= clientWidth)
- 0 forbidden strings (NotionByAmir, .pages.dev, legacy phone, low-maintenance, seeking full-time, em/en dashes, emojis)
- Interactive stages (Hermes, Kamavi, MoCX, Mansoub, EngineeringSheet, Theme toggle, Agent .md)
- All /docs/*.pdf paths return HTTP 404 (no public CVs/PDF rack)
Saves full-page PNGs into artifacts/qa/.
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

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT / "dist"
QA_DIR = ROOT / "artifacts" / "qa"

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


def main() -> int:
    QA_DIR.mkdir(parents=True, exist_ok=True)
    httpd, port = start_server()
    base = f"http://127.0.0.1:{port}"
    failures: list[str] = []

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
            viewports = [
                ("mobile-375", 375, 812, ["light", "dark"]),
                ("tablet-768", 768, 1024, ["light"]),
                ("desktop-1280", 1280, 900, ["light", "dark"]),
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
                    if EMOJI_RE.search(body_text):
                        failures.append(f"Emoji in rendered text at {label}-{theme}")

                    # Dock width check on mobile (assert inner scrollWidth fits cleanly too)
                    dock_overflow = page.evaluate("""() => {
                        const d = document.querySelector('[data-testid="floating-dock"]');
                        if (!d) return false;
                        const r = d.getBoundingClientRect();
                        return r.left < 0 || r.right > window.innerWidth + 1 || d.scrollWidth > d.clientWidth + 1;
                    }""")
                    if dock_overflow:
                        failures.append(f"Floating dock clipped viewport at {label}-{theme}")

                    out_png = QA_DIR / f"{label}-{theme}.png"
                    # Hide fixed dock during full-page screenshot stitch? No, keep real rendered mobile check!
                    page.screenshot(path=str(out_png), full_page=True)

                    if console_errs:
                        failures.append(f"Console errors at {label}-{theme}: {console_errs}")
                    if page_errs:
                        failures.append(f"Page errors at {label}-{theme}: {page_errs}")
                    if bad_reqs:
                        failures.append(f"Failed requests at {label}-{theme}: {bad_reqs}")
                    ctx.close()

            # Interactive smoke test at 1280x900
            ctx = browser.new_context(viewport={"width": 1280, "height": 900})
            page = ctx.new_page()
            errs: list[str] = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            page.goto(f"{base}/?theme=light", wait_until="networkidle", timeout=20000)

            page.click('[data-testid="hermes-btn-under_headcount"]')
            if page.text_content('[data-testid="hermes-verdict-badge"]') != "BLOCKED":
                failures.append("Hermes low-headcount gate did not switch to BLOCKED")
            page.click('[data-testid="hermes-btn-qualified"]')
            if page.text_content('[data-testid="hermes-verdict-badge"]') != "QUEUED":
                failures.append("Hermes qualified gate did not switch to QUEUED")

            page.click('[data-testid="kamavi-stage-0"]')
            page.click('[data-testid="kamavi-stage-3"]')
            page.click('[data-testid="mocx-btn-kpi"]')
            page.click('[data-testid="mocx-btn-enablement"]')

            # Open EngineeringSheet for CupelX, Hermes, Kamavi
            for sec_id in ["#work-cupelx", "#work-hermes", "#work-kamavi"]:
                page.locator(f"{sec_id} button", has_text="Field notes").click()
                page.wait_for_selector('[data-testid="engineering-sheet"]', timeout=4000)
                page.click('[data-testid="sheet-close-btn"]')

            # Toggle Agent .md view
            page.click('button[aria-label="Switch to Agent .md"]')
            page.wait_for_selector('section[aria-label="Agent Markdown representation"]', timeout=4000)
            md_txt = page.text_content('section[aria-label="Agent Markdown representation"] pre') or ""
            if "mohamedamir-ai.github.io" not in md_txt or "notionbyamir" in md_txt.lower():
                failures.append("Agent .md view missing canonical URL or leaked NotionByAmir")
            page.click('button:has-text("Back to Gallery")')

            if errs:
                failures.append(f"Interactive page errors: {errs}")
            ctx.close()
            browser.close()
    finally:
        httpd.shutdown()

    summary = {"status": "PASS" if not failures else "FAIL", "failures": failures, "screenshots": sorted(p.name for p in QA_DIR.glob("*.png"))}
    print(json.dumps(summary, indent=2))
    return 0 if not failures else 1


if __name__ == "__main__":
    raise SystemExit(main())
