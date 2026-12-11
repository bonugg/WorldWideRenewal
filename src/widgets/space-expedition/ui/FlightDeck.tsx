"use client";

import { Button } from "@astryxdesign/core/Button";
import { Selector } from "@astryxdesign/core/Selector";
import { TextInput } from "@astryxdesign/core/TextInput";
import { find, map, pipe, toArray } from "@fxts/core";
import { useState, type FormEvent, type PointerEvent } from "react";

import { landingSiteId, landingSites } from "../model/landing-sites";
import { planets, type Control, type Planet, type PlanetId, type SurveyRecord, type Telemetry } from "../model/mission";


type FlightDeckProps = {
  state: Telemetry;
  onTarget: (id: PlanetId) => void;
  onAction: () => void;
  onControl: (control: Control, down: boolean) => void;
  onRecord: (name: string) => void;
  onLaunch: () => void;
  records: readonly SurveyRecord[];
};

const phaseLabels: Record<Telemetry["phase"], string> = {
  flight: "순항",
  descent: "하강",
  landed: "착륙",
  walk: "도보 탐사",
};

const targetOptions = pipe(
  planets,
  map((planet) => {
    return { value: planet.id, label: `${planet.name} · ${planet.landable ? "착륙 가능" : "근접 관측"}` };
  }),
  toArray,
);

const glassPanel =
  "pointer-events-auto rounded-[0.625rem] border border-white/12 bg-[#080a10]/72 shadow-[0_0.75rem_2.5rem_rgba(0,0,0,0.24)] backdrop-blur-md";
const microLabel = "text-[0.5625rem] font-medium tracking-[0.12em] text-white/48";
const metricCell = "min-w-0 border-l border-white/10 px-2.5 first:border-l-0 first:pl-0 last:pr-0";

function findPlanet(id: PlanetId) {
  return find((planet) => {
    return planet.id === id;
  }, planets);
}

function findPlanetId(value: string): PlanetId | null {
  const planet = find((candidate) => {
    return candidate.id === value;
  }, planets);
  return planet?.id ?? null;
}

function formatMetric(value: number, unit: "km" | "km/s" | "m" | "m/s") {
  return `${Math.round(Math.abs(value))} ${unit}`;
}

function actionLabel(state: Telemetry, target: Planet | undefined) {
  if (!state.canAct) {
    return null;
  }

  switch (state.phase) {
    case "flight":
      if (target?.landable) {
        return "착륙 절차";
      }
      return "근접 관측";
    case "descent":
      return "착륙";
    case "landed":
      return "선외 활동";
    case "walk":
      return "우주선 탑승";
  }
}

function controlDescription(state: Telemetry["phase"]) {
  switch (state) {
    case "walk":
      return "WASD / 방향키 이동 · E 우주선 탑승";
    case "descent":
      return "WASD / 방향키 조종 · 패드 7m 이내 · 고도 1.2m 이하 · 속도 2m/s·하강 1.5m/s 이하에서 E 착륙";
    case "landed":
      return "E 선외 활동 · 이륙 버튼으로 궤도 복귀";
    case "flight":
      return "WASD / 방향키 조종 · R/F 고도 · Shift 가속 · E 행동";
  }
}

type ControlButtonProps = {
  control: Control;
  label: string;
  glyph: string;
  onControl: (control: Control, down: boolean) => void;
  isDisabled?: boolean;
};

function ControlButton({ control, label, glyph, onControl, isDisabled = false }: ControlButtonProps) {
  const release = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    onControl(control, false);
  };

  return (
    <Button
      label={label}
      variant="secondary"
      size="lg"
      width="2.75rem"
      isIconOnly
      isDisabled={isDisabled}
      className="touch-none shadow-[0_0.25rem_0.75rem_rgba(0,0,0,0.22)] transition-transform active:scale-95 disabled:opacity-35"
      icon={<span className="text-[0.9rem] leading-none" aria-hidden="true">{glyph}</span>}
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        onControl(control, true);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
    />
  );
}

