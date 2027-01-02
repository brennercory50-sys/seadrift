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
        expect(page.get_by_text("Owner demonstration · Not the official SeaDrift website · Not accepting orders or inquiries",exact=True)).to_be_visible()
        assert page.locator('a[href="/shop"],a[href="/order"],button[aria-label^="Add "],button[aria-label^="Your order"]').count()==0, path
        if path=="/contact":
            assert page.locator("main form").count()==0
    for path,status in [("/admin",403),("/admin/login",403),("/shop",404),("/order",404),("/careers-demo.html",404)]:
        response = page.request.get(base+path)
        assert response.status==status,(path,response.status)
    assert "Disallow: /" in page.request.get(base+"/robots.txt").text()
    page.goto(base+"/menu",wait_until="domcontentloaded")
    page.get_by_role("button",name="Customize Build Your Own Pizza",exact=True).click()
    modal=page.get_by_role("dialog")
    expect(modal).to_be_visible()
    expect(modal.get_by_role("region",name="Live pizza builder")).to_be_visible()
    assert modal.locator("[data-pizza-layer]").count()==0
    modal.get_by_role("checkbox",name="Pepperoni",exact=False).check()
    expect(modal.locator('[data-pizza-layer="Pepperoni"]')).to_be_visible()
    modal.get_by_role("checkbox",name="Mushrooms",exact=False).check()
    expect(modal.locator('[data-pizza-layer="Mushrooms"]')).to_be_visible()
    page.screenshot(path="pixel-evidence/pizza-builder-mobile.png")
    modal.get_by_role("textbox",name="Special instructions (optional)").fill("No extra sauce")
    modal.get_by_role("button",name="Add to demo cart · $14.95",exact=True).click()
    expect(modal.get_by_text("1 × Build Your Own Pizza",exact=True)).to_be_visible()
    expect(modal.get_by_text("Instructions: No extra sauce",exact=True)).to_be_visible()
    modal.get_by_role("button",name="Edit customization").click()
    modal.get_by_role("checkbox",name="Mushrooms",exact=False).uncheck()
    assert modal.locator('[data-pizza-layer="Mushrooms"]').count()==0
    modal.get_by_role("combobox",name="Quantity").select_option("2")
    modal.get_by_role("button",name="Save changes · $27.90",exact=True).click()
    expect(modal.get_by_text("2 × Build Your Own Pizza",exact=True)).to_be_visible()
    modal.get_by_role("button",name="Continue browsing").click()
    page.get_by_role("button",name="Customize Swiss Burger",exact=True).first.click()
    modal.get_by_role("checkbox",name="Red onion",exact=True).check()
    modal.get_by_role("checkbox",name="French fries",exact=False).check()
    modal.get_by_role("checkbox",name="Mushrooms",exact=False).check()
    modal.get_by_role("button",name="Add to demo cart · $18.95",exact=True).click()
    expect(modal.get_by_text("1 × Swiss Burger",exact=True)).to_be_visible()
    expect(modal.get_by_text("Estimated subtotal",exact=True)).to_be_visible()
    expect(modal.get_by_text("$46.85",exact=True)).to_be_visible()
    assert modal.locator('a[href="/order"],form').count()==0
    modal.get_by_role("button",name="Clear demo cart").click()
    expect(modal.get_by_text("Your demo cart is empty. Pick a dish to get started.",exact=True)).to_be_visible()
    modal.get_by_role("button",name="Continue browsing").click()
    page.get_by_role("button",name="Customize Surfside Fries",exact=True).click()
    modal.get_by_role("checkbox",name="Chili",exact=False).check()
    modal.get_by_role("button",name="Add to demo cart · $11.95",exact=True).click()
    expect(modal.get_by_text("1 × Surfside Fries",exact=True)).to_be_visible()
    modal.get_by_role("button",name="Continue browsing").click()
    page.get_by_role("button",name="Customize House Shore",exact=True).click()
    modal.get_by_role("group",name="Dressing choice",exact=True).get_by_role("checkbox",name="Ranch",exact=True).check()
    modal.get_by_role("group",name="Extra dressing",exact=True).get_by_role("checkbox",name="Caesar",exact=False).check()
    modal.get_by_role("button",name="Add to demo cart · $11.70",exact=True).click()
    expect(modal.get_by_text("$23.65",exact=True)).to_be_visible()
    assert modal.locator('a[href="/order"],form').count()==0
    modal.get_by_role("button",name="Clear demo cart").click()
    expect(modal.get_by_text("Your demo cart is empty. Pick a dish to get started.",exact=True)).to_be_visible()
    browser.close()
print("Railway demo: eight public pages verified, blocked admin and unfinished commerce, no forms, noindex.")
