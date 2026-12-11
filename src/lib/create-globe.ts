import {
  AmbientLight, DirectionalLight, MathUtils, Mesh, MeshBasicMaterial, MeshPhongMaterial,
  PerspectiveCamera, RingGeometry, Scene, SphereGeometry, Spherical, SRGBColorSpace,
  TextureLoader, Vector3, WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { Country } from "./countries";

type GlobeStatus = "ready" | "fallback";

export function createGlobe(host: HTMLElement, onStatus: (status: GlobeStatus) => void) {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true });
  } catch {
    onStatus("fallback");
    return null;
  }

  let disposed = false;
  let frame = 0;
  let focused = false;
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 40);
  camera.position.set(0, 0, 3.8);
  const light = new DirectionalLight(0xfff4df, 2.1);
  light.position.set(-3, 4, 5);
  camera.add(light);
  scene.add(camera, new AmbientLight(0xc8dcff, 1.4));
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  host.append(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.minDistance = 1.7;
  controls.maxDistance = 6;
  controls.rotateSpeed = 0.65;
  const render = () => {
    if (!disposed) renderer.render(scene, camera);
  };
  const stopFlight = () => cancelAnimationFrame(frame);
  controls.addEventListener("change", render);
  controls.addEventListener("start", stopFlight);

  const fail = () => {
    if (!disposed) onStatus("fallback");
  };
  const loader = new TextureLoader();
  const dayMap = loader.load("/images/earth.jpg", () => {
    if (disposed) return;
    render();
    onStatus("ready");
  }, undefined, fail);
  dayMap.colorSpace = SRGBColorSpace;
  const geometry = new SphereGeometry(1, 72, 48);
  const surface = new MeshPhongMaterial({ map: dayMap, shininess: 6 });
  const earth = new Mesh(geometry, surface);
  scene.add(earth);

  const cloudMap = loader.load("/images/clouds.jpg", render);
  const cloudsMaterial = new MeshBasicMaterial({
    alphaMap: cloudMap, transparent: true, opacity: 0.34, depthWrite: false,
  });
  const clouds = new Mesh(geometry, cloudsMaterial);
  clouds.scale.setScalar(1.004);
  earth.add(clouds);

  const pinGeometry = new RingGeometry(0.012, 0.022, 32);
  const pinMaterial = new MeshBasicMaterial({ color: 0xffbd1f });
  const pin = new Mesh(pinGeometry, pinMaterial);
  earth.add(pin);

  function focus(country: Country) {
    stopFlight();
    const lat = MathUtils.degToRad(country.lat);
    const lng = MathUtils.degToRad(country.lng);
    // SphereGeometry puts longitude 0 on +X and longitude 90E on -Z.
    const normal = new Vector3(Math.cos(lat) * Math.cos(lng), Math.sin(lat), -Math.cos(lat) * Math.sin(lng));
    pin.position.copy(normal).multiplyScalar(1.009);
    pin.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), normal);
    const start = new Spherical().setFromVector3(camera.position);
    const end = new Spherical().setFromVector3(normal);
    const arc = Math.atan2(Math.sin(end.theta - start.theta), Math.cos(end.theta - start.theta));
    const duration = focused && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 520 : 0;
    focused = true;
    const startedAt = performance.now();

    function move(now: number) {
      const elapsed = duration ? Math.min((now - startedAt) / duration, 1) : 1;
      const t = 1 - (1 - elapsed) ** 3;
      camera.position.setFromSphericalCoords(start.radius, MathUtils.lerp(start.phi, end.phi, t), start.theta + arc * t);
      controls.update();
      if (elapsed < 1) frame = requestAnimationFrame(move);
    }
    move(startedAt);
    render();
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    camera.aspect = width / height;
    // Keep the whole globe visible on narrow viewports at the initial distance.
    camera.fov = MathUtils.radToDeg(2 * Math.atan(Math.tan(MathUtils.degToRad(20)) / Math.min(camera.aspect, 1)));
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  renderer.domElement.addEventListener("webglcontextlost", fail);
  const restore = () => {
    if (dayMap.image) {
      render();
      onStatus("ready");
    }
  };
  renderer.domElement.addEventListener("webglcontextrestored", restore);

  return {
    focus,
    dispose() {
      disposed = true;
      stopFlight();
      observer.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener("webglcontextlost", fail);
      renderer.domElement.removeEventListener("webglcontextrestored", restore);
      geometry.dispose();
      pinGeometry.dispose();
      surface.dispose();
      cloudsMaterial.dispose();
      pinMaterial.dispose();
      dayMap.dispose();
      cloudMap.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
