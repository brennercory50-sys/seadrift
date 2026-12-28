export type MenuItem = {
  id: string;
  name: string;
  desc?: string;
  priceCents: number;
  hot?: boolean;
  addLabel?: string;
  addPriceCents?: number;
  /** Shown price is a starting price — final total is settled at pickup. */
  variablePrice?: boolean;
};

export type MenuSection = {
  id: string;
  title: string;
  blurb?: string;
  items: MenuItem[];
};

export const MENU: MenuSection[] = [
  {
    id: "starters",
    title: "First Down Starters",
    blurb: "Shareable bites and bar favorites. Loaded nachos, fries or tater kegs are also listed on the printed menu; ask staff for size prices.",
    items: [
      { id: "salty-pretzel-sticks", name: "Salty Pretzel Sticks", desc: "Three pretzels with cheese sauce.", priceCents: 675 },
      { id: "fried-mozzarella-sticks", name: "Fried Mozzarella Sticks", desc: "Six deep-fried mozzarella sticks with marinara.", priceCents: 1095 },
      { id: "deep-fried-pickle-chips", name: "Deep Fried Pickle Chips", desc: "Battered fried pickles with Cajun sauce.", priceCents: 1095 },
      { id: "mini-pretzlers", name: "Mini Pretzlers", desc: "Deep-fried salted pretzel nuggets with cheese sauce.", priceCents: 775 },
      { id: "chicken-tenders", name: "Chicken Tenders", desc: "Deep-fried tenders with chips and honey mustard.", priceCents: 1395, addLabel: "Add french fries", addPriceCents: 200 },
      { id: "italian-stallion", name: "Italian Stallion", desc: "Salami, ham, pepperoni, provolone, lettuce and tomato on a toasted hoagie with chips.", priceCents: 1295, addLabel: "Add french fries", addPriceCents: 200 },
      { id: "quesadilla", name: "Quesadilla", desc: "Cheese $10.95; beef, chicken or shrimp $12.95. Served with chips, salsa and sour cream.", priceCents: 1095, variablePrice: true },
      { id: "loaded-beach-skins", name: "Loaded Beach Skins", desc: "Six fried potato skins with bacon, shredded cheddar, green onions and sour cream.", priceCents: 1095 },
      { id: "veggie-sandwich", name: "Veggie Sandwich", desc: "Lettuce, tomato and assorted vegetables. Ask staff about ingredients.", priceCents: 1095 },
      { id: "touchdown-wings", name: "Touchdown Wings (10)", desc: "Mild, medium, hot, suicide, lemon pepper, cajun, teriyaki, BBQ or garlic parm.", priceCents: 1895, hot: true },
      {id: "seadrift-sampler",name: "Sea Drift Sampler",desc: "Choose three eligible appetizers. Ask staff which selections are included.",priceCents: 1795,hot: true},
      { id: "gator-bites", name: "Gator Bites", desc: "Half-pound of cajun breaded Louisiana style gator.", priceCents: 1595, hot: true },
      { id: "firecracker-shrimp", name: "Firecracker Shrimp", desc: "10 lightly breaded fried shrimp tossed in firecracker sauce.", priceCents: 1295, hot: true },
      { id: "shrimp-skewers", name: "Shrimp Skewers", desc: "Grilled or blackened shrimp with lemon butter. Ask staff to confirm portion count.", priceCents: 1295 },
      {id: "fish-dip",name: "Fish Dip",desc: "Fish dip on lettuce, topped with jalapeños and served with crackers.",priceCents: 1295},
      {id: "crabby-cakes",name: "Crabby Cakes",desc: "Two 4 oz crab patties with Cajun sauce.",priceCents: 1295},
      {id: "ham-blaster",name: "The Ham Blaster",desc: "Hot ham and cheese pressed on a crisp hoagie roll.",priceCents: 1295,addLabel: "Add french fries",addPriceCents: 200},
      { id: "cheese-wave-curds", name: "Cheese Wave Curds", desc: "Half-pound of deep fried premium cheese curds served with a side of cajun sauce.", priceCents: 1195 },
      { id: "tidal-tator-kegs", name: "Tidal Tator Kegs (8)", desc: "Cheddar and bacon filled tator kegs.", priceCents: 1195 },
      {id: "drifters-breakfast-sandwich",name: "Drifter Breakfast Sandwich",desc: "Two eggs, American cheese and choice of ham or bacon on a bulky roll, with three tater kegs.",priceCents: 1195},
      { id: "shrimp-jammers", name: "Shrimp Jammers", desc: "Fried shrimp stuffed with 3 cheeses and jalapeno, served with sweet chili sauce.", priceCents: 1095 },
      { id: "high-tide-mushrooms", name: "High Tide Mushrooms", desc: "Half-pound basket served with dijon horseradish sauce.", priceCents: 1095 },
      {id: "zucchini-fries",name: "Zucchini Fries",desc: "Deep-fried zucchini with ranch.",priceCents: 1095},
      {id: "golden-onion-rings",name: "Golden Onion Rings",desc: "Basket of crispy onion rings.",priceCents: 1095},
      {id: "sunset-corn-fritters",name: "Sunset Corn Fritters",desc: "Deep-fried sweet corn fritters with ranch.",priceCents: 1095},
      {id: "jalapeno-poppers",name: "Jalapeño Poppers",desc: "Deep-fried stuffed jalapeños.",priceCents: 1095},
      {id: "salty-swirl",name: "Salty Swirl",desc: "Two crisp salted pretzels with an all-beef hot dog. Relish and onions on request.",priceCents: 975},
      { id: "surfside-fries", name: "Surfside Fries", desc: "Steak fries with salt or Cajun seasoning.", priceCents: 795, addLabel: "Add chili or cheese", addPriceCents: 400 },
      {id: "deep-blue-dog",name: "Deep Blue Dog",desc: "All-beef hot dog on a toasted bun. Ask staff about extra toppings.",priceCents: 600},
    ],
  },
  {
    id: "burgers",
    title: "Handhelds & Burgers",
    blurb: "Every burger is a half-pound, hand pressed. Sides available with most handhelds.",
    items: [
      {id: "swiss-burger",name: "Swiss Burger",desc: "Half-pound hand-pressed burger, apple bacon, Swiss cheese, lettuce, tomato, red onions and pickle chips on a toasted roll.",priceCents: 1595,hot: true,addLabel: "Add mushrooms",addPriceCents: 100},
      {id: "bacon-bleu",name: "Bacon Bleu Wave",desc: "Choice of half-pound burger or fried chicken, bleu cheese crumbles, sautéed onions, crispy bacon and bleu cheese dressing.",priceCents: 1595},
      {id: "sailors-club",name: "Sailor's Club",desc: "Turkey, ham, apple bacon, Swiss and provolone, lettuce, tomato, red onions and mayo on toasted white bread.",priceCents: 1595,hot: true},
      { id: "patty-melt", name: "Patty Melt", desc: "Half-pound pressed burger, grilled onions, swiss cheese and thousand island dressing.", priceCents: 1495 },
      {id: "classic-american-burger",name: "Classic American Burger",desc: "Half-pound hand-pressed burger with American cheese, lettuce, tomato, red onions and pickle chips on a toasted roll.",priceCents: 1495,hot: true},
      {id: "buffalo-chicken-caesar",name: "Buffalo Chicken Caesar",desc: "Buffalo chicken, crisp romaine, Caesar dressing and Parmesan.",priceCents: 1395},
      { id: "fishermans-sandwich", name: "Fisherman's Sandwich", desc: "Fried, grilled or blackened fish with lettuce, tomato, red onion, pickle and tartar sauce.", priceCents: 1395 },
      { id: "cuban-sandwich", name: "Cuban Sandwich", desc: "Ham, seasoned Cuban pork, melted swiss cheese, mayo, mustard and pickle.", priceCents: 1295 },
      {id: "philly-sandwich",name: "Philly Sandwich",desc: "Choice of steak or chicken with provolone, green peppers, onions and mushrooms.",priceCents: 1295},
      {id: "reef-reuben",name: "Reef Reuben",desc: "Corned beef or pastrami with sauerkraut, Swiss cheese and Thousand Island on grilled marble rye.",priceCents: 1295},
      {id: "seaside-pastrami",name: "Seaside Pastrami",desc: "Pastrami with Swiss cheese and Dijon mustard on grilled marble rye.",priceCents: 1295},
      { id: "beach-blt", name: "Beach BLT", desc: "Thick apple bacon stacked with lettuce, tomatoes and mayo on fresh toasted bread.", priceCents: 1295 },
      {id: "chicken-sandwich",name: "Chicken Sandwich",desc: "8 oz grilled or blackened chicken breast with lettuce, tomato, red onions and pickle chips on a toasted roll.",priceCents: 1295},
    ],
  },
  {
    id: "seafood",
    title: "Seafood",
    items: [
      { id: "steamed-shrimp-baskets", name: "Steamed Shrimp Baskets", desc: "Old Bay seasoning, lemon butter and cocktail sauce. Half pound $15.99; one pound $23.99.", priceCents: 1599, variablePrice: true },
      { id: "fish-n-chips", name: "Fish N’ Chips", desc: "Blackened, grilled or fried fish with fries and tartar sauce.", priceCents: 1495 },
      { id: "shrimp-boat-sandwich", name: "Shrimp Boat Sandwich", desc: "Fried or firecracker shrimp with lettuce, tomato, onion and Cajun sauce.", priceCents: 1395 },
      { id: "gator-shore-sandwich", name: "Gator Shore Sandwich", desc: "Fried gator with lettuce, tomato, onion and chipotle cream.", priceCents: 1495 },
    ],
  },
  {
    id: "salads",
    title: "Salads",
    blurb: "Choose blue cheese, ranch, Italian, oil and vinegar, Greek, balsamic, Thousand Island or Caesar. Extra dressing $0.75.",
    items: [
      { id: "harbor-chef", name: "Harbor Chef", desc: "Turkey, ham, provolone, olives, cherry tomatoes, red onion, cucumber, bell pepper, feta and croutons.", priceCents: 1495 },
      {id: "house-shore",name: "House Shore",desc: "Iceberg lettuce, tomato, onion, cucumber, shredded cheddar and croutons.",priceCents: 1095},
      { id: "caesar-salad", name: "Caesar Salad", desc: "Romaine lettuce, parmesan cheese and seasoned croutons topped with caesar.", priceCents: 1095 },
      {id: "greek-island",name: "Greek Island",desc: "Romaine, cucumbers, green pepper, grape tomatoes, red onions, feta, pepperoncini and Kalamata olives.",priceCents: 1095},
      { id: "side-caesar", name: "Side Caesar", desc: "Romaine lettuce, parmesan cheese and seasoned croutons topped with caesar.", priceCents: 695 },
      {id: "side-salad",name: "Side Salad",desc: "Iceberg lettuce, tomato, onion, cucumber, shredded cheddar and croutons.",priceCents: 695},
    ],
  },
  {
    id: "pizza",
    title: "Pizza",
    blurb: "Signature crust, house-made sauce and a blend of cheeses on every pie.",
    items: [
      { id: "meat-lovers-pizza", name: "Meat Lovers Pizza", desc: "Pepperoni, ham, beef, chicken and steak.", priceCents: 1795 },
      { id: "veggie-supreme-pizza", name: "Veggie Supreme Pizza", desc: "Peppers, onions, mushrooms, black olives and tomatoes.", priceCents: 1795 },
      { id: "hawaiian-pizza", name: "Hawaiian Pizza", desc: "Ham, pineapple and cheese on a tomato pizza sauce base.", priceCents: 1495 },
      { id: "pepperoni-pizza", name: "Pepperoni Pizza", desc: "A savory combination of melted cheese, zesty tomato sauce and crispy pepperoni slices.", priceCents: 1395 },
      { id: "bbq-chicken-pizza", name: "BBQ Chicken Pizza", desc: "Grilled chicken, tangy BBQ sauce, onions and mozzarella.", priceCents: 1595 },
      { id: "classic-cheese-pizza", name: "Classic Cheese Pizza", desc: "House-made tomato sauce and a blend of cheeses on a classic crust.", priceCents: 1295 },
      { id: "build-your-own-pizza", name: "Build Your Own Pizza", desc: "Build your own with your choice of toppings, starting with our signature crust, sauce and cheese.", priceCents: 1295, variablePrice: true },
    ],
  },
  {
    id: "soup",
    title: "Soup",
    items: [
      { id: "homemade-chili", name: "Homemade Chili", desc: "Topped with cheese and onions.", priceCents: 795, addLabel: "Add grilled cheese", addPriceCents: 200 },
      { id: "soup-of-the-day", name: "Soup Of The Day", priceCents: 795, addLabel: "Add grilled cheese", addPriceCents: 200 },
    ],
  },
  {
    id: "desserts",
    title: "Desserts",
    items: [
      {id: "lava-overload",name: "Lava Overload",desc: "Warm chocolate brownie with vanilla ice cream, chocolate drizzle, whipped cream and a cherry. Small $7.95; large $11.95.",priceCents: 795,variablePrice: true},
      {id: "tiramisu-nightcap",name: "Tiramisu Nightcap",desc: "Coffee-dipped ladyfingers with rich mascarpone and cocoa powder.",priceCents: 795},
    ],
  },
];

const ITEMS_BY_ID = new Map(
  MENU.flatMap((section) => section.items).map((item) => [item.id, item])
);

export function getMenuItem(id: string): MenuItem | undefined {
  return ITEMS_BY_ID.get(id);
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function formatItemPrice(item: MenuItem): string {
  return `${formatPrice(item.priceCents)}${item.variablePrice ? "+" : ""}`;
}

/** Volusia County, FL. Confirm with the bar's accountant before going live. */
export const TAX_RATE = 0.065;
