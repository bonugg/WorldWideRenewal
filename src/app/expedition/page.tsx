import type { Metadata } from "next";

import { ExpeditionEntry } from "@/widgets/space-expedition";

export const metadata: Metadata = { title: "조종석 · Sol Atlas" };

export default function ExpeditionPage() {
  return <ExpeditionEntry />;
}
