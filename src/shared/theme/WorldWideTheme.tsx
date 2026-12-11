"use client";

import { Theme } from "@astryxdesign/core/theme";
import { worldwideTheme } from "./built/worldwide.js";
import "./built/worldwide.css";

export function WorldWideTheme({ children }: { children: React.ReactNode }) {
  return <Theme theme={worldwideTheme} mode="dark">{children}</Theme>;
}
