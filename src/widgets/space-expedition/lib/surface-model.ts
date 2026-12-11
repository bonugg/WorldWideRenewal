import {
  BoxGeometry, Color, CylinderGeometry, DirectionalLight, Float32BufferAttribute, Group, HemisphereLight,
  IcosahedronGeometry, InstancedMesh, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  Object3D, PlaneGeometry, RepeatWrapping, SRGBColorSpace, TextureLoader, Vector2,
} from "three";

import { landingSites } from "../model/landing-sites";
import relief from "../model/landing-relief.json";

function makeTerrain(site: keyof typeof landingSites) {
  const reconstructed = site === "mercury" || site === "venus";
  const width = reconstructed ? 300 : 104;
  const segments = relief.size - 1;
  const geometry = new PlaneGeometry(width, width, segments, segments);
  geometry.rotateX(-Math.PI / 2);
  const vertices = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv");
  const colors: number[] = [];
  const samples = reconstructed ? atob(relief[site]) : "";
  const middle = Math.floor(vertices.count / 2);
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const z = vertices.getZ(i);
    const radius = Math.hypot(x, z);
    // Keep the whole walkable square flat. Beyond it, blend into measured relief.
    const slope = MathUtils.smoothstep(radius, 36, 72);
    const y = reconstructed ? (samples.charCodeAt(i) - samples.charCodeAt(middle)) * 0.085 * slope : 0;
    vertices.setY(i, y);
    const u = x + 0.72 * Math.sin(z * 0.18);
    const v = z + 0.65 * Math.sin(x * 0.16);
    uv.setXY(i, u / 7.2, v / 7.2);
    const variation = 0.91 + 0.09 * Math.sin(x * 0.16 + Math.sin(z * 0.42)) * Math.cos(z * 0.26);
    const opacity = reconstructed ? 1 : 1 - MathUtils.smoothstep(radius, 25, 48);
    colors.push(variation, variation, variation, opacity);
  }
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 4));
  geometry.computeVertexNormals();

  const loader = new TextureLoader();
  const isMars = site === "mars";
  const albedo = loader.load(isMars ? "/images/regolith/jezero-soil.webp" : "/images/regolith/gravel-ground-01-albedo-2k.webp");
  const reliefMap = loader.load(isMars ? "/images/regolith/jezero-grain.webp" : "/images/regolith/gravel-ground-01-normal-gl-2k.webp");
  albedo.colorSpace = SRGBColorSpace;
  for (const texture of [albedo, reliefMap]) {
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.anisotropy = 4;
  }
  const material = new MeshStandardMaterial({
    color: isMars ? "#fff8f1" : landingSites[site].ground, map: albedo,
    bumpMap: isMars ? reliefMap : null, bumpScale: 0.014, normalMap: isMars ? null : reliefMap, normalScale: new Vector2(0.62, 0.62),
    roughness: 0.98, vertexColors: true, transparent: !reconstructed,
  });
  const ground = new Mesh(geometry, material);
  ground.receiveShadow = true;
  return ground;
}

function addSurfaceDetails(surface: Group, color: string) {
  const placement = new Object3D();
  const shape = new IcosahedronGeometry(1, 1);
  const vertices = shape.getAttribute("position");
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const z = vertices.getZ(i);
    const noise = 1 + 0.18 * Math.sin(x * 6 + y * 4) * Math.cos(z * 7);
    vertices.setXYZ(i, x * noise, y * noise, z * noise);
  }
  shape.computeVertexNormals();
  const rock = new InstancedMesh(shape, new MeshStandardMaterial({ color: new Color(color).multiplyScalar(0.42), roughness: 1 }), 105);
  for (let i = 0; i < rock.count; i++) {
    const theta = i * 2.39996;
    const radius = 9 + (i * 7.37) % 25;
    const scale = 0.06 + 0.30 * (0.5 + 0.5 * Math.sin(i * 14.1)) ** 2;
    placement.rotation.set(0.1, theta, -0.14);
    placement.scale.set(scale * 1.4, scale * 0.62, scale);
    placement.position.set(Math.cos(theta) * radius, scale * 0.15, Math.sin(theta) * radius);
    placement.updateMatrix();
    rock.setMatrixAt(i, placement.matrix);
  }
  rock.castShadow = rock.receiveShadow = true;
  surface.add(rock);

  const bases = new InstancedMesh(new CylinderGeometry(0.075, 0.21, 0.24, 10), new MeshStandardMaterial({ color: "#484640", metalness: 0.4, roughness: 0.55 }), 12);
  const lights = new InstancedMesh(new BoxGeometry(0.13, 0.08, 0.13), new MeshBasicMaterial({ color: "#ffc168" }), 12);
  placement.scale.setScalar(1);
  for (let i = 0; i < lights.count; i++) {
    const theta = i * Math.PI / 6;
    placement.rotation.set(0, theta, 0);
    placement.position.set(7.1 * Math.sin(theta), 0.12, 7.1 * Math.cos(theta));
    placement.updateMatrix();
    bases.setMatrixAt(i, placement.matrix);
    placement.position.y += 0.15;
    placement.updateMatrix();
    lights.setMatrixAt(i, placement.matrix);
  }
  bases.castShadow = true;
  surface.add(bases, lights);
}

export function createSurface(site: keyof typeof landingSites) {
  const surface = new Group();
  const settings = landingSites[site];
  surface.add(makeTerrain(site));
  addSurfaceDetails(surface, settings.ground);
  const light = new DirectionalLight(settings.sunlight, settings.sun);
  light.position.set(-40, 44, -32);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  Object.assign(light.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, far: 160 });
  light.shadow.normalBias = 0.025;
  surface.add(light, new HemisphereLight(settings.sunlight, settings.ground, settings.fill));
  return surface;
}
