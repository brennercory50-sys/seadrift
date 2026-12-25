"""Read-only browser audit. Own candidate only on loopback; synthetic scoreboard only."""
import json, os, sys, traceback
from datetime import datetime, timezone, timedelta
from pathlib import Path
from urllib.parse import urlsplit, urljoin, unquote
from playwright.sync_api import sync_playwright, expect

BASE="http://127.0.0.1:3000"
OUT=Path(sys.argv[1]); OUT.mkdir(parents=True,exist_ok=True)
PAGES=["/","/menu","/drinks","/happy-hour","/game-day","/specials","/events","/gallery","/about","/sports-bar-ormond-beach","/contact"]
WIDTHS=[320,390,768,1024,1440,1920]
CORE=["/","/menu","/specials","/game-day","/events","/contact"]
AXE=Path("node_modules/axe-core/axe.min.js")
records=[]; links=set(); failures=[]
def slug(path): return path.strip("/").replace("/","-") or "home"
def save(): (OUT/"browser-audit.json").write_text(json.dumps({"records":records,"failures":failures,"internal_links":sorted(links)},indent=2))
def check(record,condition,label):
    if not condition: record["issues"].append(label)

def local_only(route):
    u=urlsplit(route.request.url)
    if u.scheme in ("data","blob") or u.hostname in ("127.0.0.1","localhost"): route.continue_()
    else: route.abort()

def inspect(browser,engine,path,width,axe=False,shot=False):
    record={"route":path,"width":width,"engine":engine,"issues":[]}
    ctx=browser.new_context(viewport={"width":width,"height":900},reduced_motion="reduce",timezone_id="America/New_York")
    ctx.route("**/*",local_only)
    page=ctx.new_page(); errors=[]; bad=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("response",lambda r: bad.append([r.status,urlsplit(r.url).path]) if urlsplit(r.url).hostname=="127.0.0.1" and r.status>=400 else None)
    try:
        response=page.goto(BASE+path,wait_until="domcontentloaded",timeout=30000)
        page.evaluate("document.fonts.ready"); page.wait_for_timeout(200)
        record["http_status"]=response.status
        check(record,response.status==200,"HTTP status")
        record["headers"]={k:response.headers.get(k) for k in ["x-robots-tag","x-content-type-options","x-frame-options","referrer-policy","content-security-policy","permissions-policy"]}
        check(record,all(record["headers"].values()),"Missing baseline headers")
        record["metrics"]=page.evaluate("""() => ({viewport:innerWidth,width:document.documentElement.scrollWidth, title:document.title,h1:[...document.querySelectorAll('main h1')].map(e=>e.textContent.trim()),description:document.querySelector('meta[name=description]')?.content??null,canonical:document.querySelector('link[rel=canonical]')?.href??null,main:document.querySelectorAll('main').length,robots:document.querySelector('meta[name=robots]')?.content??null,links:[...new Set([...document.querySelectorAll('a[href]')].filter(e=>e.getClientRects().length).map(e=>e.href))],headings:[...document.querySelectorAll('main h1,main h2,main h3,main h4,main h5,main h6')].map(e=>[e.tagName,e.textContent.trim().slice(0,100)]),overflow:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+2&&e.getBoundingClientRect().width>0&&getComputedStyle(e).position!=='fixed').slice(0,12).map(e=>({tag:e.tagName,className:String(e.className).slice(0,100),right:Math.round(e.getBoundingClientRect().right)}))})""")
        m=record["metrics"]; check(record,m["width"]<=width+1,"Horizontal overflow");check(record,m["main"]==1 and len(m["h1"])==1,"Main/H1 count");check(record,bool(m["title"] and m["description"]),"Missing metadata");check(record,page.locator('script[type="application/ld+json"]').count()==0,"Structured data exposed on preview")
        check(record,not any(urlsplit(x).path in ("/shop","/order","/careers-demo.html") for x in m["links"] if urlsplit(x).hostname=="127.0.0.1"),"Commerce/demo link exposed")
        for link in m["links"]:
            u=urlsplit(link)
            if u.hostname=="127.0.0.1":links.add(u.path+("?" + u.query if u.query else "")+("#"+u.fragment if u.fragment else ""))
        check(record,page.get_by_text("Website preview",exact=False).count()>0,"Missing preview banner")
        if path=="/contact":check(record,page.locator("main form").count()==0,"Inquiry forms exposed");check(record,page.locator('main a[href="tel:+13863339786"]').count()>0,"Missing phone action")
        if path=="/":check(record,page.locator("[data-count]").all_text_contents()==["42","3","4"],"Wrong initial stats")
        if axe:
            page.add_script_tag(path=str(AXE))
            violations=page.evaluate("""async () => (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))""")
            record["axe"]=violations
            check(record,not violations,"WCAG automated violations")
        if shot:
            page.screenshot(path=str(OUT/f"{engine}-{slug(path)}-{width}.png"),full_page=width in (390,1440),animations="disabled",timeout=30000)
        record["page_errors"]=errors;record["first_party_http_errors"]=bad
        check(record,not errors,"Uncaught page errors");check(record,not bad,"First-party HTTP errors")
    except Exception as exc:record["issues"].append(str(exc)[:400])
    finally:
        ctx.close(); records.append(record);save()

