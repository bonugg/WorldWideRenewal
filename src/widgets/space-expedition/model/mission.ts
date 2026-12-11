import { getPlanet, planets, sun, type PlanetId } from "@/entities/planet";

export { planets, type Planet, type PlanetId } from "@/entities/planet";

export type Control = "forward" | "back" | "left" | "right" | "up" | "down" | "boost";
type Phase = "flight" | "descent" | "landed" | "walk";
export type { SurveyRecord } from "@/features/survey-log";
export type Telemetry = {
  phase: Phase; target: PlanetId; distance: number; speed: number; altitude: number; canAct: boolean; notice: string;
};

type Position = { x: number; y: number; z: number };
const origin = (): Position => {
  return { x: 0, y: 0, z: 0 };
};

export type Mission = {
  phase: Phase; target: ReturnType<typeof getPlanet>; ship: Position; astronaut: Position;
  yaw: number; parkedYaw: number; speed: number; verticalSpeed: number; notice: string;
};

export function createMission(): Mission {
  return {
    phase: "flight", target: getPlanet("mars"), ship: origin(), astronaut: origin(),
    yaw: 0, parkedYaw: 0, speed: 0, verticalSpeed: 0, notice: "화성을 향해 출발하세요.",
  };
}


function distance(a: Position, b: Position) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}
function targetDistance(m: Mission) {
  const [x, y, z] = m.target.position;
  return Math.max(0, distance(m.ship, { x, y, z }) - m.target.radius);
}
function actionAvailable(m: Mission) {
  switch (m.phase) {
    case "flight": return targetDistance(m) <= 15;
    case "descent": return Math.hypot(m.ship.x, m.ship.z) <= 7 && m.ship.y <= 1.2 &&
      Math.abs(m.speed) <= 2 && Math.abs(m.verticalSpeed) <= 1.5;
    case "walk": return distance(m.astronaut, m.ship) <= 5;
    case "landed": return true;
  }
}

export function telemetry(m: Mission): Telemetry {
  let remaining = targetDistance(m);
  switch (m.phase) {
    case "walk": remaining = distance(m.astronaut, m.ship); break;
    case "descent": remaining = Math.hypot(m.ship.x, m.ship.z); break;
    case "landed": remaining = 0; break;
  }
  return { target: m.target.id, phase: m.phase, speed: Math.round(Math.abs(m.speed)),
    distance: Math.round(remaining), altitude: Math.round(Math.max(0, m.ship.y)), canAct: actionAvailable(m), notice: m.notice };
}

export function selectTarget(m: Mission, id: PlanetId) {
  if (m.phase !== "flight") {
    return;
  }
  m.target = getPlanet(id);
  m.yaw = Math.atan2(m.ship.x - m.target.position[0], m.ship.z - m.target.position[2]);
  m.speed = 0;
  m.verticalSpeed = 0;
  m.notice = m.target.name + " 방향으로 기수를 정렬했습니다.";
}

export function act(m: Mission) {
  if (!actionAvailable(m)) {
    return;
  }
  switch (m.phase) {
    case "flight":
      if (!m.target.landable) {
        m.notice = m.target.name + " 근접 관측 완료. 다음 목적지를 선택하세요.";
        m.speed = 0;
        return;
      }
      m.phase = "descent";
      m.ship = { x: 0, y: 12, z: 14 };
      m.yaw = 0;
      m.notice = "착륙장 중앙으로 접근하고 천천히 하강하세요.";
      break;
    case "descent":
      m.phase = "landed";
      m.ship.y = 0;
      m.parkedYaw = m.yaw;
      m.notice = m.target.name + " 착륙 완료. 밖으로 나갈 수 있습니다.";
      break;
    case "landed":
      m.phase = "walk";
      m.astronaut = { x: m.ship.x + 3.4 * Math.cos(m.yaw), y: 0, z: m.ship.z - 3.4 * Math.sin(m.yaw) };
      m.yaw += Math.PI / 2;
      m.notice = "현장을 탐사하고 장소 이름을 기록하세요.";
      break;
    case "walk":
      m.phase = "landed";
      m.yaw = m.parkedYaw;
      m.notice = "탑승 완료. 다시 이륙할 수 있습니다.";
      break;
  }
  m.speed = 0;
  m.verticalSpeed = 0;
}

export function launch(m: Mission) {
  if (m.phase !== "landed") {
    return;
  }
  const [x, y, z] = m.target.position;
  m.phase = "flight";
  m.ship = { x, y, z: z + m.target.radius + 14 };
  m.yaw = 0;
  m.speed = 0;
  m.verticalSpeed = 0;
  m.notice = m.target.name + " 궤도로 복귀했습니다.";
}

function axis(keys: ReadonlySet<Control>, positive: Control, negative: Control) {
  return Number(keys.has(positive)) - Number(keys.has(negative));
}
function avoidBody(ship: Position, coords: readonly number[], radius: number) {
  const [x, y, z] = coords;
  const length = Math.hypot(ship.x - x, ship.y - y, ship.z - z);
  if (length >= radius + 4) {
    return;
  }
  const factor = (radius + 4) / (length || 1);
  ship.x = x + (ship.x - x) * factor;
  ship.z = z + (ship.z - z) * factor;
  ship.y = y + (length ? ship.y - y : 1) * factor;
}
function clamp(value: number, limit: number) {
  return Math.min(limit, Math.max(-limit, value));
}
export function advance(m: Mission, keys: ReadonlySet<Control>, elapsed: number) {
  if (m.phase === "landed") {
    return;
  }
  const dt = Math.min(elapsed, 0.08);
  const turn = axis(keys, "left", "right");
  m.yaw += turn * dt * (m.phase === "flight" ? 1.1 : 1.8);
  const heading = axis(keys, "forward", "back");
  const vertical = axis(keys, "up", "down");
  const boost = keys.has("boost");
  const loc = m.phase === "walk" ? m.astronaut : m.ship;
  const topSpeed = { flight: boost ? 72 : 22, descent: 6, walk: boost ? 7 : 3.6 }[m.phase];
  const response = 1 - Math.exp(-dt * (m.phase === "flight" ? 2.4 : 5));
  m.speed += (heading * topSpeed - m.speed) * response;
  m.verticalSpeed += (vertical * (m.phase === "flight" ? 12 : 3.6) - m.verticalSpeed) * response;
  loc.x -= Math.sin(m.yaw) * dt * m.speed;
  loc.z -= Math.cos(m.yaw) * dt * m.speed;
  if (m.phase === "flight") {
    loc.y = clamp(loc.y + m.verticalSpeed * dt, 120);
    loc.x = clamp(loc.x, 650);
    loc.z = clamp(loc.z, 650);
    for (const planet of planets) avoidBody(loc, planet.position, planet.radius);
    avoidBody(loc, sun.position, sun.radius);
    return;
  }
  loc.x = clamp(loc.x, 25);
  loc.z = clamp(loc.z, 25);
  if (m.phase === "descent") {
    loc.y = Math.max(0.55, Math.min(30, loc.y + m.verticalSpeed * dt));
    return;
  }
}
