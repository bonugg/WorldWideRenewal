import type { PlanetId } from "@/entities/planet";

export const landingSites = {
  mercury: {
    title: "MESSENGER 고도 자료로 재구성한 지형",
    ground: "#b0afaa",
    sky: "#070708",
    fog: 0,
    sunlight: "#fff7e6",
    sun: 3.6,
    fill: 0.13,
  },
  venus: {
    title: "마젤란 레이더 고도 자료로 재구성한 지형",
    ground: "#c59a68",
    sky: "#cc954d",
    fog: 0.016,
    sunlight: "#ffe7b6",
    sun: 0.85,
    fill: 1.6,
  },
  earth: {
    title: "지구 현장 촬영 360° 파노라마",
    ground: "#a5937b",
    sky: "#b7c8d4",
    fog: 0.002,
    sunlight: "#fff3d9",
    sun: 2.2,
    fill: 1.25,
  },
  mars: {
    title: "퍼서비어런스 · 예제로 충돌구 360° 파노라마",
    ground: "#c5a48a",
    sky: "#cead91",
    fog: 0.003,
    sunlight: "#ffe5c7",
    sun: 2.3,
    fill: 1.1,
  },
};

export function landingSiteId(id: PlanetId): keyof typeof landingSites {
  if (id === "mercury" || id === "venus" || id === "earth" || id === "mars") {
    return id;
  }
  throw new Error("착륙 지형을 지원하지 않는 행성입니다.");
}
