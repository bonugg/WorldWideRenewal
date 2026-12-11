import type { Metadata } from "next";
import type { ReactNode } from "react";

import { WorldWideTheme } from "@/shared/theme";

import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "World Wide Chat",
  description: "World Wide Chat의 지구, 화성, 태양과 고리 행성을 둘러보세요.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" data-theme="dark" data-astryx-theme="worldwide">
      <body><WorldWideTheme>{children}</WorldWideTheme></body>
    </html>
  );
}
