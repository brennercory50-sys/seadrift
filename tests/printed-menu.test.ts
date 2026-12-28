import assert from "node:assert/strict";
import {test} from "node:test";
import {MENU,getMenuItem} from "../lib/menu.ts";
import {DRINKS} from "../lib/drinks.ts";
test("photographed menu prices and required items",()=>{
 const expected:Record<string,number>={"classic-american-burger":1495,"seadrift-sampler":1795,"fried-mozzarella-sticks":1095,"salty-pretzel-sticks":675,"mini-pretzlers":775,"fishermans-sandwich":1395,"fish-n-chips":1495,"shrimp-boat-sandwich":1395,"gator-shore-sandwich":1495,"steamed-shrimp-baskets":1599,"quesadilla":1095,"italian-stallion":1295,"loaded-beach-skins":1095,"bbq-chicken-pizza":1595,"classic-cheese-pizza":1295,"lava-overload":795,"tiramisu-nightcap":795};
 for (const [id,price] of Object.entries(expected)) assert.equal(getMenuItem(id)?.priceCents,price,id);
 const ids=MENU.flatMap(s=>s.items.map(i=>i.id));assert.equal(new Set(ids).size,ids.length);
 const soft=DRINKS.find(s=>s.id==="nonalcoholic")!.items;
 assert.equal(soft.find(i=>i.id==="fountain-soda")?.priceCents,250);
 assert.equal(soft.find(i=>i.id==="hot-cocoa")?.priceCents,350);
});