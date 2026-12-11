"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useId, useState } from "react";
import { countries } from "@/lib/countries";

const Globe = dynamic(() => import("./Globe"), {
  ssr: false,
  loading: () => (
    <div className="explorer-globe-loading" role="status" aria-live="polite">
      지구본을 불러오는 중…
    </div>
  ),
});

function formatCoordinate(value: number, positive: string, negative: string) {
  const direction = value >= 0 ? positive : negative;
  return `${Math.abs(value).toFixed(3)}° ${direction}`;
}

export default function Explorer() {
  const selectId = useId();
  const firstCountry = countries[0];
  const [selectedCode, setSelectedCode] = useState(firstCountry?.code ?? "");
  const selectedCountry =
    countries.find((country) => country.code === selectedCode) ?? firstCountry;

  if (!selectedCountry) {
    return (
      <main className="explorer explorer--empty">
        <p>표시할 위치가 없습니다.</p>
      </main>
    );
  }

  return (
    <main className="explorer">
      <div className="explorer-backdrop" aria-hidden="true" />

      <header className="explorer-header">
        <div className="explorer-brand">
          <Image
            src="/images/logo.png"
            alt="World Wide Chat"
            width={520}
            height={132}
            priority
            unoptimized
          />
        </div>
      </header>

      <section className="explorer-content" aria-labelledby="explorer-title">
        <div className="explorer-intro">
          <h1 id="explorer-title">세계를 한눈에<br />둘러보세요.</h1>
        </div>

        <div className="explorer-workspace">
          <div className="explorer-globe-column">
            <div className="explorer-globe-viewport">
              <div className="explorer-globe-orbit explorer-globe-orbit--outer" aria-hidden="true" />
              <div className="explorer-globe-orbit explorer-globe-orbit--inner" aria-hidden="true" />
              <div className="explorer-globe-crosshair explorer-globe-crosshair--horizontal" aria-hidden="true" />
              <div className="explorer-globe-crosshair explorer-globe-crosshair--vertical" aria-hidden="true" />
              <div className="explorer-globe-canvas">
                <Globe country={selectedCountry} />
              </div>
            </div>
          </div>

          <aside className="explorer-panel" aria-label="국가 선택 패널">
            <div className="explorer-panel-heading">
              <div>
                <h2>나라와 도시 선택</h2>
              </div>
              <span className="explorer-country-code" aria-label={`국가 코드 ${selectedCountry.code}`}>
                {selectedCountry.code}
              </span>
            </div>

            <div className="explorer-select-group">
              <label htmlFor={selectId}>나라 선택</label>
              <select
                id={selectId}
                value={selectedCountry.code}
                onChange={(event) => setSelectedCode(event.target.value)}
              >
                {countries.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.name} · {country.city} ({country.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="explorer-location" aria-live="polite">
              <p className="explorer-location-label">현재 위치</p>
              <h3>{selectedCountry.city}</h3>
              <p className="explorer-location-country">{selectedCountry.name}</p>
            </div>

            <dl className="explorer-coordinates" aria-label="위치 좌표">
              <div>
                <dt>위도</dt>
                <dd>{formatCoordinate(selectedCountry.lat, "N", "S")}</dd>
              </div>
              <div>
                <dt>경도</dt>
                <dd>{formatCoordinate(selectedCountry.lng, "E", "W")}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>
    </main>
  );
}
