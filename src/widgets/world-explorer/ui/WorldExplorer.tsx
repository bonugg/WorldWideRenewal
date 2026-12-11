"use client";

import { Button } from "@astryxdesign/core/Button";
import { map, toArray } from "@fxts/core";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";

import type { Country } from "@/entities/country";
import { CountryExplorer } from "@/features/explore-country";
import type { SceneView } from "../lib/create-globe";

const Globe = dynamic(
  () => {
    return import("./Globe");
  },
  {
    ssr: false,
    loading: () => {
      return (
        <div className="grid h-full w-full place-items-center text-[0.75rem] text-white/60" role="status" aria-live="polite">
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

const collapsedContent = "invisible pointer-events-none opacity-0 desktop:pointer-events-auto desktop:visible desktop:opacity-100";
const menuStroke = "absolute h-0.5 w-[1.4375rem] bg-white transition-[rotate,top,opacity] duration-250 ease-[ease-in-out]";
const sidebarShadow = "shadow-[0.25rem_0.125rem_0.3125rem_-0.125rem_rgba(45,45,47,0.5)]";

export function WorldExplorer() {
  const [view, setView] = useState<SceneView>("home");
  const [country, setCountry] = useState<Country | null>(null);
  const [revision, setRevision] = useState(0);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const mobileToggle = useRef<HTMLButtonElement>(null);

  const contentVisibility = sidebarOpen ? "" : collapsedContent;
  const sidebarState = sidebarOpen
    ? `overflow-y-auto ${sidebarShadow}`
    : "-translate-x-[calc(var(--explorer-sidebar-width)_-_3.625rem)] shadow-none desktop:shadow-[0.25rem_0.125rem_0.3125rem_-0.125rem_rgba(45,45,47,0.5)]";
  const controlsPosition = sidebarOpen
    ? "right-[0.125rem] top-[6.3125rem]"
    : "right-px top-3 desktop:right-[0.125rem] desktop:top-[6.3125rem]";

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
        <span><span className="text-accent">{label[0]}</span>{label.slice(1)}</span>
      </Button>
    );
  }

  return (
    <main className="relative flex h-svh min-h-[20rem] w-screen overflow-hidden isolate bg-black">
      <aside
        className={`group absolute inset-y-0 left-0 z-10 flex h-full flex-col overflow-hidden bg-surface
          w-(--explorer-sidebar-width) flex-[0_0_var(--explorer-sidebar-width)]
          [--explorer-sidebar-width:calc(100vw_-_1.25rem)] compact-up:[--explorer-sidebar-width:18.75rem]
          transition-[translate,box-shadow] duration-350 ease-[ease-in-out]
          desktop:relative desktop:inset-auto desktop:translate-x-0 desktop:overflow-hidden ${sidebarState}`}
        aria-label="World Wide Chat 메뉴"
        onKeyDown={(event) => {
          if (!sidebarOpen || event.key !== "Escape" || event.defaultPrevented) {
            return;
          }
          setSidebarOpen(false);
          mobileToggle.current?.focus();
        }}
      >
        <div
          className={`mt-[0.0625rem] flex w-full flex-[0_0_6.3125rem] items-center justify-center
            border-t border-solid border-line bg-(--color-background-muted) px-[1.5625rem] py-5
            shadow-[0_0.25rem_0.25rem_-0.25rem_#000] ${contentVisibility}`}
        >
          <button className="block h-full w-full border-0 bg-transparent p-0 leading-[0]" type="button" onClick={goHome} aria-label="홈으로 이동">
            <Image
              src="/images/logo.png"
              alt="World Wide Chat"
              width={520}
              height={132}
              className="h-full w-full object-contain"
              priority
              unoptimized
            />
          </button>
        </div>

        <div className={`absolute z-[2] flex w-16 justify-end ${controlsPosition}`}>
          <div className="relative mx-[0.9375rem] mt-5 mb-[0.9375rem] hidden h-3 w-[1.4375rem] transition-[translate] duration-500 ease-[ease-in-out] desktop:block group-hover:-translate-x-[13.625rem]" aria-hidden="true">
            <span className={`${menuStroke} top-0 right-0 group-hover:top-1.25 group-hover:rotate-45`} />
            <span className={`${menuStroke} top-1.25 right-0 group-hover:opacity-0`} />
            <span className={`${menuStroke} top-2.5 right-0 group-hover:top-1.25 group-hover:-rotate-45`} />
          </div>
          <button
            className="group/toggle relative mt-1 block h-12 w-[3.25rem] border-0 bg-transparent p-0 desktop:hidden"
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
            <span aria-hidden="true" className={`${menuStroke} right-3.75 top-3.75
              group-hover/toggle:top-5.75 group-hover/toggle:rotate-45
              group-aria-expanded/toggle:top-5.75 group-aria-expanded/toggle:rotate-45`} />
            <span aria-hidden="true" className={`${menuStroke} right-3.75 top-5.75
              group-hover/toggle:opacity-0 group-aria-expanded/toggle:opacity-0`} />
            <span aria-hidden="true" className={`${menuStroke} right-3.75 top-7.75
              group-hover/toggle:top-5.75 group-hover/toggle:-rotate-45
              group-aria-expanded/toggle:top-5.75 group-aria-expanded/toggle:-rotate-45`} />
          </button>
        </div>

        <nav id="explorer-navigation" className={`mt-[3.625rem] flex w-full flex-col gap-[0.3125rem] p-0 ${contentVisibility}`} aria-label="주 메뉴">
          {toArray(map(renderMenuItem, menuItems))}
        </nav>

        <div className={`flex w-full flex-1 flex-col items-center justify-end ${contentVisibility}`}>
          <CountryExplorer country={country} onSelect={handleCountryChange} />
          <div className="flex h-[3.125rem] w-full items-start justify-center pt-[0.6875rem] text-[0.625rem] text-white/20">@2023 WWC, Inc</div>
        </div>
      </aside>

      <section className="relative z-[1] h-full min-w-0 w-full flex-[1_1_auto] overflow-hidden bg-black ml-[3.625rem] desktop:ml-0 desktop:w-auto" aria-label="World Wide Chat 지구본">
        <div className="absolute inset-0 h-full w-full">
          <Globe view={view} country={country} revision={revision} />
        </div>
        {view !== "home" ? <AccountPanel key={view} view={view} /> : null}
      </section>
    </main>
  );
}
