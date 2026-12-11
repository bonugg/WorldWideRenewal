"use client";

import { Theme } from "@astryxdesign/core/theme";
import type { ReactNode } from "react";

import { worldwideTheme } from "./built/worldwide.js";

import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "./built/worldwide.css";

export function WorldWideTheme({ children }: { children: ReactNode }) {
  return <Theme theme={worldwideTheme} mode="dark">{children}</Theme>;
}
