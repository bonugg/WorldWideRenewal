"use client";

import { useEffect, useRef, useState } from "react";

import type { Country } from "@/entities/country";
import { createGlobe, type SceneView } from "../lib/create-globe";

import styles from "./Globe.module.css";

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
    <div className={styles.stage} role="group" aria-label={label}>
      <div ref={container} className={styles.scene} />
      {status === "loading" && <p className={styles.loading} role="status">우주 장면을 불러오는 중…</p>}
      {status === "fallback" && (
        <div className={styles.fallback}>
          {view === "home" ? (
            <div className={styles.map}>
              {country && <span style={{
                left: ((country.lng + 180) / 360) * 100 + "%",
                top: ((90 - country.lat) / 180) * 100 + "%",
              }} />}
            </div>
          ) : <div className={view === "login" ? styles.mars : styles.sun} />}
          <p>{view === "home" ? "2D 지도 보기" : label + " · 2D 보기"}</p>
        </div>
      )}
    </div>
  );
}
