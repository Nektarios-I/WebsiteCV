'use client';

/**
 * A ginger cat curled up asleep on a cushion.
 *
 * The body is sculpted as one blended surface. Breathing scales the whole cat
 * by about one percent around the cushion, so it always keeps its real size.
 */

import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

import { blend, capsule, sculpt, type Vec3 } from '@/components/three/sculpt';
import { noiseTexture } from '@/components/three/textures';
import { useReducedMotion } from '@/hooks';

/** Points on a horizontal circle; 0 degrees faces the viewer. */
function ring(radius: number, degrees: number, y: number): Vec3 {
  const a = THREE.MathUtils.degToRad(degrees);
  return [Math.sin(a) * radius, y, Math.cos(a) * radius];
}

const HEAD = new THREE.Vector3(0.05, 0.092, 0.122);
const FACE = new THREE.Vector3(0.14, 0.12, 1).normalize();
const SIDE = new THREE.Vector3(0, 1, 0).cross(FACE).normalize();
const UP = FACE.clone().cross(SIDE);

/** A point given in head space: right, up and forward from its centre. */
function onHead(right: number, up: number, forward: number): Vec3 {
  return HEAD.clone()
    .addScaledVector(SIDE, right)
    .addScaledVector(UP, up)
    .addScaledVector(FACE, forward)
    .toArray();
}

interface Bone {
  a: Vec3;
  b: Vec3;
  ra: number;
  rb: number;
}

function chain(points: Vec3[], radii: number[]): Bone[] {
  return points.slice(1).map((b, i) => ({
    a: points[i]!,
    b,
    ra: radii[i]!,
    rb: radii[i + 1]!,
  }));
}

/** From the shoulders, round the back, to the haunches. */
const BODY = chain(
  [
    ring(0.095, 62, 0.078),
    ring(0.11, 105, 0.092),
    ring(0.115, 150, 0.1),
    ring(0.115, 195, 0.102),
    ring(0.108, 240, 0.1),
    ring(0.1, 285, 0.09),
  ],
  [0.066, 0.082, 0.09, 0.094, 0.098, 0.086],
);
const TAIL = chain(
  [
    ring(0.17, 285, 0.045),
    ring(0.192, 310, 0.032),
    ring(0.2, 335, 0.026),
    ring(0.2, 360, 0.024),
    ring(0.195, 384, 0.023),
    ring(0.182, 405, 0.022),
  ],
  [0.03, 0.027, 0.025, 0.024, 0.022, 0.015],
);
const PAWS: Bone[] = [
  { a: ring(0.1, 70, 0.045), b: [0.125, 0.026, 0.13], ra: 0.036, rb: 0.022 },
  { a: ring(0.1, 290, 0.05), b: [-0.045, 0.027, 0.125], ra: 0.045, rb: 0.023 },
];

function distance(x: number, y: number, z: number): number {
  let d = 1;
  for (const s of BODY) {
    d = blend(d, capsule(x, y, z, s.a, s.b, s.ra, s.rb), 0.035);
  }
  for (const s of PAWS) {
    d = blend(d, capsule(x, y, z, s.a, s.b, s.ra, s.rb), 0.018);
  }

  let head = capsule(x, y, z, HEADS.left, HEADS.right, 0.054, 0.054);
  head = blend(
    head,
    capsule(x, y, z, HEADS.muzzleL, HEADS.muzzleR, 0.021, 0.021),
    0.022,
  );
  for (const ear of EARS) {
    head = blend(head, capsule(x, y, z, ear.a, ear.b, ear.ra, ear.rb), 0.014);
  }
  d = blend(d, head, 0.016);

  for (const s of TAIL) {
    d = blend(d, capsule(x, y, z, s.a, s.b, s.ra, s.rb), 0.01);
  }
  return d;
}

const HEADS = {
  left: onHead(-0.014, 0, 0),
  right: onHead(0.014, 0, 0),
  muzzleL: onHead(-0.009, -0.016, 0.04),
  muzzleR: onHead(0.009, -0.016, 0.04),
};
const EARS: Bone[] = [-1, 1].map((s) => ({
  a: onHead(s * 0.032, 0.03, -0.002),
  b: onHead(s * 0.052, 0.088, -0.002),
  ra: 0.026,
  rb: 0.004,
}));

/** Walks inwards from in front of the face until it meets the fur. */
function onFace(right: number, up: number): Vec3 {
  let forward = 0.12;
  while (forward > 0 && distance(...onHead(right, up, forward)) > 0) {
    forward -= 0.0005;
  }
  return onHead(right, up, forward);
}

const GINGER = new THREE.Color('#d27a35');
const STRIPE = new THREE.Color('#8f4214');
const CREAM = new THREE.Color('#f6e6d0');

