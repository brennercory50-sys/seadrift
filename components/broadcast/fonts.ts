import { Kaushan_Script, Saira, Saira_Condensed } from "next/font/google";

/*
 * The Broadcast pages' two fonts, loaded once here and shared, as the
 * Next.js docs recommend: calling a font function in several files
 * would host a separate copy for each.
 */
export const display = Saira_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

export const text = Saira({
  variable: "--font-text",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

/** Brush-script accent for one or two words per heading ("Game on."). */
export const accent = Kaushan_Script({
  variable: "--font-accent",
  subsets: ["latin"],
  weight: "400",
});

/** Class names that define --font-display, --font-text and --font-accent. */
export const fontVariables = `${display.variable} ${text.variable} ${accent.variable}`;
