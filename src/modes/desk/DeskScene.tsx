'use client';

import {
  CameraControls,
  Environment,
  Lightformer,
  PerformanceMonitor,
} from '@react-three/drei';
import {
  Canvas,
  type ThreeElements,
  useFrame,
  useThree,
} from '@react-three/fiber';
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

import { SectionContent } from '@/components/cv/details';
import { freeArea, PHONE_QUERY } from '@/components/three/layout';
import { SceneBoundary } from '@/components/three/SceneBoundary';
import { SceneReady } from '@/components/three/SceneReady';
import type { Vec3 } from '@/components/three/sculpt';
import {
  LoadingScreen,
  SceneHeader,
  SidePanel,
} from '@/components/three/SceneUi';
import { useReducedMotion } from '@/hooks';
import { POSTERS, SECTIONS } from '@/lib/constants';

import { Cat } from './objects/Cat';
import { Decor } from './objects/Decor';
import { Desk, Devices } from './objects/Devices';
import { Shell } from './objects/Shell';
import { HOME_VIEW, useDeskStore, VIEWS } from './store';

/** Moves the camera to the open section and keeps it clear of the panel. */
function CameraRig() {
  const controls = useRef<CameraControls>(null);
  const section = useDeskStore((s) => s.section);
  const size = useThree((s) => s.size);
  const reducedMotion = useReducedMotion();
  const first = useRef(true);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const view = section ? VIEWS[section] : HOME_VIEW;
    const target = new THREE.Vector3(...view.target);
    const offset = new THREE.Vector3(...view.position).sub(target);

    const area = section
      ? freeArea(size.width, size.height)
      : { side: true, ...size };
    // Step back when the free area is narrow, so the object still fits.
    const aspect = area.width / size.height;
    offset.multiplyScalar(
      section
        ? Math.max(1, 1.05 / aspect, area.side ? 1 : 1.3)
        : Math.min(1.5, Math.max(1, 1.3 / aspect)),
    );

    const animate = !first.current && !reducedMotion;
    first.current = false;
    // Room to look around at home, only a little when reading.
    c.minDistance = section ? 0.4 : 1.4;
    c.maxDistance = Math.max(offset.length() * 1.15, 1.4);
    void c.setLookAt(
      ...target.clone().add(offset).toArray(),
      ...target.toArray(),
      animate,
    );
    const worldPerPixel =
      (2 * offset.length() * Math.tan(THREE.MathUtils.degToRad(20))) /
      size.height;
    void c.setFocalOffset(
      ((size.width - area.width) / 2) * worldPerPixel,
      ((size.height - area.height) / 2) * worldPerPixel,
      0,
      animate,
    );
  }, [section, size, reducedMotion]);

  return (
    <CameraControls
      ref={controls}
      makeDefault
      smoothTime={0.45}
      minPolarAngle={0.75}
      maxPolarAngle={1.62}
      minAzimuthAngle={-0.75}
      maxAzimuthAngle={0.85}
      dollySpeed={0.4}
      mouseButtons={{ left: 1, middle: 0, right: 0, wheel: 8 }}
      touches={{ one: 64, two: 1024, three: 0 }}
    />
  );
}

/** A spotlight that really points at its target (which must be in the scene). */
function Spot({
  target,
  ...props
}: Omit<ThreeElements['spotLight'], 'target'> & { target: Vec3 }) {
  const [aim] = useState(() => new THREE.Object3D());
  const light = useRef<THREE.SpotLight>(null);
  const frames = useRef(0);
  // The furniture never moves, so its shadows are drawn once and kept.
  useFrame(() => {
    if (light.current && ++frames.current === 20) {
      light.current.shadow.autoUpdate = false;
    }
  });
  return (
    <>
      <primitive object={aim} position={target} />
      <spotLight ref={light} target={aim} {...props} />
    </>
  );
}

