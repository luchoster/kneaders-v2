import localFont from "next/font/local";

/* Official brand fonts per the kdrs Simple Style Guide (self-hosted, licensed files). */

/** Archer Pro — headings, prices and pull quotes (Light 300 for H1/H2). */
export const archer = localFont({
  src: [
    { path: "../fonts/ArcherLightPro.otf", weight: "300", style: "normal" },
    { path: "../fonts/ArcherLightItalPro.otf", weight: "300", style: "italic" },
    { path: "../fonts/ArcherBookPro.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ArcherBookItalPro.otf", weight: "400", style: "italic" },
    { path: "../fonts/ArcherMediumPro.woff2", weight: "500", style: "normal" },
    { path: "../fonts/ArcherSemiboldPro.woff2", weight: "600", style: "normal" },
    { path: "../fonts/ArcherBoldPro.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-archer",
  display: "swap",
});

/** Arvo — the guide's web fallback for Archer Pro. */
export const arvo = localFont({
  src: [
    { path: "../fonts/Arvo-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/Arvo-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-arvo",
  display: "swap",
  // The guide's fallback for Archer: only fetched if Archer can't render a glyph.
  preload: false,
});

/** Barlow — body copy. */
export const barlow = localFont({
  src: [
    { path: "../fonts/Barlow-Light.ttf", weight: "300", style: "normal" },
    { path: "../fonts/Barlow-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/Barlow-Italic.woff2", weight: "400", style: "italic" },
    { path: "../fonts/Barlow-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/Barlow-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../fonts/Barlow-SemiBoldItalic.woff2", weight: "600", style: "italic" },
    { path: "../fonts/Barlow-Bold.woff2", weight: "700", style: "normal" },
    { path: "../fonts/Barlow-ExtraBold.ttf", weight: "800", style: "normal" },
  ],
  variable: "--font-barlow",
  display: "swap",
});

/** Barlow Condensed — supporting accent (eyebrows, meta, prices, calories). */
export const barlowCondensed = localFont({
  src: [
    { path: "../fonts/BarlowCondensed-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/BarlowCondensed-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/BarlowCondensed-MediumItalic.woff2", weight: "500", style: "italic" },
    { path: "../fonts/BarlowCondensed-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../fonts/BarlowCondensed-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-barlow-condensed",
  display: "swap",
});

/** Amnesia Distressed — the style guide's stamp face, used only for filled tags. */
export const amnesia = localFont({
  src: [{ path: "../fonts/Amnesia-Distressed.woff2", weight: "400", style: "normal" }],
  variable: "--font-amnesia",
  display: "swap",
});

export const fontVariables = [archer, arvo, barlow, barlowCondensed, amnesia]
  .map((f) => f.variable)
  .join(" ");