def scenario(browser):
    ctx=browser.new_context(viewport={"width":390,"height":844},reduced_motion="reduce")
    ctx.route("**/*",local_only)
    page=ctx.new_page()
    def run(name,fn):
        record={"scenario":name,"issues":[]}
        try:fn()
        except Exception as e:record["issues"].append(str(e)[:500])
        records.append(record);save()
    def menu():
        page.goto(BASE+"/menu"); search=page.get_by_role("searchbox",name="Search the food menu")
        search.fill("TEST_NO_SUCH_DISH");expect(page.get_by_role("heading",name="No matching dishes")).to_be_visible()
        page.get_by_role("button",name="Clear menu search").click();expect(search).to_have_value("")
    run("Menu search/no-results/clear",menu)
    def nav():
        page.goto(BASE);button=page.get_by_role("button",name="Open menu");button.click()
        expect(page.get_by_role("button",name="Close menu")).to_have_attribute("aria-expanded","true")
        page.keyboard.press("Escape");expect(button).to_have_attribute("aria-expanded","false");expect(button).to_be_focused()
    run("Keyboard mobile navigation",nav)
    def games():
        resp=ctx.request.get(BASE+"/api/games");assert resp.ok
        body=resp.json();assert body["games"] and all(g["id"].endswith("-current") for g in body["games"]),body
        assert "no-store" in resp.headers["cache-control"]
        page.goto(BASE+"/game-day");expect(page.get_by_text("TEST Away",exact=False).first).to_be_visible(timeout=15000)
        page.route("**/api/games",lambda r:r.fulfill(status=503,body="fixture unavailable"))
        page.reload();expect(page.get_by_text("Live games are unavailable.",exact=False)).to_be_visible(timeout=15000)
        expect(page.get_by_text("TEST Away",exact=False)).to_have_count(0)
        page.unroute("**/api/games")
    run("Scoreboard current-day filter, cache header, feed failure",games)
    def routes():
        for route,dest in [("/shop","/menu"),("/order","/menu"),("/careers-demo.html","/contact")]:
            r=ctx.request.get(BASE+route,max_redirects=0);assert r.status in (303,307,308),(route,r.status);assert urlsplit(urljoin(BASE,r.headers["location"])).path==dest
        assert ctx.request.get(BASE+"/admin",max_redirects=0).status==403
        assert ctx.request.get(BASE+"/audit-test-missing-page").status==404
        assert "<loc>" not in ctx.request.get(BASE+"/sitemap.xml").text()
    run("Disabled commerce, admin protection, 404 and sitemap",routes)
    def timing():
        # January 15, 2027 is a Friday. Test the night after Friday with fixed Eastern offsets.
        checks=[("2027-01-15T10:59:00-05:00","Closed",None),("2027-01-15T11:00:00-05:00","Open now","Full menu"),("2027-01-15T19:00:00-05:00","Open now","Full menu"),("2027-01-16T00:59:00-05:00","Open now","Full menu"),("2027-01-16T01:30:00-05:00","Open now","Late-night fried food"),("2027-01-16T02:00:00-05:00","Closed",None),("2027-01-17T12:00:00-05:00","Closed today",None)]
        for date,status,kitchen in checks:
            page.clock.set_fixed_time(datetime.fromisoformat(date));page.goto(BASE)
            bug=page.get_by_role("group",name="Seadrift right now")
            expect(bug.get_by_text(status,exact=True)).to_be_visible()
            if kitchen:expect(bug.get_by_text(kitchen,exact=True)).to_be_visible()
    run("Time test: six boundaries and fixture holiday closure",timing)
    def internal():
        for link in sorted(links):
            u=urlsplit(link)
            r=ctx.request.get(BASE+u.path+("?" + u.query if u.query else ""),timeout=15000)
            assert r.status<400,(link,r.status)
            if u.fragment:
                page.goto(BASE+u.path+("?" + u.query if u.query else ""))
                assert page.evaluate("(id)=>Boolean(document.getElementById(id)||document.getElementsByName(id).length)",unquote(u.fragment)),link
    run("All discovered internal links and anchors",internal)
    ctx.close()

with sync_playwright() as p:
    chromium=p.chromium.launch()
    for w in WIDTHS:
        for route in PAGES:inspect(chromium,"chromium",route,w,axe=w in (390,1440),shot=True)
    scenario(chromium);chromium.close()
    for engine in ["firefox","webkit"]:
        try:
            browser=getattr(p,engine).launch()
            for path in CORE:inspect(browser,engine,path,390,shot=True)
            browser.close()
        except Exception as e:records.append({"engine":engine,"issues":[str(e)[:400]]});save()
failures=[r for r in records if r.get("issues")]
save()
print(f"AUDIT: {len(records)} records; {len(failures)} failed. See browser-audit.json.")
for r in failures:
    print("ISSUE",r.get("engine"),r.get("route",r.get("scenario")),r.get("width"),"; ".join(r["issues"])[:500])
    print("DIAGNOSTICS",json.dumps({"overflow":r.get("metrics",{}).get("overflow",[]),"axe":r.get("axe",[])}))
sys.exit(1 if failures else 0)
