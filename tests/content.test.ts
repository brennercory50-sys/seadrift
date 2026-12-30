/* Run with `npm test`. Covers the date rules and login security that the
   dashboard's automation depends on. Pure modules only: no server needed. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { collectDailyOffers } from "../lib/content/offers.ts";
import { filterMenuSections } from "../lib/content/menu-filter.ts";
import { buildConfig } from "../lib/content/program.ts";
import { addDays, barDate, inRange, rangeLabel, timeLabel, toBarMinutes, weekdayOf } from "../lib/content/time.ts";
import type { Hours } from "../lib/content/types.ts";
import { createToken, hashPassword, readToken, Throttle, verifyPassword } from "../lib/server/crypto.ts";

const HOURS: Hours = {
  opens: "11:00",
  closes: "02:00",
  kitchenCloses: "01:00",
  happyHour: { ends: "19:00", allDaySunday: true, deal: "$5 drafts", draftPrice: "$5", draftRegular: "$7" },
  closures: [
    { id: "a", date: "2026-12-25", label: "Christmas Day", closed: true },
    { id: "b", date: "2026-07-04", label: "Fourth of July", closed: false },
  ],
};

test("the bar day runs until 5 AM Eastern", () => {
  // 1:30 AM Saturday in Ormond Beach still counts as Friday night.
  assert.equal(barDate(new Date("2026-12-12T06:30:00Z")), "2026-12-11");
  // 5:00 AM starts the new day (Tonight posts clear here).
  assert.equal(barDate(new Date("2026-12-12T10:00:00Z")), "2026-12-12");
  // Summer time: 4:59 AM EDT is still the night before.
  assert.equal(barDate(new Date("2026-07-05T08:59:00Z")), "2026-07-04");
});

test("dates and weekdays", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(weekdayOf("2026-12-11"), 5); // Friday
  assert.ok(inRange("2026-12-12", "2026-12-11", "2026-12-13"));
  assert.ok(!inRange("2026-12-14", "2026-12-11", "2026-12-13"));
});

test("after-midnight times sort after the evening", () => {
  assert.ok(toBarMinutes("01:00") > toBarMinutes("23:00"));
  assert.equal(timeLabel("21:00"), "9PM");
  assert.equal(rangeLabel("11:00", "02:00"), "11AM – 2AM");
});

test("closures drop off once their date has passed", () => {
  const cfg = buildConfig(HOURS, [], "2026-12-11");
  assert.deepEqual(cfg.closures.map((c) => c.label), ["Christmas Day"]);
  assert.equal(buildConfig(HOURS, [], "2026-12-26").closures.length, 0);
});

test("the week is built Monday first with the hours labels", () => {
  const cfg = buildConfig(HOURS, [{ day: 2, allDay: { title: "Taco Tuesday" } }]);
  assert.equal(cfg.week.length, 7);
  assert.equal(cfg.week[0].day, 1);
  assert.equal(cfg.week[1].allDay?.title, "Taco Tuesday");
  assert.equal(cfg.labels.happyHour, "11AM – 7PM");
  assert.ok(cfg.happyHourAllDaySunday);
});

test("passwords are hashed and checked", async () => {
  const stored = await hashPassword("Correct-horse-9");
  assert.ok(stored.startsWith("scrypt$"));
  assert.ok(await verifyPassword("Correct-horse-9", stored));
  assert.ok(!(await verifyPassword("wrong-horse-9", stored)));
});

test("session tokens can't be forged or reused after expiry", () => {
  const secret = "test-secret-test-secret-test-secret";
  const claims = { u: "user1", v: 1, e: Math.floor(Date.now() / 1000) + 60 };
  const token = createToken(claims, secret);
  assert.equal(readToken(token, secret)?.u, "user1");
  assert.equal(readToken(token, "another-secret-another-secret"), null);
  assert.equal(readToken(token.slice(0, -2) + "xx", secret), null);
  assert.equal(readToken(token, secret, Date.now() + 120_000), null);
});

test("login attempts are throttled", () => {
  const t = new Throttle(3, 60_000);
  for (let i = 0; i < 3; i++) t.hit("ip");
  assert.ok(t.blocked("ip"));
  assert.ok(!t.blocked("other"));
});

test("daily offers honor closure, expiry and exact duplicate priority", () => {
  const weekly = [{ day: 5 as const, allDay: { title:"Fish Friday", lane:"kitchen" as const } }];
  const dated = [{id:"d",title:"Taco deal",price:"$5",kind:"food" as const,startDate:"2026-12-17",endDate:"2026-12-18"}];
  const tonight = {date:"2026-12-18",headline:"Today",foodSpecials:[{name:"Taco deal",price:"$5"}],drinkSpecials:[],bartenders:[]};
  const offers = collectDailyOffers("2026-12-18",HOURS,weekly,dated,tonight);
  assert.deepEqual(offers.map(o=>[o.name,o.source]),[["Taco deal","tonight"],["Fish Friday","weekly"]]);
  assert.equal(collectDailyOffers("2026-12-19",HOURS,weekly,dated,tonight).length,0);
  assert.equal(collectDailyOffers("2026-12-25",HOURS,weekly,dated,tonight).length,0);
});
test("menu filtering matches tokens and respects owner availability and hidden items", () => {
  const sections = [{id:"burgers",title:"Burgers",items:[
    {id:"a",name:"Swiss burger",desc:"Mushrooms",priceCents:1200,hot:true},
    {id:"b",name:"Double burger",priceCents:1500,soldOut:true,hot:true},
    {id:"c",name:"Secret burger",priceCents:900,hidden:true}
  ]}];
  assert.equal(filterMenuSections(sections,{query:"burger mushrooms"})[0].items[0].id,"a");
  assert.equal(filterMenuSections(sections,{query:"burger",availableOnly:true})[0].items.length,1);
  assert.equal(filterMenuSections(sections,{query:"burger",popularOnly:true})[0].items.length,1);
  assert.equal(filterMenuSections(sections,{query:"secret"}).length,0);
});

test("corrupt password records fail closed without throwing", async () => {
  const stored = await hashPassword("Fixture-password-9");
  const parts = stored.split("$");
  assert.equal(await verifyPassword("anything", [...parts.slice(0, 5), "!"].join("$")), false);
  assert.equal(await verifyPassword("anything", stored + "$extra"), false);
  assert.equal(await verifyPassword("anything", stored.replace("scrypt$16384$", "scrypt$2$")), false);
  assert.equal(await verifyPassword("Fixture-password-9", stored), true);
});

test("signed malformed session claims and extra segments are rejected", () => {
  const secret = "test-secret-test-secret-test-secret";
  const e = Math.floor(Date.now() / 1000) + 60;
  assert.equal(readToken(createToken({ u: "", v: 1, e }, secret), secret), null);
  assert.equal(readToken(createToken({ u: "test", v: 1.5, e }, secret), secret), null);
  assert.equal(readToken(createToken({ u: "test", v: 1, e: e + 0.5 }, secret), secret), null);
  assert.equal(readToken(createToken({ u: "test", v: 1, e }, secret) + ".extra", secret), null);
});
