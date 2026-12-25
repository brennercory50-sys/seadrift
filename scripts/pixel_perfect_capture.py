"""Read-only SeaDrift Pixel Perfect screenshot and regression evidence collector.

Run with Python 3 and Playwright already installed:
  python scripts/pixel_perfect_capture.py http://localhost:3000 ./pixel-evidence
Optional CHROMIUM_EXECUTABLE points to an installed Chromium.
Never submits forms, sends orders or modifies admin content.
"""
import argparse
import json
import os
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

# Existing routes. Food and drinks are separate; specials has a dedicated route.
ROUTES = {"home": "/", "food": "/menu", "drinks": "/drinks",
          "sports": "/game-day", "specials": "/specials", "entertainment": "/events",
          "contact": "/contact", "gallery": "/gallery"}
VIEWPORTS = {"desktop": (1440, 900), "iphone-viewport": (390, 844),
             "android-viewport": (360, 800), "tablet": (768, 1024)}
RUBRIC = {"layout": 20, "typography": 15, "imagery": 15, "colors": 10,
          "lighting": 10, "dimensionality": 10, "visual_density": 10,
          "responsive_design": 10}

def smoke(page, name, device):
    """Exercise local UI only; never submit inquiries or place orders."""
    checks = []
    if name == "food":
        search = page.get_by_role("searchbox", name="Search the food menu")
        search.fill("pixel-perfect-no-matching-dish-12345")
        expect(page.get_by_role("heading", name="No matching dishes")).to_be_visible()
        page.get_by_role("button", name="Clear menu search").click()
        expect(search).to_have_value("")
        buttons = page.get_by_role("navigation", name="Menu categories").get_by_role("button")
        if buttons.count() > 1:
            category = buttons.nth(1)
            category.click()
            expect(category).to_have_attribute("aria-pressed", "true")
            buttons.first.click()
            expect(buttons.first).to_have_attribute("aria-pressed", "true")
        checks.append("menu search and category filtering")
        available = page.get_by_role("checkbox", name="In stock")
        available.check()
        expect(available).to_be_checked()
        page.get_by_role("button", name="Reset filters").click()
        expect(available).not_to_be_checked()
        checks.append("food availability filter")
    if name == "drinks":
        search = page.get_by_role("searchbox", name="Find a drink")
        search.fill("pixel-perfect-no-drink-123456")
        expect(page.get_by_role("heading", name="No matching drinks")).to_be_visible()
        page.get_by_role("button", name="Reset filters").click()
        expect(search).to_have_value("")
        checks.append("drinks search and reset")
    if name == "contact":
        assert page.locator("main form").count() == 0, "Unexpected public inquiry forms"
        assert page.locator("main a[href^='tel:']").count() > 0, "Missing phone action"
        assert page.locator("main a[href^='mailto:']").count() > 0, "Missing email action"
        checks.append("call-only contact and configured phone/email links (not submitted)")
    if name == "sports":
        group = page.get_by_role("group", name="Show games for")
        if group.count() and group.get_by_role("button").count() > 1:
            button = group.get_by_role("button").nth(1)
            button.click()
            expect(button).to_have_attribute("aria-pressed", "true")
            group.get_by_role("button").first.click()
            checks.append("league selector")
        search = page.get_by_role("searchbox", name="Find a game or TV channel")
        if search.count():
            search.fill("pixel-perfect-no-game-123456")
            expect(page.get_by_text("No games match these filters.")).to_be_visible()
            page.get_by_role("button", name="Reset filters").click()
            expect(search).to_have_value("")
            checks.append("sports search and filter reset")
    if name == "gallery":
        button = page.get_by_role("button", name="Enlarge Main room and TV screens")
        button.click()
        dialog = page.get_by_role("dialog", name="SeaDrift photo viewer")
        expect(dialog).to_be_visible()
        page.get_by_role("button", name="Next photo").click()
        expect(dialog.get_by_text("2 /", exact=False)).to_be_visible()
        page.keyboard.press("Escape")
        expect(dialog).not_to_be_visible()
        expect(button).to_be_focused()
        checks.append("photo viewer, next photo, Escape and return focus")
    if name in ("specials", "entertainment"):
        copy = page.get_by_role("button", name="Copy link").first
        copy.click()
        expect(page.get_by_text("Link copied.", exact=True).or_(page.get_by_text("Copy this link manually.", exact=True))).to_be_visible()
        checks.append("share link copy or manual fallback")
    if name == "home":
        assert page.locator("video").first.get_attribute("src") is None, "Reduced-motion preview requested video"
        checks.append("poster-only reduced-motion fallback")
    if name == "home" and device == "iphone-viewport":
        menu = page.get_by_role("button", name="Open menu")
        menu.click()
        expect(page.get_by_role("button", name="Close menu")).to_have_attribute("aria-expanded", "true")
        expect(page.locator("#mnav a[href='/specials']")).to_be_visible()
        page.keyboard.press("Escape")
        expect(menu).to_have_attribute("aria-expanded", "false")
        expect(menu).to_be_focused()
        checks.append("mobile navigation drawer")
    return checks

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("base_url")
    parser.add_argument("output", type=Path)
    parser.add_argument("--references", type=Path,
                        help="JSON mapping approved design IDs to exact local reference filenames")
    args = parser.parse_args()
    if urlsplit(args.base_url).scheme not in ("http", "https"):
        parser.error("base_url must use http or https")
    args.output.mkdir(parents=True, exist_ok=True)
    references = json.loads(args.references.read_text()) if args.references else {}
    evidence = {"base_url": args.base_url, "browser": "Chromium",
                "device_note": "Viewport emulation, not physical-device or Safari testing",
                "rubric_weights": RUBRIC, "fidelity_target": 95,
                "reference_files": references, "captures": [],
                "fidelity_scores": None,
                "score_note": "Requires original approved references and human comparison."}
    with sync_playwright() as p:
        options = {}
        if os.getenv("CHROMIUM_EXECUTABLE"):
            options["executable_path"] = os.environ["CHROMIUM_EXECUTABLE"]
        browser = p.chromium.launch(**options)
        evidence["browser_version"] = browser.version
        for device, (width, height) in VIEWPORTS.items():
            context = browser.new_context(viewport={"width": width, "height": height},
                                          is_mobile=device in ("iphone-viewport", "android-viewport"),
                                          has_touch=device != "desktop",
                                          reduced_motion="reduce")
            for name, route in ROUTES.items():
                page = context.new_page()
                record = {"design": name, "route": route, "viewport": device,
                          "width": width, "height": height, "status": "blocked"}
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                try:
                    response = page.goto(args.base_url.rstrip("/") + route,
                                         wait_until="domcontentloaded", timeout=20000)
                    record["http_status"] = response.status if response else None
                    if not response or response.status >= 400:
                        raise RuntimeError("No successful page response")
                    page.evaluate("document.fonts.ready")
                    # Trigger lazy image loads before full-page capture.
                    page.evaluate("""async () => {
                      const h = document.documentElement.scrollHeight;
                      for (let y = 0; y < h; y += innerHeight) {
                        scrollTo(0, y); await new Promise(r => setTimeout(r, 80));
                      }
                      scrollTo(0, 0);
                      await Promise.race([Promise.all([...document.images].map(i =>
                        i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 5000))]);
                    }""")
                    record["timing"] = page.evaluate("""() => ({navigationMs: Math.round(performance.getEntriesByType('navigation')[0]?.duration || 0), resourceTransferBytes: Math.round(performance.getEntriesByType('resource').reduce((sum,e)=>sum+(e.transferSize||0),0)), note:'Lab capture; cross-origin/cache entries may report zero, not field Core Web Vitals.'})""")
                    record["checks"] = page.evaluate("""() => ({
                       title: document.title,
                       main: !!document.querySelector('main'),
                       horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1,
                       brokenImages: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.currentSrc || i.src)
                    })""")
                    destination = args.output / f"{name}-{device}.png"
                    page.screenshot(path=str(destination), full_page=True, animations="disabled", timeout=20000)
                    record["screenshot"] = destination.name
                    record["status"] = "captured"
                    record["smoke"] = smoke(page, name, device)
                except Exception as error:
                    record["error"] = str(error)
                    record["status"] = "failed" if record.get("screenshot") else "blocked"
                finally:
                    record["page_errors"] = errors
                    evidence["captures"].append(record)
                    page.close()
                    (args.output / "evidence.json").write_text(json.dumps(evidence, indent=2))
            context.close()
        browser.close()
    failed = [r for r in evidence["captures"] if r["status"] != "captured"
              or r["page_errors"] or r.get("checks", {}).get("horizontalOverflow")
              or r.get("checks", {}).get("brokenImages")
              or not r.get("checks", {}).get("main")]
    print(f"{len(evidence['captures'])} route/viewport records; {len(failed)} blocked or flagged.")
    print("No visual fidelity score assigned automatically.")
    return int(bool(failed))

if __name__ == "__main__":
    raise SystemExit(main())
