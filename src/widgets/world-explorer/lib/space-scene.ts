import {
  AdditiveBlending, AmbientLight, BackSide, BufferGeometry, Color, DirectionalLight,
  DoubleSide, Float32BufferAttribute, Mesh, MeshBasicMaterial, MeshPhongMaterial,
  NoColorSpace, Points, PointsMaterial, RingGeometry, Scene, ShaderMaterial, SphereGeometry,
  SRGBColorSpace, Vector3, type Material, type Texture, type TextureLoader,
} from "three";

export const earthCenter = new Vector3(0, 0, 3);
export const marsCenter = new Vector3(-30, 0, -60);
export const sunCenter = new Vector3(30, 0, -60);

function atmosphere(color: number) {
  return new ShaderMaterial({
    uniforms: { glow: { value: new Color(color) } },
    vertexShader: `
      varying vec3 surfaceNormal;
      void main() {
        surfaceNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      varying vec3 surfaceNormal;
      uniform vec3 glow;
      void main() {
        float rim = pow(1. - abs(normalize(surfaceNormal).z), 4.);
        gl_FragColor = vec4(glow, rim);
        #include <colorspace_fragment>
      }
    `,
    side: BackSide, blending: AdditiveBlending, transparent: true, depthWrite: false,
  });
}

export function createSpaceScene(loader: TextureLoader) {
  const scene = new Scene();
  const textures: Texture[] = [];
  function texture(file: string, color = true) {
    const map = loader.load("/images/" + file);
    map.colorSpace = color ? SRGBColorSpace : NoColorSpace;
    textures.push(map);
    return map;
  }

  scene.add(new AmbientLight(0xffffff, 1.3));
  const light = new DirectionalLight(0xffffff, 1.55);
  light.position.set(-200, 50, -100);
  scene.add(light);

  const sphere = new SphereGeometry(1, 64, 48);
  function planet(center: Vector3, radius: number, material: Material, rim: number) {
    const mesh = new Mesh(sphere, material);
    mesh.position.copy(center);
    mesh.scale.setScalar(radius);
    const glow = new Mesh(sphere, atmosphere(rim));
    glow.scale.setScalar(1.065);
    mesh.add(glow);
    scene.add(mesh);
    return mesh;
  }
  const earth = planet(earthCenter, 1, new MeshPhongMaterial({
    map: texture("earth.jpg"), normalMap: texture("earth-normal.webp", false),
    specularMap: texture("earth-specular.webp", false), shininess: 12,
  }), 0x536daf);
  const clouds = new Mesh(sphere, new MeshBasicMaterial({
    alphaMap: texture("clouds.jpg", false), opacity: 0.35, transparent: true, depthWrite: false,
  }));
  clouds.scale.setScalar(1.01);
  earth.add(clouds);

  const pin = new Mesh(new RingGeometry(0.012, 0.022, 32), new MeshBasicMaterial({ color: 0xffbd1f }));
  pin.visible = false;
  earth.add(pin);

  const mars = planet(marsCenter, 1.2, new MeshPhongMaterial({ map: texture("mars.webp") }), 0xaf6a43);
  const sun = planet(sunCenter, 1.2, new MeshBasicMaterial({ map: texture("sun.webp") }), 0xff9148);
  const ringed = planet(new Vector3(0, -60, -30), 1.2,
    new MeshPhongMaterial({ map: texture("ringed-planet.webp") }), 0xe5d8cc);
  const haze = new Mesh(sphere, new MeshPhongMaterial({
    map: texture("planet-clouds.webp"), transparent: true, opacity: 0.3, depthWrite: false,
  }));
  haze.scale.setScalar(1.01);
  ringed.add(haze);
  const ring = new Mesh(new RingGeometry(1.6, 2.2, 64), new MeshPhongMaterial({
    color: 0x817a7a, side: DoubleSide, transparent: true, opacity: 0.55,
  }));
  ring.position.copy(ringed.position);
  scene.add(ring);

  const rocks = new SphereGeometry(1.2, 5, 5);
  const rocky = new MeshPhongMaterial({ map: texture("asteroid.webp"), flatShading: true });
  for (const [x, y, z] of [[0, -100, 200], [200, -100, 30], [100, 100, 0], [-200, 20, 100]]) {
    const asteroid = new Mesh(rocks, rocky);
    asteroid.position.set(x, y, z);
    scene.add(asteroid);
  }

  // The original panorama and star field surround the entire planetary scene.
  const sky = new Mesh(sphere, new MeshBasicMaterial({
    map: texture("space.jpg"), color: 0x999999, side: BackSide, depthWrite: false,
  }));
  sky.scale.setScalar(500);
  sky.position.copy(earthCenter);
  scene.add(sky);

  const vertices = [];
  for (let i = 0; i < 1000; i++) {
    const y = Math.random() * 2 - 1;
    const angle = Math.random() * 2 * Math.PI;
    const radius = 350 * Math.sqrt(1 - y * y);
    vertices.push(radius * Math.cos(angle), 350 * y, radius * Math.sin(angle));
  }
  const stars = new BufferGeometry();
  stars.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  scene.add(new Points(stars, new PointsMaterial({ color: 0xd3d7e3, size: 0.45 })));

  return {
    scene,
    pin,
    rotate(elapsed: number) {
      sky.rotation.y = elapsed / 300;
      mars.rotation.y = elapsed / 50;
      sun.rotation.y = ringed.rotation.y = elapsed / 20;
    },
    dispose() {
      const geometries = new Set<BufferGeometry>();
      const materials = new Set<Material>();
      scene.traverse((object) => {
        if (!(object instanceof Mesh || object instanceof Points)) {
          return;
        }
        geometries.add(object.geometry);
        for (const material of [object.material].flat()) materials.add(material);
      });
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      for (const map of textures) map.dispose();
    },
  };
}
