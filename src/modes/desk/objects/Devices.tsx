'use client';

/** The desk and everything on it that opens a section. */

import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

import { useSiteFont } from '@/components/three/useSiteFont';
import { woodTexture } from '@/components/three/textures';

import {
  BLACK_METAL,
  BLACK_PLASTIC,
  Box,
  Hotspot,
  STEEL,
  Tube,
} from '../parts';
import {
  contactScreen,
  notebookPages,
  projectsScreen,
  skillsScreen,
} from './screens';

export const DESK = { top: 0.76, z: -1.95, w: 2.3, d: 0.82 } as const;

export function Desk() {
  const wood = useMemo(() => woodTexture('#8f6242'), []);
  const { top, w, d, z } = DESK;
  const walnut = { map: wood, roughness: 0.5 };
  return (
    <group position={[0, 0, z]}>
      <Box
        position={[0, top - 0.02, 0]}
        size={[w, 0.04, d]}
        radius={0.012}
        material={walnut}
      />
      {/* Drawer unit on the left */}
      <group position={[-0.83, 0, 0]}>
        <Box
          position={[0, 0.38, 0]}
          size={[0.46, 0.64, 0.7]}
          material={{ color: '#e4dfd4', roughness: 0.6 }}
        />
        {[0.2, 0.395, 0.59].map((y) => (
          <group key={y} position={[0, y, 0.355]}>
            <Box
              size={[0.43, 0.18, 0.016]}
              material={{ color: '#efebe2', roughness: 0.55 }}
            />
            <Box
              position={[0, 0.045, 0.016]}
              size={[0.13, 0.012, 0.014]}
              material={BLACK_METAL}
            />
          </group>
        ))}
        {[-0.18, 0.18].map((x) =>
          [-0.28, 0.28].map((lz) => (
            <Tube
              key={`${x}${lz}`}
              position={[x, 0.03, lz]}
              top={0.016}
              bottom={0.012}
              height={0.06}
              material={BLACK_METAL}
            />
          )),
        )}
      </group>
      {/* Steel frame on the right */}
      <group position={[1.02, 0, 0]}>
        {[-0.34, 0.34].map((lz) => (
          <Box
            key={lz}
            position={[0, 0.36, lz]}
            size={[0.04, 0.72, 0.04]}
            material={BLACK_METAL}
          />
        ))}
        <Box
          position={[0, 0.02, 0]}
          size={[0.04, 0.04, 0.68]}
          material={BLACK_METAL}
        />
      </group>
    </group>
  );
}

/** Bends a flat geometry into a gentle curve that faces the viewer. */
function curve(geometry: THREE.BufferGeometry, radius: number) {
  const p = geometry.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setZ(i, p.getZ(i) + radius - Math.sqrt(radius * radius - x * x));
  }
  geometry.computeVertexNormals();
  return geometry;
}

function MainMonitor() {
  const font = useSiteFont();
  const screen = useMemo(() => projectsScreen(font), [font]);
  const [panel, shell] = useMemo(
    () => [
      curve(new THREE.PlaneGeometry(0.8, 0.34, 40, 1), 1.5),
      curve(new THREE.BoxGeometry(0.82, 0.362, 0.022, 40, 1, 1), 1.5),
    ],
    [],
  );
  return (
    <Hotspot
      section="projects"
      position={[0, 1.13, -2.12]}
      label={[0, 0.25, 0]}
    >
      <mesh geometry={shell} position-z={-0.013} castShadow>
        <meshStandardMaterial {...BLACK_PLASTIC} />
      </mesh>
      <mesh geometry={panel}>
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      <Box
        position={[0, -0.17, -0.06]}
        size={[0.06, 0.38, 0.03]}
        material={BLACK_METAL}
      />
      <Box
        position={[0, -0.363, -0.02]}
        size={[0.3, 0.012, 0.19]}
        material={BLACK_METAL}
      />
    </Hotspot>
  );
}

