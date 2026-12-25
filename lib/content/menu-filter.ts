import type { MenuSectionDoc } from "./types";

export type MenuFilters = { query: string; category?: string; availableOnly?: boolean; popularOnly?: boolean };

/** Preserve category and item ordering; never infer dietary or allergen claims. */
export function filterMenuSections(sections: MenuSectionDoc[], filters: MenuFilters): MenuSectionDoc[] {
  const terms = filters.query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return sections
    .filter(s => !s.hidden && (!filters.category || filters.category === "all" || s.id === filters.category))
    .map(section => ({...section, items: section.items.filter(item => {
      if (item.hidden || (filters.availableOnly && item.soldOut) || (filters.popularOnly && (!item.hot || item.soldOut))) return false;
      const haystack = [item.name,item.desc,section.title].filter(Boolean).join(" ").toLowerCase();
      return terms.every(term => haystack.includes(term));
    })}))
    .filter(section => section.items.length > 0);
}
