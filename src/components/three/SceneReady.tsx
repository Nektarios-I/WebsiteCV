'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface SceneReadyProps {
  /** True when the scene is drawn through post-processing. */
  effects: boolean;
  onReady: () => void;
}

/** Reading error logs forces the browser to wait for each shader. */
function skipShaderLogs(gl: THREE.WebGLRenderer) {
  gl.debug.checkShaderErrors = process.env.NODE_ENV !== 'production';
}

/**
 * Prepares all shaders side by side before the first frame, then reports once
 * the scene is on screen. Otherwise the browser compiles them one by one while
 * drawing, which takes several seconds. Use with `frameloop="never"`.
 */
export function SceneReady({ effects, onReady }: SceneReadyProps) {
  const { gl, scene, camera, setFrameloop } = useThree();
  const [compiled, setCompiled] = useState(false);
  const initialEffects = useRef(effects);
  const frames = useRef(0);

  useEffect(() => {
    let active = true;
    skipShaderLogs(gl);

    // Post-processing draws into a buffer, which needs its own shader variant.
    const buffer = initialEffects.current
      ? new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })
      : null;
    gl.setRenderTarget(buffer);
    const done = gl.compileAsync(scene, camera);
    gl.setRenderTarget(null);

    void done.finally(() => {
      buffer?.dispose();
      if (!active) return;
      setFrameloop('always');
      setCompiled(true);
    });
    return () => {
      active = false;
    };
  }, [gl, scene, camera, setFrameloop]);

  useFrame(() => {
    if (compiled && ++frames.current === 3) onReady();
  });
  return null;
}
