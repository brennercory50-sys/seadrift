"""Independent local lab checks: WebKit emulation, semantic audit and cold Chromium timing.
No production requests, orders, or form submissions. Not field Core Web Vitals or WCAG certification.
"""
import json
import statistics
import sys
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

base, output = sys.argv[1:]
assert urlsplit(base).hostname == "127.0.0.1"
out=Path(output)
routes=["/","/menu","/drinks","/game-day","/specials","/events","/contact","/gallery"]
report={"scope":"Local synthetic measurements, WebKit emulation (not physical iOS Safari), semantic checks only", "webkit":[], "seo_accessibility":[], "performance":[]}
def local_only(context):
    context.route("**/*", lambda route: route.continue_() if urlsplit(route.request.url).hostname=="127.0.0.1" else route.abort())
with sync_playwright() as p:
    webkit=p.webkit.launch()
    for size in [(390,844),(844,390)]:
        ctx=webkit.new_context(viewport={"width":size[0],"height":size[1]},device_scale_factor=2,is_mobile=True,has_touch=True,reduced_motion="reduce")
        local_only(ctx)
        for path in routes if size[0]<size[1] else ["/","/menu","/game-day","/contact"]:
            page=ctx.new_page()
            errors=[];page.on("pageerror",lambda error:errors.append(str(error)))
            response=page.goto(base+path,wait_until="domcontentloaded",timeout=45000)
            expect(page.locator("main").first).to_be_visible()
            page.evaluate("document.fonts.ready")
            page.screenshot(path=str(out/f"webkit-{size[0]}-{path.strip('/').replace('/','-') or 'home'}.png"))
            dimensions=page.evaluate("""() => ({viewport:innerWidth, documentWidth:document.documentElement.scrollWidth, offenders:[...document.querySelectorAll("body *")].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+1||r.left< -1)&&!e.closest("[aria-hidden=true]")}).slice(0,30).map(e=>({tag:e.tagName,id:e.id,classes:typeof e.className==="string"?e.className:"",left:Math.round(e.getBoundingClientRect().left),right:Math.round(e.getBoundingClientRect().right)}))})""")
            overflow=dimensions["documentWidth"]>dimensions["viewport"]+1
            if path=="/" and size[0]<size[1]:
                button=page.get_by_role("button",name="Open menu")
                button.click();expect(page.locator("#mnav a[href='/specials']")).to_be_visible()
                page.keyboard.press("Escape")
                expect(button).to_have_attribute("aria-expanded","false")
            report["webkit"].append({"route":path,"viewport":size,"http_status":response.status if response else None,"overflow":overflow,"dimensions":dimensions,"errors":errors})
            page.close()
        ctx.close()
    webkit.close()
    browser=p.chromium.launch()
    ctx=browser.new_context(viewport={"width":390,"height":844},reduced_motion="reduce")
    local_only(ctx)
    for path in routes:
        page=ctx.new_page()
        page.goto(base+path,wait_until="domcontentloaded")
        findings=page.evaluate("""() => {
          const visible=e=>!!e.getClientRects().length && getComputedStyle(e).visibility!=='hidden';
          const name=e=>e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.title||e.innerText||Array.from(e.labels||[]).map(l=>l.innerText).join(' ')||e.querySelector('img')?.alt||'';
          const badJson=[...document.querySelectorAll('script[type="application/ld+json"]')].filter(e=>{try{JSON.parse(e.textContent);return false}catch{return true}}).length;
          return {title:document.title,description:document.querySelector('meta[name="description"]')?.content||'',canonical:document.querySelector('link[rel="canonical"]')?.href||'',lang:document.documentElement.lang,h1:document.querySelectorAll('main h1').length,invalidJsonLd:badJson,missingAlt:[...document.images].filter(e=>!e.hasAttribute('alt')).length,unnamedControls:[...document.querySelectorAll('main button,main input:not([type="hidden"]),main select,main textarea')].filter(e=>visible(e)&&!name(e).trim()).map(e=>({tag:e.tagName,type:e.getAttribute('type')||'',id:e.id})),skipLink:!!document.querySelector('a[href="#main"]')};
        }""")
        report["seo_accessibility"].append({"route":path,**findings});page.close()
    ctx.close()
    for path in ["/","/menu","/game-day"]:
        samples=[]
        for _ in range(3):
            ctx=browser.new_context(viewport={"width":390,"height":844},is_mobile=True,has_touch=True,reduced_motion="reduce")
            local_only(ctx)
            page=ctx.new_page()
            page.add_init_script("""window.__sdLab={lcp:null,lcpElement:null,cls:0};try{new PerformanceObserver(list=>{for(const e of list.getEntries()){window.__sdLab.lcp=e.startTime;window.__sdLab.lcpElement={tag:e.element?.tagName||null,id:e.element?.id||null,url:e.url?new URL(e.url,location.href).pathname:null}}}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__sdLab.cls+=e.value}).observe({type:'layout-shift',buffered:true})}catch{}""")
            cdp=ctx.new_cdp_session(page)
            cdp.send("Network.enable")
            cdp.send("Network.setCacheDisabled",{"cacheDisabled":True})
            cdp.send("Network.emulateNetworkConditions",{"offline":False,"latency":150,"downloadThroughput":200000,"uploadThroughput":93750})
            cdp.send("Emulation.setCPUThrottlingRate",{"rate":4})
            page.goto(base+path,wait_until="load",timeout=60000)
            page.wait_for_timeout(1800)
            samples.append(page.evaluate("""() => ({...window.__sdLab,transferBytes:Math.round(performance.getEntriesByType('resource').reduce((sum,e)=>sum+(e.transferSize||0),0)),loadMs:performance.getEntriesByType('navigation')[0]?.loadEventEnd||0,largestResources:performance.getEntriesByType('resource').filter(e=>e.transferSize>0).sort((a,b)=>b.transferSize-a.transferSize).slice(0,10).map(e=>({path:new URL(e.name,location.href).pathname,bytes:e.transferSize,initiator:e.initiatorType}))})"""))
            ctx.close()
        lcp=[s["lcp"] for s in samples if s["lcp"] is not None]
        report["performance"].append({"route":path,"profile":"cold browser; 150ms latency, 1.6Mbps down, 4x CPU, reduced motion, external browser requests blocked", "samples":samples,"medianLcpMs":statistics.median(lcp) if lcp else None,"medianTransferBytes":statistics.median(s["transferBytes"] for s in samples),"maxObservedCls":max(s["cls"] for s in samples)})
    browser.close()
(out/"release-quality.json").write_text(json.dumps(report,indent=2))
failures=[r for r in report["webkit"] if not r["http_status"] or r["http_status"]>=400 or r["overflow"] or r["errors"]]
semantic=[r for r in report["seo_accessibility"] if not r["title"] or not r["description"] or not r["canonical"] or r["h1"]!=1 or r["invalidJsonLd"] or not r["lang"] or r["missingAlt"] or r["unnamedControls"] or not r["skipLink"]]
print(f"WebKit: {len(report['webkit'])} emulated checks, {len(failures)} failures. Semantic metadata: {len(semantic)} flagged routes. Performance: {len(report['performance'])} measured routes.")
for row in report["performance"]:
    print(f"Lab {row['route']}: median LCP {row['medianLcpMs']}ms; median resource transfer {row['medianTransferBytes']} bytes; max CLS {row['maxObservedCls']:.5f}")
print("Review unnamed controls, contrast, real devices and measured budgets separately.")
raise SystemExit(bool(failures or semantic))
