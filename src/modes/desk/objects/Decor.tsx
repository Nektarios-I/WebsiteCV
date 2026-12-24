'use client';

/** Furniture and small things that make the room feel lived in. */

import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

import {
  canvasTexture,
  seeded,
  woodTexture,
} from '@/components/three/textures';
import { useSiteFont } from '@/components/three/useSiteFont';
import type { Vec3 } from '@/components/three/sculpt';

import {
  BLACK_METAL,
  BLACK_PLASTIC,
  Box,
  CERAMIC,
  Hotspot,
  STEEL,
  Tube,
} from '../parts';
import { DESK } from './Devices';
import { ROOM } from './Shell';

const BOOK_COLORS = [
  '#a4492f',
  '#2f5d62',
  '#d8a657',
  '#e5dccb',
  '#3a4a63',
  '#7b8f6a',
  '#5a3a4a',
];

/** A row of books, drawn in one go. */
function Books({
  from,
  to,
  y,
  z,
  seed,
}: {
  from: number;
  to: number;
  y: number;
  z: number;
  seed: number;
}) {
  const books = useMemo(() => {
    const rand = seeded(seed);
    const list = [];
    let x = from;
    while (true) {
      const w = 0.018 + rand() * 0.024;
      if (x + w > to) break;
      list.push({
        x: x + w / 2,
        w: w - 0.0015,
        h: 0.17 + rand() * 0.075,
        d: 0.13 + rand() * 0.03,
        color: BOOK_COLORS[Math.floor(rand() * BOOK_COLORS.length)]!,
      });
      x += w;
    }
    return list;
  }, [from, to, seed]);
  const mesh = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    const matrix = new THREE.Matrix4();
    books.forEach((b, i) => {
      matrix.makeScale(b.w, b.h, b.d);
      matrix.setPosition(b.x, y + b.h / 2, z + b.d / 2 - 0.07);
      mesh.current!.setMatrixAt(i, matrix);
      mesh.current!.setColorAt(i, new THREE.Color(b.color));
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor)
      mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [books, y, z]);

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, books.length]}
      castShadow
      receiveShadow
    >
      <boxGeometry />
      <meshStandardMaterial roughness={0.8} />
    </instancedMesh>
  );
}

