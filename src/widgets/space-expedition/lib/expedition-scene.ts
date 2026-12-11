import {
  BufferGeometry, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight, Float32BufferAttribute,
  FogExp2, Group, HemisphereLight, Mesh, MeshBasicMaterial, PerspectiveCamera, Points, PointsMaterial,
  Scene, Vector3, WebGLRenderer,
} from "three";

import { getPlanet } from "@/entities/planet";
import type { Mission, SurveyRecord } from "../model/mission";
import { createAstronaut, createShip } from "./expedition-models";
import { releaseScene } from "./release-scene";
import { createSolarSystem } from "./solar-system";
import { createSurface } from "./surface-model";

function starfield() {
  const positions = [];
  const colors = [];
  const count = 2100;
  for (let i = 0; i < count; i++) {
    const y = 1 - (i + 0.5) * 2 / count;
    const angle = i * 2.39996 + Math.sin(i * 17) * 0.04;
    const r = Math.sqrt(1 - y * y);
    positions.push(1100 * r * Math.cos(angle), 1100 * y, 1100 * r * Math.sin(angle));
    const v = 0.3 + 0.7 * (0.5 + Math.cos(i * 107) / 2);
    colors.push(v * 0.85, v * 0.93, v);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  return new Points(geometry, new PointsMaterial({ size: 1.25, sizeAttenuation: false, vertexColors: true }));
}

export function createExpeditionScene(host: HTMLElement, marker: HTMLElement, mission: Mission) {
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  host.append(renderer.domElement);
  const scene = new Scene();
  const spaceColor = new Color("#060b17");
  const camera = new PerspectiveCamera(55, 1, 0.12, 1700);
  const sky = starfield();
  const system = createSolarSystem();
  const ship = createShip();
  const avatar = createAstronaut();
  const shadow = new Mesh(new CircleGeometry(1, 32), new MeshBasicMaterial({
    color: "#241b1c", transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
  }));
  shadow.rotation.x = -Math.PI / 2;
  const light = new DirectionalLight("#fff3d7", 2.5);
  light.position.set(-90, 125, 65);
  scene.add(system, sky, ship, avatar, shadow, light, new HemisphereLight("#ebf4ff", "#b78e7a", 1.85));
  const markers = new Group();
  scene.add(markers);

  let terrain: Group | null = null;
  let lastPhase: Mission["phase"] | null = null;
  let lastTarget = "";
  let records: readonly SurveyRecord[] = [];
  let markersDirty = true;
  const desired = new Vector3();
  const look = new Vector3();
  const projected = new Vector3();
  const forward = new Vector3();
  const groundSky = new Color();
  const fog = new FogExp2(0x000000);
  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) {
      return;
    }
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  function setEnvironment(inSpace: boolean) {
    system.visible = sky.visible = inSpace;
    shadow.visible = !inSpace;
    if (inSpace) {
      scene.background = spaceColor;
      scene.fog = null;
      if (!terrain) {
        return;
      }
      terrain.removeFromParent();
      releaseScene(terrain);
      terrain = null;
      return;
    }
    if (terrain) {
      return;
    }
    terrain = createSurface(mission.target.color);
    scene.add(terrain);
    groundSky.set(mission.target.color).lerp(new Color("#dec9b7"), 0.48);
    fog.color.copy(groundSky);
    fog.density = 0.008;
    scene.background = groundSky;
    scene.fog = fog;
  }

  function syncMarkers(inSpace: boolean) {
    releaseScene(markers);
    markersDirty = false;
    const shown = new Set<string>();
    records.forEach((record) => {
      const key = inSpace ? record.planet : record.id;
      if (shown.has(key) || (!inSpace && record.planet !== mission.target.id)) {
        return;
      }
      shown.add(key);
      markers.add(createPin(record, inSpace));
    });
  }

  function createPin(record: SurveyRecord, inSpace: boolean) {
    const material = new MeshBasicMaterial({ color: "#ffcb5b" });
    if (inSpace) {
      const planet = getPlanet(record.planet);
      const pin = new Mesh(new ConeGeometry(0.65, 2, 4), material);
      pin.position.set(...planet.position);
      pin.position.z += planet.radius + 1;
      return pin;
    }
    const pin = new Mesh(new CylinderGeometry(0.07, 0.07, 2, 6), material);
    pin.position.set(record.x, 1, record.z);
    const pennant = new Mesh(new ConeGeometry(0.44, 0.8, 3), material);
    pennant.position.set(0.3, 0.7, 0);
    pennant.rotation.z = -Math.PI / 2;
    pin.add(pennant);
    return pin;
  }

  function refresh(inSpace: boolean, changed: boolean) {
    if (changed) {
      setEnvironment(inSpace);
      syncMarkers(inSpace);
      return;
    }
    if (markersDirty) {
      syncMarkers(inSpace);
      return;
    }
  }

  function render(dt: number) {
    const inSpace = mission.phase === "flight";
    const onFoot = mission.phase === "walk";
    const changed = lastPhase !== mission.phase;
    refresh(inSpace, changed || lastTarget !== mission.target.id);
    ship.position.set(mission.ship.x, mission.ship.y, mission.ship.z);
    ship.rotation.y = onFoot ? mission.parkedYaw : mission.yaw;
    avatar.visible = onFoot;
    avatar.position.set(mission.astronaut.x, mission.astronaut.y, mission.astronaut.z);
    avatar.rotation.y = mission.yaw;
    shadow.position.set(mission.ship.x, 0.12, mission.ship.z);
    shadow.scale.set(2.2 + mission.ship.y * 0.05, 3.1 + mission.ship.y * 0.06, 1);
    shadow.material.opacity = 0.42 / (1 + mission.ship.y * 0.09);
    const subject = onFoot ? avatar.position : ship.position;
    const behind = (onFoot ? 5.7 : 10.8) / Math.min(1, Math.max(0.65, camera.aspect));
    const elevation = onFoot ? 3.1 : inSpace ? 3.8 : 6.4;
    forward.set(-Math.sin(mission.yaw), 0, -Math.cos(mission.yaw));
    desired.copy(subject).addScaledVector(forward, -behind);
    desired.y += elevation;
    camera.position.lerp(desired, changed ? 1 : 1 - Math.exp(-dt * 9));
    look.copy(subject).addScaledVector(forward, onFoot ? 2.8 : 7);
    look.y += onFoot ? 1.1 : 1.2;
    camera.lookAt(look);
    sky.position.copy(camera.position);
    renderer.render(scene, camera);

    lastPhase = mission.phase;
    lastTarget = mission.target.id;
    marker.hidden = !inSpace;
    if (inSpace) {
      projected.set(...mission.target.position);
      projected.project(camera);
      const limit = (v: number) => {
        return Math.min(92, Math.max(8, v));
      };
      const sign = projected.z > 1 ? -1 : 1;
      marker.style.left = limit(50 + projected.x * 50 * sign) + "%";
      marker.style.top = limit(50 - projected.y * 50 * sign) + "%";
      marker.textContent = mission.target.name + (sign === -1 ? " · 후방" : "");
      return;
    }
  }

  return {
    render,
    setRecords(next: readonly SurveyRecord[]) {
      records = next;
      markersDirty = true;
    },
    dispose() {
      observer.disconnect();
      releaseScene(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