function DirectionPad({ state, onControl }: { state: Telemetry["phase"]; onControl: (control: Control, down: boolean) => void }) {
  const isWalking = state === "walk";
  const verticalDisabled = isWalking || state === "landed";
  const boostDisabled = state === "descent" || state === "landed";

  return (
    <div className="pointer-events-auto hidden shrink-0 flex-col items-center gap-1.25 pointer-coarse:flex" aria-label="이동 조작">
      <div className="grid grid-cols-3 gap-1.25">
        <ControlButton control="up" label="상승" glyph="↑" onControl={onControl} isDisabled={verticalDisabled} />
        <ControlButton control="forward" label="전진" glyph="▲" onControl={onControl} />
        <ControlButton control="boost" label="가속" glyph="✦" onControl={onControl} isDisabled={boostDisabled} />
        <ControlButton control="left" label="좌회전" glyph="◀" onControl={onControl} />
        <ControlButton control="back" label="후진" glyph="▼" onControl={onControl} />
        <ControlButton control="right" label="우회전" glyph="▶" onControl={onControl} />
        <span aria-hidden="true" />
        <ControlButton control="down" label="하강" glyph="↓" onControl={onControl} isDisabled={verticalDisabled} />
        <span aria-hidden="true" />
      </div>
      <p className="m-0 text-center text-[0.5rem] tracking-[0.08em] text-white/42">누르고 있는 동안 이동</p>
    </div>
  );
}

