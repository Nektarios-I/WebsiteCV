'use client';

/** Floor, walls, window and curtains. */

import { useMemo } from 'react';
import * as THREE from 'three';

import {
  canvasTexture,
  noiseTexture,
  plankTexture,
  seeded,
} from '@/components/three/textures';

import { Box } from '../parts';

export const ROOM = { x: 3, back: -2.4, front: 3, height: 2.9 } as const;

const DEPTH = ROOM.front - ROOM.back;
const MID_Z = (ROOM.front + ROOM.back) / 2;
const WALL = '#6d8386';
const TRIM = { color: '#d9d4c8', roughness: 0.6 };

export const WINDOW = { x: -1.72, y: 1.68, w: 1.25, h: 1.5 } as const;

/** Dusk over a small city. */
function drawView(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const rand = seeded(12);
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.8);
  sky.addColorStop(0, '#0d1838');
  sky.addColorStop(0.45, '#2c3a6b');
  sky.addColorStop(0.75, '#86608c');
  sky.addColorStop(1, '#eb9a72');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.2 + rand() * 0.7})`;
    const s = 1 + rand() * 1.6;
    ctx.fillRect(rand() * w, rand() * h * 0.45, s, s);
  }
  const moon = ctx.createRadialGradient(
    w * 0.7,
    h * 0.2,
    0,
    w * 0.7,
    h * 0.2,
    90,
  );
  moon.addColorStop(0, 'rgba(255,248,226,0.5)');
  moon.addColorStop(1, 'rgba(255,248,226,0)');
  ctx.fillStyle = moon;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff6df';
  ctx.beginPath();
  ctx.arc(w * 0.7, h * 0.2, 24, 0, Math.PI * 2);
  ctx.fill();

  const layers = [
    { color: '#59486f', base: 0.62, size: 0.16, lit: 0 },
    { color: '#322c4e', base: 0.7, size: 0.2, lit: 0.25 },
    { color: '#15162b', base: 0.82, size: 0.22, lit: 0.42 },
  ];
  for (const layer of layers) {
    for (let x = -20; x < w; ) {
      const bw = 34 + rand() * 60;
      const top = h * (layer.base - rand() * layer.size);
      ctx.fillStyle = layer.color;
      ctx.fillRect(x, top, bw, h - top);
      for (let wy = top + 10; wy < h; wy += 16) {
        for (let wx = x + 7; wx < x + bw - 9; wx += 13) {
          if (rand() < layer.lit) {
            ctx.fillStyle = rand() > 0.25 ? '#ffc874' : '#ffe9bf';
            ctx.globalAlpha = 0.5 + rand() * 0.5;
            ctx.fillRect(wx, wy, 6, 8);
            ctx.globalAlpha = 1;
          }
        }
      }
      x += bw + rand() * 6;
    }
  }
}

function Window() {
  const view = useMemo(() => canvasTexture(768, 922, drawView), []);
  const { w, h } = WINDOW;
  const frame = 0.055;
  return (
    <group position={[WINDOW.x, WINDOW.y, ROOM.back]}>
      <mesh position-z={0.012}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={view} toneMapped={false} />
      </mesh>
      <mesh position-z={0.03}>
        <planeGeometry args={[w, h]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.06}
          roughness={0.05}
        />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box
            position={[(s * (w + frame)) / 2, 0, 0.04]}
            size={[frame, h + frame * 2, 0.09]}
            material={TRIM}
          />
          <Box
            position={[0, (s * (h + frame)) / 2, 0.04]}
            size={[w, frame, 0.09]}
            material={TRIM}
          />
        </group>
      ))}
      <Box position={[0, 0, 0.035]} size={[0.03, h, 0.045]} material={TRIM} />
      <Box position={[0, 0.2, 0.035]} size={[w, 0.03, 0.045]} material={TRIM} />
      <Box
        position={[0, -h / 2 - frame - 0.01, 0.09]}
        size={[w + 0.24, 0.035, 0.2]}
        material={TRIM}
      />
    </group>
  );
}

function Curtains() {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.4, 2.42, 60, 12);
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / 0.4;
      const v = p.getY(i) / 2.42 + 0.5;
      p.setZ(i, Math.sin(u * 34) * (0.022 + (1 - v) * 0.012));
      p.setX(i, p.getX(i) * (1 + (1 - v) * 0.12));
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const top = 2.55;
  return (
    <group position={[WINDOW.x, top, ROOM.back + 0.16]}>
      <mesh rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 2.05, 16]} />
        <meshStandardMaterial color="#1b1d20" metalness={0.6} roughness={0.4} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          geometry={geometry}
          position={[s * 0.79, -1.22, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color="#c9bda7"
            roughness={0.95}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

function Rug() {
  const map = useMemo(
    () =>
      canvasTexture(1024, 720, (ctx, w, h) => {
        ctx.fillStyle = '#b9ab93';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#7b4a38';
        ctx.lineWidth = 16;
        ctx.strokeRect(44, 44, w - 88, h - 88);
        ctx.lineWidth = 4;
        ctx.strokeRect(74, 74, w - 148, h - 148);
        const rand = seeded(4);
        for (let y = 0; y < h; y += 3) {
          ctx.fillStyle = `rgba(40,28,20,${rand() * 0.16})`;
          ctx.fillRect(0, y, w, 1.5);
        }
      }),
    [],
  );
  return (
    <mesh
      rotation-x={-Math.PI / 2}
      position={[0.1, 0.008, -0.35]}
      receiveShadow
    >
      <planeGeometry args={[2.9, 2]} />
      <meshStandardMaterial map={map} roughness={1} />
    </mesh>
  );
}

export function Shell() {
  const planks = useMemo(() => plankTexture('#7d5a3e', [2, 2]), []);
  const plaster = useMemo(() => noiseTexture([10, 6]), []);
  const { x, back, height } = ROOM;
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, MID_Z]} receiveShadow>
        <planeGeometry args={[x * 2, DEPTH]} />
        <meshStandardMaterial
          map={planks}
          bumpMap={planks}
          bumpScale={0.6}
          roughness={0.5}
        />
      </mesh>
      <mesh position={[0, height / 2, back]} receiveShadow>
        <planeGeometry args={[x * 2, height]} />
        <meshStandardMaterial
          color={WALL}
          roughness={0.95}
          bumpMap={plaster}
          bumpScale={0.35}
        />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[s * x, height / 2, MID_Z]}
          rotation-y={(-s * Math.PI) / 2}
          receiveShadow
        >
          <planeGeometry args={[DEPTH, height]} />
          <meshStandardMaterial
            color={WALL}
            roughness={0.95}
            bumpMap={plaster}
            bumpScale={0.35}
          />
        </mesh>
      ))}
      <mesh rotation-x={Math.PI / 2} position={[0, height, MID_Z]}>
        <planeGeometry args={[x * 2, DEPTH]} />
        <meshStandardMaterial color="#cfcabf" roughness={1} />
      </mesh>
      <Box
        position={[0, 0.06, back + 0.012]}
        size={[x * 2, 0.12, 0.024]}
        material={TRIM}
      />
      {[-1, 1].map((s) => (
        <Box
          key={s}
          position={[s * (x - 0.012), 0.06, MID_Z]}
          size={[0.024, 0.12, DEPTH]}
          material={TRIM}
        />
      ))}
      <Window />
      <Curtains />
      <Rug />
    </>
  );
}
