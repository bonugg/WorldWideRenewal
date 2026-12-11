import { find } from "@fxts/core";

export type PlanetId = "mercury" | "venus" | "earth" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune";

export type Planet = {
  id: PlanetId;
  name: string;
  radius: number;
  position: readonly [number, number, number];
  color: string;
  landable: boolean;
  texture: string;
  ringTexture?: string;
};

// Distances and radii are compressed for playable flights. Positions are mission coordinates.
export const planets: readonly Planet[] = [
  {
    id: "mercury", name: "수성", radius: 4, position: [-81, 0, -80], color: "#918a86", texture: "planet-maps/mercury.jpg", landable: true,
  },
  {
    id: "venus", name: "금성", radius: 8, position: [-121, 2, -31], color: "#dca764", texture: "planet-maps/venus.jpg", landable: true,
  },
  {
    id: "earth", name: "지구", radius: 13, position: [-26, -5, -27], color: "#557860", texture: "planet-maps/earth.jpg", landable: true,
  },
  {
    id: "mars", name: "화성", radius: 10, position: [0, 0, -145], color: "#bb6444", texture: "planet-maps/mars.jpg", landable: true,
  },
  {
    id: "jupiter", name: "목성", radius: 28, position: [103, 2, -202], color: "#d5a07e", texture: "planet-maps/jupiter.jpg", landable: false,
  },
  {
    id: "saturn", name: "토성", radius: 23, position: [220, 1, -32], color: "#c6b489", texture: "planet-maps/saturn.jpg", ringTexture: "planet-maps/saturn-ring-alpha.png", landable: false,
  },
  {
    id: "uranus", name: "천왕성", radius: 15, position: [-287, -2, 315], color: "#85d2cf", texture: "planet-maps/uranus.jpg", landable: false,
  },
  {
    id: "neptune", name: "해왕성", radius: 14, position: [101, 0, 456], color: "#5288df", texture: "planet-maps/neptune.jpg", landable: false,
  },
];

export const sun = { position: [-108, 0, -86], radius: 17 } satisfies Pick<Planet, "position" | "radius">;

export function getPlanet(id: PlanetId) {
  const result = find((planet) => {
    return planet.id === id;
  }, planets);
  if (result) {
    return result;
  }
  throw new RangeError("알 수 없는 탐험 목적지");
}
