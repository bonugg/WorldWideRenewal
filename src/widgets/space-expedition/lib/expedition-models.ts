import {
  AdditiveBlending,
  BoxGeometry,
  CapsuleGeometry,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry,
  type Material,
} from "three";

const shipMaterials = {
  ivory: new MeshStandardMaterial({
    color: 0xf2eadc,
    flatShading: true,
    metalness: 0.18,
    roughness: 0.34,
  }),
  ivoryShadow: new MeshStandardMaterial({
    color: 0xc7bdad,
    flatShading: true,
    metalness: 0.16,
    roughness: 0.42,
  }),
  orange: new MeshStandardMaterial({
    color: 0xed6b32,
    flatShading: true,
    metalness: 0.22,
    roughness: 0.31,
    side: DoubleSide,
  }),
  orangeShadow: new MeshStandardMaterial({
    color: 0xa73f25,
    flatShading: true,
    metalness: 0.28,
    roughness: 0.38,
    side: DoubleSide,
  }),
  dark: new MeshStandardMaterial({
    color: 0x17232b,
    flatShading: true,
    metalness: 0.62,
    roughness: 0.28,
  }),
  canopy: new MeshPhysicalMaterial({
    blending: AdditiveBlending,
    clearcoat: 0.8,
    clearcoatRoughness: 0.14,
    color: 0x2a5362,
    depthWrite: false,
    metalness: 0.32,
    opacity: 0.86,
    roughness: 0.18,
    side: DoubleSide,
    transparent: true,
  }),
  engineGlow: new MeshStandardMaterial({
    color: 0xff8d43,
    emissive: 0xff4e1f,
    emissiveIntensity: 4,
    flatShading: true,
    toneMapped: false,
  }),
  astronautSuit: new MeshStandardMaterial({
    color: 0xe8e2d7,
    flatShading: true,
    metalness: 0.08,
    roughness: 0.66,
  }),
  astronautShadow: new MeshStandardMaterial({
    color: 0xb9b4ad,
    flatShading: true,
    metalness: 0.08,
    roughness: 0.72,
  }),
  astronautOrange: new MeshStandardMaterial({
    color: 0xf0793f,
    flatShading: true,
    metalness: 0.16,
    roughness: 0.42,
  }),
  visor: new MeshPhysicalMaterial({
    clearcoat: 0.92,
    clearcoatRoughness: 0.12,
    color: 0x102d39,
    metalness: 0.58,
    roughness: 0.2,
  }),
};

const shipGeometries = {
  body: new CapsuleGeometry(0.78, 3.25, 3, 8),
  nose: new ConeGeometry(0.7, 1.05, 8),
  wing: createWingGeometry(),
  tailFin: createTailFinGeometry(),
  canopy: new SphereGeometry(0.52, 8, 5),
  canopyRim: new TorusGeometry(0.52, 0.035, 4, 8),
  sidePanel: new BoxGeometry(0.08, 0.34, 1.15),
  panelStripe: new BoxGeometry(0.06, 0.055, 1.22),
  wingStripe: new BoxGeometry(0.075, 0.065, 1.15),
  engineHousing: new CylinderGeometry(0.34, 0.42, 0.36, 8),
  engineNozzle: new TorusGeometry(0.26, 0.06, 4, 8),
  engineGlow: new CylinderGeometry(0.18, 0.25, 0.12, 8),
  gearStrut: new CylinderGeometry(0.05, 0.07, 0.62, 6),
  gearFoot: new BoxGeometry(0.24, 0.1, 0.32),
  gearJoint: new SphereGeometry(0.095, 6, 4),
  astronautTorso: new CapsuleGeometry(0.34, 0.45, 3, 8),
  astronautHead: new SphereGeometry(0.3, 8, 5),
  astronautVisor: new SphereGeometry(0.22, 8, 4),
  astronautHelmetRim: new TorusGeometry(0.27, 0.025, 4, 8),
  astronautLimb: new CapsuleGeometry(0.105, 0.27, 3, 6),
  astronautLeg: new CapsuleGeometry(0.13, 0.34, 3, 6),
  astronautHand: new SphereGeometry(0.14, 6, 4),
  astronautKnee: new SphereGeometry(0.13, 6, 4),
  astronautShoulder: new SphereGeometry(0.16, 6, 4),
  astronautBoot: new BoxGeometry(0.26, 0.14, 0.38),
  astronautBackpack: new BoxGeometry(0.48, 0.68, 0.2),
  astronautPackCap: new BoxGeometry(0.54, 0.12, 0.22),
  astronautChest: new BoxGeometry(0.42, 0.28, 0.08),
  astronautChestPanel: new BoxGeometry(0.19, 0.1, 0.035),
  astronautStrap: new BoxGeometry(0.055, 0.52, 0.035),
  astronautShoulderRing: new CylinderGeometry(0.14, 0.14, 0.1, 6),
};

