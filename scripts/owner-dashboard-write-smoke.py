"""Local synthetic writes and restart checks. Never point at a real service."""
import json, os, sys, time
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

BASE="http://127.0.0.1:3000"
DATA=Path(os.environ["DATA_DIR"])
OUT=Path(sys.argv[1]); MODE=sys.argv[2]
assert str(DATA).startswith("/tmp/") and os.environ["CI"]=="true"
assert os.environ["ADMIN_EMAIL"]=="owner-demo@example.invalid"
assert os.environ["RESEND_API_KEY"]=="fixture-not-real"
assert os.environ["SEADRIFT_TEST_MAIL_URL"]=="http://127.0.0.1:3002/emails"
assert not os.getenv("RAILWAY_PROJECT_ID")
STAFF="staff-demo@example.invalid"
PASSWORD=os.environ["STAFF_TEST_PASSWORD"]
OUT.mkdir(parents=True,exist_ok=True)
def allowed(route):
    url=urlsplit(route.request.url)
    if url.hostname in ("127.0.0.1","localhost") or url.scheme in ("data","blob"):route.continue_()
    else:route.abort()
def context(browser):
    ctx=browser.new_context(viewport={"width":390,"height":844},reduced_motion="reduce")
    ctx.route("**/*",allowed)
    return ctx
def login(page,email,password):
    page.goto(BASE+"/admin/login")
    page.get_by_label("Email",exact=True).fill(email)
    page.get_by_label("Password",exact=True).fill(password)
    page.get_by_role("button",name="Sign in").click()
    expect(page.get_by_role("heading",name="Quick actions")).to_be_visible(timeout=15000)
def read(name):return json.loads((DATA/(name+".json")).read_text())
def public_menu(page):
    page.goto(BASE+"/menu")
    expect(page.get_by_role("heading",name="TEST fixture dish")).to_be_visible(timeout=15000)
    expect(page.get_by_text("$13.57",exact=True).first).to_be_visible()
    expect(page.get_by_text("Sold out",exact=True).first).to_be_visible()
def wait_records():
    deadline=time.monotonic()+25
    while time.monotonic()<deadline:
        try:
            records=read("messages")
            states={m["kind"]:m.get("notification",{}).get("status") for m in records}
            if states=={"contact":"accepted","party":"failed"}:return records
        except (FileNotFoundError,json.JSONDecodeError):pass
        time.sleep(.3)
    raise AssertionError("Notification fixture did not reach expected states")
def submit(page,kind,token=None):
    page.goto(BASE+"/contact")
    button="Send message" if kind=="contact" else "Send party inquiry"
    form=page.locator("main form").filter(has=page.get_by_role("button",name=button))
    expect(form).to_be_visible()
    form.locator('[name="name"]').fill("TEST Guest")
    form.locator('[name="email"]').fill(kind+"@example.invalid")
    form.locator('[name="message"]').fill("TEST local inquiry")
    form.locator('[name="started"]').evaluate("(e)=>e.value=String(Date.now()-3500)")
    expect(form.locator('[name="requestId"]')).not_to_have_value("")
    if token:form.locator('[name="requestId"]').evaluate("(e,v)=>e.value=v",token)
    token=form.locator('[name="requestId"]').input_value()
    form.get_by_role("button",name=button).click()
    expect(form.get_by_role("status")).to_contain_text("has been saved",timeout=15000)
    return token
with sync_playwright() as p:
    browser=p.chromium.launch()
    if MODE=="write":
        owner=context(browser);page=owner.new_page()
        login(page,os.environ["ADMIN_EMAIL"],os.environ["ADMIN_PASSWORD"])
        page.goto(BASE+"/admin/users")
        page.get_by_label("Name",exact=True).fill("TEST Staff")
        page.get_by_label("Email",exact=True).fill(STAFF)
        page.locator('input[name="password"]').fill(PASSWORD)
        page.locator('select[name="role"]').select_option("staff")
        page.get_by_role("button",name="Create login").click()
        expect(page.get_by_text(STAFF,exact=True)).to_be_visible(timeout=15000)
        staff=context(browser);sp=staff.new_page();login(sp,STAFF,PASSWORD)
        sp.goto(BASE+"/admin/hours")
        expect(sp.get_by_text("Owner only.",exact=False)).to_be_visible()
        sp.goto(BASE+"/admin/menu")
        start=time.monotonic()
        sp.locator("summary").filter(has=sp.get_by_text("TEST menu section",exact=True)).click()
        sp.locator("summary").filter(has=sp.get_by_text("TEST fixture dish",exact=True)).click()
        assert sp.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),"Opened menu editor overflows at 390px"
        sp.locator('input[name="price"]').first.fill("13.57")
        sp.locator('input[name="soldOut"]').first.check()
        sp.get_by_role("button",name="Save item").click()
        expect(sp.get_by_text("TEST fixture dish saved.",exact=True)).to_be_visible(timeout=15000)
        elapsed=round(time.monotonic()-start,2)
        assert elapsed<60
        pp=staff.new_page();public_menu(pp)
        visitor=context(browser);vp=visitor.new_page()
        token=submit(vp,"contact")
        submit(vp,"contact",token)
        submit(vp,"party")
        messages=wait_records()
        assert len(messages)==2,"Duplicate inquiry saved"
        assert all(m["notification"]["attempts"]==2 for m in messages)
        stats=visitor.request.get("http://127.0.0.1:3002/stats").json()
        assert len(stats)==2 and all(v==2 for v in stats.values()),"Unexpected notification duplicate"
        page.goto(BASE+"/admin/messages")
        expect(page.get_by_text("Accepted by mail provider",exact=False)).to_be_visible()
        expect(page.get_by_text("Failed — contact this customer directly",exact=False)).to_be_visible()
        page.screenshot(path=str(OUT/"fixture-messages.png"),full_page=True)
        (OUT/"owner-write-checks.json").write_text(json.dumps({"status":"passed","fixture_only":True,"edit_seconds":elapsed,"unique_inquiries":len(messages),"mail_attempts":list(stats.values()),"staff_owner_route_denied":True,"opened_editor_no_overflow":True},indent=2))
        print("OWNER WRITE: passed, edit seconds",elapsed,"unique synthetic inquiries",len(messages))
        for ctx in [visitor,staff,owner]:ctx.close()
    elif MODE=="restart":
        staff=context(browser);page=staff.new_page();login(page,STAFF,PASSWORD)
        public_menu(page)
        records=read("messages");assert len(records)==2
        assert {m["notification"]["status"] for m in records}=={"accepted","failed"}
        page.goto(BASE+"/admin/messages")
        expect(page.get_by_text("TEST Guest",exact=False).first).to_be_visible()
        (OUT/"owner-restart-checks.json").write_text(json.dumps({"status":"passed","fixture_only":True,"saved_inquiries_after_restart":len(records),"staff_login_after_restart":True,"menu_update_after_restart":True},indent=2))
        print("OWNER RESTART: passed, two synthetic inquiries and menu edit survived")
        staff.close()
    else:raise ValueError("Unknown mode")
    browser.close()
