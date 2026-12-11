import { Box3, Mesh, Vector3, type Group } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

import { releaseScene } from "./release-scene";

async function readModel(file: string, signal: AbortSignal) {
  const response = await fetch(`/models/${file}.glb`, { signal });
  if (response.ok) {
    return response.arrayBuffer();
  }
  throw new Error(`모델을 불러올 수 없습니다 (${file}).`);
}

async function loadModel(host: Group, file: string, height: number, heading: number, signal: AbortSignal) {
  const loader = new GLTFLoader();
  const { scene } = await loader.parseAsync(await readModel(file, signal), "");
  if (signal.aborted) {
    releaseScene(scene);
    return;
  }

  scene.rotation.y = heading;
  const bounds = new Box3().setFromObject(scene);
  const center = bounds.getCenter(new Vector3());
  const scale = height / (bounds.max.y - bounds.min.y);
  scene.scale.setScalar(scale);
  scene.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
  scene.traverse((object) => {
    if (object instanceof Mesh) {
      object.castShadow = true;
      object.receiveShadow = true;
      return;
    }
  });
  host.add(scene);
}

export function loadExpeditionModels(ship: Group, astronaut: Group, signal: AbortSignal) {
  return Promise.all([
    loadModel(ship, "apollo-lm", 4.25, 0, signal),
    loadModel(astronaut, "z2-suit", 1.86, Math.PI, signal),
  ]);
}
