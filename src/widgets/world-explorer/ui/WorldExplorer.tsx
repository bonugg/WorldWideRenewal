"use client";

import { Button } from "@astryxdesign/core/Button";
import { map, toArray } from "@fxts/core";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";

import type { Country } from "@/entities/country";
import { CountryExplorer } from "@/features/explore-country";
import type { SceneView } from "../lib/create-globe";

import "./world-explorer.css";

const Globe = dynamic(
  () => {
    return import("./Globe");
  },
  {
    ssr: false,
    loading: () => {
      return (
        <div className="explorer-globe-loading" role="status" aria-live="polite">
          지구본을 불러오는 중…
        </div>
      );
    },
  },
);

const AccountPanel = dynamic(() => {
  return import("@/features/account-form").then((module) => {
    return module.AccountPanel;
  });
});

type MenuItem = { destination: SceneView; label: string };

const menuItems: readonly MenuItem[] = [
  { destination: "home", label: "Home" },
  { destination: "login", label: "Login" },
  { destination: "signup", label: "SignUp" },
];

export function WorldExplorer() {
  const [view, setView] = useState<SceneView>("home");
  const [country, setCountry] = useState<Country | null>(null);
  const [revision, setRevision] = useState(0);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const mobileToggle = useRef<HTMLButtonElement>(null);

  const goHome = () => {
    setView("home");
    setCountry(null);
    setRevision((current) => {
      return current + 1;
    });
    setSidebarOpen(false);
  };

  const handleNavigation = (nextView: SceneView) => {
    if (nextView === "home") {
      goHome();
      return;
    }

    setView(nextView);
    setSidebarOpen(false);
  };

  const handleCountryChange = (nextCountry: Country | null) => {
    setView("home");
    setCountry(nextCountry);
    setSidebarOpen(false);
  };

  function renderMenuItem({ destination, label }: MenuItem) {
    return (
      <Button
        key={destination}
        label={label}
        variant="navigation"
        aria-current={view === destination ? "page" : undefined}
        onClick={() => {
          handleNavigation(destination);
        }}
      >
        <span><span className="explorer-menu-initial">{label[0]}</span>{label.slice(1)}</span>
      </Button>
    );
  }

  return (
    <main className="explorer">
      <aside
        className={`explorer-sidebar ${sidebarOpen ? "explorer-sidebar--open" : "explorer-sidebar--closed"}`}
        aria-label="World Wide Chat 메뉴"
        onKeyDown={(event) => {
          if (!sidebarOpen || event.key !== "Escape" || event.defaultPrevented) {
            return;
          }
          setSidebarOpen(false);
          mobileToggle.current?.focus();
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
            onClick={() => {
              setSidebarOpen((open) => {
                return !open;
              });
            }}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>

        <nav id="explorer-navigation" className="explorer-navigation" aria-label="주 메뉴">
          {toArray(map(renderMenuItem, menuItems))}
        </nav>

        <div className="explorer-sidebar-footer">
          <CountryExplorer country={country} onSelect={handleCountryChange} />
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
