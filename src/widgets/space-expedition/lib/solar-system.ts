import {
  AdditiveBlending, CanvasTexture, Color, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  RingGeometry, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader,
} from "three";

import { planets, sun, type Planet } from "@/entities/planet";

function drawCraters(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#938c86";
  ctx.fillRect(0, 0, 256, 128);
  for (let index = 0; index < 220; index++) {
    const x = (index * 97.3 + Math.sin(index) * 19 + 256) % 256;
    const y = (index * 47.7 + Math.cos(index) * 13 + 128) % 128;
    const radius = 0.5 + (index % 8) ** 2 * 0.09;
    const crater = ctx.createRadialGradient(x - radius * 0.2, y, 0, x, y, radius);
    crater.addColorStop(0, "#625e59");
    crater.addColorStop(0.77, "#827970");
    crater.addColorStop(0.87, "#b6aca1");
    crater.addColorStop(1, "rgba(147,140,134,0)");
    ctx.fillStyle = crater;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
}

function proceduralTexture(planet: Planet) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }
  const base = new Color(planet.color);
  const shade = new Color();
  for (let y = 0; y < canvas.height; y++) {
    const t = y / canvas.height;
    const band = Math.sin(t * 31 + Math.sin(t * 13)) * 0.11 + Math.sin(t * 139) * 0.045;
    shade.copy(base).multiplyScalar(0.93 + band * (planet.id === "jupiter" ? 2.3 : 1));
    ctx.fillStyle = shade.getStyle();
    ctx.fillRect(0, y, 256, 1);
  }
  switch (planet.id) {
    case "mercury":
      drawCraters(ctx);
      break;
    case "jupiter":
      ctx.fillStyle = "#bb7965";
      ctx.beginPath();
      ctx.ellipse(175, 79, 13, 4.5, -0.05, 0, Math.PI * 2);
      ctx.fill();
      break;
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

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

export function createPlanet(planet: Planet) {
  const sphere = new SphereGeometry(1, 56, 36);
  const loader = new TextureLoader();
  const load = (file: string) => {
    const texture = loader.load("/images/" + file);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  };

  const map = planet.texture ? load(planet.texture) : proceduralTexture(planet);
  const body = new Mesh(sphere, new MeshStandardMaterial({ map, color: map ? 0xffffff : planet.color, roughness: 1 }));
  switch (planet.id) {
    case "earth": {
      const clouds = new Mesh(sphere, new MeshBasicMaterial({
        alphaMap: load("clouds.jpg"), transparent: true, opacity: 0.35, depthWrite: false,
      }));
      clouds.scale.setScalar(1.012);
      body.add(clouds);
      break;
    }
    case "saturn": {
      for (const [inner, outer, color] of [[1.3, 1.57, 0xb5a583], [1.6, 1.95, 0xe2cfad], [2.0, 2.1, 0xbda78c]]) {
        const ring = new Mesh(new RingGeometry(inner, outer, 96), new MeshBasicMaterial({
          color, side: DoubleSide, transparent: true, opacity: 0.74,
        }));
        ring.rotation.set(1.16, 0.24, 0);
        body.add(ring);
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
