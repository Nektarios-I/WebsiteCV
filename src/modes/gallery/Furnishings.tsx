'use client';

/** Benches, plants, plinths and the other visitors. */

import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

import { seeded, woodTexture } from '@/components/three/textures';
import { useReducedMotion } from '@/hooks';

import { type Furniture, FURNITURE } from './plan';
import { Robot } from './Robot';
import { useGalleryStore } from './store';

function Bench() {
  const wood = useMemo(() => woodTexture('#9a7049'), []);
  return (
    <>
      <RoundedBox
        args={[2, 0.08, 0.5]}
        radius={0.02}
        position-y={0.45}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial map={wood} roughness={0.5} />
      </RoundedBox>
      {[-0.8, 0.8].map((x) => (
        <mesh key={x} position={[x, 0.205, 0]} castShadow>
          <boxGeometry args={[0.05, 0.41, 0.42]} />
          <meshStandardMaterial
            color="#25282b"
            metalness={0.6}
            roughness={0.45}
          />
        </mesh>
      ))}
    </>
  );
}

function Plant() {
  const leaves = useMemo(() => {
    const rand = seeded(17);
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.09, 0.2, 0.08, 0.7, 0, 1);
    shape.bezierCurveTo(-0.08, 0.7, -0.09, 0.2, 0, 0);
    return Array.from({ length: 20 }, (_, i) => {
      const bend = 0.15 + (i / 20) * 0.75;
      const geometry = new THREE.ShapeGeometry(shape, 14);
      const p = geometry.getAttribute('position');
      for (let v = 0; v < p.count; v++) {
        const y = p.getY(v);
        p.setZ(v, y * y * bend + Math.abs(p.getX(v)) * 0.7);
        p.setY(v, y * (1 - y * bend * 0.35));
      }
      geometry.computeVertexNormals();
      return {
        geometry,
        yaw: i * 2.4,
        size: 0.85 + rand() * 0.45,
        color: ['#47754f', '#5a8a5c', '#38654a'][i % 3],
      };
    });
  }, []);
  return (
    <>
      <mesh position-y={0.24} castShadow receiveShadow>
        <cylinderGeometry args={[0.27, 0.2, 0.48, 48]} />
        <meshStandardMaterial color="#3b4246" roughness={0.75} />
      </mesh>
      <mesh position-y={0.47} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.25, 40]} />
        <meshStandardMaterial color="#33261c" roughness={1} />
      </mesh>
      {leaves.map((leaf) => (
        <mesh
          key={leaf.yaw}
          geometry={leaf.geometry}
          position-y={0.45}
          rotation-y={leaf.yaw}
          scale={leaf.size}
          castShadow
        >
          <meshStandardMaterial
            color={leaf.color}
            roughness={0.6}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </>
  );
}

function Plinth({ height }: { height: number }) {
  return (
    <RoundedBox
      args={[0.8, height, 0.8]}
      radius={0.012}
      position-y={height / 2}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial color="#efece5" roughness={0.8} />
    </RoundedBox>
  );
}

/** Small network of joined spheres that turns slowly. */
function Sculpture() {
  const group = useRef<THREE.Group>(null);
  const still = useReducedMotion();
  const { nodes, links } = useMemo(() => {
    const source = new THREE.IcosahedronGeometry(0.42, 0).getAttribute(
      'position',
    );
    const nodes: THREE.Vector3[] = [];
    for (let i = 0; i < source.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(source, i);
      if (!nodes.some((n) => n.distanceTo(v) < 0.01)) nodes.push(v);
    }
    const links: {
      mid: THREE.Vector3;
      turn: THREE.Quaternion;
      length: number;
    }[] = [];
    nodes.forEach((a, i) =>
      nodes.slice(i + 1).forEach((b) => {
        const length = a.distanceTo(b);
        if (length > 0.46) return;
        links.push({
          mid: a.clone().add(b).multiplyScalar(0.5),
          turn: new THREE.Quaternion().setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            b.clone().sub(a).normalize(),
          ),
          length,
        });
      }),
    );
    return { nodes, links };
  }, []);
  useFrame((_, dt) => {
    if (group.current && !still)
      group.current.rotation.y += Math.min(dt, 0.1) * 0.25;
  });
  return (
    <>
      <Plinth height={0.9} />
      <group ref={group} position-y={1.45}>
        {nodes.map((n, i) => (
          <mesh key={i} position={n} castShadow>
            <sphereGeometry args={[i % 3 ? 0.055 : 0.085, 32, 24]} />
            <meshStandardMaterial
              color={i % 3 ? '#d9a441' : '#c65f38'}
              metalness={i % 3 ? 0.9 : 0.1}
              roughness={0.3}
            />
          </mesh>
        ))}
        {links.map((l, i) => (
          <mesh key={i} position={l.mid} quaternion={l.turn} castShadow>
            <cylinderGeometry args={[0.011, 0.011, l.length, 12]} />
            <meshStandardMaterial
              color="#d9a441"
              metalness={0.9}
              roughness={0.3}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}

function GraduationCap() {
  const cloth = { color: '#1d2433', roughness: 0.8 };
  return (
    <>
      <Plinth height={0.95} />
      <group position-y={0.95} rotation={[0.12, 0.5, 0]}>
        <mesh position-y={0.1} castShadow>
          <cylinderGeometry args={[0.18, 0.2, 0.18, 48]} />
          <meshStandardMaterial {...cloth} />
        </mesh>
        <RoundedBox
          args={[0.58, 0.022, 0.58]}
          radius={0.008}
          position-y={0.2}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial {...cloth} />
        </RoundedBox>
        <mesh position-y={0.216}>
          <cylinderGeometry args={[0.02, 0.02, 0.014, 24]} />
          <meshStandardMaterial color="#d9a441" roughness={0.5} />
        </mesh>
        <mesh
          position={[0.145, 0.214, 0.145]}
          rotation={[Math.PI / 2, 0, -Math.PI / 4]}
        >
          <cylinderGeometry args={[0.005, 0.005, 0.41, 8]} />
          <meshStandardMaterial color="#d9a441" roughness={0.5} />
        </mesh>
        <mesh position={[0.295, 0.12, 0.295]} castShadow>
          <cylinderGeometry args={[0.012, 0.026, 0.2, 16]} />
          <meshStandardMaterial color="#d9a441" roughness={0.6} />
        </mesh>
      </group>
    </>
  );
}

const PARTS: Record<Furniture['type'], React.ReactNode> = {
  bench: <Bench />,
  plant: <Plant />,
  sculpture: <Sculpture />,
  cap: <GraduationCap />,
  visitor: <Robot pose="Robot_Idle" />,
};

export function Furnishings() {
  // Nothing should stand between the camera and an open work.
  const reading = useGalleryStore((s) => s.panel !== null && s.panel !== 'map');
  return (
    <group visible={!reading}>
      {FURNITURE.map((f) => (
        <group
          key={`${f.x},${f.z}`}
          position={[f.x, 0, f.z]}
          rotation-y={f.yaw}
        >
          {PARTS[f.type]}
        </group>
      ))}
    </group>
  );
}
