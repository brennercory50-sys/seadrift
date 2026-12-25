import assert from "node:assert/strict";
const base = "http://127.0.0.1:3000";
for (const route of ["/", "/menu", "/contact", "/game-day", "/drinks"]) {
  const response = await fetch(base + route);
  assert.equal(response.status, 200, route);
  assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/i, route);
  const html = await response.text();
  assert.match(html, /Website preview/, route);
  assert.doesNotMatch(html, /href="\/(shop|order)(?:[?"#\/]|$)/, route);
  if (route === "/contact") {
    assert.doesNotMatch(html, /<form\b/i);
    // React may separate adjacent text nodes with HTML comment markers.
    assert.match(html.replace(/<!--[\s\S]*?-->/g, ""), /Please call\s+386-333-9786/);
    assert.match(html, /href="tel:\+13863339786"/);
  }
}
for (const route of ["/shop", "/order"]) {
  const response = await fetch(base + route, { redirect: "manual" });
  assert.ok([303, 307, 308].includes(response.status), route + " status " + response.status);
  assert.equal(new URL(response.headers.get("location"), base).pathname, "/menu");
}
const sitemap = await fetch(base + "/sitemap.xml");
assert.equal(sitemap.status, 200);
assert.doesNotMatch(await sitemap.text(), /<loc>/);
console.log("Preview safety smoke passed; no real inquiries submitted.");
