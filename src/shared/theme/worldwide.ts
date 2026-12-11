import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

const amber = "#ffbd1f";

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
    "--color-on-accent": "#0b0b0e",
    "--color-background-body": "#000000",
    "--color-background-surface": "#0b0b0e",
    "--color-background-card": "#18181f",
    "--color-background-popover": "#18181f",
    "--color-background-muted": "#121418",
    "--color-text-primary": "#ffffff",
    "--color-text-secondary": "#b7b7bc",
    "--color-text-disabled": "#85858d",
    "--color-border": "#222526",
    "--color-border-control": "#54545e",
    "--focus-outline-color": amber,
  },
  components: {
    "text-input": { base: { minHeight: "3.125rem" } },
    selector: { base: { minHeight: "3.125rem" } },
    button: {
      base: { fontFamily: '"Russo One", sans-serif' },
      "size:lg": { minHeight: "3.125rem" },
      "variant:navigation": {
        fontFamily: "Orbit, sans-serif",
        backgroundColor: "transparent",
        color: "var(--color-text-primary)",
        justifyContent: "flex-start",
        width: "100%",
        height: "3.125rem",
        paddingInline: "1.875rem",
        borderTop: "1px solid var(--color-border)",
        borderRadius: "0",
        fontSize: "0.8125rem",
        fontWeight: "400",
      },
    },
  },
});