export function FlightDeck({ state, onTarget, onAction, onControl, onRecord, onLaunch, records }: FlightDeckProps) {
  const [recordName, setRecordName] = useState("");
  const [recordError, setRecordError] = useState("");
  const target = findPlanet(state.target);
  const label = actionLabel(state, target);

  const handleRecordSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = recordName.trim();
    if (!name) {
      setRecordError("이름을 입력해주세요.");
      return;
    }
    onRecord(name);
    setRecordName("");
    setRecordError("");
  };

  const recentRecords = records.slice(0, 4);

  return (
    <section className="pointer-events-none absolute inset-0 z-20 select-none text-white" aria-label="우주 원정 HUD">
      <header className="pointer-events-auto absolute top-3 left-3 right-3 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 desktop:top-5 desktop:left-5 desktop:right-5">
        <div className={`${glassPanel} w-fit px-3.5 py-3 desktop:px-4`}>
          <p className={`${microLabel} m-0`}>{state.phase === "flight" ? "은하수 전천 사진 · ESO/S. Brunier" : landingSites[landingSiteId(state.target)].title}</p>
          <div className="mt-1 flex items-baseline gap-2">
            <strong className="text-[1rem] font-medium tracking-[0.02em] text-accent desktop:text-[1.125rem]">{phaseLabels[state.phase]}</strong>
            <span className="text-[0.6875rem] text-white/66">{target?.name ?? "미지의 천체"}</span>
          </div>
          <p className="m-0 mt-1 max-w-[18rem] text-[0.625rem] leading-[1.45] text-white/72" aria-live="polite">{state.notice}</p>
        </div>

        <div className={`${glassPanel} justify-self-end px-1`}>
          <Button
            label="항해 지도로"
            variant="ghost"
            size="sm"
            href="/"
            className="px-3 text-[0.625rem] text-white/72 hover:text-accent"
          >
            항해 지도로
          </Button>
        </div>
        {state.phase === "flight" ? (
          <div className="pointer-events-auto col-span-2 w-[min(15rem,100%)] justify-self-end">
            <div className={`${glassPanel} p-1`}>
              <Selector
                label="목적지"
                isLabelHidden
                options={targetOptions}
                value={state.target}
                placeholder="목적지 선택"
                onChange={(value) => {
                  const id = findPlanetId(value);
                  if (!id) {
                    return;
                  }
                  onTarget(id);
                }}
                variant="input"
                size="sm"
                width="100%"
                presentation="adaptive"
              />
            </div>
          </div>
        ) : null}
      </header>

      <div className={`${glassPanel} absolute bottom-[12.5rem] left-3 px-3 py-2.5 desktop:bottom-5 desktop:left-5`}>
        <dl className="m-0 flex items-center">
          <div className={metricCell}>
            <dt className={microLabel}>거리</dt>
            <dd className="m-0 mt-0.5 text-[0.75rem] tabular-nums text-white/88">{formatMetric(state.distance, state.phase === "flight" ? "km" : "m")}</dd>
          </div>
          <div className={metricCell}>
            <dt className={microLabel}>속도</dt>
            <dd className="m-0 mt-0.5 text-[0.75rem] tabular-nums text-white/88">{formatMetric(state.speed, state.phase === "flight" ? "km/s" : "m/s")}</dd>
          </div>
          {state.phase === "flight" ? null : (
            <div className={metricCell}>
              <dt className={microLabel}>고도</dt>
              <dd className="m-0 mt-0.5 text-[0.75rem] tabular-nums text-white/88">{formatMetric(state.altitude, "m")}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="pointer-events-auto absolute right-3 bottom-[12.5rem] flex max-w-[12rem] flex-col items-stretch gap-1.5 desktop:right-5 desktop:bottom-5">
        {label ? (
          <Button label={label} variant="primary" size="sm" width="100%" onClick={onAction} className="text-[0.6875rem]">
            {label}<span className="ml-1 text-[0.625rem] text-current/55">E</span>
          </Button>
        ) : null}
        {state.phase === "landed" ? (
          <Button label="이륙" variant="secondary" size="sm" width="100%" onClick={onLaunch} className="text-[0.6875rem]">
            이륙
          </Button>
        ) : null}
      </div>

      <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between gap-3 desktop:right-[14rem] desktop:bottom-5 desktop:left-auto">
        <div className="flex min-w-0 flex-1 max-w-[16rem] flex-col gap-1.5">
          <details className={`${glassPanel} group/help max-w-[19rem]`}>
            <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-4 px-3 py-2 text-[0.625rem] text-white/70 [&::-webkit-details-marker]:hidden">
              <span>조작 도움</span>
              <span className="text-accent transition-transform group-open/help:rotate-45" aria-hidden="true">+</span>
            </summary>
            <div className="border-t border-white/10 px-3 py-2.5 text-[0.5625rem] leading-[1.5] text-white/56">
              <p className="m-0">{controlDescription(state.phase)}</p>
              <p className="m-0 mt-1 text-white/42">모바일은 버튼을 누르고 있는 동안 조작됩니다.</p>
            </div>
          </details>

          {state.phase === "walk" ? (
            <details className={`${glassPanel} group/records max-w-[19rem]`}>
              <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-4 px-3 py-2 text-[0.625rem] text-white/70 [&::-webkit-details-marker]:hidden">
                <span>현장 기록 <span className="text-white/38">({records.length})</span></span>
                <span className="text-accent transition-transform group-open/records:rotate-45" aria-hidden="true">+</span>
              </summary>
              <div className="border-t border-white/10 px-3 py-2.5">
                <form className="flex items-start gap-1.5" onSubmit={handleRecordSubmit}>
                  <TextInput
                    label="장소 이름"
                    isLabelHidden
                    value={recordName}
                    onChange={(value) => {
                      setRecordName(value.slice(0, 48));
                      setRecordError("");
                    }}
                    placeholder="장소 이름"
                    size="sm"
                    status={recordError ? { type: "error", message: recordError } : undefined}
                    containerClassName="min-w-0 flex-1"
                    autoComplete="off"
                  />
                  <Button label="기록 저장" variant="primary" size="sm" type="submit" isDisabled={!recordName.trim()} className="mt-[1.125rem] text-[0.5625rem]">
                    기록
                  </Button>
                </form>
                {recentRecords.length > 0 ? (
                  <div className="mt-2 border-t border-white/8 pt-2">
                    <p className={`${microLabel} m-0`}>최근 기록</p>
                    <ol className="m-0 mt-1 list-none space-y-1 p-0">
                      {toArray(map((record) => {
                        const recordPlanet = findPlanet(record.planet);
                        return (
                          <li key={record.id} className="flex items-center justify-between gap-2 text-[0.5625rem] text-white/62">
                            <span className="min-w-0 truncate">{record.name}</span>
                            <span className="shrink-0 tabular-nums text-white/38">{recordPlanet?.name ?? record.planet} · {Math.round(record.x)},{Math.round(record.z)}</span>
                          </li>
                        );
                      }, recentRecords))}
                    </ol>
                  </div>
                ) : (
                  <p className="m-0 mt-2 text-[0.5625rem] text-white/40">아직 저장한 기록이 없습니다.</p>
                )}
              </div>
            </details>
          ) : null}
        </div>

        <DirectionPad state={state.phase} onControl={onControl} />
      </div>
    </section>
  );
}
