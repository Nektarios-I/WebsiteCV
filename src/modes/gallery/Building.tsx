'use client';

/** Floor, walls, doorways, ceilings and signs. */

import { useMemo } from 'react';
import * as THREE from 'three';

import { PERSONAL } from '../../../site.config';
import { herringboneTexture, noiseTexture } from '@/components/three/textures';
import { useSiteFont } from '@/components/three/useSiteFont';

import {
  DOOR,
  HEIGHT,
  onWall,
  PASSAGES,
  ROOM_IDS,
  type RoomId,
  ROOMS,
  type Side,
  WALL,
} from './plan';
import { lettering } from './posters';

const SIDES: Side[] = ['north', 'south', 'east', 'west'];
/** The lobby gets one coloured wall; the rooms get their own accent wall. */
const ACCENT: Partial<Record<RoomId, [Side, string]>> = {
  projects: ['north', '#2c4a4e'],
  experience: ['west', '#7c4130'],
  skills: ['east', '#33425e'],
  education: ['south', '#55694f'],
};
const PLASTER = '#f3f0e9';

/** Wall outline with an optional door opening, centred on the wall. */
function wallShape(width: number, door: boolean) {
  const w = width / 2;
  const d = DOOR.width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-w, 0);
  if (door) {
    shape.lineTo(-d, 0);
    shape.lineTo(-d, DOOR.height);
    shape.lineTo(d, DOOR.height);
    shape.lineTo(d, 0);
  }
  shape.lineTo(w, 0);
  shape.lineTo(w, HEIGHT);
  shape.lineTo(-w, HEIGHT);
  return new THREE.ShapeGeometry(shape);
}

function Wall({
  room,
  side,
  bump,
}: {
  room: RoomId;
  side: Side;
  bump: THREE.Texture;
}) {
  const { rect, doors } = ROOMS[room];
  const width =
    side === 'north' || side === 'south'
      ? rect.x1 - rect.x0
      : rect.z1 - rect.z0;
  const door = doors[side] !== undefined;
  const geometry = useMemo(() => wallShape(width, door), [width, door]);
  const p = onWall(room, side, 0);
  const accent = ACCENT[room];
  const color = accent?.[0] === side ? accent[1] : PLASTER;
  const skirting: [number, number][] = door
    ? [-1, 1].map((s) => [
        (s * (width / 2 + DOOR.width / 2 + 0.09)) / 2,
        width / 2 - DOOR.width / 2 - 0.09,
      ])
    : [[0, width]];

  return (
    <group position={[p.x, 0, p.z]} rotation-y={p.yaw}>
      <mesh geometry={geometry} receiveShadow>
        <meshStandardMaterial
          color={color}
          roughness={0.92}
          bumpMap={bump}
          bumpScale={0.25}
        />
      </mesh>
      {skirting.map(([x, w]) => (
        <mesh key={x} position={[x, 0.07, 0.01]} receiveShadow>
          <boxGeometry args={[w, 0.14, 0.02]} />
          <meshStandardMaterial color="#d8d3c8" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/** Dark metal lining around each opening. */
function Doorways() {
  return PASSAGES.map((p) => {
    const alongZ = p.x1 - p.x0 > p.z1 - p.z0;
    const x = (p.x0 + p.x1) / 2;
    const z = (p.z0 + p.z1) / 2;
    const depth = WALL + 0.05;
    return (
      <group
        key={`${x},${z}`}
        position={[x, 0, z]}
        rotation-y={alongZ ? 0 : Math.PI / 2}
      >
        {[-1, 1].map((s) => (
          <mesh
            key={s}
            position={[(s * (DOOR.width - 0.02)) / 2, DOOR.height / 2, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.1, DOOR.height, depth]} />
            <meshStandardMaterial
              color="#2a2d30"
              metalness={0.6}
              roughness={0.45}
            />
          </mesh>
        ))}
        <mesh position={[0, DOOR.height - 0.01, 0]}>
          <boxGeometry args={[DOOR.width + 0.08, 0.1, depth]} />
          <meshStandardMaterial
            color="#2a2d30"
            metalness={0.6}
            roughness={0.45}
          />
        </mesh>
      </group>
    );
  });
}

function Sign({ room, side }: { room: RoomId; side: Side }) {
  const font = useSiteFont();
  const label = ROOMS[room].doors[side]!;
  const main = room === 'lobby' && side === 'north';
  const map = useMemo(
    () =>
      main
        ? lettering(PERSONAL.name, PERSONAL.title, font, '#20282d')
        : lettering(label, null, font, '#20282d'),
    [main, label, font],
  );
  const p = onWall(room, side, 0);
  const width = main ? 6.4 : 3;
  return (
    <mesh
      position={[
        p.x + p.nx * 0.012,
        (HEIGHT + DOOR.height) / 2 + 0.02,
        p.z + p.nz * 0.012,
      ]}
      rotation-y={p.yaw}
    >
      <planeGeometry args={[width, (width * 384) / 2048]} />
      <meshStandardMaterial map={map} transparent roughness={0.9} />
    </mesh>
  );
}

function Ceiling({ room }: { room: RoomId }) {
  const { x0, x1, z0, z1 } = ROOMS[room].rect;
  const [w, d] = [x1 - x0, z1 - z0];
  const strips = 3;
  return (
    <group position={[(x0 + x1) / 2, HEIGHT, (z0 + z1) / 2]}>
      <mesh rotation-x={Math.PI / 2}>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial color="#d9d6cf" roughness={1} />
      </mesh>
      {Array.from({ length: strips }, (_, i) => (
        <group key={i} position={[((i + 0.5) / strips - 0.5) * w, -0.02, 0]}>
          <mesh>
            <boxGeometry args={[1.28, 0.05, d * 0.62 + 0.08]} />
            <meshStandardMaterial color="#c3c0b8" roughness={0.7} />
          </mesh>
          <mesh position-y={-0.03} rotation-x={Math.PI / 2}>
            <planeGeometry args={[1.2, d * 0.62]} />
            <meshStandardMaterial
              color="#fff6e6"
              emissive="#fff1da"
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Building() {
  const floor = useMemo(() => herringboneTexture('#a87b52', [23, 22]), []);
  const bump = useMemo(() => noiseTexture([1.5, 1.5]), []);
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -1]} receiveShadow>
        <planeGeometry args={[35, 33]} />
        <meshStandardMaterial
          map={floor}
          roughness={0.42}
          envMapIntensity={0.7}
        />
      </mesh>
      {ROOM_IDS.map((room) => (
        <group key={room}>
          {SIDES.map((side) => (
            <Wall key={side} room={room} side={side} bump={bump} />
          ))}
          {SIDES.filter((side) => ROOMS[room].doors[side]).map((side) => (
            <Sign key={side} room={room} side={side} />
          ))}
          <Ceiling room={room} />
        </group>
      ))}
      <Doorways />
    </>
  );
}
