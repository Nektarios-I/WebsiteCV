'use client';

import {
  Environment,
  Lightformer,
  PerformanceMonitor,
} from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Bloom,
  EffectComposer,
  N8AO,
  SMAA,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

import { PHONE_QUERY } from '@/components/three/layout';
import { SceneReady } from '@/components/three/SceneReady';
import { SceneBoundary } from '@/components/three/SceneBoundary';
import { LoadingScreen, SceneHeader } from '@/components/three/SceneUi';
import { POSTERS } from '@/lib/constants';
import { cn } from '@/lib/utils';

import { Building } from './Building';
import { Controls } from './Controls';
import { Furnishings } from './Furnishings';
import { Panels } from './Panels';
import { useGalleryStore } from './store';
import { Visitor } from './Visitor';
import { Works } from './Works';

/** One shadow light that travels with the visitor, plus soft room light. */
function Lights() {
  const sun = useRef<THREE.DirectionalLight>(null);
  const [target] = useState(() => new THREE.Object3D());
  useFrame(({ camera }) => {
    if (!sun.current) return;
    // Whole metres, so the shadow edges do not shimmer while walking.
    const x = Math.round(camera.position.x);
    const z = Math.round(camera.position.z);
    target.position.set(x, 0, z);
    sun.current.position.set(x + 2.2, 9, z + 3);
  });
  return (
    <>
      <Environment resolution={128} environmentIntensity={1.15}>
        <color attach="background" args={['#8d857a']} />
        {[-3, 0, 3].map((x) => (
          <Lightformer
            key={x}
            intensity={3}
            position={[x, 4, 0]}
            rotation-x={Math.PI / 2}
            scale={[1.4, 8, 1]}
            color="#fff1dc"
          />
        ))}
      </Environment>
      <hemisphereLight args={['#fff6e8', '#a88763', 1.7]} />
      <primitive object={target} />
      <directionalLight
        ref={sun}
        target={target}
        intensity={2.1}
        color="#fff0da"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-camera-far={20}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
        shadow-radius={5}
      />
    </>
  );
}

export default function GalleryScene() {
  const [ready, setReady] = useState(false);
  const [slow, setSlow] = useState(false);
  const jumping = useGalleryStore((s) => s.jumpTo !== null);
  const reset = useGalleryStore((s) => s.reset);
  // Fixed for the visit: switching post-processing on or off makes the browser
  // rebuild every material, which freezes the page for seconds.
  const [effects] = useState(() => !window.matchMedia(PHONE_QUERY).matches);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => reset, [reset]);

  return (
    <SceneBoundary>
      <Canvas
        shadows="percentage"
        frameloop={ready ? 'always' : 'never'}
        style={{ touchAction: 'none' }}
        dpr={[1, slow ? 1 : 1.5]}
        camera={{ fov: 48, near: 0.08, far: 60, position: [0, 2.2, 5.7] }}
        gl={{
          antialias: !effects,
          powerPreference: 'high-performance',
          toneMapping: THREE.AgXToneMapping,
          toneMappingExposure: 1.15,
        }}
      >
        <color attach="background" args={['#cfcac0']} />
        {/* Not while loading: that is slow on every device. */}
        {ready && (
          <PerformanceMonitor
            bounds={() => [35, 60]}
            onDecline={() => setSlow(true)}
          />
        )}
        <Suspense fallback={null}>
          <Lights />
          <Building />
          <Works />
          <Furnishings />
          <Visitor />
          <SceneReady effects={effects} onReady={onReady} />
        </Suspense>
        {effects && (
          <EffectComposer multisampling={0}>
            {/* A slow graphics card only loses the costly effects. */}
            {slow ? (
              <></>
            ) : (
              <N8AO
                aoRadius={0.6}
                distanceFalloff={0.8}
                intensity={2}
                quality="medium"
                halfRes
              />
            )}
            {slow ? (
              <></>
            ) : (
              <Bloom intensity={0.25} luminanceThreshold={1.2} mipmapBlur />
            )}
            <ToneMapping />
            <Vignette offset={0.3} darkness={0.3} />
            <SMAA />
          </EffectComposer>
        )}
      </Canvas>
      <div
        className={cn(
          'bg-background pointer-events-none absolute inset-0 z-10 transition-opacity duration-300',
          jumping ? 'opacity-100' : 'opacity-0',
        )}
      />
      <LoadingScreen done={ready} poster={POSTERS.gallery} />
      <SceneHeader />
      {ready && <Controls />}
      <Panels />
    </SceneBoundary>
  );
}