function furColor(x: number, y: number, z: number): THREE.Color {
  const color = GINGER.clone();
  const p = new THREE.Vector3(x, y, z).sub(HEAD);
  const forward = p.dot(FACE);
  const up = p.dot(UP);
  const right = p.dot(SIDE);
  const isHead = p.length() < 0.082 && forward > -0.03;

  if (isHead) {
    // Three short stripes on the forehead, cream muzzle.
    const stripe = Math.max(0, Math.cos(right * 330)) ** 3;
    if (up > 0.02) color.lerp(STRIPE, stripe * 0.9);
    const muzzle = THREE.MathUtils.smoothstep(forward - up * 1.3, 0.058, 0.078);
    return color.lerp(CREAM, muzzle);
  }

  const angle = Math.atan2(x, z);
  // Broken tabby bars down the flank, fading towards the middle of the curl.
  const radius = Math.hypot(x, z);
  const wobble =
    Math.sin(y * 45 + angle * 3) * 0.1 + Math.sin(angle * 5) * 0.06;
  const bar = Math.max(0, Math.cos((angle + wobble) * 11)) ** 2;
  const broken = 0.65 + 0.35 * Math.sin(radius * 90 + angle * 4);
  color.lerp(
    STRIPE,
    bar * broken * THREE.MathUtils.smoothstep(radius, 0.05, 0.11),
  );
  // Tail tip and paws.
  const degrees = THREE.MathUtils.radToDeg(angle);
  if (Math.hypot(x, z) > 0.165 && degrees > 24 && y < 0.06) color.copy(CREAM);
  if (y < 0.05 && z > 0.1 && Math.hypot(x, z) < 0.165) color.lerp(CREAM, 0.8);
  return color;
}

/** A closed eyelid: a curved line that follows the surface of the face. */
function ClosedEye({ side }: { side: -1 | 1 }) {
  const geometry = useMemo(() => {
    const points = Array.from({ length: 9 }, (_, i) => {
      const t = (i / 8) * 2 - 1;
      const point = onFace(side * 0.027 + t * 0.0125, 0.012 + t * t * 0.007);
      return new THREE.Vector3(...point).addScaledVector(FACE, 0.0008);
    });
    const line = new THREE.CatmullRomCurve3(points);
    return new THREE.TubeGeometry(line, 24, 0.0019, 8);
  }, [side]);
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color="#2e1a10" roughness={0.6} />
    </mesh>
  );
}

export function Cat({
  position,
  rotation,
}: {
  position: Vec3;
  rotation: Vec3;
}) {
  const body = useRef<THREE.Group>(null);
  const reducedMotion = useReducedMotion();
  const [purring, setPurring] = useState(false);

  const geometry = useMemo(
    () =>
      sculpt(
        distance,
        [-0.24, -0.02, -0.24],
        [0.24, 0.24, 0.24],
        0.0055,
        furColor,
      ),
    [],
  );
  const fur = useMemo(() => noiseTexture([60, 60], 160), []);
  useEffect(
    () => () => {
      geometry.dispose();
      fur.dispose();
    },
    [geometry, fur],
  );

  useEffect(() => {
    if (!purring) return;
    const timer = setTimeout(() => setPurring(false), 2200);
    return () => clearTimeout(timer);
  }, [purring]);

  useFrame(({ clock }) => {
    if (!body.current || reducedMotion) return;
    const breath = Math.sin(clock.elapsedTime * 1.7);
    body.current.scale.set(1 + breath * 0.004, 1 + breath * 0.014, 1);
  });

  return (
    <group position={position} rotation={rotation as [number, number, number]}>
      <mesh position-y={0.045} scale={[1, 0.26, 1]} castShadow receiveShadow>
        <sphereGeometry args={[0.29, 48, 24]} />
        <meshStandardMaterial color="#5c6f78" roughness={0.95} />
      </mesh>
      <mesh
        position-y={0.075}
        rotation-x={Math.PI / 2}
        castShadow
        receiveShadow
      >
        <torusGeometry args={[0.25, 0.05, 20, 64]} />
        <meshStandardMaterial color="#6b7f88" roughness={0.95} />
      </mesh>

      <group
        position-y={0.095}
        onClick={(e) => {
          e.stopPropagation();
          setPurring(true);
        }}
      >
        <group ref={body}>
          <mesh geometry={geometry} castShadow receiveShadow>
            <meshPhysicalMaterial
              vertexColors
              roughness={0.85}
              sheen={0.6}
              sheenRoughness={0.6}
              sheenColor="#ffd9ae"
            />
          </mesh>
          <ClosedEye side={-1} />
          <ClosedEye side={1} />
          <mesh position={onFace(0, -0.009)} scale={[1.3, 0.8, 0.7]}>
            <sphereGeometry args={[0.0062, 16, 12]} />
            <meshStandardMaterial color="#c9736b" roughness={0.5} />
          </mesh>
        </group>
        {purring && (
          <Html position={[0.05, 0.26, 0.1]} center>
            <p className="border-border bg-background/90 rounded-full border px-3 py-1 text-xs whitespace-nowrap">
              purrr…
            </p>
          </Html>
        )}
      </group>
    </group>
  );
}
