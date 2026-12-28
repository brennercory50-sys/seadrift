import type { MenuItemDoc } from "./types";
export type DemoOption = { label: string; cents: number };
export type DemoGroup = { id: string; label: string; single?: boolean; options: DemoOption[] };
export type DemoSelections = Record<string, string[]>;
const options = (labels: string[], cents = 0): DemoOption[] => labels.map(label => ({label,cents}));
const group = (id: string,label: string,choices: DemoOption[],single = false): DemoGroup => ({id,label,options:choices,single});
export const PIZZA_TOPPINGS = ["Ham","Beef","Steak","Chicken","Bacon","Pepperoni","Onions","Olives","Tomatoes","Jalapeños","Spinach","Mushrooms","Peppers","Banana pepper","Pineapple","Extra cheese","Feta cheese","Parmesan"];
const PIZZA_INGREDIENTS: Record<string,string[]> = {
  "meat-lovers-pizza":["Pepperoni","Ham","Beef","Chicken","Steak","Cheese"],
  "veggie-supreme-pizza":["Peppers","Onions","Mushrooms","Black olives","Tomatoes","Cheese"],
  "hawaiian-pizza":["Ham","Pineapple","Cheese"], "pepperoni-pizza":["Pepperoni","Cheese"],
  "bbq-chicken-pizza":["Chicken","BBQ sauce","Onions","Mozzarella"],
  "classic-cheese-pizza":["Cheese"], "build-your-own-pizza":["Cheese"]
};
export function pizzaVisualIngredients(itemId:string,selections:DemoSelections):string[]{
 const removed=(selections.remove??[]).filter(x=>(PIZZA_INGREDIENTS[itemId]??[]).includes(x));
 const extras=(itemId==="build-your-own-pizza"||itemId==="classic-cheese-pizza")?(selections.toppings??[]).filter(x=>PIZZA_TOPPINGS.includes(x)):[];
 return [...new Set([...(PIZZA_INGREDIENTS[itemId]??[]).filter(x=>!removed.includes(x)),...extras])].filter(x=>!["Cheese","Mozzarella","BBQ sauce"].includes(x));
}
export function pizzaHasCheese(itemId:string,selections:DemoSelections):boolean{
 const cheese=itemId==="bbq-chicken-pizza"?"Mozzarella":"Cheese";
 return !(PIZZA_INGREDIENTS[itemId]?.includes(cheese) && (selections.remove??[]).includes(cheese));
}
export function pizzaSauce(itemId:string,selections:DemoSelections):"bbq"|"tomato"|"none"{
 return itemId==="bbq-chicken-pizza" ? ((selections.remove??[]).includes("BBQ sauce")?"none":"bbq") : "tomato";
}
export const SALAD_DRESSINGS=["Blue cheese","Ranch","Italian","Oil and vinegar","Greek","Balsamic","Thousand Island","Caesar"];
const SALADS:Record<string,string[]>={
 "house-shore":["Lettuce","Tomato","Onion","Cucumber","Cheddar","Croutons"],
 "side-salad":["Lettuce","Tomato","Onion","Cucumber","Cheddar","Croutons"],
 "caesar-salad":["Romaine","Parmesan","Croutons","Caesar dressing"],
 "side-caesar":["Romaine","Parmesan","Croutons","Caesar dressing"],
 "greek-island":["Romaine","Cucumber","Green pepper","Tomatoes","Red onion","Feta","Pepperoncini","Kalamata olives"],
 "harbor-chef":["Turkey","Ham","Provolone","Black olives","Cherry tomatoes","Red onion","Cucumber","Bell pepper","Feta","Croutons"]
};
const HANDHELDS: Record<string,string[]> = {
  "classic-american-burger":["American cheese","Lettuce","Tomato","Red onion","Pickles"],
  "swiss-burger":["Bacon","Swiss cheese","Lettuce","Tomato","Red onion","Pickles"],
  "bacon-bleu":["Bleu cheese","Sautéed onions","Bacon","Bleu cheese dressing"],
  "patty-melt":["Grilled onions","Swiss cheese","Thousand Island dressing"],
  "beach-blt":["Bacon","Lettuce","Tomato","Mayo"],
  "cuban-sandwich":["Ham","Pork","Swiss cheese","Mayo","Mustard","Pickles"],
  "chicken-sandwich":["Lettuce","Tomato","Red onion","Pickles"],
  "philly-sandwich":["Provolone","Green peppers","Onions","Mushrooms"],
  "reef-reuben":["Sauerkraut","Swiss cheese","Thousand Island dressing"],
  "seaside-pastrami":["Swiss cheese","Dijon mustard"],
  "sailors-club":["Turkey","Ham","Bacon","Swiss cheese","Provolone","Lettuce","Tomato","Red onion","Mayo"],
  "buffalo-chicken-caesar":["Romaine","Caesar dressing","Parmesan"],
  "fishermans-sandwich":["Lettuce","Tomato","Red onion","Pickles","Tartar sauce"],
  "shrimp-boat-sandwich":["Lettuce","Tomato","Onion","Cajun sauce"],
  "gator-shore-sandwich":["Lettuce","Tomato","Onion","Chipotle cream"],
  "veggie-sandwich":["Lettuce","Tomato","Onion","Cucumber","Carrots","Feta cheese","Green peppers"]
};
/** Explicit printed-menu choices; notes cover unconfirmed substitutions without guessing prices. */
export function demoGroups(item: MenuItemDoc, section: string): DemoGroup[] {
  const groups: DemoGroup[] = [];
  if (section === "pizza") {
    if (item.id === "build-your-own-pizza" || item.id === "classic-cheese-pizza") {
      groups.push(group("toppings","Build your pizza · $1 each",options(PIZZA_TOPPINGS,100)));
    }
    const ingredients=PIZZA_INGREDIENTS[item.id];
    if(ingredients) groups.push(group("remove","Leave off",options(ingredients)));
  }
  if(section==="burgers"){
    const ingredients=HANDHELDS[item.id];
    if(ingredients) groups.push(group("remove","Leave off",options(ingredients)));
    if(ingredients && item.id !== "veggie-sandwich") {
      groups.push(group("side","Side choice",[...options(["Chips"]),...options(["French fries","Onion rings","Tater kegs","Coleslaw"],200)],true));
      groups.push(group("wrap","Make it a wrap",options(["Wrap"],200)));
    }
    if(item.id==="swiss-burger") groups.push(group("extras","Extras",options(["Mushrooms"],100)));
    if(item.id==="bacon-bleu") groups.push(group("protein","Choose protein",options(["Burger","Fried chicken"]),true));
    if(item.id==="philly-sandwich") groups.push(group("protein","Choose protein",options(["Steak","Chicken"]),true));
    if(item.id==="chicken-sandwich") groups.push(group("preparation","Preparation",options(["Grilled","Blackened"]),true));
  }
  if(section==="salads"){
    const ingredients=SALADS[item.id];
    if(ingredients)groups.push(group("remove","Leave off",options(ingredients)));
    groups.push(group("dressing","Dressing choice",options([...SALAD_DRESSINGS,"No dressing"]),true));
    groups.push(group("extra-dressing","Extra dressing",options(SALAD_DRESSINGS,75),true));
  }
  if(item.id==="surfside-fries"){
    groups.push(group("seasoning","Seasoning",options(["Salt","Cajun"]),true));
    groups.push(group("fries-upgrade","Add chili or cheese",options(["Chili","Cheese"],item.addPriceCents??400),true));
  }
  if(item.id==="quesadilla") {
    groups.push(group("filling","Choose filling",[...options(["Cheese"]),...options(["Beef","Chicken","Shrimp"],200)],true));
    groups.push(group("remove","Leave off",options(["Salsa","Sour cream","Chips"])));
  }
  if(item.id==="steamed-shrimp-baskets") groups.push(group("portion","Portion",[...options(["Half pound"]),...options(["One pound"],800)],true));
  if(item.id==="fish-n-chips" || item.id==="fishermans-sandwich") groups.push(group("preparation","Preparation",options(["Fried","Grilled","Blackened"]),true));
  if(item.id==="fish-n-chips") groups.push(group("remove","Leave off",options(["Fries","Tartar sauce"])));
  if(item.id==="shrimp-boat-sandwich" || item.id==="gator-shore-sandwich") {
    groups.push(group("remove","Leave off",options(HANDHELDS[item.id])));
    groups.push(group("side","Side choice",[...options(["Chips"]),...options(["French fries","Onion rings","Tater kegs","Coleslaw"],200)],true));
    groups.push(group("wrap","Make it a wrap",options(["Wrap"],200)));
    if(item.id==="shrimp-boat-sandwich") groups.push(group("preparation","Preparation",options(["Fried","Firecracker"]),true));
  }
  if(["italian-stallion","ham-blaster","chicken-tenders"].includes(item.id) && item.addLabel && item.addPriceCents!==undefined) groups.push(group("extras","Add on",options([item.addLabel],item.addPriceCents)));
  if(item.id==="drifters-breakfast-sandwich") groups.push(group("protein","Choose protein",options(["Ham","Bacon"]),true));
  if(item.id==="reef-reuben") groups.push(group("protein","Choose meat",options(["Corned beef","Pastrami"]),true));
  if(item.id==="loaded-beach-skins") groups.push(group("remove","Leave off",options(["Bacon","Cheddar","Green onions","Sour cream"])));
  if(item.id==="italian-stallion") groups.push(group("remove","Leave off",options(["Salami","Ham","Pepperoni","Provolone","Lettuce","Tomato"])));
  if(item.id==="touchdown-wings") groups.push(group("flavor","Wing flavor",options(["Mild","Medium","Hot","Suicide","Lemon Pepper","Cajun","Teriyaki","BBQ","Garlic Parm"]),true));
  if(item.id==="shrimp-skewers") groups.push(group("preparation","Preparation",options(["Grilled","Blackened"]),true));
  if(item.id==="homemade-chili" || item.id==="soup-of-the-day") {
    if(item.addLabel && item.addPriceCents!==undefined) groups.push(group("extras","Add on",options([item.addLabel],item.addPriceCents)));
  }
  if(item.id==="lava-overload") groups.push(group("size","Size",[...options(["Small"]),...options(["Large"],400)],true));
  return groups;
}
export function selectedDemoOptions(groups: DemoGroup[], selections: DemoSelections): DemoOption[] {
  return groups.flatMap(g=>{
    const wanted = selections[g.id] ?? [];
    const matched = g.options.filter(o=>wanted.includes(o.label));
    return g.single ? matched.slice(0,1) : matched;
  });
}
export function demoUnitCents(item: MenuItemDoc,section:string,selections:DemoSelections):number{
  return item.priceCents + selectedDemoOptions(demoGroups(item,section),selections).reduce((sum,o)=>sum+o.cents,0);
}
