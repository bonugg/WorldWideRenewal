import { filter, pipe, some, take, toArray } from "@fxts/core";

import { planets, type PlanetId } from "@/entities/planet";

export type SurveyRecord = { id: string; planet: PlanetId; name: string; x: number; z: number };

const storageKey = "worldwide-renewal:survey-log:v1";

function isRecord(value: unknown): value is SurveyRecord {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return "id" in value && typeof value.id === "string" &&
    "name" in value && typeof value.name === "string" && value.name.trim().length > 0 &&
    "x" in value && typeof value.x === "number" && Number.isFinite(value.x) && Math.abs(value.x) <= 25 &&
    "z" in value && typeof value.z === "number" && Number.isFinite(value.z) && Math.abs(value.z) <= 25 &&
    "planet" in value && some((planet) => {
      return planet.id === value.planet && planet.landable;
    }, planets);
}

export function readSurveyLog(): SurveyRecord[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (Array.isArray(stored)) {
      return pipe(stored, filter(isRecord), take(100), toArray);
    }
    return [];
  } catch {
    return [];
  }
}

export function addSurveyRecord(record: SurveyRecord) {
  const records = [record, ...readSurveyLog()].slice(0, 100);
  localStorage.setItem(storageKey, JSON.stringify(records));
  return records;
}
