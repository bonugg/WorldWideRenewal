import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "World Wide | 지구본 탐색",
  description: "지구본을 돌려 세계 아홉 나라의 도시를 탐색하세요.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
