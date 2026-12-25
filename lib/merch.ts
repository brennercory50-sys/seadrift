/* No approved inventory. Preserve the type contract, not fabricated products. */
export type MerchCategory = "apparel" | "hats";

export type MerchProduct = {
  id: string;
  name: string;
  desc?: string;
  priceCents: number;
  category: MerchCategory;
  /** Selectable sizes. A single entry renders as a plain label. */
  sizes: string[];
  /** Units on hand per size. Missing or 0 renders as sold out. */
  stock: Record<string, number>;
  hot?: boolean;
};

export const APPAREL_SIZES = ["S", "M", "L", "XL", "2XL"];
export const ONE_SIZE = ["One Size"];

export const MERCH: MerchProduct[] = [];

export const MERCH_SECTIONS: { id: MerchCategory; title: string; blurb: string }[] =
  [
    {
      id: "apparel",
      title: "Shirts & Hoodies",
      blurb: "Wear it to the game, wear it to the beach.",
    },
    {
      id: "hats",
      title: "Hats",
      blurb: "Caps, beanies and visors — mostly one size, all adjustable.",
    },
  ];

const MERCH_BY_ID = new Map(MERCH.map((product) => [product.id, product]));

export function getMerchProduct(id: string): MerchProduct | undefined {
  return MERCH_BY_ID.get(id);
}

export function stockFor(product: MerchProduct, size: string): number {
  return product.stock[size] ?? 0;
}

export function totalStock(product: MerchProduct): number {
  return product.sizes.reduce((sum, size) => sum + stockFor(product, size), 0);
}
