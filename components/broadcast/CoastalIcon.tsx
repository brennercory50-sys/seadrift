import type { SVGProps } from "react";

export type CoastalIconName = "food" | "sports" | "pool" | "drinks" | "mic" | "music" | "calendar" | "pin" | "phone" | "mail" | "clock" | "plate" | "salad" | "pizza" | "soup" | "dessert";

const paths: Record<CoastalIconName, string> = {
 food: "M4 13h16M4 16h16M5 19h14a2 2 0 0 0 2-2v-1M3 16v1a2 2 0 0 0 2 2M4 11a8 8 0 0 1 16 0H4M9 7h.01M15 7h.01",
 sports: "M4 7h16a1 1 0 0 1 1 1v10H3V8a1 1 0 0 1 1-1ZM8 3l4 4 4-4M9 21h6M10 10l5 3-5 3Z",
 pool: "M12 3 22 20H2L12 3ZM12 8.5v.01M9 13v.01M15 13v.01M6 17v.01M12 17v.01M18 17v.01",
 drinks: "M6 3h12l-6 8-6-8ZM12 11v9M7 21h10M5 3l7 8",
 mic: "M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0V5ZM5 11v1a7 7 0 0 0 14 0v-1M12 19v3M8 22h8",
 music: "M9 18V5l12-3v13M9 9l12-3M9 18c0 2-4 3-5 1s3-4 5-1ZM21 15c0 2-4 3-5 1s3-4 5-1Z",
 calendar: "M4 5h16v16H4ZM8 2v6M16 2v6M4 10h16M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01",
 pin: "M12 22s8-7 8-13a8 8 0 1 0-16 0c0 6 8 13 8 13ZM12 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
 phone: "M5 3 9 2l3 6-3 2c1 3 3 5 6 6l2-3 5 3-1 5C11 24 0 12 5 3Z",
 mail: "M3 5h18v14H3ZM3 5l9 8 9-8",
 clock: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM12 6v6l5 3",
 plate: "M3 3v6c0 2 4 2 4 0V3M5 3v19M17 3c-3 0-4 4-4 7h4M17 3v19",
 salad: "M3 13h18c0 5-4 8-9 8s-9-3-9-8ZM7 12C4 7 8 4 12 9c0-5 6-7 9-4-1 4-5 7-9 7",
 pizza: "M12 2 2 21h20L12 2ZM5 16c4 2 10 2 14 0M12 8v.01M9 12v.01M15 12v.01",
 soup: "M3 12h18c0 5-4 8-9 8s-9-3-9-8ZM8 9c-2-2 2-3 0-5M13 9c-2-2 2-3 0-5M18 9c-2-2 2-3 0-5",
 dessert: "M3 13 17 5l4 8v8H3v-8ZM3 13h18M3 17h18M17 5V2"
};

export function CoastalIcon({ name, ...props }: SVGProps<SVGSVGElement> & { name: CoastalIconName }) {
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}><path d={paths[name]} /></svg>;
}
