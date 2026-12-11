import {
  AdditiveBlending, CanvasTexture, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  RingGeometry, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader,
} from "three";

import { planets, sun, type Planet } from "@/entities/planet";

function sunlightGlow() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return new Group();
  }
  const gradient = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  gradient.addColorStop(0, "#fff0bb");
  gradient.addColorStop(0.29, "#ffbe67");
  gradient.addColorStop(0.38, "rgba(255,144,50,.37)");
  gradient.addColorStop(1, "rgba(240,100,30,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const sprite = new Sprite(new SpriteMaterial({
    map: new CanvasTexture(canvas), blending: AdditiveBlending, transparent: true, depthWrite: false,
  }));
  sprite.scale.setScalar(sun.radius * 6);
  return sprite;
}

function mapRingTexture(geometry: RingGeometry, innerRadius: number, outerRadius: number) {
  const positions = geometry.attributes.position;
  const uvs = geometry.attributes.uv;
  const radiusRange = outerRadius - innerRadius;

  for (let index = 0; index < positions.count; index++) {
    const x = positions.getX(index);
    const y = positions.getY(index);
    const radius = Math.hypot(x, y);
    const angle = (Math.atan2(y, x) + Math.PI) / (Math.PI * 2);
    uvs.setXY(index, (radius - innerRadius) / radiusRange, angle);
  }
  uvs.needsUpdate = true;
}

export function createPlanet(planet: Planet) {
  const sphere = new SphereGeometry(1, 56, 36);
  const loader = new TextureLoader();
  const load = (file: string) => {
    const texture = loader.load("/images/" + file);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  };

  const map = load(planet.texture);
  const body = new Mesh(sphere, new MeshStandardMaterial({ map, roughness: 1, envMapIntensity: 0 }));
  switch (planet.id) {
    case "earth": {
      const clouds = new Mesh(sphere, new MeshStandardMaterial({
        envMapIntensity: 0, roughness: 1, alphaMap: loader.load("/images/clouds.jpg"), transparent: true, opacity: 0.35, depthWrite: false,
      }));
      clouds.scale.setScalar(1.012);
      body.add(clouds);
      break;
    }
    case "saturn": {
      if (planet.ringTexture) {
        const innerRadius = 1.3;
        const outerRadius = 2.1;
        const ringGeometry = new RingGeometry(innerRadius, outerRadius, 128);
        mapRingTexture(ringGeometry, innerRadius, outerRadius);
        const ringTexture = load(planet.ringTexture);
        const ring = new Mesh(ringGeometry, new MeshBasicMaterial({
          map: ringTexture, side: DoubleSide, transparent: true, depthWrite: false,
        }));
        ring.rotation.set(1.16, 0.24, 0);
        body.add(ring);
        return body;
      }
      break;
    }
  }
  return body;
}

export function createSolarSystem() {
  const group = new Group();
  for (const planet of planets) {
    const body = createPlanet(planet);
    body.position.set(...planet.position);
    body.scale.setScalar(planet.radius);
    group.add(body);
  }
  const sphere = new SphereGeometry(1, 48, 32);
  const map = new TextureLoader().load("/images/sun.webp");
  map.colorSpace = SRGBColorSpace;
  const star = new Mesh(sphere, new MeshBasicMaterial({ map, color: "#fff0c7" }));
  star.position.set(...sun.position);
  star.scale.setScalar(sun.radius);
  const glow = sunlightGlow();
  glow.position.copy(star.position);
  group.add(star, glow);
  return group;
}
