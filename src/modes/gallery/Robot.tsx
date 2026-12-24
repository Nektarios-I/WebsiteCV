'use client';

/** Animated robot by Quaternius (CC0), used for you and the other visitors. */

import { useAnimations, useFBX } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

const MODEL = '/models/Robot.fbx';
const HEIGHT = 1.2;

export type Pose = 'Robot_Idle' | 'Robot_Walking' | 'Robot_Running';

const prepared = new WeakSet<THREE.Object3D>();

/** Smooths the faceted model and gives it painted-metal materials, once. */
function prepare(source: THREE.Group) {
  if (prepared.has(source)) return;
  prepared.add(source);
  const paint = (old: THREE.Material) =>
    new THREE.MeshStandardMaterial({
      color: 'color' in old ? (old.color as THREE.Color) : '#ffffff',
      roughness: 0.38,
      metalness: 0.25,
    });
  source.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.geometry = toCreasedNormals(child.geometry, 0.75);
    child.material = Array.isArray(child.material)
      ? child.material.map(paint)
      : paint(child.material);
    child.castShadow = true;
    child.receiveShadow = true;
    child.frustumCulled = false;
  });
}

/** A robot of its own, scaled to size and standing on the floor. */
function createRobot(source: THREE.Group) {
  prepare(source);
  // A plain clone would share its skeleton with the other robots.
  const model = clone(source);
  const box = new THREE.Box3().setFromObject(model, true);
  const scale = HEIGHT / (box.max.y - box.min.y);
  return { model, scale, lift: -box.min.y * scale };
}

interface RobotProps {
  pose: Pose;
  /** Playback speed, so the feet keep up with the floor. */
  pace?: number;
}

export function Robot({ pose, pace = 1 }: RobotProps) {
  const group = useRef<THREE.Group>(null);
  const fbx = useFBX(MODEL);
  const { model, scale, lift } = useMemo(() => createRobot(fbx), [fbx]);
  const { actions } = useAnimations(fbx.animations, group);

  useEffect(() => {
    const action = actions[`RobotArmature|${pose}`];
    action?.reset().fadeIn(0.2).play();
    return () => {
      action?.fadeOut(0.2);
    };
  }, [actions, pose]);

  useEffect(() => {
    actions[`RobotArmature|${pose}`]?.setEffectiveTimeScale(pace);
  }, [actions, pose, pace]);

  return (
    <group ref={group} position-y={lift} scale={scale}>
      <primitive object={model} />
    </group>
  );
}
