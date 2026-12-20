// 3K Record Shop theme: black surfaces, one pale-pink accent (logo pink), Inter.
//
// This is the ONE place brand colors and fonts live. Pages never hardcode them.
// After editing this file, rebuild it:
//   npx astryx theme build src/themes/threek/threekTheme.mjs
import { defineTheme } from "@astryxdesign/core/theme";
import { themePalette } from "@astryxdesign/core/palette";
import { neutralTheme } from "@astryxdesign/theme-neutral";

const PINK = "#EBD0D8"; // logo pink
const BLACK = "#000000";

// The site is always dark (black background), whatever the visitor's OS setting.
export const colorModes = ["dark"];

export const threekTheme = defineTheme({
  name: "threek",
  extends: neutralTheme,

  // Generates every grey, text and border shade from two seeds.
  palette: themePalette({
    accent: PINK,
    neutral: "#737373", // plain grey, no color tint
    recipe: "astryx-oklch-v2",
  }),

  // Inter is loaded by next/font in src/pages/_app.js, which exposes it as --font-inter.
  typography: {
    body: { family: "var(--font-inter)", fallbacks: "system-ui, -apple-system, sans-serif" },
    heading: { family: "var(--font-inter)", fallbacks: "system-ui, -apple-system, sans-serif" },
  },

  // Explicit tokens win over the palette. [light, dark]: we only use dark.
  tokens: {
    "--color-background-body": [BLACK, BLACK],
    "--color-accent": [PINK, PINK],
    // Pale pink is light, so text/icons on a pink button are black.
    "--color-on-accent": [BLACK, BLACK],
  },
});