/** Degree and thesis above the shelf: opens Education. */
function Diploma() {
  const font = useSiteFont();
  const map = useMemo(
    () =>
      canvasTexture(900, 640, (ctx, w, h) => {
        ctx.fillStyle = '#f5efe1';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#b58b3e';
        ctx.lineWidth = 5;
        ctx.strokeRect(36, 36, w - 72, h - 72);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#2a3740';
        ctx.font = `600 54px ${font}`;
        ctx.fillText('University of Cyprus', w / 2, 200);
        ctx.font = `400 38px ${font}`;
        ctx.fillText('B.Sc. in Computer Science', w / 2, 280);
        ctx.fillStyle = '#6b7378';
        ctx.fillText('2022 – Present', w / 2, 345);
        ctx.fillStyle = '#b58b3e';
        ctx.beginPath();
        ctx.arc(w / 2, 475, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f5efe1';
        ctx.beginPath();
        ctx.arc(w / 2, 475, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#b58b3e';
        ctx.font = `600 34px ${font}`;
        ctx.fillText('CS', w / 2, 487);
      }),
    [font],
  );
  return (
    <Hotspot
      section="education"
      position={[1.12, 1.76, ROOM.back + 0.02]}
      label={[0, 0.27, 0.02]}
    >
      <Box
        size={[0.5, 0.37, 0.028]}
        material={{ color: '#2a211a', roughness: 0.5 }}
      />
      <mesh position-z={0.0152}>
        <planeGeometry args={[0.455, 0.325]} />
        <meshStandardMaterial map={map} roughness={0.7} />
      </mesh>
    </Hotspot>
  );
}

function Shelf() {
  const wood = useMemo(() => woodTexture('#8f6242'), []);
  return (
    <group position={[0.1, 1.72, ROOM.back]}>
      <Box
        position={[0, 0, 0.1]}
        size={[1.12, 0.028, 0.2]}
        material={{ map: wood, roughness: 0.55 }}
      />
      <Books from={-0.52} to={0.02} y={0.014} z={0.09} seed={11} />
      <group position={[0.16, 0.014, 0.1]}>
        <SmallPot />
      </group>
      <group position={[0.38, 0.014, 0.1]}>
        {/* Globe */}
        <Tube
          position={[0, 0.006, 0]}
          top={0.04}
          height={0.012}
          material={BLACK_METAL}
        />
        <Tube
          position={[0, 0.03, 0]}
          top={0.005}
          height={0.04}
          material={STEEL}
        />
        <mesh position-y={0.115} castShadow>
          <sphereGeometry args={[0.07, 40, 28]} />
          <meshStandardMaterial color="#3d6f78" roughness={0.45} />
        </mesh>
        <mesh position-y={0.115} rotation-z={0.4}>
          <torusGeometry args={[0.079, 0.003, 10, 48]} />
          <meshStandardMaterial {...STEEL} />
        </mesh>
      </group>
    </group>
  );
}

function SmallPot() {
  const leaves = useMemo(() => {
    const rand = seeded(9);
    return Array.from({ length: 16 }, (_, i) => ({
      yaw: i * 2.4,
      tilt: 0.25 + (i / 16) * 0.95 + rand() * 0.1,
      size: 0.75 + rand() * 0.4,
    }));
  }, []);
  return (
    <group>
      <Tube
        position={[0, 0.03, 0]}
        top={0.04}
        bottom={0.03}
        height={0.06}
        material={CERAMIC}
      />
      <Tube
        position={[0, 0.058, 0]}
        top={0.035}
        height={0.006}
        material={{ color: '#3b2a1f', roughness: 1 }}
      />
      {leaves.map((l) => (
        <group key={l.yaw} position-y={0.056} rotation={[0, l.yaw, 0]}>
          <group rotation-x={l.tilt}>
            <mesh
              position-y={0.034 * l.size}
              scale={[0.011, 0.036 * l.size, 0.006]}
              castShadow
            >
              <sphereGeometry args={[1, 14, 10]} />
              <meshStandardMaterial color="#6f9a6b" roughness={0.65} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

function leafGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.13, 0.03, 0.15, 0.2, 0, 0.36);
  shape.bezierCurveTo(-0.15, 0.2, -0.13, 0.03, 0, 0);
  const g = new THREE.ShapeGeometry(shape, 18);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    p.setZ(i, -y * y * 0.55 + Math.abs(x) * 0.18);
  }
  g.computeVertexNormals();
  return g;
}

function FloorPlant({ position }: { position: Vec3 }) {
  const leaf = useMemo(() => leafGeometry(), []);
  const stems = useMemo(() => {
    const rand = seeded(31);
    return Array.from({ length: 13 }, (_, i) => {
      const yaw = i * 2.4 + rand() * 0.4;
      const reach = 0.12 + (i / 13) * 0.24;
      const height = 0.92 - (i / 13) * 0.5 + rand() * 0.08;
      const tip = new THREE.Vector3(reach, height, 0);
      const path = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(reach * 0.15, height * 0.7, 0),
        tip,
      );
      return {
        yaw,
        tip,
        tube: new THREE.TubeGeometry(path, 14, 0.006, 8),
        droop: 0.75 + rand() * 0.5,
        size: 0.75 + rand() * 0.4,
        color: rand() > 0.5 ? '#3f7450' : '#4f8a5b',
      };
    });
  }, []);
  return (
    <group position={position as [number, number, number]}>
      <Tube
        position={[0, 0.17, 0]}
        top={0.18}
        bottom={0.13}
        height={0.34}
        material={CERAMIC}
        segments={48}
      />
      <Tube
        position={[0, 0.335, 0]}
        top={0.165}
        height={0.012}
        material={{ color: '#33241a', roughness: 1 }}
      />
      {stems.map((s) => (
        <group key={s.yaw} position-y={0.33} rotation-y={s.yaw}>
          <mesh geometry={s.tube} castShadow>
            <meshStandardMaterial color="#527a4c" roughness={0.8} />
          </mesh>
          <group position={s.tip} rotation={[0, Math.PI / 2, 0]}>
            <mesh
              geometry={leaf}
              rotation-x={s.droop}
              scale={s.size}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial
                color={s.color}
                roughness={0.5}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

function Lamp() {
  const y = DESK.top;
  const shade = useMemo(
    () =>
      new THREE.LatheGeometry(
        [
          [0.018, 0.075],
          [0.026, 0.07],
          [0.04, 0.05],
          [0.068, 0.012],
          [0.078, 0],
        ].map(([r, h]) => new THREE.Vector2(r, h)),
        48,
      ),
    [],
  );
  const paint = { color: '#c9603a', roughness: 0.4, metalness: 0.1 };
  return (
    <group position={[-0.98, y, -2.12]} rotation-y={-0.35}>
      <Tube
        position={[0, 0.009, 0]}
        top={0.072}
        bottom={0.076}
        height={0.018}
        material={paint}
      />
      <group position={[0, 0.018, 0]} rotation-z={0.28}>
        <Tube
          position={[0, 0.15, 0]}
          top={0.006}
          height={0.3}
          material={BLACK_METAL}
          segments={16}
        />
        <group position={[0, 0.3, 0]} rotation-z={-1.25}>
          <Tube
            position={[0, 0.13, 0]}
            top={0.006}
            height={0.26}
            material={BLACK_METAL}
            segments={16}
          />
          <mesh castShadow>
            <sphereGeometry args={[0.012, 20, 16]} />
            <meshStandardMaterial {...STEEL} />
          </mesh>
          <group position={[0, 0.26, 0]} rotation-z={0.97}>
            <mesh geometry={shade} position-y={-0.045}>
              <meshStandardMaterial {...paint} side={THREE.DoubleSide} />
            </mesh>
            <mesh position-y={-0.02}>
              <sphereGeometry args={[0.024, 24, 16]} />
              <meshStandardMaterial
                color="#fff1d0"
                emissive="#ffc983"
                emissiveIntensity={5}
              />
            </mesh>
            <pointLight
              position-y={-0.09}
              color="#ffbe78"
              intensity={0.7}
              distance={2.4}
              decay={2}
            />
          </group>
        </group>
      </group>
    </group>
  );
}

function Mug() {
  const cup = useMemo(
    () =>
      new THREE.LatheGeometry(
        [
          [0, 0],
          [0.034, 0],
          [0.038, 0.004],
          [0.04, 0.09],
          [0.037, 0.092],
          [0.035, 0.088],
          [0.033, 0.01],
          [0, 0.008],
        ].map(([r, h]) => new THREE.Vector2(r, h)),
        48,
      ),
    [],
  );
  return (
    <group position={[-0.36, DESK.top, -1.72]} rotation-y={0.7}>
      <mesh geometry={cup} castShadow receiveShadow>
        <meshStandardMaterial
          color="#d8a657"
          roughness={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position-y={0.078} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.0355, 40]} />
        <meshStandardMaterial color="#3a2115" roughness={0.2} />
      </mesh>
      <mesh position={[0.045, 0.047, 0]} castShadow>
        <torusGeometry args={[0.022, 0.0055, 14, 36]} />
        <meshStandardMaterial color="#d8a657" roughness={0.4} />
      </mesh>
    </group>
  );
}

/** Office chair whose base, column and seat actually connect. */
function Chair({ position, turn }: { position: Vec3; turn: number }) {
  const back = useMemo(() => {
    const g = new THREE.BoxGeometry(0.46, 0.56, 0.05, 16, 12, 3);
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / 0.23;
      const v = p.getY(i) / 0.28;
      p.setX(i, p.getX(i) * (1 - 0.12 * v * v * Math.abs(v)));
      p.setZ(i, p.getZ(i) - u * u * 0.045 + Math.sin(v * 2.2) * 0.02);
      p.setY(i, p.getY(i) - u * u * 0.03 * v);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const fabric = { color: '#87918c', roughness: 0.95 };
  return (
    <group position={position as [number, number, number]} rotation-y={turn}>
      {Array.from({ length: 5 }, (_, i) => (
        <group key={i} rotation-y={(i / 5) * Math.PI * 2}>
          <Box
            position={[0, 0.078, 0.15]}
            rotation={[0.1, 0, 0]}
            size={[0.042, 0.024, 0.3]}
            radius={0.01}
            material={BLACK_METAL}
          />
          <mesh
            position={[0, 0.029, 0.285]}
            rotation-z={Math.PI / 2}
            castShadow
          >
            <cylinderGeometry args={[0.028, 0.028, 0.044, 24]} />
            <meshStandardMaterial {...BLACK_PLASTIC} />
          </mesh>
        </group>
      ))}
      <Tube
        position={[0, 0.16, 0]}
        top={0.03}
        height={0.18}
        material={BLACK_PLASTIC}
      />
      <Tube position={[0, 0.32, 0]} top={0.018} height={0.2} material={STEEL} />
      <Box
        position={[0, 0.415, 0]}
        size={[0.24, 0.03, 0.26]}
        radius={0.01}
        material={BLACK_PLASTIC}
      />
      <Box
        position={[0, 0.465, 0]}
        size={[0.5, 0.085, 0.48]}
        radius={0.04}
        material={fabric}
      />
      <Box
        position={[0, 0.6, 0.27]}
        rotation={[-0.1, 0, 0]}
        size={[0.055, 0.42, 0.022]}
        radius={0.01}
        material={BLACK_PLASTIC}
      />
      <mesh
        geometry={back}
        position={[0, 0.84, 0.24]}
        rotation={[-0.12, Math.PI, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial {...fabric} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.275, 0, 0]}>
          <Box
            position={[0, 0.555, 0.04]}
            size={[0.024, 0.22, 0.04]}
            material={BLACK_PLASTIC}
          />
          <Box
            position={[s * -0.03, 0.445, 0.04]}
            size={[0.08, 0.02, 0.04]}
            material={BLACK_PLASTIC}
          />
          <Box
            position={[0, 0.672, 0]}
            size={[0.068, 0.028, 0.26]}
            radius={0.013}
            material={BLACK_PLASTIC}
          />
        </group>
      ))}
    </group>
  );
}

function Bookcase({ position }: { position: Vec3 }) {
  const wood = useMemo(() => woodTexture('#7a5338'), []);
  const material = { map: wood, roughness: 0.6 };
  const [w, h, d] = [0.92, 1.95, 0.3];
  const levels = [0.09, 0.46, 0.83, 1.2, 1.57];
  return (
    <group position={position as [number, number, number]}>
      {[-1, 1].map((s) => (
        <Box
          key={s}
          position={[s * (w / 2 - 0.012), h / 2, 0]}
          size={[0.024, h, d]}
          material={material}
        />
      ))}
      <Box
        position={[0, h - 0.012, 0]}
        size={[w, 0.024, d]}
        material={material}
      />
      <Box
        position={[0, h / 2, -d / 2 + 0.006]}
        size={[w, h, 0.012]}
        material={{ color: '#5b3e2a', roughness: 0.8 }}
      />
      {levels.map((y) => (
        <Box
          key={y}
          position={[0, y - 0.012, 0]}
          size={[w - 0.04, 0.024, d - 0.01]}
          material={material}
        />
      ))}
      <Books from={-0.42} to={0.3} y={0.09} z={0} seed={2} />
      <Books from={-0.42} to={0.02} y={0.46} z={0} seed={3} />
      <Books from={-0.1} to={0.42} y={0.83} z={0} seed={5} />
      <Books from={-0.42} to={0.14} y={1.2} z={0} seed={8} />
      <Books from={0.02} to={0.42} y={1.57} z={0} seed={13} />
      <Box
        position={[0.22, 0.55, 0.02]}
        size={[0.26, 0.18, 0.2]}
        radius={0.015}
        material={{ color: '#b9ab93', roughness: 1 }}
      />
      <group position={[0.29, 1.2, 0.03]} scale={1.35}>
        <SmallPot />
      </group>
      <group position={[-0.27, 0.83, 0.03]}>
        {/* Vase */}
        <mesh castShadow scale={[1, 1.25, 1]} position-y={0.075}>
          <sphereGeometry args={[0.065, 32, 24]} />
          <meshStandardMaterial color="#c9603a" roughness={0.55} />
        </mesh>
        <Tube
          position={[0, 0.17, 0]}
          top={0.028}
          bottom={0.022}
          height={0.05}
          material={{ color: '#c9603a', roughness: 0.55 }}
        />
      </group>
      <Box
        position={[-0.24, 1.7, -0.02]}
        rotation={[-0.12, 0, 0]}
        size={[0.24, 0.26, 0.018]}
        material={{ color: '#e5dccb', roughness: 0.7 }}
      />
      <Box
        position={[-0.24, 1.7, -0.008]}
        rotation={[-0.12, 0, 0]}
        size={[0.18, 0.2, 0.004]}
        material={{ color: '#2f5d62', roughness: 0.8 }}
      />
    </group>
  );
}

function Pendant() {
  const shade = useMemo(
    () =>
      new THREE.LatheGeometry(
        [
          [0.02, 0.2],
          [0.05, 0.196],
          [0.12, 0.165],
          [0.18, 0.1],
          [0.21, 0],
        ].map(([r, h]) => new THREE.Vector2(r, h)),
        64,
      ),
    [],
  );
  return (
    <group position={[-0.35, 2.12, -0.9]}>
      <Tube
        position={[0, 0.49, 0]}
        top={0.004}
        height={0.58}
        material={BLACK_METAL}
        segments={8}
      />
      <mesh geometry={shade}>
        <meshStandardMaterial
          color="#e9e1cf"
          roughness={0.7}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position-y={0.07}>
        <sphereGeometry args={[0.05, 32, 24]} />
        <meshStandardMaterial
          color="#fff1d0"
          emissive="#ffd59a"
          emissiveIntensity={3.5}
        />
      </mesh>
    </group>
  );
}

export function Decor() {
  return (
    <>
      <Shelf />
      <Diploma />
      <Lamp />
      <Mug />
      <Pendant />
      <Chair position={[-0.98, 0, -0.98]} turn={0.85} />
      <Bookcase position={[2.12, 0, ROOM.back + 0.17]} />
      <FloorPlant position={[-1.72, 0, -1.92]} />
    </>
  );
}
