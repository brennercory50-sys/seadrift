"""NXT OMEGA V20: isolated read-only owner-demo viewport and copy evidence.
No external browser requests, actual orders, or production data.
"""
import json
import sys
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

base, destination = sys.argv[1:]
assert urlsplit(base).hostname == "127.0.0.1", "Local fixture only"
out = Path(destination)
out.mkdir(parents=True, exist_ok=True)
routes = ["/", "/about", "/contact", "/drinks", "/events", "/gallery",
          "/game-day", "/happy-hour", "/menu", "/specials", "/sports-bar-ormond-beach"]
sizes = [(320, 720), (375, 812), (390, 844), (430, 932), (768, 1024),
         (1024, 768), (1280, 800), (1440, 900), (1920, 1080), (2560, 1440),
         (844, 390)]
records = []
report = out / "omega-viewport.json"
with sync_playwright() as p:
    browser = p.chromium.launch()
    for width, height in sizes:
        context = browser.new_context(viewport={"width": width, "height": height},
                                      is_mobile=width < 600, has_touch=width < 1024,
                                      reduced_motion="reduce")
        context.route("**/*", lambda r: r.continue_() if urlsplit(r.request.url).hostname == "127.0.0.1" else r.abort())
        for path in routes:
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            item = {"path": path, "viewport": [width, height], "errors": errors, "status": "failed"}
            name = (path.strip("/") or "home") + f"-{width}x{height}"
            try:
                response = page.goto(base + path, wait_until="domcontentloaded", timeout=30000)
                item["http"] = response.status if response else None
                item["noindex"] = "noindex" in (response.headers.get("x-robots-tag", "") if response else "")
                if response:
                    headers = response.headers
                    item["securityHeaders"] = {
                        "nosniff": headers.get("x-content-type-options") == "nosniff",
                        "frameProtection": headers.get("x-frame-options") == "SAMEORIGIN",
                        "referrerPolicy": headers.get("referrer-policy") == "strict-origin-when-cross-origin",
                        "cspFrameAncestors": "frame-ancestors 'self'" in headers.get("content-security-policy", ""),
                        "noPoweredBy": not headers.get("x-powered-by"),
                    }
                page.evaluate("document.fonts.ready")
                item["checks"] = page.evaluate("""() => ({
                    width: innerWidth,
                    documentWidth: document.documentElement.scrollWidth,
                    main: !!document.querySelector('main'),
                    demoNotice: document.body.innerText.includes('Owner demonstration'),
                    forms: document.querySelectorAll('main form').length,
                    blockedCommerceLinks: document.querySelectorAll('a[href="/shop"],a[href="/order"]').length,
                    introVisible: !!document.querySelector('[data-active="true"][aria-hidden="true"]')
                })""")
                page.screenshot(path=str(out / (name + ".png")), animations="disabled", timeout=20000)
                item["screenshot"] = name + ".png"
                if width == 1440:
                    (out / (name + ".txt")).write_text(page.locator("body").inner_text(), encoding="utf-8")
                c = item["checks"]
                assert item["http"] == 200 and item["noindex"]
                assert all(item["securityHeaders"].values()), "Security header regression"
                assert c["documentWidth"] <= c["width"] + 1 and c["main"] and c["demoNotice"]
                assert not c["blockedCommerceLinks"] and not c["introVisible"]
                if path == "/contact":
                    assert not c["forms"]
                assert not errors
                item["status"] = "passed"
            except Exception as exc:
                item["failure"] = str(exc) or "assertion failed; inspect recorded checks"
            finally:
                records.append(item)
                page.close()
                report.write_text(json.dumps({"scope": "Chromium emulation; not physical devices or complete accessibility certification", "records": records}, indent=2))
        context.close()
    icon_context = browser.new_context()
    for path in ["/apple-touch-icon.png", "/apple-touch-icon-precomposed.png"]:
        response = icon_context.request.get(base + path)
        assert response.status == 200, (path, response.status)
        assert response.headers.get("content-type", "").startswith("image/png"), path
        assert response.body().startswith(b"\x89PNG\r\n\x1a\n"), path
    icon_context.close()
    browser.close()
failures = [r for r in records if r["status"] != "passed" or r["errors"]]
print(f"OMEGA preview: {len(records)} route/viewport records; {len(failures)} failures")
raise SystemExit(bool(failures))
