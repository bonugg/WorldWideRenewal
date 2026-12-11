"use client";

import dynamic from "next/dynamic";

const SpaceExpedition = dynamic(() => {
  return import("./SpaceExpedition");
}, {
  ssr: false,
  loading: () => {
    return <main role="status" className="grid h-svh place-items-center bg-[#060b17] text-white">조종석 준비 중…</main>;
  },
});

export function ExpeditionEntry() {
  return <SpaceExpedition />;
}
