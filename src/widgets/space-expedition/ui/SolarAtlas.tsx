"use client";

import { Button } from "@astryxdesign/core/Button";
import { map, pipe, toArray } from "@fxts/core";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";

import { getPlanet, planets, type PlanetId } from "@/entities/planet";
import { readSurveyLog } from "@/features/survey-log";

const PlanetPreview = dynamic(() => { return import("./PlanetPreview"); }, { ssr: false });

const descriptions: Record<PlanetId, string> = {
  mercury: "짙은 회색의 바위 평원. 작은 착륙장을 찾아 첫 발자국을 남기세요.",
  venus: "호박빛 구름 아래로 하강해 금빛 평원의 탐사 지점을 기록하세요.",
  earth: "푸른 대기를 지나 모항으로 귀환하고, 지표에서 새 항로를 준비하세요.",
  mars: "붉은 먼지 너머의 착륙장을 찾아 하강하고, 두 발로 화성의 지표를 탐사하세요.",
  jupiter: "구름 띠가 거대한 곡선을 그리는 목성. 궤도 가까이 비행해 대기를 관측하세요.",
  saturn: "밝은 고리가 드리운 토성. 궤도를 바꿔 고리의 기울기를 살펴보세요.",
  uranus: "옅은 청록색으로 빛나는 얼음 거인. 외행성 궤도에 접근해 관측하세요.",
  neptune: "가장 먼 푸른 행성. 순항 가속을 사용해 해왕성 관측 지점에 도달하세요.",
};
const thumbColors: Record<PlanetId, string> = {
  mercury: "bg-[#958c83]", venus: "bg-[#e0b67c]", earth: "bg-[#437ca8]", mars: "bg-[#ce7657]",
  jupiter: "bg-[#c69878]", saturn: "bg-[#c8b58e]", uranus: "bg-[#8ecac9]", neptune: "bg-[#526fbb]",
};

export function SolarAtlas() {
  const [id, setId] = useState<PlanetId>("mars");
  const [showLog, setShowLog] = useState(false);
  const [records, setRecords] = useState<ReturnType<typeof readSurveyLog>>([]);
  const planet = getPlanet(id);
  const orbit = planets.indexOf(planet) + 1;
  return (
    <main className="relative isolate h-svh overflow-auto bg-[#080e18] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[url(/images/sky/milky-way-eso0932a.webp)] bg-cover bg-center opacity-[.48]" />
      <div className="mx-auto flex min-h-full max-w-[96rem] flex-col px-5 sm:px-10 lg:px-16">
        <header className="flex min-h-16 shrink-0 items-center justify-between border-b border-solid border-white/15 sm:min-h-20">
          <span className="flex items-center gap-3 font-[Russo_One] text-xl tracking-[.09em]">
            <span aria-hidden="true" className="inline-block size-6 -rotate-45 rounded-full border-[3px] border-solid border-[#efa94f] before:relative before:top-[6px] before:-left-[6px] before:block before:h-[3px] before:w-8 before:bg-[#efa94f]" />
            SOL ATLAS
          </span>
          <Button variant="secondary" label={showLog ? "항해 지도" : "탐사 일지"} onClick={() => {
            setRecords(readSurveyLog());
            setShowLog(!showLog);
          }} />
        </header>
        {showLog ? (
          <section className="mx-auto w-full max-w-3xl flex-1 py-12" aria-label="탐사 일지">
            <h1 className="mb-6 text-4xl text-white">탐사 일지</h1>
            {records.length ? (
              <ol className="grid gap-2">
                {pipe(records, map((entry) => {
                  return <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-solid border-white/15 py-3">
                    <strong className="break-all">{entry.name}</strong>
                    <span className="font-mono text-xs text-white/65">{getPlanet(entry.planet).name} · X {entry.x.toFixed(1)} / Z {entry.z.toFixed(1)}</span>
                  </li>;
                }), toArray)}
              </ol>
            ) : <p className="text-white/70">아직 기록한 장소가 없습니다. 암석 행성에 착륙해 탐사 지점에 이름을 붙여 보세요.</p>}
          </section>
        ) : (
          <div className="flex flex-1 flex-col">
            <section aria-label="선택한 목적지" className="relative grid flex-1 content-center gap-1 py-5 lg:grid-cols-[.8fr_1.2fr] lg:items-center lg:py-6">
              <div className="relative order-2 z-10 lg:order-1">
                <p className="mb-1.5 font-mono text-xs tracking-[.22em] text-[#eab577]">태양계 항해 지도 / {String(orbit).padStart(2, "0")}</p>
                <h1 className="m-0 font-[Russo_One] text-[clamp(2.8rem,7.6vw,8rem)] leading-none tracking-[-.045em] text-white uppercase">{id}</h1>
                <h2 className="mt-3 text-lg text-[#ebc6a4] sm:text-2xl">{planet.name} <span className="px-1 text-white/30">/</span> {planet.landable ? "지표 탐사" : "궤도 관측"}</h2>
                <p className="mt-3 max-w-[30rem] text-sm leading-relaxed text-white/70 sm:mt-5 sm:text-base">{descriptions[id]}</p>
                <div className="mt-5 sm:mt-7"><Button as={Link} href={`/expedition?target=${id}`} variant="primary" size="lg" label="탐험 시작" /></div>
              </div>
              <div role="img" aria-label={planet.name + " 행성 모형"} className="group/preview relative order-1 mx-auto h-[clamp(10rem,28svh,18rem)] w-full max-w-[48rem] lg:order-2 lg:h-[clamp(22rem,58svh,40rem)]">
                <div aria-hidden="true" className="absolute top-1/2 left-1/2 h-[47%] w-[91%] -translate-1/2 -rotate-[18deg] rounded-[50%] border border-solid border-white/15" />
                <div aria-hidden="true" className={`absolute top-1/2 left-1/2 aspect-square h-[70%] max-w-[80%] -translate-1/2 rounded-full group-has-[canvas]/preview:hidden ${thumbColors[id]} bg-[radial-gradient(circle_at_24%_26%,transparent_5%,#080c16_90%)]`} />
                <PlanetPreview key={id} planet={planet} />
              </div>
            </section>
            <section aria-label="목적지 선택" className="border-t border-solid border-white/15 pt-4 pb-6 lg:pb-10">
              <h2 className="mb-3 text-xs tracking-widest text-white/70">목적지 선택</h2>
              <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8 sm:gap-2">
                {pipe(planets, map((world) => {
                  return <Button key={world.id} label={world.name} aria-pressed={world.id === id} variant={world.id === id ? "primary" : "secondary"}
                    onClick={() => { setId(world.id); }}>
                    <span aria-hidden="true" className={`mr-1.5 inline-block size-2.5 rounded-full ${thumbColors[world.id]}`} />{world.name}
                  </Button>;
                }), toArray)}
              </div>
            </section>
          </div>
        )}
        <footer className="pb-3 text-right text-xs text-white/65">
          은하수 ESO/S. Brunier · 행성 Solar System Scope · <Link className="underline" href="/credits">영상 출처</Link>
        </footer>
      </div>
    </main>
  );
}
