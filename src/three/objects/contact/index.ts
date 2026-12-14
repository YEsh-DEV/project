import { resources } from "../../../utils/resources";
import { Group, Mesh } from "three";
import gsap from "gsap";
import { sceneWeights } from "../../../animations/scenes";
import { scene } from "../../core/scene";
import { getContactMaterial } from "../../common/materials";
import { shadow } from "./shadow";

import type { Object3D } from "three";

const group = new Group();
group.position.set(1, -13, 0);
group.rotation.set(0, -0.8, 0);

let objects: {
  base: Mesh;
} | null = null;
let restPosY = 0;
const restScale = { x: 1, y: 1, z: 1 };

const init = () => {
  initObjects();
  shadow.init();
  gsap.ticker.add(tick);
};

const initObjects = () => {
  if (objects) return;
  const resource = resources.items["contact-model"];

  const base = resource.scene.children.find((child: Object3D) => child.name === "base") as Mesh;
  restPosY = base.position.y;
  restScale.x = base.scale.x;
  restScale.y = base.scale.y;
  restScale.z = base.scale.z;

  objects = { base };

  Object.values(objects).forEach((object) => {
    const mat = getContactMaterial();
    object.material = mat;

    group.add(object);
  });

  scene.instance.add(group);
};

const tick = () => {
  group.visible = sceneWeights.contact > 0.001;
};

/** Subtle upward hop & settle on the cardboard box stack when a paper plane lands. */
const receiveBounce = () => {
  if (!objects) return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const base = objects.base;
  gsap.killTweensOf(base.position);
  gsap.killTweensOf(base.scale);

  base.position.y = restPosY;
  base.scale.set(restScale.x, restScale.y, restScale.z);

  gsap
    .timeline()
    .to(base.position, { y: restPosY + 0.055, duration: 0.14, ease: "power2.out" }, 0)
    .to(base.scale, { y: restScale.y * 1.035, duration: 0.14, ease: "power2.out" }, 0)
    .to(base.position, { y: restPosY, duration: 0.45, ease: "bounce.out" }, 0.14)
    .to(base.scale, { y: restScale.y, duration: 0.45, ease: "elastic.out(1, 0.5)" }, 0.14);
};

const destroy = () => {
  if (objects) {
    gsap.killTweensOf(objects.base.position);
    gsap.killTweensOf(objects.base.scale);
  }
  gsap.ticker.remove(tick);
  shadow.destroy();
};

export const contact = { init, tick, receiveBounce, destroy, group };
