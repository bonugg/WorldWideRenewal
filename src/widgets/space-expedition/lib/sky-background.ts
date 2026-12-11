import { EquirectangularReflectionMapping, SRGBColorSpace, TextureLoader } from "three";
import type { Texture } from "three";

const STAR_SKY_TEXTURE = "/images/sky/milky-way-eso0932a.webp";

export function loadStarSky(): Texture {
  const texture = new TextureLoader().load(STAR_SKY_TEXTURE);
  texture.colorSpace = SRGBColorSpace;
  texture.mapping = EquirectangularReflectionMapping;
  return texture;
}
