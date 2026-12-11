import {
  ACESFilmicToneMapping, Color, ConeGeometry, CylinderGeometry, EquirectangularReflectionMapping, FogExp2,
  Group, HemisphereLight, Mesh, MeshBasicMaterial, PerspectiveCamera, PMREMGenerator, PointLight, Scene,
  SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer, type Texture,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

import { getPlanet, sun } from "@/entities/planet";
import type { Mission, SurveyRecord } from "../model/mission";
import { landingSiteId, landingSites } from "../model/landing-sites";
import { loadStarSky } from "./sky-background";
import { loadExpeditionModels } from "./expedition-models";
import { releaseScene } from "./release-scene";
import { createSolarSystem } from "./solar-system";
import { createSurface } from "./surface-model";

export function createExpeditionScene(host: HTMLElement, marker: HTMLElement, mission: Mission) {
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  host.append(renderer.domElement);
  const scene = new Scene();
  const camera = new PerspectiveCamera(55, 1, 0.12, 1700);
  const sky = loadStarSky();
  let panorama: Texture | null = null;
  const system = createSolarSystem();
  const ship = new Group();
  const avatar = new Group();
  const reflectionStudio = new RoomEnvironment();
  const generator = new PMREMGenerator(renderer);
  const reflections = generator.fromScene(reflectionStudio, 0.04);
  reflectionStudio.dispose();
  generator.dispose();
  scene.environment = reflections.texture;
  scene.environmentIntensity = 0.3;
  const light = new PointLight("#fff1df", 2.8, 0, 0);
  light.position.set(...sun.position);
  const fill = new HemisphereLight("#d9eaff", "#394353", 0.16);
  scene.add(system, ship, avatar, light, fill);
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
    system.visible = inSpace;
    light.visible = inSpace;
    fill.visible = inSpace;
    if (inSpace) {
      scene.background = sky;
      scene.backgroundIntensity = 0.31;
      scene.backgroundRotation.set(0.22, 1.72, -0.32);
      panorama?.dispose();
      panorama = null;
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
    const site = landingSiteId(mission.target.id);
    const settings = landingSites[site];
    terrain = createSurface(site);
    scene.add(terrain);
    groundSky.set(settings.sky);
    fog.color.copy(groundSky);
    fog.density = settings.fog;
    scene.background = groundSky;
    scene.backgroundRotation.set(0, 0, 0);
    scene.backgroundIntensity = 1;
    scene.fog = fog;
    if (site === "earth" || site === "mars") {
      panorama = new TextureLoader().load(`/images/surface-sky/${site}.webp`, (texture) => {
        if (panorama === texture) {
          scene.background = texture;
          return;
        }
      });
      panorama.mapping = EquirectangularReflectionMapping;
      panorama.colorSpace = SRGBColorSpace;
      return;
    }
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
    const subject = onFoot ? avatar.position : ship.position;
    const behind = (onFoot ? 4.4 : 12.5) / Math.min(1, Math.max(0.65, camera.aspect));
    const elevation = onFoot ? 2.65 : inSpace ? 6.1 : 7.8;
    forward.set(-Math.sin(mission.yaw), 0, -Math.cos(mission.yaw));
    desired.copy(subject).addScaledVector(forward, -behind);
    desired.y += elevation;
    camera.position.lerp(desired, changed ? 1 : 1 - Math.exp(-dt * 9));
    look.copy(subject).addScaledVector(forward, onFoot ? 2.8 : 7);
    look.y += onFoot ? 1.0 : 3.2;
    camera.lookAt(look);
    renderer.render(scene, camera);

    lastPhase = mission.phase;
    lastTarget = mission.target.id;
    marker.hidden = !inSpace && mission.phase !== "descent";
    if (marker.hidden) {
      return;
    }
    const destination = inSpace ? mission.target.position : [0, 0.25, 0] as const;
    projected.set(...destination).project(camera);
    const limit = (value: number) => {
      return Math.min(92, Math.max(8, value));
    };
    const sign = projected.z > 1 ? -1 : 1;
    marker.style.left = limit(50 + projected.x * 50 * sign) + "%";
    marker.style.top = limit(50 - projected.y * 50 * sign) + "%";
    const name = inSpace ? mission.target.name : "착륙 지점";
    marker.textContent = name + (sign === -1 ? " · 후방" : "");
  }

  const pending = new AbortController();
  return {
    ready: loadExpeditionModels(ship, avatar, pending.signal),
    render,
    setRecords(next: readonly SurveyRecord[]) {
      records = next;
      markersDirty = true;
    },
    dispose() {
      pending.abort();
      observer.disconnect();
      sky.dispose();
      panorama?.dispose();
      panorama = null;
      reflections.dispose();
      releaseScene(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
