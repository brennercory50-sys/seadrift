import assert from "node:assert/strict";
import {test} from "node:test";
import {demoGroups,demoUnitCents,PIZZA_TOPPINGS,pizzaVisualIngredients,pizzaHasCheese,pizzaSauce,SALAD_DRESSINGS} from "../lib/content/demo-order.ts";
test("printed pizza base plus unique $1 toppings; ignores unknowns",()=>{
  const item={id:"build-your-own-pizza",name:"Build Your Own Pizza",priceCents:1295};
  assert.equal(PIZZA_TOPPINGS.length,18);
  assert.equal(demoUnitCents(item,"pizza",{toppings:["Pepperoni","Pepperoni","Mushrooms","Imaginary"],remove:["Cheese"]}),1495);
  assert.equal(demoUnitCents(item,"pizza",{}),1295);
});
test("printed sandwich upgrades and removals",()=>{
  const item={id:"swiss-burger",name:"Swiss Burger",priceCents:1595};
  assert.equal(demoUnitCents(item,"burgers",{side:["French fries","Coleslaw"],extras:["Mushrooms"],remove:["Red onion"]}),1895);
  assert.ok(demoGroups(item,"burgers").find(g=>g.id==="remove")?.options.some(o=>o.label==="Red onion"));
});
test("printed dessert size and soup add-on",()=>{
  assert.equal(demoUnitCents({id:"lava-overload",name:"Lava Overload",priceCents:795},"desserts",{size:["Large"]}),1195);
  assert.equal(demoUnitCents({id:"homemade-chili",name:"Chili",priceCents:795,addLabel:"Add grilled cheese",addPriceCents:200},"soup",{extras:["Add grilled cheese"]}),995);
});

test("pizza layers follow selections and preset removals",()=>{
 assert.deepEqual(pizzaVisualIngredients("build-your-own-pizza",{toppings:["Pepperoni","Mushrooms","Unknown"]}),["Pepperoni","Mushrooms"]);
 assert.deepEqual(pizzaVisualIngredients("hawaiian-pizza",{remove:["Pineapple"]}),["Ham"]);
 assert.equal(pizzaHasCheese("classic-cheese-pizza",{remove:["Cheese"]}),false);
});
test("printed menu seafood portions and quesadilla choices",()=>{
  const shrimp={id:"steamed-shrimp-baskets",name:"Steamed Shrimp Baskets",priceCents:1599};
  assert.equal(demoUnitCents(shrimp,"seafood",{portion:["One pound"]}),2399);
  const quesadilla={id:"quesadilla",name:"Quesadilla",priceCents:1095};
  for(const filling of ["Beef","Chicken","Shrimp"]) assert.equal(demoUnitCents(quesadilla,"starters",{filling:[filling]}),1295);
  assert.equal(demoUnitCents(quesadilla,"starters",{filling:["Cheese"]}),1095);
});
test("pizza preview follows valid charged choices and does not substitute tomato for removed BBQ sauce",()=>{
 assert.equal(pizzaSauce("bbq-chicken-pizza",{remove:["BBQ sauce"]}),"none");
 assert.equal(pizzaSauce("bbq-chicken-pizza",{}),"bbq");
 assert.equal(pizzaHasCheese("pepperoni-pizza",{remove:["Cheese"]}),false);
 assert.deepEqual(pizzaVisualIngredients("pepperoni-pizza",{toppings:["Mushrooms"]}),["Pepperoni"]);
});
test("official menu fries and dressing upgrades use integer cents and mutually exclusive choices",()=>{
 const fries={id:"surfside-fries",name:"Surfside Fries",priceCents:795,addPriceCents:400};
 assert.equal(demoUnitCents(fries,"starters",{"fries-upgrade":["Chili","Cheese"],seasoning:["Cajun"]}),1195);
 const salad={id:"house-shore",name:"House Shore",priceCents:1095};
 assert.equal(SALAD_DRESSINGS.length,8);
 assert.equal(demoUnitCents(salad,"salads",{dressing:["Ranch"],"extra-dressing":["Caesar"]}),1170);
 assert.equal(demoUnitCents(salad,"salads",{"extra-dressing":["Fake"]}),1095);
});