function Lights() {
  return (
    <>
      <Environment resolution={128} environmentIntensity={1.15}>
        <Lightformer
          intensity={1.6}
          position={[0, 4, 1]}
          rotation-x={Math.PI / 2}
          scale={[6, 5, 1]}
          color="#ffe6c4"
        />
        <Lightformer
          intensity={1.8}
          position={[-4, 2, -3]}
          rotation-y={Math.PI / 3}
          scale={[2, 3, 1]}
          color="#8fa8e8"
        />
        <Lightformer
          intensity={1}
          position={[3, 1.5, 4]}
          rotation-y={Math.PI}
          scale={[5, 3, 1]}
          color="#ffd9b0"
        />
      </Environment>
      {/* Ceiling pendant: the main warm light */}
      <Spot
        position={[-0.2, 2.8, 0.6]}
        target={[0.35, 0.3, -1.5]}
        angle={1.2}
        penumbra={0.9}
        intensity={42}
        color="#ffdcb0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.02}
        shadow-radius={6}
      />
      {/* Dusk from the window */}
      <Spot
        position={[-1.7, 1.9, -2.2]}
        target={[-0.6, 0, 0.6]}
        angle={0.9}
        penumbra={1}
        intensity={6}
        color="#8ea6ff"
      />
      {/* Glow of the screens on the desk */}
      <pointLight
        position={[0.1, 1.15, -1.85]}
        intensity={0.35}
        distance={1.6}
        color="#9fe9dc"
      />
      <pointLight
        position={[2.1, 2.2, -1.4]}
        intensity={2.6}
        distance={3.4}
        color="#ffc68a"
      />
    </>
  );
}

/** Quick way in for touch, keyboard and small screens. */
function Dock() {
  const open = useDeskStore((s) => s.open);
  const section = useDeskStore((s) => s.section);
  if (section) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-3 p-4">
      <p className="short:hidden text-foreground/80 text-sm [text-shadow:0_1px_4px_#000]">
        Drag to look around. Pick an object to read more.
      </p>
      <nav
        aria-label="Sections"
        className="border-border bg-background/90 short:grid short:grid-cols-6 pointer-events-auto grid grid-cols-3 rounded-xl border p-1 sm:hidden"
      >
        {SECTIONS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => open(id)}
            className="hover:text-accent h-11 rounded-lg px-4 text-sm font-medium"
          >
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function DeskScene() {
  const [ready, setReady] = useState(false);
  const [slow, setSlow] = useState(false);
  const { section, close } = useDeskStore();
  // Fixed for the visit: switching post-processing on or off makes the browser
  // rebuild every material, which freezes the page for seconds.
  const [effects] = useState(() => !window.matchMedia(PHONE_QUERY).matches);
  const onReady = useCallback(() => setReady(true), []);

  // Leaving the page should not reopen the last panel on return.
  useEffect(() => close, [close]);

  const title = SECTIONS.find((s) => s.id === section)?.label ?? '';

  return (
    <SceneBoundary>
      <Canvas
        shadows="percentage"
        frameloop={ready ? 'always' : 'never'}
        dpr={[1, slow ? 1 : 1.5]}
        camera={{
          fov: 40,
          near: 0.05,
          far: 30,
          position: [...HOME_VIEW.position],
        }}
        gl={{
          antialias: !effects,
          powerPreference: 'high-performance',
          // Same look with and without post-processing.
          toneMapping: THREE.AgXToneMapping,
        }}
      >
        <color attach="background" args={['#0c0e11']} />
        {/* Not while loading: that is slow on every device. */}
        {ready && (
          <PerformanceMonitor
            bounds={() => [35, 60]}
            onDecline={() => setSlow(true)}
          />
        )}
        <CameraRig />
        <Suspense fallback={null}>
          <Lights />
          <Shell />
          <Desk />
          <Devices />
          <Decor />
          <Cat position={[0.98, 0.01, -1]} rotation={[0, 0.05, 0]} />
          <SceneReady effects={effects} onReady={onReady} />
        </Suspense>
        {effects && (
          <EffectComposer multisampling={0}>
            {/* A slow graphics card only loses the costly effects. */}
            {slow ? (
              <></>
            ) : (
              <N8AO
                aoRadius={0.35}
                distanceFalloff={0.6}
                intensity={2.2}
                quality="low"
                halfRes
              />
            )}
            {slow ? (
              <></>
            ) : (
              <Bloom intensity={0.35} luminanceThreshold={1.1} mipmapBlur />
            )}
            <ToneMapping />
            <Vignette offset={0.25} darkness={0.35} />
            <SMAA />
          </EffectComposer>
        )}
      </Canvas>
      <LoadingScreen done={ready} poster={POSTERS.desk} />
      <SceneHeader />
      {ready && <Dock />}
      <SidePanel id={section} title={title} onClose={close}>
        {section && <SectionContent id={section} />}
      </SidePanel>
    </SceneBoundary>
  );
}
