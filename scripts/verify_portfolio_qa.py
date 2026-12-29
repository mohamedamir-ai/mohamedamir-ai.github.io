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
import subprocess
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
CUPELX_DIR = Path("/tmp/portfolio_qa_cupelx")
DOCK_DIR = Path("/tmp/portfolio_qa_dock")

MAX_MP4_BYTES = 768_000
MAX_POSTER_BYTES = 25_600

MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".ico": "image/x-icon",
    ".webp": "image/webp",
    ".mp4": "video/mp4",
    ".woff2": "font/woff2",
    ".txt": "text/plain; charset=utf-8",
    ".md": "text/markdown; charset=utf-8",
    ".xml": "application/xml; charset=utf-8",
}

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
    "dynamics 365",
    "business central",
    "8-gate",
    "8 gate",
    "accept: text/markdown",
    "markdownnegotiation",
    "edge-negotiated",
    "edge markdown",
    "github.com/",
]

CANONICAL_LOCATION = "Cairo, Egypt (UTC+2) | GCC (Dubai / Riyadh) | EU & US Overlap"
CANONICAL_ERPS = ["Odoo", "SAP Business One", "Oracle NetSuite", "QuickBooks Online"]

PDF_FILES = [
    "Mohamed_Amir_ElMetwally_Systems_Proof_Dossier.pdf",
    "Mohamed_Amir_ElMetwally_AI_Agent_Engineer_CV.pdf",
    "Mohamed_Amir_ElMetwally_GTM_Engineer_CV.pdf",
    "Mohamed_Amir_ElMetwally_Founders_Associate_AI_CV.pdf",
]


def parse_global_headers() -> dict[str, str]:
    headers_path = DIST_DIR / "_headers"
    if not headers_path.exists():
        return {}
    out: dict[str, str] = {}
    in_global = False
    for raw_line in headers_path.read_text(encoding="utf-8").splitlines():
        if raw_line.strip() == "/*":
            in_global = True
            continue
        if raw_line and not raw_line[0].isspace():
            in_global = False
            continue
        if in_global and raw_line.strip() and ":" in raw_line:
            k, v = raw_line.split(":", 1)
            out[k.strip()] = v.strip()
    return out


class RangeStaticHandler(http.server.BaseHTTPRequestHandler):
    global_headers: dict[str, str] = {}

    def log_message(self, format: str, *args) -> None:  # noqa: A002
        pass

    def _resolve_file(self) -> Path | None:
        raw_path = self.path.split("?", 1)[0].split("#", 1)[0]
        if raw_path == "/":
            raw_path = "/index.html"
        rel = Path(urllib.request.url2pathname(raw_path).lstrip("/"))
        candidate = (DIST_DIR / rel).resolve()
        dist_root = DIST_DIR.resolve()
        if dist_root not in candidate.parents and candidate != dist_root:
            return None
        if not candidate.exists() or not candidate.is_file():
            return None
        return candidate

    def _serve(self, send_body: bool) -> None:
        target = self._resolve_file()
        if target is None:
            self.send_response(404)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Content-Length", "9")
            self.end_headers()
            if send_body:
                self.wfile.write(b"Not Found")
            return

        total = target.stat().st_size
        ext = target.suffix.lower()
        content_type = MIME_TYPES.get(ext, "application/octet-stream")
        range_hdr = self.headers.get("Range")

        start = 0
        end = total - 1
        status = 200
        if range_hdr and range_hdr.startswith("bytes="):
            spec = range_hdr[len("bytes=") :].split(",", 1)[0].strip()
            if "-" not in spec:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{total}")
                self.end_headers()
                return
            raw_start, raw_end = spec.split("-", 1)
            try:
                if not raw_start and raw_end:
                    suffix = int(raw_end)
                    if suffix <= 0:
                        raise ValueError("empty suffix")
                    start = max(0, total - suffix)
                    end = total - 1
                else:
                    start = int(raw_start) if raw_start else 0
                    end = min(total - 1, int(raw_end)) if raw_end else total - 1
            except ValueError:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{total}")
                self.end_headers()
                return
            if start < 0 or end < start or start >= total:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{total}")
                self.end_headers()
                return
            status = 206

        length = end - start + 1
        self.send_response(status)
        if ext == ".html":
            for hk, hv in self.global_headers.items():
                self.send_header(hk, hv)
        self.send_header("Content-Type", content_type)
        self.send_header("Accept-Ranges", "bytes")
        if status == 206:
            self.send_header("Content-Range", f"bytes {start}-{end}/{total}")
        self.send_header("Content-Length", str(length))
        self.end_headers()

        if send_body:
            with target.open("rb") as fh:
                fh.seek(start)
                remaining = length
                while remaining > 0:
                    chunk = fh.read(min(65536, remaining))
                    if not chunk:
                        break
                    try:
                        self.wfile.write(chunk)
                    except (BrokenPipeError, ConnectionResetError):
                        break
                    remaining -= len(chunk)

    def do_GET(self) -> None:  # noqa: N802
        self._serve(send_body=True)

    def do_HEAD(self) -> None:  # noqa: N802
        self._serve(send_body=False)


class ReusableThreadingServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def start_server() -> tuple[socketserver.ThreadingTCPServer, int]:
    RangeStaticHandler.global_headers = parse_global_headers()
    httpd = ReusableThreadingServer(("127.0.0.1", 0), RangeStaticHandler)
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
    CUPELX_DIR.mkdir(parents=True, exist_ok=True)
    DOCK_DIR.mkdir(parents=True, exist_ok=True)
    httpd, port = start_server()
    base = f"http://127.0.0.1:{port}"
    failures: list[str] = []
    bayan_proofs: list[dict] = []
    cupelx_media_proof: dict[str, object] = {}
    surface_luminance_proof: dict[str, dict[str, float]] = {}
    curl_execution_proof: list[dict[str, object]] = []
    theme_switch_proof: dict[str, object] = {}
    dock_top_fold_proof: dict[str, object] = {}

    try:
        # Confirm HTTP 206 byte-range serving for CupelX 60fps MP4 loop
        mp4_req = urllib.request.Request(
            f"{base}/media/cupelx-cinema-loop.mp4",
            headers={"Range": "bytes=0-1023"},
            method="GET",
        )
        with urllib.request.urlopen(mp4_req, timeout=5) as resp:
            mp4_body = resp.read()
            cr = resp.headers.get("Content-Range", "")
            ct = resp.headers.get("Content-Type", "")
            total_bytes = int(cr.rsplit("/", 1)[1]) if "/" in cr else -1
            cupelx_media_proof["mp4_range_status"] = resp.status
            cupelx_media_proof["mp4_content_type"] = ct
            cupelx_media_proof["mp4_content_range"] = cr
            cupelx_media_proof["mp4_total_bytes"] = total_bytes
            if resp.status != 206 or ct != "video/mp4" or not cr.startswith("bytes 0-1023/") or len(mp4_body) != 1024:
                failures.append(f"MP4 range 206 check failed: status={resp.status}, ct={ct}, cr={cr}, len={len(mp4_body)}")
            if total_bytes <= 0 or total_bytes > MAX_MP4_BYTES:
                failures.append(f"MP4 size out of bounds (<= {MAX_MP4_BYTES}): {total_bytes}")

        # Confirm HTTP 200 for CupelX WebP poster
        poster_req = urllib.request.Request(f"{base}/media/cupelx-cinema-poster.webp", method="HEAD")
        with urllib.request.urlopen(poster_req, timeout=5) as resp:
            pct = resp.headers.get("Content-Type", "")
            plen = int(resp.headers.get("Content-Length", "-1"))
            cupelx_media_proof["poster_status"] = resp.status
            cupelx_media_proof["poster_content_type"] = pct
            cupelx_media_proof["poster_bytes"] = plen
            if resp.status != 200 or pct != "image/webp" or plen <= 0 or plen > MAX_POSTER_BYTES:
                failures.append(f"Poster check failed: status={resp.status}, ct={pct}, len={plen}")

        # Confirm live production proof endpoints resolve cleanly (HTTP 200)
        for proof_url in ["https://cupelx.com/challenge", "https://cupelx.com/architecture"]:
            proof_req = urllib.request.Request(
                proof_url,
                headers={"User-Agent": "Mozilla/5.0 portfolio-qa"},
                method="GET",
            )
            try:
                with urllib.request.urlopen(proof_req, timeout=8) as resp:
                    if resp.status != 200:
                        failures.append(f"Live proof endpoint {proof_url} returned HTTP {resp.status}")
            except Exception as exc:  # noqa: BLE001
                failures.append(f"Live proof endpoint {proof_url} failed: {exc}")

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
                    seen_statuses: dict[str, int] = {}

                    page.on("console", lambda m: console_errs.append(m.text) if m.type == "error" else None)
                    page.on("pageerror", lambda e: page_errs.append(str(e)))

                    def _on_resp(r, _bad=bad_reqs, _seen=seen_statuses) -> None:
                        _seen[r.url] = r.status
                        if r.status >= 400:
                            _bad.append(f"{r.status} {r.url}")

                    page.on("response", _on_resp)

                    page.goto(f"{base}/?theme={theme}", wait_until="networkidle", timeout=20000)
                    page.wait_for_function(
                        "() => { const v = document.querySelector('[data-testid=\"cupelx-cinema-video\"]'); return Boolean(v && v.readyState >= 2 && v.videoWidth > 0); }",
                        timeout=10000,
                    )
                    page.wait_for_timeout(450)

                    poster_url = f"{base}/media/cupelx-cinema-poster.webp"
                    if seen_statuses.get(poster_url) != 200:
                        failures.append(f"Poster did not return HTTP 200 at {label}-{theme}: {seen_statuses.get(poster_url)}")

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

                    gh_links = page.evaluate("""() => {
                        return Array.from(document.querySelectorAll('a[href]'))
                            .map(a => a.getAttribute('href') || '')
                            .filter(h => h.toLowerCase().includes('github.com/'));
                    }""")
                    if gh_links:
                        failures.append(f"Outbound github.com/ links found at {label}-{theme}: {gh_links}")

                    dock_overflow = page.evaluate("""() => {
                        const d = document.querySelector('[data-testid="floating-dock"]');
                        if (!d) return false;
                        const r = d.getBoundingClientRect();
                        return r.left < 0 || r.right > window.innerWidth + 1 || d.scrollWidth > d.clientWidth + 1;
                    }""")
                    if dock_overflow:
                        failures.append(f"Floating dock clipped viewport at {label}-{theme}")

                    # Assert dock starts retracted on clean initial fold (scrollY=0) before any scrolling
                    top_fold_js = """() => {
                        const dock = document.querySelector('[data-testid="floating-dock"]');
                        if (!dock) return { ok: false, reason: 'missing_dock' };
                        const retracted = dock.getAttribute('data-dock-retracted');
                        const cs = getComputedStyle(dock);
                        const dr = dock.getBoundingClientRect();
                        const offViewport = dr.top >= window.innerHeight - 1;
                        const visDockTop = Math.max(0, dr.top);
                        const visDockBot = Math.min(window.innerHeight, dr.bottom);
                        const targets = ['#work-cupelx', '#work-mansoub', '[data-testid="field-notes-cupelx"]', '[data-testid="field-notes-mansoub"]'];
                        const overlaps = [];
                        for (const sel of targets) {
                            const el = document.querySelector(sel);
                            if (!el) { overlaps.push({ sel, missing: true }); continue; }
                            const r = el.getBoundingClientRect();
                            if (visDockBot <= visDockTop) continue;
                            const ox = Math.min(dr.right, r.right) - Math.max(dr.left, r.left);
                            const oy = Math.min(visDockBot, r.bottom) - Math.max(visDockTop, r.top);
                            if (ox > 0 && oy > 0) overlaps.push({ sel, ox: Number(ox.toFixed(1)), oy: Number(oy.toFixed(1)) });
                        }
                        return {
                            ok: retracted === 'true' && cs.pointerEvents === 'none' && cs.opacity === '0' && offViewport && overlaps.length === 0,
                            scrollY: window.scrollY,
                            retracted,
                            pointerEvents: cs.pointerEvents,
                            opacity: cs.opacity,
                            dockTop: Number(dr.top.toFixed(1)),
                            innerHeight: window.innerHeight,
                            offViewport,
                            overlaps,
                        };
                    }"""
                    if w in (1440, 375) and theme == "light":
                        init_fold = page.evaluate(top_fold_js)
                        dock_top_fold_proof.setdefault(f"{w}px", {})["initial_0"] = init_fold
                        if not init_fold["ok"]:
                            failures.append(f"Dock top-fold initial check failed at {w}px: {init_fold}")
                        if w == 1440:
                            page.screenshot(path=str(DOCK_DIR / "fold-1440-initial.png"), full_page=False)

                    out_png = QA_DIR / f"{label}-{theme}.png"
                    page.screenshot(path=str(out_png), full_page=True)

                    if w in (1440, 375) and theme in ("light", "dark"):
                        card = page.locator("#work-cupelx")
                        card.scroll_into_view_if_needed()
                        page.wait_for_timeout(200)
                        card.screenshot(path=str(CUPELX_DIR / f"cupelx-{w}-{theme}-cinema.png"))

                        if w == 1440:
                            lum_cinema = page.evaluate("""() => {
                                const parseRgb = (s) => {
                                    const m = s && s.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/);
                                    return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
                                };
                                const relLum = (rgb) => {
                                    if (!rgb) return -1;
                                    const ch = (v) => {
                                        const c = v / 255;
                                        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
                                    };
                                    return Number((0.2126 * ch(rgb[0]) + 0.7152 * ch(rgb[1]) + 0.0722 * ch(rgb[2])).toFixed(4));
                                };
                                const out = {};
                                for (const name of ['kamavi', 'forge', 'cupelx']) {
                                    const el = document.querySelector(`[data-bento-stage="${name}"]`);
                                    out[name === 'cupelx' ? 'cupelx_cinema' : name] = el ? relLum(parseRgb(getComputedStyle(el).backgroundColor)) : -1;
                                }
                                return out;
                            }""")
                            surface_luminance_proof.setdefault(theme, {}).update(lum_cinema)

                        page.click('[data-testid="cupelx-mode-sim"]')
                        page.wait_for_function(
                            "() => document.querySelector('[data-testid=\"cupelx-stage-net\"]')?.textContent === '$7,548.00'",
                            timeout=4000,
                        )
                        if w == 1440:
                            lum_sim = page.evaluate("""() => {
                                const parseRgb = (s) => {
                                    const m = s && s.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?\\)/);
                                    return m ? { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] !== undefined ? Number(m[4]) : 1 } : null;
                                };
                                const comp = (fg, bg) => ({
                                    r: Math.round(fg.r * fg.a + bg.r * (1 - fg.a)),
                                    g: Math.round(fg.g * fg.a + bg.g * (1 - fg.a)),
                                    b: Math.round(fg.b * fg.a + bg.b * (1 - fg.a)),
                                    a: 1,
                                });
                                const relLum = (c) => {
                                    const ch = (v) => {
                                        const x = v / 255;
                                        return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
                                    };
                                    return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
                                };
                                const resolveBg = (el) => {
                                    const chain = [];
                                    let cur = el;
                                    while (cur && cur.nodeType === 1) {
                                        const bg = parseRgb(getComputedStyle(cur).backgroundColor);
                                        if (bg && bg.a > 0) chain.push(bg);
                                        cur = cur.parentElement;
                                    }
                                    let acc = { r: 246, g: 246, b: 244, a: 1 };
                                    for (let i = chain.length - 1; i >= 0; i--) acc = comp(chain[i], acc);
                                    return acc;
                                };
                                const stage = document.querySelector('[data-bento-stage="cupelx"]');
                                const stageLum = stage ? Number(relLum(resolveBg(stage)).toFixed(4)) : -1;
                                const contrastFails = [];
                                if (stage) {
                                    const walker = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT);
                                    const seen = new Set();
                                    let n;
                                    while ((n = walker.nextNode())) {
                                        if (!n.nodeValue || !n.nodeValue.trim()) continue;
                                        const el = n.parentElement;
                                        if (!el || seen.has(el)) continue;
                                        seen.add(el);
                                        const fgRaw = parseRgb(getComputedStyle(el).color);
                                        if (!fgRaw) continue;
                                        const bg = resolveBg(el);
                                        const fg = fgRaw.a < 1 ? comp(fgRaw, bg) : fgRaw;
                                        const l1 = relLum(fg);
                                        const l2 = relLum(bg);
                                        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
                                        if (ratio < 4.5) {
                                            contrastFails.push({ text: (el.textContent || '').trim().slice(0, 40), ratio: Number(ratio.toFixed(2)), fg: getComputedStyle(el).color, bg: `rgb(${bg.r},${bg.g},${bg.b})` });
                                        }
                                    }
                                }
                                return { cupelx_sim: stageLum, contrastFails };
                            }""")
                            surface_luminance_proof.setdefault(theme, {})["cupelx_sim"] = lum_sim["cupelx_sim"]
                            if lum_sim["contrastFails"]:
                                failures.append(f"CupelX Audit Sim contrast failures ({theme}): {lum_sim['contrastFails']}")
                            vals = surface_luminance_proof[theme]
                            if theme == "light":
                                for k in ("kamavi", "forge", "cupelx_sim"):
                                    v = vals.get(k, -1)
                                    if v < 0 or v <= 0.75:
                                        failures.append(f"Light-mode luminance invalid/too low for {k}: {v} (expected > 0.75)")
                                cin_v = vals.get("cupelx_cinema", -1)
                                if cin_v < 0 or cin_v >= 0.15:
                                    failures.append(f"Cinema bezel invalid/should remain dark in light mode: {cin_v} (expected 0 <= lum < 0.15)")
                            else:
                                for k in ("kamavi", "forge", "cupelx_sim", "cupelx_cinema"):
                                    v = vals.get(k, -1)
                                    if v < 0 or v >= 0.15:
                                        failures.append(f"Dark-mode luminance invalid/too high for {k}: {v} (expected 0 <= lum < 0.15)")

                        sim_ov = page.evaluate("() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })")
                        if sim_ov["sw"] > sim_ov["cw"]:
                            failures.append(f"Horizontal overflow in Audit Sim at {label}-{theme}: {sim_ov}")
                        if w == 375:
                            cupelx_clips = page.evaluate("""() => {
                                return Array.from(document.querySelectorAll('[data-testid="cupelx-evidence-label"]')).filter(el => el.scrollWidth > el.clientWidth + 1).map(el => ({ text: el.textContent, sw: el.scrollWidth, cw: el.clientWidth }));
                            }""")
                            if cupelx_clips:
                                failures.append(f"CupelX Audit Sim evidence labels clipped at 375px-{theme}: {cupelx_clips}")
                        card.scroll_into_view_if_needed()
                        page.wait_for_timeout(150)
                        card.screenshot(path=str(CUPELX_DIR / f"cupelx-{w}-{theme}-sim.png"))
                        page.click('[data-testid="cupelx-mode-cinema"]')

                    # Sensor: 375px Kamavi metric chips zero-clip
                    if w == 375:
                        kamavi_check = page.evaluate("""() => {
                            const chips = Array.from(document.querySelectorAll('[data-testid="kamavi-metric-chip"]'));
                            const clips = [];
                            for (const chip of chips) {
                                if (chip.scrollWidth > chip.clientWidth + 1) clips.push({ text: chip.innerText, sw: chip.scrollWidth, cw: chip.clientWidth });
                                for (const child of chip.querySelectorAll('*')) {
                                    if (child.scrollWidth > child.clientWidth + 1) clips.push({ text: child.textContent, sw: child.scrollWidth, cw: child.clientWidth });
                                }
                            }
                            return { count: chips.length, text: document.querySelector('#work-kamavi')?.innerText || '', clips };
                        }""")
                        if kamavi_check["count"] != 3 or kamavi_check["clips"]:
                            failures.append(f"Kamavi 375px chip clip check failed ({theme}): {kamavi_check}")
                        for req_tok in ["Provisioning", "30s", "Manual Steps", "14 -> 1", "Handoff Errors", "-50%+"]:
                            if req_tok not in kamavi_check["text"]:
                                failures.append(f"Kamavi 375px missing token {req_tok!r} ({theme})")

                    # Sensor: 768px Hermes zero-overlap between company name, staff count, header, and badge
                    if w == 768:
                        hermes_overlap = page.evaluate("""() => {
                            const pairs = [
                                ['[data-testid="hermes-company-name"]', '[data-testid="hermes-staff-count"]'],
                                ['#work-hermes [data-bento-stage="hermes"] span.uppercase', '[data-testid="hermes-verdict-badge"]'],
                            ];
                            const hits = [];
                            for (const [sa, sb] of pairs) {
                                const a = document.querySelector(sa);
                                const b = document.querySelector(sb);
                                if (!a || !b) continue;
                                const ra = a.getBoundingClientRect();
                                const rb = b.getBoundingClientRect();
                                const ox = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
                                const oy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
                                if (ox > 1 && oy > 1) hits.push({ sa, sb, ox, oy });
                            }
                            return hits;
                        }""")
                        if hermes_overlap:
                            failures.append(f"Hermes 768px overlap detected ({theme}): {hermes_overlap}")

                    # Sensor: Full FloatingDock scroll lifecycle + mid-scroll #primitives retract + bottom-scroll + post-scroll top-fold lock (1440px & 375px)
                    if w in (1440, 375) and theme == "light":
                        page.evaluate("() => window.scrollTo({ top: 900, behavior: 'instant' })")
                        page.wait_for_timeout(250)
                        down_retracted = page.get_attribute('[data-testid="floating-dock"]', "data-dock-retracted")
                        if down_retracted != "true":
                            failures.append(f"Dock did not stay retracted on downward scroll to 900 at {w}px, got {down_retracted!r}")

                        page.evaluate("() => window.scrollTo({ top: 500, behavior: 'instant' })")
                        page.wait_for_timeout(300)
                        reveal_up = page.evaluate("""() => {
                            const d = document.querySelector('[data-testid="floating-dock"]');
                            return { retracted: d?.getAttribute('data-dock-retracted'), pointerEvents: d ? getComputedStyle(d).pointerEvents : null };
                        }""")
                        if reveal_up["retracted"] != "false" or reveal_up["pointerEvents"] != "auto":
                            failures.append(f"Dock did not reveal on upward scroll to 500 at {w}px: {reveal_up}")

                        page.click('[data-testid="dock-jump-primitives"]')
                        page.wait_for_timeout(700)
                        dock_mid = page.evaluate("""() => {
                            const dock = document.querySelector('[data-testid="floating-dock"]');
                            const retracted = dock?.getAttribute('data-dock-retracted');
                            const targets = ['craft-open-md', 'craft-copy-md', 'webmcp-run-sample'];
                            const hits = {};
                            for (const tid of targets) {
                                const el = document.querySelector(`[data-testid="${tid}"]`);
                                if (!el) { hits[tid] = { ok: false, reason: 'missing' }; continue; }
                                el.scrollIntoView({ block: 'center', behavior: 'instant' });
                                const r = el.getBoundingClientRect();
                                const hitEl = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
                                const insideTarget = Boolean(hitEl && (hitEl === el || el.contains(hitEl)));
                                const insideDock = Boolean(hitEl && dock && (hitEl === dock || dock.contains(hitEl)));
                                hits[tid] = { ok: insideTarget && !insideDock, insideDock, hitTag: hitEl?.tagName || null };
                            }
                            return { retracted, hits };
                        }""")
                        if dock_mid["retracted"] != "true":
                            failures.append(f"Dock did not auto-retract on jump to #primitives at {w}px: {dock_mid}")
                        for tid, res in dock_mid["hits"].items():
                            if not res["ok"]:
                                failures.append(f"Dock/overlay blocked click on {tid} at {w}px: {res}")

                        page.evaluate("() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })")
                        page.wait_for_timeout(350)
                        dock_bottom = page.evaluate("""() => {
                            const dock = document.querySelector('[data-testid="floating-dock"]');
                            if (!dock) return { ok: false, reason: 'missing_dock' };
                            const retracted = dock.getAttribute('data-dock-retracted');
                            const dr = dock.getBoundingClientRect();
                            const overlaps = [];
                            for (const el of document.querySelectorAll('#contact a, #contact button, footer a, footer button')) {
                                const r = el.getBoundingClientRect();
                                const ox = Math.min(dr.right, r.right) - Math.max(dr.left, r.left);
                                const oy = Math.min(dr.bottom, r.bottom) - Math.max(dr.top, r.top);
                                if (ox > 0 && oy > 0) overlaps.push({ text: el.textContent?.trim(), ox, oy });
                            }
                            return { ok: retracted === 'false' && overlaps.length === 0, retracted, overlaps };
                        }""")
                        if not dock_bottom["ok"]:
                            failures.append(f"Bottom-scroll dock clearance failed at {w}px: {dock_bottom}")

                        page.evaluate("() => window.scrollTo({ top: 900, behavior: 'instant' })")
                        page.wait_for_timeout(150)
                        page.evaluate("() => window.scrollTo({ top: 120, behavior: 'instant' })")
                        page.wait_for_timeout(350)
                        ret_120 = page.evaluate(top_fold_js)
                        dock_top_fold_proof.setdefault(f"{w}px", {})["return_120"] = ret_120
                        if not ret_120["ok"]:
                            failures.append(f"Dock top-fold return-to-120 check failed at {w}px: {ret_120}")
                        if w == 1440:
                            page.screenshot(path=str(DOCK_DIR / "fold-1440-return-120.png"), full_page=False)

                        page.evaluate("() => window.scrollTo({ top: 0, behavior: 'instant' })")
                        page.wait_for_timeout(350)
                        ret_0 = page.evaluate(top_fold_js)
                        dock_top_fold_proof.setdefault(f"{w}px", {})["return_0"] = ret_0
                        if not ret_0["ok"]:
                            failures.append(f"Dock top-fold return-to-0 check failed at {w}px: {ret_0}")
                        if w == 1440:
                            page.screenshot(path=str(DOCK_DIR / "fold-1440-return-0.png"), full_page=False)

                        page.evaluate("""() => {
                            const btns = document.querySelectorAll('footer button');
                            btns[btns.length - 1]?.focus({ preventScroll: true });
                        }""")
                        page.keyboard.press("Tab")
                        page.wait_for_timeout(250)
                        kbd_in = page.evaluate("""() => {
                            const d = document.querySelector('[data-testid="floating-dock"]');
                            return {
                                scrollY: window.scrollY,
                                insideDock: Boolean(d && d.contains(document.activeElement)),
                                activeTestId: document.activeElement?.getAttribute('data-testid') || null,
                                retracted: d?.getAttribute('data-dock-retracted'),
                                pointerEvents: d ? getComputedStyle(d).pointerEvents : null,
                            };
                        }""")
                        if not (kbd_in["scrollY"] == 0 and kbd_in["insideDock"] and kbd_in["retracted"] == "false" and kbd_in["pointerEvents"] == "auto"):
                            failures.append(f"Keyboard focus-visible did not reveal dock at scrollY=0 ({w}px): {kbd_in}")
                        page.evaluate("""() => {
                            const btns = document.querySelectorAll('footer button');
                            btns[btns.length - 1]?.focus({ preventScroll: true });
                        }""")
                        page.wait_for_timeout(250)
                        kbd_out = page.evaluate("""() => {
                            const d = document.querySelector('[data-testid="floating-dock"]');
                            return {
                                scrollY: window.scrollY,
                                insideDock: Boolean(d && d.contains(document.activeElement)),
                                retracted: d?.getAttribute('data-dock-retracted'),
                                pointerEvents: d ? getComputedStyle(d).pointerEvents : null,
                            };
                        }""")
                        if kbd_out["scrollY"] != 0 or kbd_out["insideDock"] or kbd_out["retracted"] != "true" or kbd_out["pointerEvents"] != "none":
                            failures.append(f"Dock did not re-retract after Shift+Tab exit at scrollY=0 ({w}px): {kbd_out}")
                        dock_top_fold_proof.setdefault(f"{w}px", {})["keyboard_focus_reveal"] = {"in": kbd_in, "out": kbd_out}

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
            ix_bad_reqs: list[str] = []
            ix_statuses: dict[str, int] = {}
            page.on("console", lambda m: ix_console_errs.append(m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: ix_page_errs.append(str(e)))

            def _on_ix_resp(r) -> None:
                ix_statuses[r.url] = r.status
                if r.status >= 400:
                    ix_bad_reqs.append(f"{r.status} {r.url}")

            page.on("response", _on_ix_resp)
            page.goto(f"{base}/?theme=light", wait_until="networkidle", timeout=20000)

            # CupelX default 60fps Cinema loop + Pause/Play + Poster HTTP 200
            video_loc = page.locator('[data-testid="cupelx-cinema-video"]')
            if not video_loc.is_visible():
                failures.append("CupelX did not default to visible <video> cinema stage")
            page.wait_for_function(
                "() => { const v = document.querySelector('[data-testid=\"cupelx-cinema-video\"]'); return Boolean(v && v.readyState >= 2 && v.videoWidth > 0); }",
                timeout=10000,
            )
            video_info = page.evaluate("""() => {
                const v = document.querySelector('[data-testid="cupelx-cinema-video"]');
                return {
                    readyState: v.readyState,
                    videoWidth: v.videoWidth,
                    videoHeight: v.videoHeight,
                    paused: v.paused,
                    poster: v.getAttribute('poster'),
                };
            }""")
            cupelx_media_proof["video_info"] = video_info
            if video_info["readyState"] < 2 or video_info["videoWidth"] != 1280 or video_info["videoHeight"] != 800:
                failures.append(f"Unexpected CupelX video geometry/readiness: {video_info}")
            if video_info["poster"] != "/media/cupelx-cinema-poster.webp":
                failures.append(f"Unexpected CupelX poster attr: {video_info['poster']}")
            if ix_statuses.get(f"{base}/media/cupelx-cinema-poster.webp") != 200:
                failures.append(f"CupelX poster HTTP status != 200: {ix_statuses.get(f'{base}/media/cupelx-cinema-poster.webp')}")

            page.wait_for_function(
                "() => { const v = document.querySelector('[data-testid=\"cupelx-cinema-video\"]'); return Boolean(v && !v.paused); }",
                timeout=4000,
            )
            page.click('[data-testid="cupelx-video-toggle"]')
            paused_after_click = page.evaluate("() => document.querySelector('[data-testid=\"cupelx-cinema-video\"]')?.paused")
            toggle_label_paused = page.text_content('[data-testid="cupelx-video-toggle"]') or ""
            if paused_after_click is not True or "Play" not in toggle_label_paused:
                failures.append(f"Pause toggle failed: paused={paused_after_click}, label={toggle_label_paused!r}")
            page.click('[data-testid="cupelx-video-toggle"]')
            page.wait_for_function(
                "() => { const v = document.querySelector('[data-testid=\"cupelx-cinema-video\"]'); return Boolean(v && !v.paused); }",
                timeout=4000,
            )
            toggle_label_playing = page.text_content('[data-testid="cupelx-video-toggle"]') or ""
            if "Pause" not in toggle_label_playing:
                failures.append(f"Play toggle label failed: label={toggle_label_playing!r}")

            # Switch to inline Audit Sim & verify DOM state delta != 0
            page.click('[data-testid="cupelx-mode-sim"]')
            page.wait_for_selector('[data-testid="cupelx-stage-net"]', timeout=4000)
            if page.locator('[data-testid="cupelx-cinema-video"]').count() != 0:
                failures.append("Expected <video> unmounted when Audit Sim is active")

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

            # Return cleanly to Cinema loop
            page.click('[data-testid="cupelx-mode-cinema"]')
            page.wait_for_function(
                "() => { const v = document.querySelector('[data-testid=\"cupelx-cinema-video\"]'); return Boolean(v && v.readyState >= 2 && v.videoWidth > 0); }",
                timeout=10000,
            )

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

            # All 6 Bento Field notes drawers: aria-expanded + Enter + Escape focus restoration
            for sys_id in ["cupelx", "mansoub", "hermes", "kamavi", "mocx", "forge"]:
                trigger_sel = f'[data-testid="field-notes-{sys_id}"]'
                trigger = page.locator(trigger_sel)
                if trigger.get_attribute("aria-expanded") != "false":
                    failures.append(f"Trigger {trigger_sel} expected aria-expanded='false' before open")
                if trigger.get_attribute("aria-controls") != f"engineering-sheet-{sys_id}":
                    failures.append(f"Trigger {trigger_sel} missing aria-controls='engineering-sheet-{sys_id}'")
                trigger.focus()
                page.keyboard.press("Enter")
                page.wait_for_selector(f'#engineering-sheet-{sys_id}', timeout=4000)
                if trigger.get_attribute("aria-expanded") != "true":
                    failures.append(f"Trigger {trigger_sel} expected aria-expanded='true' while open")
                sheet_txt = page.text_content(f'#engineering-sheet-{sys_id}') or ""
                for marker in ["01 / Problem & Exposure", "02 / Bespoke Vector Topology", "03 / Deterministic Guardrails", "04 / Measured Production Outcome"]:
                    if marker not in sheet_txt:
                        failures.append(f"Drawer for {sys_id} missing dossier section {marker!r}")
                if not page.locator(f'#engineering-sheet-{sys_id} [data-testid="sheet-source-proof"]').is_visible():
                    failures.append(f"Drawer for {sys_id} missing clickable spec link")
                proof_href = page.locator(f'#engineering-sheet-{sys_id} [data-testid="sheet-source-proof"]').get_attribute("href") or ""
                if not proof_href.endswith("/llms-full.txt") or "github.com/" in proof_href.lower():
                    failures.append(f"Drawer for {sys_id} invalid proof href: {proof_href!r}")
                if not page.locator(f'#engineering-sheet-{sys_id} [data-testid="sheet-ip-note"]').is_visible():
                    failures.append(f"Drawer for {sys_id} missing IP & security note")
                drawer_gh = page.evaluate(f"() => Array.from(document.querySelectorAll('#engineering-sheet-{sys_id} a[href]')).map(a => a.getAttribute('href') || '').filter(h => h.toLowerCase().includes('github.com/'))")
                if drawer_gh:
                    failures.append(f"Drawer for {sys_id} leaked github.com/ hrefs: {drawer_gh}")
                page.keyboard.press("Escape")
                page.wait_for_selector(f'#engineering-sheet-{sys_id}', state="detached", timeout=4000)
                if trigger.get_attribute("aria-expanded") != "false":
                    failures.append(f"Trigger {trigger_sel} did not reset aria-expanded='false' after Escape")
                focused_ok = page.evaluate(f"() => document.activeElement === document.querySelector('{trigger_sel}')")
                if not focused_ok:
                    failures.append(f"Focus did not return to {trigger_sel} after Escape")

            # Verify direct zero-login CupelX proof link on Card 01
            live_audit_href = page.locator('[data-testid="cupelx-live-audit-link"]').get_attribute("href")
            if live_audit_href != "https://cupelx.com/challenge":
                failures.append(f"Expected CupelX live audit href='https://cupelx.com/challenge', got {live_audit_href!r}")

            # Verify aria-selected tablists across Bento cards & forge-toggle aria-pressed
            for tab_pair in [
                ('[data-testid="hermes-btn-qualified"]', '[data-testid="hermes-btn-under_headcount"]'),
                ('[data-testid="mocx-btn-sla"]', '[data-testid="mocx-btn-kpi"]'),
                ('[data-testid="kamavi-stage-3"]', '[data-testid="kamavi-stage-0"]'),
                ('[data-testid="forge-gate-worktree"]', '[data-testid="forge-gate-twin_gate"]'),
                ('[data-testid="mansoub-preset-base"]', '[data-testid="mansoub-preset-severe"]'),
            ]:
                a_sel, b_sel = tab_pair
                page.click(b_sel)
                if page.locator(b_sel).get_attribute("aria-selected") != "true" or page.locator(a_sel).get_attribute("aria-selected") != "false":
                    failures.append(f"Tablist aria-selected did not toggle for {tab_pair}")
                page.click(a_sel)
            if page.locator('[data-testid="forge-toggle"]').get_attribute("aria-pressed") is None:
                failures.append("Auto-Forge standalone switch missing aria-pressed")

            # All 4 SystemsIndex rows: aria-expanded + Enter + Escape focus restoration
            for idx_id in ["quant", "amirflow", "forensics", "studio"]:
                row_sel = f'[data-testid="index-row-{idx_id}"]'
                row_loc = page.locator(row_sel)
                if row_loc.get_attribute("aria-expanded") != "false":
                    failures.append(f"Index row {row_sel} expected aria-expanded='false' before open")
                row_loc.focus()
                page.keyboard.press("Enter")
                page.wait_for_selector(f'#engineering-sheet-{idx_id}', timeout=4000)
                if row_loc.get_attribute("aria-expanded") != "true":
                    failures.append(f"Index row {row_sel} expected aria-expanded='true' while open")
                page.keyboard.press("Escape")
                page.wait_for_selector(f'#engineering-sheet-{idx_id}', state="detached", timeout=4000)
                if row_loc.get_attribute("aria-expanded") != "false":
                    failures.append(f"Index row {row_sel} did not reset aria-expanded='false'")
                row_focus_ok = page.evaluate(f"() => document.activeElement === document.querySelector('{row_sel}')")
                if not row_focus_ok:
                    failures.append(f"Focus did not return to {row_sel} after Escape")

            # 7-Surface Byte & Fact Parity Sensor: on-page previews == exact served dist/ files
            dist_llms = (DIST_DIR / "llms.txt").read_text(encoding="utf-8")
            dist_llms_full = (DIST_DIR / "llms-full.txt").read_text(encoding="utf-8")
            dist_md = (DIST_DIR / "index.md").read_text(encoding="utf-8")
            dist_agents = (DIST_DIR / "agents.json").read_text(encoding="utf-8")
            dist_html = (DIST_DIR / "index.html").read_text(encoding="utf-8")

            for name, raw in [
                ("llms.txt", dist_llms),
                ("llms-full.txt", dist_llms_full),
                ("index.md", dist_md),
                ("agents.json", dist_agents),
                ("index.html", dist_html),
            ]:
                if CANONICAL_LOCATION not in raw:
                    failures.append(f"dist/{name} missing canonical location")
                for erp in CANONICAL_ERPS:
                    if erp not in raw:
                        failures.append(f"dist/{name} missing ERP {erp!r}")
                low_raw = raw.lower()
                for bad in ["dynamics", "business central", "8-gate", "8 gate", "accept: text/markdown", "markdownnegotiation", "github.com/"]:
                    if bad in low_raw:
                        failures.append(f"dist/{name} leaked banned token {bad!r}")

            page.click('[data-testid="agent-tab-llms"]')
            preview_llms = page.evaluate("() => document.querySelector('[data-testid=\"agent-preview-llms\"]')?.textContent || ''")
            if preview_llms != dist_llms:
                failures.append(f"CraftExplorations llms.txt preview drifted from dist/llms.txt ({len(preview_llms)} vs {len(dist_llms)} chars)")
            page.click('[data-testid="agent-tab-md"]')
            preview_md = page.evaluate("() => document.querySelector('[data-testid=\"agent-preview-md\"]')?.textContent || ''")
            if preview_md != dist_md:
                failures.append(f"CraftExplorations index.md preview drifted from dist/index.md ({len(preview_md)} vs {len(dist_md)} chars)")
            # Real Subprocess curl Execution Sensor (DOM tabs + Terminal Fetch mirror lines)
            for tab, fname, expected_body in [
                ("llms", "llms.txt", dist_llms),
                ("md", "index.md", dist_md),
                ("webmcp", "llms-full.txt", dist_llms_full),
            ]:
                page.click(f'[data-testid="agent-tab-{tab}"]')
                curl_text = (page.text_content('[data-testid="agent-curl-cmd"]') or "").strip()
                if "|" in curl_text or "curl -fsSL" not in curl_text or "Accept:" in curl_text or not curl_text.endswith(f"/{fname}"):
                    failures.append(f"Invalid rendered curl command on tab={tab}: {curl_text!r}")
                local_cmd = curl_text.replace("https://mohamedamir-ai.github.io", base)
                proc = subprocess.run(
                    ["bash", "-o", "pipefail", "-c", local_cmd],
                    capture_output=True,
                    text=True,
                    timeout=10,
                    check=False,
                )
                ok_cmd = (
                    proc.returncode == 0
                    and proc.stderr == ""
                    and proc.stdout.startswith("# Mohamed Amir El-Metwally")
                    and proc.stdout == expected_body
                )
                curl_execution_proof.append({
                    "source": f"dom-tab:{tab}",
                    "cmd": curl_text,
                    "returncode": proc.returncode,
                    "stderr_len": len(proc.stderr),
                    "stdout_len": len(proc.stdout),
                    "exact_match": proc.stdout == expected_body,
                    "ok": ok_cmd,
                })
                if not ok_cmd:
                    failures.append(f"Subprocess curl failed for tab={tab}: rc={proc.returncode}, stderr={proc.stderr!r}, exact_match={proc.stdout == expected_body}")

            page.click('[data-testid="agent-tab-webmcp"]')
            page.click('[data-testid="webmcp-run-sample"]')
            sample_out = page.text_content('[data-testid="webmcp-sample-output"]') or ""
            for req in ["7548", "Oracle NetSuite", "QuickBooks Online", "cupelx.com/challenge"]:
                if req not in sample_out:
                    failures.append(f"WebMCP sample tool output missing {req!r}: {sample_out}")

            expected_mirror_targets = {
                "curl -fsSL https://mohamedamir-ai.github.io/llms.txt": dist_llms,
                "curl -fsSL https://mohamedamir-ai.github.io/index.md": dist_md,
                "curl -fsSL https://mohamedamir-ai.github.io/llms-full.txt": dist_llms_full,
            }
            for mirror_name, mirror_body in [("llms.txt", dist_llms), ("index.md", dist_md)]:
                tf_lines = [ln for ln in mirror_body.splitlines() if "Terminal Fetch" in ln]
                if not tf_lines:
                    failures.append(f"dist/{mirror_name} missing Terminal Fetch lines")
                seen_cmds: list[str] = []
                for ln in tf_lines:
                    if "|" in ln:
                        failures.append(f"dist/{mirror_name} Terminal Fetch line contains pipe: {ln!r}")
                    m = re.search(r"(curl -fsSL https://mohamedamir-ai\.github\.io/\S+)", ln)
                    if not m:
                        failures.append(f"dist/{mirror_name} Terminal Fetch line missing curl command: {ln!r}")
                        continue
                    raw_cmd = m.group(1)
                    seen_cmds.append(raw_cmd)
                    expected_body = expected_mirror_targets.get(raw_cmd)
                    local_cmd = raw_cmd.replace("https://mohamedamir-ai.github.io", base)
                    proc = subprocess.run(
                        ["bash", "-o", "pipefail", "-c", local_cmd],
                        capture_output=True,
                        text=True,
                        timeout=10,
                        check=False,
                    )
                    exact_match = expected_body is not None and proc.stdout == expected_body
                    ok_ln = (
                        proc.returncode == 0
                        and proc.stderr == ""
                        and exact_match
                    )
                    curl_execution_proof.append({
                        "source": f"mirror:{mirror_name}",
                        "cmd": raw_cmd,
                        "returncode": proc.returncode,
                        "stderr_len": len(proc.stderr),
                        "stdout_len": len(proc.stdout),
                        "exact_match": exact_match,
                        "ok": ok_ln,
                    })
                    if not ok_ln:
                        failures.append(f"Mirror curl failed for {mirror_name} ({raw_cmd}): rc={proc.returncode}, stderr={proc.stderr!r}, exact_match={exact_match}")
                if seen_cmds != list(expected_mirror_targets.keys()):
                    failures.append(f"dist/{mirror_name} Terminal Fetch targets mismatch: got {seen_cmds}, expected {list(expected_mirror_targets.keys())}")

            # Open full Agent .md view via hero CTA and return
            page.click('[data-testid="hero-agent-md"]')
            page.wait_for_selector('section[aria-label="Agent Markdown representation"]', timeout=4000)
            md_txt = page.text_content('section[aria-label="Agent Markdown representation"] pre') or ""
            if md_txt != dist_md:
                failures.append("Full Agent .md view drifted from dist/index.md")
            page.click('button:has-text("Back to Gallery")')

            # Ctrl+K Command Palette focus capture & restore on Escape (+ assert no GitHub action)
            page.locator('[data-testid="hero-agent-md"]').focus()
            page.keyboard.press("Control+k")
            page.wait_for_selector('[data-testid="command-palette"]', timeout=4000)
            pal_all = page.text_content('[data-testid="command-palette"]') or ""
            if "github" in pal_all.lower():
                failures.append(f"Command palette leaked GitHub item: {pal_all}")
            page.keyboard.type("Kashida")
            pal_txt = page.text_content('[data-testid="command-palette"]') or ""
            if "Engineering Primitives" not in pal_txt or "Foley" in pal_txt:
                failures.append(f"Command palette mismatch: {pal_txt}")
            page.keyboard.press("Escape")
            page.wait_for_selector('[data-testid="command-palette"]', state="detached", timeout=4000)
            pal_focus_ok = page.evaluate("() => document.activeElement === document.querySelector('[data-testid=\"hero-agent-md\"]')")
            if not pal_focus_ok:
                failures.append("CommandPalette did not restore focus to invoking trigger after Escape")

            # Theme role="switch" WAI-ARIA semantics check on both hero & dock toggles
            def _read_switch_attrs() -> dict[str, dict[str, str | None]]:
                return page.evaluate("""() => {
                    const out = {};
                    for (const tid of ['hero-theme-toggle', 'dock-theme-toggle']) {
                        const el = document.querySelector(`[data-testid="${tid}"]`);
                        out[tid] = el ? {
                            role: el.getAttribute('role'),
                            ariaLabel: el.getAttribute('aria-label'),
                            ariaChecked: el.getAttribute('aria-checked'),
                            ariaPressed: el.getAttribute('aria-pressed'),
                        } : null;
                    }
                    return out;
                }""")

            sw_light = _read_switch_attrs()
            for tid, attrs in sw_light.items():
                if not attrs or attrs["role"] != "switch" or attrs["ariaLabel"] != "Dark mode" or attrs["ariaChecked"] != "false" or attrs["ariaPressed"] is not None:
                    failures.append(f"Light-mode switch attrs invalid on {tid}: {attrs}")

            page.click('[data-testid="hero-theme-toggle"]')
            theme_after_hero_dark = page.get_attribute("html", "data-theme")
            sw_dark_hero = _read_switch_attrs()
            if theme_after_hero_dark != "dark":
                failures.append(f"Hero switch failed to enable dark mode: {theme_after_hero_dark!r}")
            for tid, attrs in sw_dark_hero.items():
                if not attrs or attrs["role"] != "switch" or attrs["ariaLabel"] != "Dark mode" or attrs["ariaChecked"] != "true" or attrs["ariaPressed"] is not None:
                    failures.append(f"Dark-mode switch attrs invalid on {tid}: {attrs}")

            page.click('[data-testid="hero-theme-toggle"]')
            theme_after_hero_light = page.get_attribute("html", "data-theme")
            sw_light_hero = _read_switch_attrs()
            if theme_after_hero_light != "light":
                failures.append(f"Hero switch failed to restore light mode: {theme_after_hero_light!r}")
            for tid, attrs in sw_light_hero.items():
                if not attrs or attrs["ariaChecked"] != "false" or attrs["ariaPressed"] is not None:
                    failures.append(f"Restored light-mode switch attrs invalid on {tid}: {attrs}")

            # Scroll down then up to reveal FloatingDock and exercise dock-theme-toggle
            page.evaluate("() => window.scrollTo({ top: 900, behavior: 'instant' })")
            page.wait_for_timeout(150)
            page.evaluate("() => window.scrollTo({ top: 500, behavior: 'instant' })")
            page.wait_for_timeout(300)
            page.click('[data-testid="dock-theme-toggle"]')
            theme_after_dock_dark = page.get_attribute("html", "data-theme")
            sw_dark_dock = _read_switch_attrs()
            if theme_after_dock_dark != "dark":
                failures.append(f"Dock switch failed to enable dark mode: {theme_after_dock_dark!r}")
            for tid, attrs in sw_dark_dock.items():
                if not attrs or attrs["ariaChecked"] != "true" or attrs["ariaPressed"] is not None:
                    failures.append(f"Dock dark-mode switch attrs invalid on {tid}: {attrs}")

            page.click('[data-testid="dock-theme-toggle"]')
            theme_after_dock_light = page.get_attribute("html", "data-theme")
            sw_light_dock = _read_switch_attrs()
            if theme_after_dock_light != "light":
                failures.append(f"Dock switch failed to restore light mode: {theme_after_dock_light!r}")
            for tid, attrs in sw_light_dock.items():
                if not attrs or attrs["ariaChecked"] != "false" or attrs["ariaPressed"] is not None:
                    failures.append(f"Dock light-mode switch attrs invalid on {tid}: {attrs}")

            theme_switch_proof = {
                "initial_light": sw_light,
                "after_hero_dark": sw_dark_hero,
                "after_hero_light": sw_light_hero,
                "after_dock_dark": sw_dark_dock,
                "after_dock_light": sw_light_dock,
            }

            if ix_console_errs:
                failures.append(f"Interactive console errors: {ix_console_errs}")
            if ix_page_errs:
                failures.append(f"Interactive page errors: {ix_page_errs}")
            if ix_bad_reqs:
                failures.append(f"Interactive failed requests: {ix_bad_reqs}")
            ctx.close()

            # Reduced-motion check: autoplay stays paused on poster, manual Play & Audit Sim work
            rm_ctx = browser.new_context(viewport={"width": 1280, "height": 900}, reduced_motion="reduce")
            rm_page = rm_ctx.new_page()
            rm_console_errs: list[str] = []
            rm_page_errs: list[str] = []
            rm_page.on("console", lambda m: rm_console_errs.append(m.text) if m.type == "error" else None)
            rm_page.on("pageerror", lambda e: rm_page_errs.append(str(e)))
            rm_page.goto(f"{base}/?theme=dark", wait_until="networkidle", timeout=20000)
            rm_page.wait_for_timeout(300)
            rm_state = rm_page.evaluate("""() => {
                const v = document.querySelector('[data-testid="cupelx-cinema-video"]');
                const b = document.querySelector('[data-testid="cupelx-video-toggle"]');
                return { paused: v?.paused, label: b?.textContent || "", poster: v?.getAttribute("poster") };
            }""")
            rm_ok = bool(rm_state["paused"] is True and "Play" in rm_state["label"] and rm_state["poster"] == "/media/cupelx-cinema-poster.webp")
            if not rm_ok:
                failures.append(f"Reduced-motion initial state failed: {rm_state}")
            rm_page.click('[data-testid="cupelx-video-toggle"]')
            rm_page.wait_for_function(
                "() => { const v = document.querySelector('[data-testid=\"cupelx-cinema-video\"]'); return Boolean(v && !v.paused); }",
                timeout=4000,
            )
            rm_page.click('[data-testid="cupelx-mode-sim"]')
            rm_page.wait_for_selector('[data-testid="cupelx-stage-net"]', timeout=4000)
            if "#MAEU992810" not in (rm_page.text_content('#work-cupelx') or ""):
                failures.append("Reduced-motion Audit Sim toggle missing #MAEU992810")
            rm_page.click('[data-testid="cupelx-mode-cinema"]')
            rm_page.wait_for_timeout(200)
            rm_paused_return = rm_page.evaluate("() => document.querySelector('[data-testid=\"cupelx-cinema-video\"]')?.paused")
            if rm_paused_return is not True:
                failures.append(f"Reduced-motion return to Cinema did not remain paused: {rm_paused_return}")
            if rm_console_errs:
                failures.append(f"Reduced-motion console errors: {rm_console_errs}")
            if rm_page_errs:
                failures.append(f"Reduced-motion page errors: {rm_page_errs}")
            cupelx_media_proof["reduced_motion_ok"] = rm_ok and rm_paused_return is True
            rm_ctx.close()
            browser.close()
    finally:
        httpd.shutdown()

    summary = {
        "status": "PASS" if not failures else "FAIL",
        "failures": failures,
        "curl_execution_proof": curl_execution_proof,
        "theme_switch_proof": theme_switch_proof,
        "dock_top_fold_proof": dock_top_fold_proof,
        "cupelx_media_proof": cupelx_media_proof,
        "surface_luminance_proof": surface_luminance_proof,
        "bayan_seam_proof": bayan_proofs,
        "screenshots": sorted(p.name for p in QA_DIR.glob("*.png")),
        "bayan_crops": sorted(p.name for p in BAYAN_DIR.glob("*.png")),
        "cupelx_crops": sorted(p.name for p in CUPELX_DIR.glob("*.png")),
        "dock_crops": sorted(p.name for p in DOCK_DIR.glob("*.png")),
    }
    print(json.dumps(summary, indent=2))
    return 0 if not failures else 1


if __name__ == "__main__":
    raise SystemExit(main())
