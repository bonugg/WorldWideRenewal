"use client";

import { useEffect, useRef, useState } from "react";

import type { Country } from "@/entities/country";
import { createGlobe, type SceneView } from "../lib/create-globe";

const spaceBackground = "bg-[#050509] bg-[url(/images/space.jpg)] bg-cover bg-center";
const overlay = "absolute inset-0 m-0 flex flex-col items-center justify-center";
const planet = "aspect-square w-[min(44vw,44vh)] rounded-full bg-size-[auto_100%] bg-center";

type Props = { view: SceneView; country: Country | null; revision: number };

export default function Globe({ view, country, revision }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const globe = useRef<ReturnType<typeof createGlobe>>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");

  const label = view === "home" ? (country ? country.city + " 위치가 표시된 지도" : "지구") :
    view === "login" ? "화성" : "태양";

  useEffect(() => {
    if (!container.current) {
      return;
    }
    globe.current = createGlobe(container.current, setStatus);
    return () => {
      globe.current?.dispose();
      globe.current = null;
    };
  }, []);

  useEffect(() => {
    globe.current?.setView(view, country);
  }, [view, country, revision]);

  return (
    <div className={`relative size-full ${spaceBackground}`} role="group" aria-label={label}>
      <div
        ref={container}
        className="size-full [&_canvas]:block [&_canvas]:size-full [&_canvas]:cursor-grab [&_canvas]:touch-none [&_canvas:active]:cursor-grabbing"
      />
      {status === "loading" && (
        <p className={`${overlay} bg-black text-[0.875rem] font-bold text-[#ccc]`} role="status">
          <span
            aria-hidden="true"
            className="absolute size-35 animate-spin rounded-full border-8 border-solid border-[#ccc] border-t-transparent motion-reduce:animate-none"
          />
          우주 장면을 불러오는 중…
        </p>
      )}
      {status === "fallback" && (
        <div className={`${overlay} ${spaceBackground}`}>
          {view === "home" ? (
            <div className="relative aspect-2 w-[min(88%,56.25rem,160vh)] bg-[url(/images/earth.jpg)] bg-cover bg-center">
              {country && (
                <span
                  className="absolute size-2.5 -translate-1/2 rounded-full border-2 border-solid border-white bg-(--color-accent)"
                  style={{
                    left: ((country.lng + 180) / 360) * 100 + "%",
                    top: ((90 - country.lat) / 180) * 100 + "%",
                  }}
                />
              )}
            </div>
          ) : (
            <div className={`${planet} ${view === "login" ? "bg-[url(/images/mars.webp)]" : "bg-[url(/images/sun.webp)]"}`} />
          )}
          <p className="text-[0.875rem] text-[#d4d9df]">
            {view === "home" ? "2D 지도 보기" : label + " · 2D 보기"}
          </p>
        </div>
      )}
    </div>
  );
}
