"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useId, useRef, useState, type ChangeEvent } from "react";
import AccountPanel from "./AccountPanel";
import { countries, type Country } from "@/lib/countries";
import type { SceneView } from "@/lib/create-globe";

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
  const [view, setView] = useState<SceneView>("home");
  const [country, setCountry] = useState<Country | null>(null);
  const [revision, setRevision] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const mobileToggle = useRef<HTMLButtonElement>(null);

  const goHome = () => {
    setView("home");
    setCountry(null);
    setRevision((current) => current + 1);
    setSidebarOpen(false);
  };

  const openAccount = (nextView: Exclude<SceneView, "home">) => {
    setView(nextView);
    setSidebarOpen(false);
  };

  const handleCountryChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextCountry = countries.find((item) => item.code === event.target.value) ?? null;
    setView("home");
    setCountry(nextCountry);
    setSidebarOpen(false);
  };

  return (
    <main className="explorer">
      <aside
        className={`explorer-sidebar ${sidebarOpen ? "explorer-sidebar--open" : "explorer-sidebar--closed"}`}
        aria-label="World Wide Chat 메뉴"
        onKeyDown={(event) => {
          if (sidebarOpen && event.key === "Escape") {
            setSidebarOpen(false);
            mobileToggle.current?.focus();
          }
        }}
      >
        <div className="explorer-logo-box">
          <button className="explorer-logo-button" type="button" onClick={goHome} aria-label="홈으로 이동">
            <Image
              src="/images/logo.png"
              alt="World Wide Chat"
              width={520}
              height={132}
              priority
              unoptimized
            />
          </button>
        </div>

        <div className="explorer-sidebar-controls">
          <div className="explorer-sidebar-hover-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <button
            className={`explorer-sidebar-toggle ${sidebarOpen ? "explorer-sidebar-toggle--open" : ""}`}
            type="button"
            aria-label={sidebarOpen ? "사이드바 닫기" : "사이드바 열기"}
            ref={mobileToggle}
            aria-expanded={sidebarOpen}
            aria-controls="explorer-navigation"
            onClick={() => setSidebarOpen((open) => !open)}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>

        <nav id="explorer-navigation" className="explorer-navigation" aria-label="주 메뉴">
          <button
            className={`explorer-menu-button ${view === "home" ? "explorer-menu-button--active" : ""}`}
            type="button"
            aria-label="Home"
            aria-current={view === "home" ? "page" : undefined}
            onClick={goHome}
          >
            <span className="explorer-menu-initial" aria-hidden="true">H</span>
            <span>ome</span>
          </button>
          <button
            className={`explorer-menu-button ${view === "login" ? "explorer-menu-button--active" : ""}`}
            type="button"
            aria-label="Login"
            aria-current={view === "login" ? "page" : undefined}
            onClick={() => openAccount("login")}
          >
            <span className="explorer-menu-initial" aria-hidden="true">L</span>
            <span>ogin</span>
          </button>
          <button
            className={`explorer-menu-button ${view === "signup" ? "explorer-menu-button--active" : ""}`}
            type="button"
            aria-label="SignUp"
            aria-current={view === "signup" ? "page" : undefined}
            onClick={() => openAccount("signup")}
          >
            <span className="explorer-menu-initial" aria-hidden="true">S</span>
            <span>ignUp</span>
          </button>
        </nav>

        <div className="explorer-sidebar-footer">
          <details className="explorer-country-details">
            <summary>
              <span>국가 탐색</span>
              <span className="explorer-country-summary-code">{country?.code ?? "선택 안 함"}</span>
            </summary>
            <div className="explorer-country-body">
              <label htmlFor={selectId}>나라 선택</label>
              <select id={selectId} value={country?.code ?? ""} onChange={handleCountryChange}>
                <option value="">국가 선택</option>
                {countries.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.name} · {item.city} ({item.code})
                  </option>
                ))}
              </select>

              {country ? (
                <div className="explorer-country-location" aria-live="polite">
                  <p>{country.city}, {country.name}</p>
                  <dl aria-label="선택한 위치 좌표">
                    <div>
                      <dt>위도</dt>
                      <dd>{formatCoordinate(country.lat, "N", "S")}</dd>
                    </div>
                    <div>
                      <dt>경도</dt>
                      <dd>{formatCoordinate(country.lng, "E", "W")}</dd>
                    </div>
                  </dl>
                </div>
              ) : (
                <p className="explorer-country-empty">나라를 선택하면 좌표가 표시됩니다.</p>
              )}
            </div>
          </details>
          <div className="explorer-copyright">@2023 WWC, Inc</div>
        </div>
      </aside>

      <section className="explorer-scene" aria-label="World Wide Chat 지구본">
        <div className="explorer-globe-canvas">
          <Globe view={view} country={country} revision={revision} />
        </div>
        {view !== "home" ? <AccountPanel key={view} view={view} /> : null}
      </section>
    </main>
  );
}
