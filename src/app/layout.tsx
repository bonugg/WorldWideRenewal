import type { Metadata } from "next";
import type { ReactNode } from "react";

import { WorldWideTheme } from "@/shared/theme";

import "./fonts.css";
import "./globals.css";

const viewport = "m-0 min-h-full w-full min-w-80 bg-black";

export const metadata: Metadata = {
  title: "Sol Atlas · 태양계 항해 지도",
  description: "직접 비행하고 착륙하며 여덟 행성을 탐험하는 3D 태양계 항해 지도.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html className={viewport} lang="ko" data-theme="dark" data-astryx-theme="worldwide">
      <body className={`${viewport} overflow-hidden text-white`}>
        <WorldWideTheme>{children}</WorldWideTheme>
      </body>
    </html>
  );
}
