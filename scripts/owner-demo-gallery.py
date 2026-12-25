"""Create an offline, self-contained screenshot presentation from real browser captures.
No mockup image is treated as a working site. No network requests."""
import argparse
import base64
import html
import io
import json
from pathlib import Path
from PIL import Image

p = argparse.ArgumentParser()
p.add_argument("evidence", type=Path)
p.add_argument("output", type=Path)
p.add_argument("--commit", default="unknown")
args = p.parse_args()
data = json.loads((args.evidence / "evidence.json").read_text())
names = {"home":"Home", "food":"Food menu", "drinks":"Drinks", "sports":"Live sports",
         "specials":"Daily specials", "entertainment":"Entertainment", "contact":"Contact", "gallery":"Photo gallery"}
captures = {}
for rec in data["captures"]:
    if rec["status"] != "captured" or rec.get("page_errors") or rec.get("checks", {}).get("horizontalOverflow") or rec.get("checks", {}).get("brokenImages"):
        raise SystemExit("Unverified capture: " + str(rec["route"]))
    path = args.evidence / rec["screenshot"]
    with Image.open(path) as src:
        image = src.convert("RGB")
        if image.width > 1100:
            image.resize((1100, round(image.height * 1100 / image.width)), Image.Resampling.LANCZOS).save(buf := io.BytesIO(), format="JPEG", quality=78, optimize=True)
        else:
            image.save(buf := io.BytesIO(), format="JPEG", quality=78, optimize=True)
    captures.setdefault(rec["design"], {})[rec["viewport"]] = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()
if len(data["captures"]) != len(names) * 4 or any(len(captures.get(k, {})) != 4 for k in names):
    raise SystemExit("Expected all route/viewport captures")
options = "".join(f'<option value="{k}">{html.escape(v)}</option>' for k,v in names.items())
payload = json.dumps(captures, separators=(",",":")).replace("</", "<\\/")
doc = """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SeaDrift | Website preview</title><style>
*{box-sizing:border-box}body{margin:0;background:#041015;color:#edfafa;font:16px system-ui,sans-serif}
header{position:sticky;top:0;z-index:1;background:#07191ff5;padding:18px;border-bottom:1px solid #3be6ea}
h1{margin:0;font:italic bold clamp(25px,5vw,42px) Georgia,serif;color:#e4f1f4}p{margin:7px 0;color:#afcbd1}
.controls{display:flex;flex-wrap:wrap;gap:12px;margin-top:15px}label{display:grid;gap:4px}
select{font:inherit;background:#0d2933;border:1px solid #41cbd1;color:white;padding:10px;border-radius:8px}
main{padding:16px;text-align:center}img{max-width:100%;height:auto;border:1px solid #27838c;border-radius:10px}
small{color:#95b7be}a{color:#55f8ff}
</style></head><body><header><h1>SeaDrift Website Preview</h1>
<p>Presented by NXT Level Builds · Proposed partnership</p><small>Actual captured pages, not a live website. Build: COMMIT</small>
<div class="controls"><label>Page<select id="page">OPTIONS</select></label>
<label>Screen size<select id="screen"><option value="desktop">Desktop</option><option value="iphone-viewport">iPhone viewport</option><option value="android-viewport">Android viewport</option><option value="tablet">Tablet</option></select></label></div>
</header><main><img id="capture" alt="Rendered SeaDrift website preview"><p>Captured from the local development build. Data and photography remain subject to owner confirmation.</p></main>
<script>const captures=PAYLOAD;const page=document.getElementById("page"),screen=document.getElementById("screen"),img=document.getElementById("capture");
function show(){img.src=captures[page.value][screen.value];img.alt=page.options[page.selectedIndex].text+" — "+screen.options[screen.selectedIndex].text;window.scrollTo(0,0)}
page.addEventListener("change",show);screen.addEventListener("change",show);show();</script></body></html>"""
args.output.write_text(doc.replace("COMMIT", html.escape(args.commit)).replace("OPTIONS", options).replace("PAYLOAD", payload),encoding="utf-8")