function SideMonitor() {
  const font = useSiteFont();
  const screen = useMemo(() => skillsScreen(font), [font]);
  return (
    <Hotspot
      section="skills"
      position={[0.68, 1.1, -2.1]}
      rotation={[0, -0.32, 0]}
      label={[0, 0.34, 0]}
    >
      <Box size={[0.325, 0.55, 0.02]} material={BLACK_PLASTIC} />
      <mesh position-z={0.0105}>
        <planeGeometry args={[0.306, 0.528]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      <Box
        position={[0, -0.14, -0.04]}
        size={[0.045, 0.38, 0.025]}
        material={BLACK_METAL}
      />
      <Box
        position={[0, -0.334, -0.01]}
        size={[0.2, 0.012, 0.17]}
        material={BLACK_METAL}
      />
    </Hotspot>
  );
}

function Keyboard() {
  const keys = useRef<THREE.InstancedMesh>(null);
  const layout = useMemo(() => {
    const list: { x: number; z: number; w: number; accent: boolean }[] = [];
    const pitch = 0.0245;
    for (let row = 0; row < 5; row++) {
      if (row === 4) {
        const widths = [1.3, 1.3, 1.3, 6.2, 1.3, 1.3, 1.3];
        let x = 0;
        for (const w of widths) {
          list.push({ x: x + w / 2, z: row, w, accent: false });
          x += w;
        }
      } else {
        for (let c = 0; c < 14; c++) {
          list.push({
            x: c + 0.5,
            z: row,
            w: 1,
            accent: (row === 0 && c === 0) || (row === 2 && c === 13),
          });
        }
      }
    }
    return list.map((k) => ({
      ...k,
      x: (k.x - 7) * pitch,
      z: (k.z - 2) * pitch,
      w: k.w * pitch - 0.0035,
    }));
  }, []);

  useLayoutEffect(() => {
    const mesh = keys.current;
    if (!mesh) return;
    const matrix = new THREE.Matrix4();
    layout.forEach((k, i) => {
      matrix.makeScale(k.w, 0.009, 0.021);
      matrix.setPosition(k.x, 0.017, k.z);
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, new THREE.Color(k.accent ? '#e08a4f' : '#dedad0'));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [layout]);

  return (
    <group position={[-0.03, DESK.top + 0.004, -1.77]} rotation-x={0.05}>
      <Box
        position={[0, 0.008, 0]}
        size={[0.362, 0.016, 0.14]}
        material={{ color: '#3a4246', roughness: 0.5 }}
      />
      <instancedMesh
        ref={keys}
        args={[undefined, undefined, layout.length]}
        castShadow
      >
        <boxGeometry />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
    </group>
  );
}

function Mouse() {
  return (
    <group position={[0.245, DESK.top + 0.004, -1.77]} rotation-y={-0.1}>
      <mesh scale={[0.031, 0.034, 0.055]} castShadow>
        <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#dedad0" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.031, -0.024]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.007, 0.007, 0.007, 20]} />
        <meshStandardMaterial color="#2a2e31" roughness={0.7} />
      </mesh>
    </group>
  );
}

function Notebook() {
  const font = useSiteFont();
  const pages = useMemo(() => notebookPages(font), [font]);
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.3, 0.205, 40, 1);
    g.rotateX(-Math.PI / 2);
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const t = Math.abs(p.getX(i)) / 0.15;
      p.setY(
        i,
        0.011 * Math.sin(Math.min(1, t * 1.6) * Math.PI * 0.5) * (1 - t * 0.35),
      );
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <Hotspot
      section="experience"
      position={[0.5, DESK.top, -1.74]}
      rotation={[0, -0.12, 0]}
      label={[0, 0.12, 0.02]}
    >
      <Box
        position={[0, 0.003, 0]}
        size={[0.314, 0.006, 0.218]}
        radius={0.003}
        material={{ color: '#7b3f2a', roughness: 0.7 }}
      />
      <mesh geometry={geometry} position-y={0.006} castShadow receiveShadow>
        <meshStandardMaterial
          map={pages}
          roughness={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>
      <group position={[0.05, 0.022, 0.06]} rotation={[Math.PI / 2, 0, 1.15]}>
        <Tube
          top={0.0042}
          height={0.125}
          material={BLACK_METAL}
          segments={16}
        />
        <Tube
          position={[0, -0.069, 0]}
          top={0.0042}
          bottom={0.0008}
          height={0.014}
          material={STEEL}
          segments={16}
        />
      </group>
    </Hotspot>
  );
}

function Tablet() {
  const font = useSiteFont();
  const screen = useMemo(() => contactScreen(font), [font]);
  return (
    <Hotspot
      section="contact"
      position={[0.96, DESK.top, -1.86]}
      rotation={[0, -0.3, 0]}
      label={[0, 0.27, 0]}
    >
      <group position={[0, 0.095, 0]} rotation-x={-0.32}>
        <Box
          size={[0.25, 0.18, 0.008]}
          radius={0.004}
          material={{ color: '#2b2f33', metalness: 0.6, roughness: 0.35 }}
        />
        <mesh position-z={0.0045}>
          <planeGeometry args={[0.234, 0.1664]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
      </group>
      <Box
        position={[0, 0.008, 0.02]}
        size={[0.12, 0.014, 0.13]}
        material={STEEL}
      />
      <Box
        position={[0, 0.045, -0.035]}
        rotation={[0.35, 0, 0]}
        size={[0.05, 0.09, 0.008]}
        material={STEEL}
      />
    </Hotspot>
  );
}

/** Little robot that waves now and then. */
function Robot() {
  const arm = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime % 7;
    const wave =
      t < 2.2 ? Math.sin(t * 9) * 0.35 * Math.sin((t / 2.2) * Math.PI) : 0;
    const lift = t < 2.2 ? Math.sin((t / 2.2) * Math.PI) : 0;
    if (arm.current) arm.current.rotation.z = 0.25 + lift * 2.1 + wave;
    if (head.current) head.current.rotation.z = lift * 0.12;
  });
  const shell = { color: '#e9e6de', roughness: 0.35 };
  const joint = { color: '#4b5459', roughness: 0.5, metalness: 0.4 };
  return (
    <Hotspot
      section="about"
      position={[-0.66, DESK.top, -1.84]}
      rotation={[0, 0.3, 0]}
      label={[0, 0.32, 0]}
    >
      {[-0.025, 0.025].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Box
            position={[0, 0.01, 0.006]}
            size={[0.034, 0.02, 0.05]}
            radius={0.009}
            material={joint}
          />
          <Tube
            position={[0, 0.034, 0]}
            top={0.01}
            height={0.034}
            material={shell}
          />
        </group>
      ))}
      <Box
        position={[0, 0.09, 0]}
        size={[0.096, 0.09, 0.072]}
        radius={0.026}
        material={shell}
      />
      <mesh position={[0, 0.096, 0.036]}>
        <circleGeometry args={[0.012, 32]} />
        <meshStandardMaterial
          color="#5fd9c4"
          emissive="#5fd9c4"
          emissiveIntensity={1.4}
        />
      </mesh>
      <group position={[-0.054, 0.118, 0]} rotation-z={-0.25}>
        <Tube
          position={[0, -0.028, 0]}
          top={0.0095}
          bottom={0.008}
          height={0.06}
          material={shell}
        />
        <mesh position-y={-0.062} castShadow>
          <sphereGeometry args={[0.0125, 20, 16]} />
          <meshStandardMaterial {...joint} />
        </mesh>
      </group>
      <group ref={arm} position={[0.054, 0.118, 0]} rotation-z={0.25}>
        <Tube
          position={[0, -0.028, 0]}
          top={0.0095}
          bottom={0.008}
          height={0.06}
          material={shell}
        />
        <mesh position-y={-0.062} castShadow>
          <sphereGeometry args={[0.0125, 20, 16]} />
          <meshStandardMaterial {...joint} />
        </mesh>
      </group>
      <group ref={head} position={[0, 0.142, 0]}>
        <Tube position={[0, 0, 0]} top={0.013} height={0.02} material={joint} />
        <Box
          position={[0, 0.052, 0]}
          size={[0.125, 0.09, 0.09]}
          radius={0.034}
          material={shell}
        />
        <Box
          position={[0, 0.052, 0.036]}
          size={[0.098, 0.056, 0.022]}
          radius={0.01}
          material={{ color: '#12181b', roughness: 0.15 }}
        />
        {[-0.022, 0.022].map((x) => (
          <mesh key={x} position={[x, 0.053, 0.0475]} scale={[1, 1.35, 0.3]}>
            <sphereGeometry args={[0.008, 20, 16]} />
            <meshStandardMaterial
              color="#8ff3e1"
              emissive="#5fd9c4"
              emissiveIntensity={2.2}
            />
          </mesh>
        ))}
        <Tube
          position={[0, 0.107, 0]}
          top={0.0025}
          height={0.026}
          material={joint}
        />
        <mesh position-y={0.124}>
          <sphereGeometry args={[0.007, 20, 16]} />
          <meshStandardMaterial
            color="#e08a4f"
            emissive="#e08a4f"
            emissiveIntensity={0.5}
          />
        </mesh>
      </group>
    </Hotspot>
  );
}

export function Devices() {
  return (
    <>
      <Box
        position={[0.05, DESK.top + 0.002, -1.77]}
        size={[0.78, 0.004, 0.32]}
        radius={0.002}
        material={{ color: '#2c3a3f', roughness: 0.95 }}
      />
      <MainMonitor />
      <SideMonitor />
      <Keyboard />
      <Mouse />
      <Notebook />
      <Tablet />
      <Robot />
    </>
  );
}
