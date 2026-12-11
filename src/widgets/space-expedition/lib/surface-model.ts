import {
  AmbientLight,
  BoxGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  DirectionalLight,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PointLight,
  RingGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type BufferGeometry,
} from "three";

const SURFACE_SIZE = 220;
const SAFE_CLEARING_RADIUS = 32;
const LANDING_PAD_RADIUS = 8;
const TWO_PI = Math.PI * 2;

const surfaceGeometries = {
  ground: new CircleGeometry(SURFACE_SIZE / 2, 64),
  clearing: new CircleGeometry(SAFE_CLEARING_RADIUS, 64),
  clearingEdge: new RingGeometry(SAFE_CLEARING_RADIUS - 0.12, SAFE_CLEARING_RADIUS, 64),
  landingPad: new CircleGeometry(LANDING_PAD_RADIUS, 48),
  landingPadInset: new CircleGeometry(5.55, 48),
  landingPadBorder: new RingGeometry(7.62, 7.95, 48),
  landingPadBeaconRing: new TorusGeometry(7.15, 0.035, 4, 48),
  landingMarker: new BoxGeometry(0.18, 0.035, 1.12),
  beacon: new SphereGeometry(0.12, 6, 4),
  rock: new SphereGeometry(1, 6, 4),
  dune: new SphereGeometry(1, 8, 4),
  mountain: new ConeGeometry(1, 1, 5),
};

