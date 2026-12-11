"use client";

import { useEffect, useRef, useState } from "react";
import type { Country } from "@/lib/countries";
import { createGlobe } from "@/lib/create-globe";
import styles from "./Globe.module.css";

export default function Globe({ country }: { country: Country }) {
  const container = useRef<HTMLDivElement>(null);
  const globe = useRef<ReturnType<typeof createGlobe>>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");

  useEffect(() => {
    if (!container.current) return;
    globe.current = createGlobe(container.current, setStatus);
    return () => {
      globe.current?.dispose();
      globe.current = null;
    };
  }, []);

  useEffect(() => {
    globe.current?.focus(country);
  }, [country]);

  return (
    <div className={styles.stage} role="group" aria-label={country.city + " 위치가 표시된 지도"}>
      <div ref={container} className={styles.scene} />
      {status === "ready" && (
        <p className={styles.hint}>드래그로 회전 · 휠 또는 두 손가락으로 확대 및 축소</p>
      )}
      {status !== "ready" && (
        <div className={styles.fallback}>
          <div className={styles.map}>
            <span
              style={{
                left: ((country.lng + 180) / 360) * 100 + "%",
                top: ((90 - country.lat) / 180) * 100 + "%",
              }}
            />
          </div>
          <p>{status === "loading" ? "지구본을 불러오는 중…" : "2D 지도 보기"}</p>
        </div>
      )}
    </div>
  );
}
