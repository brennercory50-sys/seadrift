/* ---------------------------------------------------------------
   The crew shown in the homepage's "Starting lineup".
   Names only: the site deliberately doesn't say which nights anyone
   works.
---------------------------------------------------------------- */

export type Bartender = {
  id: string;
  name: string;
  /** Optional title shown under the name, e.g. "Bar manager". */
  role?: string;
};

export const BARTENDERS: Bartender[] = [
  { id: "amber", name: "Amber" },
  { id: "lexi", name: "Lexi" },
  { id: "trenti", name: "Trenti" },
];
