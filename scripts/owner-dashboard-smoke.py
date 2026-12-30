"""Local throwaway admin smoke test. Never use with a production URL or credentials."""
import json
import os
import sys
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

base, output = sys.argv[1:]
assert urlsplit(base).hostname == "127.0.0.1"
assert os.environ["ADMIN_EMAIL"] == "owner-demo@example.invalid"
assert os.environ["DATA_DIR"].startswith("/tmp/")
results = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    for viewport in [{"width": 1440, "height": 900}, {"width":390,"height":844}]:
        ctx = browser.new_context(viewport=viewport, reduced_motion="reduce")
        page = ctx.new_page()
        page.goto(base+"/admin")
        expect(page.get_by_role("heading",name="Owner dashboard")).to_be_visible()
        page.get_by_label("Email",exact=True).fill(os.environ["ADMIN_EMAIL"])
        page.get_by_label("Password",exact=True).fill(os.environ["ADMIN_PASSWORD"])
        page.get_by_role("button",name="Sign in").click()
        expect(page.get_by_role("heading",name="Quick actions")).to_be_visible(timeout=15000)
        page.screenshot(path=str(Path(output)/f"owner-dashboard-{viewport['width']}.png"),full_page=True)
        page.goto(base+"/admin/menu")
        expect(page.get_by_role("heading",name="Find menu items")).to_be_visible()
        search=page.get_by_role("searchbox",name="Search items")
        search.fill("pixel-perfect-no-item-123456")
        expect(page.get_by_text("No matching items.",exact=True)).to_be_visible()
        page.get_by_role("button",name="Reset search").click()
        expect(search).to_have_value("")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
        checks = ["protected route","local fixture sign-in","quick actions","menu search","no horizontal overflow"]
        if viewport["width"] == 1440:
            page.goto(base+"/admin/photos")
            expect(page.get_by_role("heading",name="Photos",exact=True)).to_be_visible()
            upload = page.locator('input[type="file"][name="photos"]')
            upload.set_input_files("public/photos/tacos.jpg")
            page.get_by_role("button",name="Upload",exact=True).click()
            expect(page.get_by_text("1 photo uploaded.",exact=True)).to_be_visible(timeout=15000)
            img = page.locator('img[src^="/media/"]').first
            expect(img).to_be_visible()
            response = page.request.get(base+img.get_attribute("src"))
            assert response.status == 200
            assert response.headers.get("content-type","").startswith("image/webp")
            assert response.body()[8:12] == b"WEBP"
            count = page.locator('img[src^="/media/"]').count()
            upload.set_input_files({"name":"invalid.jpg","mimeType":"image/jpeg","buffer":b"not a photo"})
            page.get_by_role("button",name="Upload",exact=True).click()
            expect(page.get_by_text("That file isn't a photo we can read.",exact=False)).to_be_visible(timeout=15000)
            assert page.locator('img[src^="/media/"]').count() == count
            checks += ["actual owner photo upload", "native WebP media response", "invalid photo rejected"]
        results.append({"viewport":viewport,"status":"passed","checks":checks})
        ctx.close()
    browser.close()
Path(output,"owner-dashboard-checks.json").write_text(json.dumps(results,indent=2))
print("2 owner dashboard viewport checks passed (isolated fixture only), including authenticated photo upload and invalid-file rejection.")
