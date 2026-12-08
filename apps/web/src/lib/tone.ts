import { palette, type Tone } from "@kneaders/content";

/**
 * Brand tones as the design uses them: bars, stripes, tags, buttons, headings.
 *
 * Two strengths, because brand gold, sage and blue are below 4.5:1 against
 * white and cream:
 *  - `toneFill`: the style-guide hex. For decoration and for large text
 *    (24px+, or 18.66px+ bold), where WCAG AA asks for 3:1.
 *  - `toneInk`: the same hue darkened just enough for 4.5:1. For small text in
 *    the tone, and for fills that sit under small white text (buttons).
 */

/**
 * The client's design color-codes with five colors only (the legend in "kdrs_web 2027"):
 * gold (sandwiches, breakfast), rust (combos, kids meals, catering), sage (salads, soups,
 * sides), brick red (pastries, breads) and lake blue (beverages, smoothies). Every other
 * tone an editor can pick in the Studio is shown as the nearest of those five, so nothing
 * on the site falls outside the set. Black is kept for neutral uses.
 */
const solidOf: Partial<Record<Tone, Tone>> = {
  goldDeep: "gold",
  tan: "gold",
  tanDeep: "gold",
  cream: "gold",
  brown: "rust", // catering is stored as brown; the legend puts it with rust
  maroon: "red",
  sageLight: "sage",
  blueLight: "blue",
  gray: "black",
};

/** 4.5:1 against white, cream (#fcf8f3) and as a fill under white text. */
const inkOf: Partial<Record<Tone, string>> = {
  gold: "#9d6621", // #C7812A is 3.0:1
  sage: "#6c7837", // #74813B is 4.0:1
  blue: "#45798a", // #4B8496 is 3.9:1
};

const solid = (tone: Tone | undefined, fallback: Tone): Tone => {
  const t = tone && tone in palette ? tone : fallback;
  return solidOf[t] ?? t;
};

export const toneFill = (tone: Tone | undefined, fallback: Tone = "red"): string => palette[solid(tone, fallback)];

export const toneInk = (tone: Tone | undefined, fallback: Tone = "red"): string => {
  const t = solid(tone, fallback);
  return inkOf[t] ?? palette[t];
};
