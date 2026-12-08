import localFont from "next/font/local";

/* Official brand fonts per the kdrs Simple Style Guide (self-hosted, licensed files). */

/** Archer Pro — headings, prices and pull quotes (Light 300 for H1/H2). */
export const archer = localFont({
  src: [
    { path: "../fonts/ArcherLightPro.otf", weight: "300", style: "normal" },
    { path: "../fonts/ArcherLightItalPro.otf", weight: "300", style: "italic" },
    { path: "../fonts/ArcherBookPro.otf", weight: "400", style: "normal" },
    { path: "../fonts/ArcherBookItalPro.otf", weight: "400", style: "italic" },
    { path: "../fonts/ArcherMediumPro.otf", weight: "500", style: "normal" },
    { path: "../fonts/ArcherSemiboldPro.otf", weight: "600", style: "normal" },
    { path: "../fonts/ArcherBoldPro.otf", weight: "700", style: "normal" },
  ],
  variable: "--font-archer",
  display: "swap",
});

/** Arvo — the guide's web fallback for Archer Pro. */
export const arvo = localFont({
  src: [
    { path: "../fonts/Arvo-Regular.ttf", weight: "400", style: "normal" },
    { path: "../fonts/Arvo-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-arvo",
  display: "swap",
});

/** Barlow — body copy. */
export const barlow = localFont({
  src: [
    { path: "../fonts/Barlow-Light.ttf", weight: "300", style: "normal" },
    { path: "../fonts/Barlow-Regular.ttf", weight: "400", style: "normal" },
    { path: "../fonts/Barlow-Italic.ttf", weight: "400", style: "italic" },
    { path: "../fonts/Barlow-Medium.ttf", weight: "500", style: "normal" },
    { path: "../fonts/Barlow-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "../fonts/Barlow-SemiBoldItalic.ttf", weight: "600", style: "italic" },
    { path: "../fonts/Barlow-Bold.ttf", weight: "700", style: "normal" },
    { path: "../fonts/Barlow-ExtraBold.ttf", weight: "800", style: "normal" },
  ],
  variable: "--font-barlow",
  display: "swap",
});

/** Barlow Condensed — supporting accent (eyebrows, meta, prices, calories). */
export const barlowCondensed = localFont({
  src: [
    { path: "../fonts/BarlowCondensed-Regular.ttf", weight: "400", style: "normal" },
    { path: "../fonts/BarlowCondensed-Medium.ttf", weight: "500", style: "normal" },
    { path: "../fonts/BarlowCondensed-MediumItalic.ttf", weight: "500", style: "italic" },
    { path: "../fonts/BarlowCondensed-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "../fonts/BarlowCondensed-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-barlow-condensed",
  display: "swap",
});

/** Amnesia Distressed — the style guide's stamp face, used only for filled tags. */
export const amnesia = localFont({
  src: [{ path: "../fonts/Amnesia-Distressed.otf", weight: "400", style: "normal" }],
  variable: "--font-amnesia",
  display: "swap",
});

export const fontVariables = [archer, arvo, barlow, barlowCondensed, amnesia]
  .map((f) => f.variable)
  .join(" ");
