import { DirectionalLight, InstancedMesh, Mesh, Points, Sprite, Texture, type BufferGeometry, type Material, type Object3D } from "three";

export function releaseScene(root: Object3D) {
  const geometries = new Set<BufferGeometry>();
  const materials = new Set<Material>();
  const textures = new Set<Texture>();
  root.traverse((object) => {
    if (object instanceof Mesh || object instanceof Points) {
      geometries.add(object.geometry);
      for (const material of [object.material].flat()) materials.add(material);
      if (object instanceof InstancedMesh) {
        object.dispose();
        return;
      }
      return;
    }
    if (object instanceof DirectionalLight) {
      object.dispose();
      return;
    }
    if (object instanceof Sprite) {
      materials.add(object.material);
      return;
    }
  });
  for (const material of materials) {
    Object.values(material).forEach((value) => {
      if (value instanceof Texture) {
        textures.add(value);
        return;
      }
    });
    material.dispose();
  }
  for (const texture of textures) {
    texture.dispose();
    const image: unknown = texture.source.data;
    closeBitmap(image);
  }
  for (const geometry of geometries) geometry.dispose();
  root.clear();
}

function closeBitmap(image: unknown) {
  if (typeof ImageBitmap !== "undefined" && image instanceof ImageBitmap) {
    image.close();
    return;
  }
}
