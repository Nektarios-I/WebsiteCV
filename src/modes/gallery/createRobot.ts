import * as THREE from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

export const ROBOT_HEIGHT = 1.2;

/** A robot of its own, scaled to size and standing on the floor. */
export function createRobot(source: THREE.Object3D) {
  // A plain clone would share its skeleton with the other robots.
  const model = clone(source);
  // The joints must be in place before the size can be measured.
  model.updateMatrixWorld(true);
  model.traverse((child) => {
    child.castShadow = true;
    child.receiveShadow = true;
    child.frustumCulled = false;
  });
  const box = new THREE.Box3().setFromObject(model, true);
  const scale = ROBOT_HEIGHT / (box.max.y - box.min.y);
  return { model, scale, lift: -box.min.y * scale };
}
