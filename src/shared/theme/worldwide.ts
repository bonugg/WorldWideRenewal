import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

const amber = "#efb169";

export const worldwideTheme = defineTheme({
  name: "worldwide",
  extends: neutralTheme,
  typography: {
    body: { family: "Orbit", fallbacks: '"Apple SD Gothic Neo", "Segoe UI", sans-serif' },
    heading: { family: "Orbit", fallbacks: "sans-serif" },
  },
  tokens: {
    "--color-accent": amber,
    "--color-text-accent": amber,
    "--color-on-accent": "#101824",
    "--color-background-body": "#080e18",
    "--color-background-surface": "#101824",
    "--color-background-card": "#1b2634",
    "--color-background-popover": "#1b2634",
    "--color-background-muted": "#131d2b",
    "--color-text-primary": "#ffffff",
    "--color-text-secondary": "#b7b7bc",
    "--color-text-disabled": "#85858d",
    "--color-border": "#344457",
    "--color-border-control": "#54545e",
    "--focus-outline-color": amber,
  },
  components: {
    "text-input": { base: { minHeight: "3.125rem" } },
    selector: { base: { minHeight: "3.125rem" } },
    button: {
      base: { fontFamily: '"Russo One", sans-serif' },
      "size:lg": { minHeight: "3.125rem" },
    },
  },
});
