"use client";

import { Button } from "@astryxdesign/core/Button";
import { find } from "@fxts/core";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { createExpeditionScene } from "../lib/expedition-scene";
import { act, advance, createMission, launch, planets, selectTarget, telemetry, type Control, type Mission, type PlanetId } from "../model/mission";
import { addSurveyRecord, readSurveyLog } from "@/features/survey-log";
import { FlightDeck } from "./FlightDeck";

const bindings: Readonly<Record<string, Control | undefined>> = {
  KeyW: "forward", ArrowUp: "forward", KeyS: "back", ArrowDown: "back",
  KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right",
  KeyR: "up", KeyF: "down", ShiftLeft: "boost", ShiftRight: "boost",
};

function startingMission() {
  const mission = createMission();
  const id = new URLSearchParams(window.location.search).get("target");
  const requested = find((planet) => {
    return planet.id === id;
  }, planets);
  if (requested) {
    selectTarget(mission, requested.id);
    return mission;
  }
  return mission;
}

export default function SpaceExpedition() {
  const host = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const missionRef = useRef<Mission | null>(null);
  const [inputs] = useState(() => {
    return new Map<string, Control>();
  });
  const engine = useRef<ReturnType<typeof createExpeditionScene> | null>(null);
  const [state, setState] = useState(() => {
    return telemetry(createMission());
  });
  const [records, setRecords] = useState(readSurveyLog);
  const [failure, setFailure] = useState("");
  const [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const stage = host.current;
    const label = marker.current;
    if (!stage || !label) {
      return;
    }
    const mission = missionRef.current ?? startingMission();
    missionRef.current = mission;
    let stopped = false;
    function fail(message: string) {
      stopped = true;
      setFailure(message);
      inputs.clear();
    }
    try {
      engine.current = createExpeditionScene(stage, label, mission);
    } catch {
      fail("브라우저의 하드웨어 가속 설정을 확인하세요.");
      return;
    }
    const scene = engine.current;
    let loaded = false;
    let frame = 0;
    let previous = 0;
    let lastReport = 0;
    const controls = new Set<Control>();
    function draw(time: number) {
      const dt = previous ? Math.min((time - previous) / 1000, 0.08) : 0;
      previous = time;
      controls.clear();
      for (const control of inputs.values()) controls.add(control);
      advance(mission, controls, dt);
      scene.render(dt);
      report(time);
      frame = requestAnimationFrame(draw);
    }
    function report(time: number) {
      if (time - lastReport < 150) {
        return;
      }
      lastReport = time;
      setState(telemetry(mission));
    }
    function stop() {
      inputs.clear();
      cancelAnimationFrame(frame);
      previous = 0;
    }
    function visibility() {
      stop();
      if (document.hidden || stopped || !loaded) {
        return;
      }
      frame = requestAnimationFrame(draw);
    }
    function clearInputs() {
      inputs.clear();
    }
    function keyDown(event: KeyboardEvent) {
      const target = event.target instanceof Element ? event.target : null;
      const field = target?.closest("input, textarea, select, [contenteditable=true], [role=listbox]");
      const selectorKey = target?.closest("[role=combobox]") && event.code.startsWith("Arrow");
      if (!loaded || stopped || field || selectorKey || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || document.querySelector('[role=combobox][aria-expanded=true]')) {
        return;
      }
      if (event.code === "KeyE") {
        event.preventDefault();
        if (event.repeat) {
          return;
        }
        act(mission);
        inputs.clear();
        setState(telemetry(mission));
        return;
      }
      const control = bindings[event.code];
      if (!control) {
        return;
      }
      event.preventDefault();
      inputs.set(event.code, control);
    }
    function keyUp(event: KeyboardEvent) {
      inputs.delete(event.code);
    }
    function contextLost(event: Event) {
      event.preventDefault();
      stop();
      fail("브라우저의 하드웨어 가속 설정을 확인하세요.");
    }
    scene.ready.then(() => {
      if (stopped) {
        return;
      }
      loaded = true;
      setReady(true);
      visibility();
    }).catch(() => {
      if (stopped) {
        return;
      }
      fail("우주선과 우주복 모델을 불러올 수 없습니다.");
    });
    stage.addEventListener("webglcontextlost", contextLost, true);
    window.addEventListener("blur", clearInputs);
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      stopped = true;
      stop();
      stage.removeEventListener("webglcontextlost", contextLost, true);
      window.removeEventListener("blur", clearInputs);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      document.removeEventListener("visibilitychange", visibility);
      scene.dispose();
      engine.current = null;
    };
  }, [attempt, inputs]);

  useEffect(() => {
    engine.current?.setRecords(records);
  }, [records, attempt]);

  function control(key: Control, down: boolean) {
    if (down) {
      inputs.set("touch-" + key, key);
      return;
    }
    inputs.delete("touch-" + key);
  }
  function command(update: (mission: Mission) => void) {
    const mission = missionRef.current;
    if (!mission) {
      return;
    }
    inputs.clear();
    update(mission);
    setState(telemetry(mission));
  }

  function record(name: string) {
    const title = name.trim().slice(0, 48);
    const mission = missionRef.current;
    if (!mission || !title || mission.phase !== "walk") {
      return;
    }
    try {
      const next = addSurveyRecord({ id: crypto.randomUUID(), name: title, planet: mission.target.id,
        x: mission.astronaut.x, z: mission.astronaut.z });
      setRecords(next);
      mission.notice = "탐사 일지에 기록했습니다.";
    } catch {
      mission.notice = "이 브라우저에 탐사 일지를 저장할 수 없습니다.";
    }
    setState(telemetry(mission));
  }
  return (
    <main className="relative isolate h-svh w-full overflow-hidden bg-[#060b17]">
      <div ref={host} role="img" aria-label="태양계 3D 비행 장면" className="absolute inset-0 [&_canvas]:block [&_canvas]:size-full" />
      <div ref={marker} hidden aria-hidden="true" className="pointer-events-none absolute -translate-x-1/2 pt-5 text-center text-[0.7rem] text-[#ffdaa0]
        before:absolute before:top-0 before:left-1/2 before:size-3 before:-translate-x-1/2 before:rotate-45 before:border before:border-solid before:border-[#ffca70]" />
      {failure ? (
        <section className="absolute inset-0 grid place-content-center gap-4 bg-surface p-8 text-center" aria-label="3D 장면 복구">
          <h1>3D 장면을 열 수 없습니다</h1>
          <p>{failure}</p>
          <Button label="장면 다시 열기" onClick={() => {
            setFailure("");
            setReady(false);
            setAttempt((current) => { return current + 1; });
          }} />
          <Button as={Link} href="/" label="항해 지도로" variant="secondary" />
        </section>
      ) : !ready ? (
        <p role="status" className="absolute inset-0 grid place-items-center bg-surface text-white">탐험 장비를 불러오는 중…</p>
      ) : (
        <FlightDeck state={state} records={records} onRecord={record} onControl={control}
          onTarget={(id: PlanetId) => { command((mission) => { selectTarget(mission, id); }); }}
          onAction={() => { command(act); }}
          onLaunch={() => { command(launch); }}
        />
      )}
    </main>
  );
}
