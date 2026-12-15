import { WebGLRenderTarget, Scene } from "three";
import { renderer } from "../renderer";
import { threeSizes } from "../../utils/sizes";
import { camera as mainCamera } from "../camera";

const instance = new WebGLRenderTarget(1, 1, {
  samples: 0,
  depthBuffer: false,
  stencilBuffer: false,
});

const scene = new Scene();
scene.add(mainCamera.parallaxGroup);

const init = () => {
  // Size the target only when the hologram is rendered.
};

const render = () => {
  resize();
  const rendererInstance = renderer.getInstance();
  rendererInstance.setRenderTarget(instance);
  rendererInstance.setClearColor("#0169b4");
  rendererInstance.render(scene, mainCamera.instance);
  rendererInstance.setRenderTarget(null);
};

const destroy = () => {
  instance.dispose();
  instance.setSize(1, 1);
};

const resize = () => {
  const { width, height, pixelRatio } = threeSizes;
  const scale = Math.min(pixelRatio * 0.75, 1024 / Math.max(width, height, 1));
  instance.setSize(Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)));
};

export const renderTarget = { render, scene, init, instance, destroy };
