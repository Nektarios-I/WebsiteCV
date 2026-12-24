import { readFileSync } from 'node:fs';

import * as THREE from 'three';
import { type GLTF, GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { beforeAll, describe, expect, it } from 'vitest';

import { createRobot, ROBOT_HEIGHT } from './createRobot';

describe('createRobot', () => {
  let gltf: GLTF;

  beforeAll(async () => {
    const file = readFileSync('public/models/robot.glb');
    gltf = await new GLTFLoader().parseAsync(new Uint8Array(file).buffer, '');
  });

  it('makes a robot of the right height that stands on the floor', () => {
    const { model, scale, lift } = createRobot(gltf.scene);
    const placed = new THREE.Group().add(model);
    placed.scale.setScalar(scale);
    placed.position.y = lift;
    placed.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(placed, true);
    expect(box.min.y).toBeCloseTo(0, 2);
    expect(box.max.y).toBeCloseTo(ROBOT_HEIGHT, 2);
  });

  it('has every animation the gallery plays', () => {
    const names = gltf.animations.map((clip) => clip.name);
    expect(names).toEqual(
      expect.arrayContaining(['Robot_Idle', 'Robot_Walking', 'Robot_Running']),
    );
  });
});
