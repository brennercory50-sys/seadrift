import { getMenuItem } from "./menu";
import { getMerchProduct, stockFor } from "./merch";

/** What the cart needs to know about anything it holds. */
export type CatalogEntry = {
  id: string;
  name: string;
  priceCents: number;
  kind: "food" | "merch";
  /** Shown price is a starting price — final total settled at pickup. */
  variablePrice?: boolean;
};

/**
 * The menu's current prices, from the owner's dashboard. Passed in by
 * the page so a price change reaches the cart without a redeploy.
 * Sold-out and hidden items are left out, so they can't be ordered.
 */
export type FoodCatalog = Record<
  string,
  { name: string; priceCents: number; variablePrice?: boolean }
>;

export function getCatalogEntry(id: string, food?: FoodCatalog): CatalogEntry | undefined {
  const fromOwner = food?.[id];
  if (fromOwner) {
    return { id, name: fromOwner.name, priceCents: fromOwner.priceCents, kind: "food", variablePrice: fromOwner.variablePrice };
  }
  // Before the owner's menu loads (or for an item they've removed),
  // fall back to the built-in menu only when no catalog was given.
  const item = food && Object.keys(food).length ? undefined : getMenuItem(id);
  if (item) {
    return {
      id: item.id,
      name: item.name,
      priceCents: item.priceCents,
      kind: "food",
      variablePrice: item.variablePrice,
    };
  }

  const product = getMerchProduct(id);
  if (product) {
    return {
      id: product.id,
      name: product.name,
      priceCents: product.priceCents,
      kind: "merch",
    };
  }

  return undefined;
}

/** Cart identity: merch is per-size, food is per-item. */
export function makeLineId(itemId: string, variant?: string): string {
  return variant ? `${itemId}::${variant}` : itemId;
}

/**
 * Units available for a given line, or null when the line has no
 * stock ceiling (food is made to order).
 */
export function availableStock(itemId: string, variant?: string): number | null {
  const product = getMerchProduct(itemId);
  if (!product) return null;
  return stockFor(product, variant ?? product.sizes[0]);
}