shipGeometries.body.rotateX(Math.PI / 2);
shipGeometries.nose.rotateX(-Math.PI / 2);
shipGeometries.engineHousing.rotateX(Math.PI / 2);
shipGeometries.engineGlow.rotateX(Math.PI / 2);

function createWingGeometry() {
  const shape = new Shape();
  shape.moveTo(0, 0.18);
  shape.lineTo(2.18, 0.42);
  shape.lineTo(2.42, 1.3);
  shape.lineTo(0.52, 1.02);
  shape.closePath();
  const geometry = new ShapeGeometry(shape);
  geometry.rotateX(Math.PI / 2);
  return geometry;
}

function createTailFinGeometry() {
  const shape = new Shape();
  shape.moveTo(-0.14, 0.04);
  shape.lineTo(0.16, 0.16);
  shape.lineTo(0.2, 0.9);
  shape.lineTo(0.03, 1.48);
  shape.lineTo(-0.12, 0.9);
  shape.closePath();
  return new ShapeGeometry(shape);
}

function addMesh(
  group: Group,
  geometry: BufferGeometry,
  material: Material,
  name: string,
) {
  const mesh = new Mesh(geometry, material);
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

export function createShip(): Group {
  const ship = new Group();
  ship.name = "expedition-ship";
  ship.userData.noseDirection = "-Z";

  const body = addMesh(ship, shipGeometries.body, shipMaterials.ivory, "fuselage");
  body.position.y = 1.02;

  const belly = addMesh(ship, shipGeometries.body, shipMaterials.ivoryShadow, "lower-fuselage");
  belly.position.y = 1.02;
  belly.scale.set(0.88, 0.72, 0.9);
  belly.position.x = 0.01;
  belly.position.z = 0.08;

  const nose = addMesh(ship, shipGeometries.nose, shipMaterials.orange, "orange-nose");
  nose.position.set(0, 1.02, -2.35);

  const noseBand = addMesh(ship, shipGeometries.sidePanel, shipMaterials.orangeShadow, "nose-panel-band");
  noseBand.position.set(0, 1.18, -1.9);
  noseBand.scale.set(7.5, 0.95, 0.34);

  const canopy = addMesh(ship, shipGeometries.canopy, shipMaterials.canopy, "cockpit-canopy");
  canopy.position.set(0, 1.65, -0.58);
  canopy.scale.set(0.95, 0.66, 1.27);

  const canopyRim = addMesh(ship, shipGeometries.canopyRim, shipMaterials.ivory, "cockpit-canopy-rim");
  canopyRim.position.set(0, 1.65, -0.58);
  canopyRim.scale.set(0.95, 0.66, 1.27);

  const cockpitConsole = addMesh(ship, shipGeometries.sidePanel, shipMaterials.dark, "cockpit-console");
  cockpitConsole.position.set(0, 1.42, -0.91);
  cockpitConsole.scale.set(5, 0.46, 0.18);

  const wing = addMesh(ship, shipGeometries.wing, shipMaterials.orange, "right-wing");
  wing.position.set(0, 0.78, 0.15);
  const leftWing = addMesh(ship, shipGeometries.wing, shipMaterials.orange, "left-wing");
  leftWing.position.set(0, 0.78, 0.15);
  leftWing.scale.x = -1;

  for (const side of [-1, 1]) {
    const wingStripe = addMesh(ship, shipGeometries.wingStripe, shipMaterials.ivory, "wing-ivory-stripe");
    wingStripe.position.set(side * 1.28, 0.81, 0.82);
    wingStripe.rotation.y = side * 0.16;
  }

  const tailFin = addMesh(ship, shipGeometries.tailFin, shipMaterials.orangeShadow, "tail-fin");
  tailFin.position.set(0, 0.86, 1.42);
  tailFin.rotation.y = Math.PI;

  for (const side of [-1, 1]) {
    const sidePanel = addMesh(ship, shipGeometries.sidePanel, shipMaterials.orange, "side-orange-panel");
    sidePanel.position.set(side * 0.77, 1.04, -0.45);
    sidePanel.rotation.z = side * 0.04;

    const panelStripe = addMesh(ship, shipGeometries.panelStripe, shipMaterials.ivoryShadow, "side-ivory-panel");
    panelStripe.position.set(side * 0.815, 1.08, -0.38);
    panelStripe.rotation.z = side * 0.04;
  }

  for (const [x, y, z, scale] of [
    [-0.58, 0.62, 2.36, 0.94],
    [0.58, 0.62, 2.36, 0.94],
    [0, 0.57, 2.44, 0.78],
  ] as const) {
    const housing = addMesh(ship, shipGeometries.engineHousing, shipMaterials.orangeShadow, "engine-housing");
    housing.position.set(x, y, z);
    housing.scale.setScalar(scale);

    const nozzle = addMesh(ship, shipGeometries.engineNozzle, shipMaterials.dark, "engine-nozzle");
    nozzle.position.set(x, y, z + 0.23 * scale);
    nozzle.scale.setScalar(scale);

    const glow = addMesh(ship, shipGeometries.engineGlow, shipMaterials.engineGlow, "engine-glow");
    glow.position.set(x, y, z + 0.3 * scale);
    glow.scale.setScalar(scale);
  }

  const gearPositions: ReadonlyArray<readonly [number, number, number, number, number]> = [
    [-0.56, -0.82, 0.04, 0.12, -0.08],
    [0.56, -0.82, -0.04, 0.12, 0.08],
    [0, 1.02, 0, -0.1, 0],
  ];
  for (const [x, z, rotationX, rotationZ, footRotationY] of gearPositions) {
    const strut = addMesh(ship, shipGeometries.gearStrut, shipMaterials.dark, "landing-gear-strut");
    strut.position.set(x, 0.35, z);
    strut.rotation.x = rotationX;
    strut.rotation.z = rotationZ;

    const joint = addMesh(ship, shipGeometries.gearJoint, shipMaterials.orange, "landing-gear-joint");
    joint.position.set(x, 0.11, z);

    const foot = addMesh(ship, shipGeometries.gearFoot, shipMaterials.dark, "landing-gear-foot");
    foot.position.set(x, 0.05, z - 0.02);
    foot.rotation.y = footRotationY;
  }

  return ship;
}

export function createAstronaut(): Group {
  const astronaut = new Group();
  astronaut.name = "expedition-astronaut";
  astronaut.userData.facingDirection = "-Z";

  for (const side of [-1, 1]) {
    const boot = addMesh(astronaut, shipGeometries.astronautBoot, shipMaterials.dark, "astronaut-boot");
    boot.position.set(side * 0.18, 0.07, -0.07);

    const leg = addMesh(astronaut, shipGeometries.astronautLeg, shipMaterials.astronautSuit, "astronaut-leg");
    leg.position.set(side * 0.18, 0.4, 0.01);
    leg.rotation.z = side * 0.035;

    const knee = addMesh(astronaut, shipGeometries.astronautKnee, shipMaterials.astronautOrange, "astronaut-knee-guard");
    knee.position.set(side * 0.18, 0.46, -0.13);

    const shoulder = addMesh(astronaut, shipGeometries.astronautShoulder, shipMaterials.astronautSuit, "astronaut-shoulder");
    shoulder.position.set(side * 0.36, 1.22, 0);

    const shoulderRing = addMesh(astronaut, shipGeometries.astronautShoulderRing, shipMaterials.astronautOrange, "astronaut-shoulder-ring");
    shoulderRing.position.set(side * 0.38, 1.22, 0);
    shoulderRing.rotation.z = Math.PI / 2;

    const upperArm = addMesh(astronaut, shipGeometries.astronautLimb, shipMaterials.astronautSuit, "astronaut-upper-arm");
    upperArm.position.set(side * 0.48, 1.05, -0.005);
    upperArm.rotation.z = side * 0.18;

    const lowerArm = addMesh(astronaut, shipGeometries.astronautLimb, shipMaterials.astronautShadow, "astronaut-lower-arm");
    lowerArm.position.set(side * 0.55, 0.78, -0.04);
    lowerArm.rotation.z = side * 0.08;

    const hand = addMesh(astronaut, shipGeometries.astronautHand, shipMaterials.astronautOrange, "astronaut-glove");
    hand.position.set(side * 0.58, 0.62, -0.06);

    const strap = addMesh(astronaut, shipGeometries.astronautStrap, shipMaterials.astronautOrange, "astronaut-harness-strap");
    strap.position.set(side * 0.2, 1.02, -0.34);
    strap.rotation.z = side * 0.08;
  }

  const torso = addMesh(astronaut, shipGeometries.astronautTorso, shipMaterials.astronautSuit, "astronaut-torso");
  torso.position.set(0, 0.92, 0.02);

  const torsoShadow = addMesh(astronaut, shipGeometries.astronautTorso, shipMaterials.astronautShadow, "astronaut-torso-shadow");
  torsoShadow.position.set(0, 0.92, 0.04);
  torsoShadow.scale.set(0.86, 0.76, 0.86);

  const backpack = addMesh(astronaut, shipGeometries.astronautBackpack, shipMaterials.astronautShadow, "astronaut-backpack");
  backpack.position.set(0, 1.03, 0.31);

  const backpackCap = addMesh(astronaut, shipGeometries.astronautPackCap, shipMaterials.astronautOrange, "astronaut-backpack-cap");
  backpackCap.position.set(0, 1.35, 0.31);

  const chest = addMesh(astronaut, shipGeometries.astronautChest, shipMaterials.astronautShadow, "astronaut-chest-panel");
  chest.position.set(0, 1.08, -0.32);

  const chestPanel = addMesh(astronaut, shipGeometries.astronautChestPanel, shipMaterials.orange, "astronaut-control-panel");
  chestPanel.position.set(0, 1.1, -0.375);

  const chestScreen = addMesh(astronaut, shipGeometries.astronautChestPanel, shipMaterials.dark, "astronaut-control-screen");
  chestScreen.position.set(0.06, 1.1, -0.397);
  chestScreen.scale.set(0.42, 0.68, 0.7);

  const helmet = addMesh(astronaut, shipGeometries.astronautHead, shipMaterials.astronautSuit, "astronaut-helmet");
  helmet.position.set(0, 1.56, 0);

  const visor = addMesh(astronaut, shipGeometries.astronautVisor, shipMaterials.visor, "astronaut-visor");
  visor.position.set(0, 1.55, -0.255);
  visor.scale.set(0.88, 0.66, 0.38);

  const helmetRim = addMesh(astronaut, shipGeometries.astronautHelmetRim, shipMaterials.astronautOrange, "astronaut-helmet-rim");
  helmetRim.position.set(0, 1.55, -0.01);
  helmetRim.scale.set(1, 0.82, 1);

  return astronaut;
}
