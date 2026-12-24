'use client';

/** Animated robot by Quaternius (CC0), used for you and the other visitors. */

import { useAnimations, useGLTF } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import type * as THREE from 'three';

import { createRobot } from './createRobot';

const MODEL = '/models/robot.glb';

export type Pose = 'Robot_Idle' | 'Robot_Walking' | 'Robot_Running';

interface RobotProps {
  pose: Pose;
  /** Playback speed, so the feet keep up with the floor. */
  pace?: number;
}

export function Robot({ pose, pace = 1 }: RobotProps) {
  const group = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(MODEL, false, false);
  const { model, scale, lift } = useMemo(() => createRobot(scene), [scene]);
  const { actions } = useAnimations(animations, group);

  useEffect(() => {
    const action = actions[pose];
    action?.reset().fadeIn(0.2).play();
    return () => {
      action?.fadeOut(0.2);
    };
  }, [actions, pose]);

  useEffect(() => {
    actions[pose]?.setEffectiveTimeScale(pace);
  }, [actions, pose, pace]);

  return (
    <group ref={group} position-y={lift} scale={scale}>
      <primitive object={model} />
    </group>
  );
}
