import { MeshBasicMaterial, ShaderMaterial } from "three";
import { resources } from "../../utils/resources";
import { colors } from "./colors";
import shadowVertexShader from "../shaders/shadow-catcher/vertex.glsl";
import shadowFragmentShader from "../shaders/shadow-catcher/fragment.glsl";

import type { Material } from "three";

let roomMaterial: Material | null = null;
let carpetMaterial: Material | null = null;
let contactMaterial: Material | null = null;
let shadowMaterial: ShaderMaterial | null = null;

export const getRoomMaterial = (): Material => {
  if (roomMaterial) return roomMaterial;
  const texture = resources.items["room-texture"];
  texture.flipY = false;

  roomMaterial = new MeshBasicMaterial({ map: texture });

  return roomMaterial;
};

export const getCarpetMaterial = (): Material => {
  if (carpetMaterial) return carpetMaterial;
  const texture = resources.items["room-texture"];
  texture.flipY = false;

  const mat = new MeshBasicMaterial({ map: texture });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uCarpetOuter = { value: colors.carpetOuter };
    shader.uniforms.uCarpetInner = { value: colors.carpetInner };

    shader.fragmentShader =
      "uniform vec3 uCarpetOuter;\nuniform vec3 uCarpetInner;\n" +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        float rgRatio = diffuseColor.g / max(diffuseColor.r, 0.001);
        float band = smoothstep(0.50, 0.78, rgRatio);
        float luma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
        float baseLuma = mix(0.41, 0.78, band);
        float lightFactor = clamp(luma / baseLuma, 0.0, 1.35);
        diffuseColor.rgb = mix(uCarpetOuter, uCarpetInner, band) * lightFactor;`,
      );
  };

  carpetMaterial = mat;
  return carpetMaterial;
};

export const getContactMaterial = (): Material => {
  if (contactMaterial) return contactMaterial;
  const texture = resources.items["contact-texture"];
  texture.flipY = false;

  contactMaterial = new MeshBasicMaterial({ map: texture });

  return contactMaterial;
};

export const getShadowMaterial = (): ShaderMaterial => {
  if (shadowMaterial) return shadowMaterial;

  shadowMaterial = new ShaderMaterial({
    vertexShader: shadowVertexShader,
    fragmentShader: shadowFragmentShader,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uTexture: { value: null },
      uColorBackground: { value: null },
      uColorShadow: { value: null },
    },
  });

  return shadowMaterial;
};
