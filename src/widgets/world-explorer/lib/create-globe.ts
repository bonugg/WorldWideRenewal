import {
  LoadingManager, MathUtils, PerspectiveCamera, Spherical, TextureLoader, Vector3, WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import type { Country } from "@/entities/country";
import { createSpaceScene, earthCenter, marsCenter, sunCenter } from "./space-scene";

export type SceneView = "home" | "login" | "signup";
type GlobeStatus = "ready" | "fallback";

const destinations = {
  home: { target: earthCenter, camera: new Vector3(0, 1.6, 6) },
  login: { target: marsCenter, camera: new Vector3(-35.147, 0, -63) },
  signup: { target: sunCenter, camera: new Vector3(35.147, 0, -63) },
};

export function createGlobe(host: HTMLElement, onStatus: (status: GlobeStatus) => void) {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: true });
  } catch {
    onStatus("fallback");
    return null;
  }

  const manager = new LoadingManager();
  const space = createSpaceScene(new TextureLoader(manager));
  const camera = new PerspectiveCamera(75, 1, 0.1, 1000);
  camera.position.copy(destinations.home.camera);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  host.append(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(earthCenter);
  controls.enablePan = false;
  controls.minDistance = 1.5;
  controls.maxDistance = 4;
  controls.zoomSpeed = 0.6;
  controls.update();

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let flight: ((time: number) => void) | null = null;
  let frame = 0;
  let elapsed = 0;
  let lastTime = 0;
  let ready = false;
  let failed = false;
  let contextLost = false;
  let disposed = false;
  let firstView = true;

  function requestFrame() {
    if (disposed || frame || document.hidden || contextLost || !ready) {
      return;
    }
    frame = requestAnimationFrame(draw);
  }
  function updateRotation(time: number) {
    if (motion.matches) {
      return;
    }
    elapsed += lastTime ? (time - lastTime) / 1000 : 0;
    space.rotate(elapsed);
  }
  function draw(time: number) {
    frame = 0;
    flight?.(time);
    updateRotation(time);
    lastTime = time;
    renderer.render(space.scene, camera);
    if (!flight && motion.matches) {
      return;
    }
    requestFrame();
  }

  function setCountryPin(view: SceneView, country: Country | null, end: Spherical) {
    if (!country || view !== "home") {
      return;
    }
    const lat = MathUtils.degToRad(country.lat);
    const lng = MathUtils.degToRad(country.lng);
    const normal = new Vector3(Math.cos(lat) * Math.cos(lng), Math.sin(lat), -Math.cos(lat) * Math.sin(lng));
    space.pin.position.copy(normal).multiplyScalar(1.014);
    space.pin.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), normal);
    end.setFromVector3(normal).radius = 2.5;
  }
  function finishFlight(progress: number, minDistance: number, maxDistance: number) {
    if (progress !== 1) {
      return;
    }
    controls.minDistance = minDistance;
    controls.maxDistance = maxDistance;
    controls.enabled = true;
    flight = null;
  }

  function setView(view: SceneView, country: Country | null) {
    const { target, camera: destinationCamera } = destinations[view];
    const startTarget = controls.target.clone();
    const start = new Spherical().setFromVector3(camera.position.clone().sub(startTarget));
    const end = new Spherical().setFromVector3(destinationCamera.clone().sub(target));
    const initialHome = firstView && view === "home" && !country;
    firstView = false;
    space.pin.visible = view === "home" && country !== null;
    setCountryPin(view, country, end);

    if (initialHome) {
      return;
    }
    // Interpolate the look-at point and orbit separately so a flight never crosses its own target.
    const arc = Math.atan2(Math.sin(end.theta - start.theta), Math.cos(end.theta - start.theta));
    const startedAt = performance.now();
    const minDistance = view === "home" ? 1.5 : 2;
    const maxDistance = view === "home" ? 4 : 5;
    end.radius = MathUtils.clamp(end.radius, minDistance, maxDistance);
    controls.enabled = false;
    controls.minDistance = Math.min(start.radius, minDistance);
    controls.maxDistance = Math.max(start.radius, maxDistance);
    flight = (time) => {
      const p = motion.matches ? 1 : MathUtils.clamp((time - startedAt) / 1100, 0, 1);
      const t = p * p * (3 - 2 * p);
      controls.target.lerpVectors(startTarget, target, t);
      camera.position.setFromSphericalCoords(
        MathUtils.lerp(start.radius, end.radius, t),
        MathUtils.lerp(start.phi, end.phi, t),
        start.theta + arc * t,
      ).add(controls.target);
      finishFlight(p, minDistance, maxDistance);
      controls.update();
    };
    requestFrame();
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) {
      return;
    }
    camera.aspect = width / height;
    // On portrait screens preserve the original horizontal fit of the globe.
    camera.fov = MathUtils.radToDeg(2 * Math.atan(Math.tan(MathUtils.degToRad(37.5)) / Math.min(camera.aspect, 1)));
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    requestFrame();
  }
  function suspend() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
  }
  function onVisibility() {
    if (document.hidden) {
      suspend();
      return;
    }
    requestFrame();
  }
  function onContextLost() {
    contextLost = true;
    suspend();
    onStatus("fallback");
  }
  function onContextRestored() {
    contextLost = false;
    if (!ready) {
      return;
    }
    onStatus("ready");
    requestFrame();
  }

  manager.onError = () => { failed = true; };
  manager.onLoad = () => {
    if (disposed) {
      return;
    }
    ready = !failed;
    onStatus(ready && !contextLost ? "ready" : "fallback");
    requestFrame();
  };
  controls.addEventListener("change", requestFrame);
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  document.addEventListener("visibilitychange", onVisibility);
  motion.addEventListener("change", requestFrame);
  renderer.domElement.addEventListener("webglcontextlost", onContextLost);
  renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

  return {
    setView,
    dispose() {
      disposed = true;
      suspend();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", requestFrame);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      controls.dispose();
      space.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
