"""Only exercise localhost owner demo. Never submit actual inquiries."""
import sys
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
base = sys.argv[1]
assert urlsplit(base).hostname == "127.0.0.1"
with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context(viewport={"width":390,"height":844},reduced_motion="reduce")
    context.route("**/*",lambda route: route.continue_() if urlsplit(route.request.url).hostname=="127.0.0.1" else route.abort())
    page = context.new_page()
    for path in ["/","/menu","/drinks","/game-day","/specials","/events","/contact","/gallery"]:
        response = page.goto(base+path,wait_until="domcontentloaded")
        assert response and response.ok, path
        assert "noindex" in response.headers.get("x-robots-tag",""), path
        expect(page.get_by_text("Owner demonstration · Not accepting orders or inquiries",exact=True)).to_be_visible()
        assert page.locator('a[href="/shop"],a[href="/order"],button[aria-label^="Add "],button[aria-label^="Your order"]').count()==0, path
        if path=="/contact":
            assert page.locator("main form").count()==0
    for path,status in [("/admin",403),("/admin/login",403),("/shop",404),("/order",404),("/careers-demo.html",404)]:
        response = page.request.get(base+path)
        assert response.status==status,(path,response.status)
    assert "Disallow: /" in page.request.get(base+"/robots.txt").text()
    browser.close()
print("Railway demo: eight public pages verified, blocked admin and unfinished commerce, no forms, noindex.")