function createRandom(seed: number) {
  let state = seed >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function createSurfaceMaterials(groundColor: string) {
  const ground = new Color(groundColor);
  const clearing = ground.clone().offsetHSL(0, -0.06, 0.045);
  const edge = ground.clone().offsetHSL(0.02, 0.08, -0.12);

  return {
    ground: new MeshStandardMaterial({
      color: ground,
      flatShading: true,
      roughness: 0.94,
    }),
    clearing: new MeshStandardMaterial({
      color: clearing,
      flatShading: true,
      roughness: 0.98,
    }),
    edge: new MeshStandardMaterial({
      color: edge,
      flatShading: true,
      roughness: 0.88,
    }),
    rock: new MeshStandardMaterial({
      color: 0x615d5b,
      flatShading: true,
      roughness: 0.96,
    }),
    rockHighlight: new MeshStandardMaterial({
      color: 0x817a70,
      flatShading: true,
      roughness: 0.94,
    }),
    dune: new MeshStandardMaterial({
      color: 0xc99a68,
      flatShading: true,
      roughness: 1,
    }),
    mountain: new MeshStandardMaterial({
      color: 0x464a51,
      flatShading: true,
      roughness: 0.98,
    }),
    pad: new MeshStandardMaterial({
      color: 0x303941,
      flatShading: true,
      metalness: 0.28,
      roughness: 0.64,
    }),
    padInset: new MeshStandardMaterial({
      color: 0x4b555a,
      flatShading: true,
      metalness: 0.24,
      roughness: 0.6,
    }),
    padMarking: new MeshStandardMaterial({
      color: 0xe7a15d,
      emissive: 0x5f2a12,
      emissiveIntensity: 0.65,
      flatShading: true,
      roughness: 0.4,
    }),
    beacon: new MeshStandardMaterial({
      color: 0xffc77d,
      emissive: 0xff7c31,
      emissiveIntensity: 5,
      toneMapped: false,
    }),
  };
}

function createInstancedTerrain(
  geometry: BufferGeometry,
  material: MeshStandardMaterial,
  name: string,
  count: number,
  seed: number,
  placement: (index: number, random: () => number, matrix: Matrix4) => void,
) {
  const mesh = new InstancedMesh(geometry, material, count);
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const random = createRandom(seed);
  const matrix = new Matrix4();
  for (let index = 0; index < count; index += 1) {
    placement(index, random, matrix);
    mesh.setMatrixAt(index, matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

export function createSurface(groundColor: string): Group {
  const materials = createSurfaceMaterials(groundColor);
  const surface = new Group();
  surface.name = "expedition-surface";

  const ground = new Mesh(surfaceGeometries.ground, materials.ground);
  ground.name = "ground-220m";
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  surface.add(ground);

  const clearing = new Mesh(surfaceGeometries.clearing, materials.clearing);
  clearing.name = "safe-flat-clearing-32m";
  clearing.rotation.x = -Math.PI / 2;
  clearing.position.y = 0.008;
  clearing.receiveShadow = true;
  surface.add(clearing);

  const clearingEdge = new Mesh(surfaceGeometries.clearingEdge, materials.edge);
  clearingEdge.name = "clearing-edge";
  clearingEdge.rotation.x = -Math.PI / 2;
  clearingEdge.position.y = 0.012;
  surface.add(clearingEdge);

  const pad = new Mesh(surfaceGeometries.landingPad, materials.pad);
  pad.name = "landing-pad-radius-8m";
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.032;
  pad.receiveShadow = true;
  surface.add(pad);

  const padInset = new Mesh(surfaceGeometries.landingPadInset, materials.padInset);
  padInset.name = "landing-pad-inset";
  padInset.rotation.x = -Math.PI / 2;
  padInset.position.y = 0.044;
  padInset.receiveShadow = true;
  surface.add(padInset);

  const padBorder = new Mesh(surfaceGeometries.landingPadBorder, materials.padMarking);
  padBorder.name = "landing-pad-border";
  padBorder.rotation.x = -Math.PI / 2;
  padBorder.position.y = 0.052;
  surface.add(padBorder);

  const beaconRing = new Mesh(surfaceGeometries.landingPadBeaconRing, materials.padMarking);
  beaconRing.name = "landing-pad-beacon-ring";
  beaconRing.rotation.x = Math.PI / 2;
  beaconRing.position.y = 0.066;
  surface.add(beaconRing);

  const markerCount = 12;
  const markers = createInstancedTerrain(
    surfaceGeometries.landingMarker,
    materials.padMarking,
    "landing-pad-markers",
    markerCount,
    0x1957,
    (index, _random, matrix) => {
      const angle = (index / markerCount) * TWO_PI;
      const position = new Vector3(Math.cos(angle) * 6.35, 0.065, Math.sin(angle) * 6.35);
      matrix.makeRotationY(-angle);
      matrix.setPosition(position);
    },
  );
  surface.add(markers);

  const beacons = createInstancedTerrain(
    surfaceGeometries.beacon,
    materials.beacon,
    "landing-pad-lights",
    8,
    0x4f21,
    (index, _random, matrix) => {
      const angle = (index / 8) * TWO_PI + Math.PI / 8;
      const position = new Vector3(Math.cos(angle) * 7.35, 0.2, Math.sin(angle) * 7.35);
      matrix.makeTranslation(position.x, position.y, position.z);
    },
  );
  surface.add(beacons);

  for (let index = 0; index < 4; index += 1) {
    const angle = index * Math.PI / 2 + Math.PI / 4;
    const light = new PointLight(0xffa85e, 2.4, 13, 2);
    light.name = "landing-pad-point-light";
    light.position.set(Math.cos(angle) * 6.8, 1.2, Math.sin(angle) * 6.8);
    surface.add(light);
  }

  const fill = new AmbientLight(0xc6d2e0, 0.48);
  fill.name = "surface-fill-light";
  surface.add(fill);

  const sun = new DirectionalLight(0xffe4c2, 2.15);
  sun.name = "surface-sun-light";
  sun.position.set(-48, 62, -38);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -62;
  sun.shadow.camera.right = 62;
  sun.shadow.camera.top = 62;
  sun.shadow.camera.bottom = -62;
  surface.add(sun);

  const rocks = createInstancedTerrain(
    surfaceGeometries.rock,
    materials.rock,
    "deterministic-distant-rocks",
    42,
    0x271828,
    (_index, random, matrix) => {
      const angle = random() * TWO_PI;
      const radius = 43 + random() * 67;
      const width = 0.7 + random() * 1.9;
      const height = width * (0.72 + random() * 0.72);
      const position = new Vector3(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
      matrix.makeScale(width, height, width * (0.78 + random() * 0.42));
      matrix.setPosition(position);
    },
  );
  surface.add(rocks);

  const rockHighlights = createInstancedTerrain(
    surfaceGeometries.rock,
    materials.rockHighlight,
    "deterministic-rock-highlights",
    18,
    0x314159,
    (_index, random, matrix) => {
      const angle = random() * TWO_PI;
      const radius = 50 + random() * 58;
      const width = 0.42 + random() * 0.85;
      const height = width * (0.8 + random() * 0.65);
      matrix.makeScale(width, height, width);
      matrix.setPosition(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
    },
  );
  surface.add(rockHighlights);

  const dunes = createInstancedTerrain(
    surfaceGeometries.dune,
    materials.dune,
    "distant-sand-dunes",
    24,
    0x1001,
    (_index, random, matrix) => {
      const angle = random() * TWO_PI;
      const radius = 48 + random() * 43;
      const width = 4.5 + random() * 8.5;
      const height = 0.7 + random() * 1.2;
      const depth = 2.8 + random() * 4.8;
      matrix.makeScale(width, height, depth);
      matrix.setPosition(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
    },
  );
  surface.add(dunes);

  const mountains = createInstancedTerrain(
    surfaceGeometries.mountain,
    materials.mountain,
    "distant-mountain-ring",
    20,
    0x5eed,
    (index, random, matrix) => {
      const angle = (index / 20) * TWO_PI + (random() - 0.5) * 0.12;
      const radius = 76 + random() * 26;
      const width = 5 + random() * 8;
      const height = 7 + random() * 13;
      matrix.makeScale(width, height, width * (0.7 + random() * 0.4));
      matrix.setPosition(Math.cos(angle) * radius, height / 2, Math.sin(angle) * radius);
    },
  );
  surface.add(mountains);

  return surface;
}
