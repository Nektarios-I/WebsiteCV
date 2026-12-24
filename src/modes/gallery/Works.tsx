'use client';

/** The framed works on the walls. Click one, or walk up to it. */

import type { ThreeEvent } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import type * as THREE from 'three';

import { canvasTexture } from '@/components/three/textures';
import { useSiteFont } from '@/components/three/useSiteFont';

import { type Exhibit, EXHIBITS, onWall } from './plan';
import { poster, POSTER_RATIO, wallLabel } from './posters';
import { useGalleryStore } from './store';

/** Height of the middle of every work, a museum convention. */
export const EYE_LINE = 1.62;

/** Pool of light that a ceiling spot throws on the wall. */
function glowTexture() {
  return canvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(
      w / 2,
      h * 0.4,
      0,
      w / 2,
      h * 0.45,
      w / 2,
    );
    g.addColorStop(0, 'rgba(255,238,205,0.55)');
    g.addColorStop(0.55, 'rgba(255,232,195,0.2)');
    g.addColorStop(1, 'rgba(255,228,190,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

function Work({ exhibit, glow }: { exhibit: Exhibit; glow: THREE.Texture }) {
  const font = useSiteFont();
  const open = useGalleryStore((s) => s.open);
  const [pointed, setHovered] = useState(false);
  const hovered = useGalleryStore((s) => s.panel === null) && pointed;
  const art = useMemo(() => poster(exhibit, font), [exhibit, font]);
  const label = useMemo(() => wallLabel(exhibit, font), [exhibit, font]);

  const p = onWall(exhibit.room, exhibit.wall, exhibit.along);
  const w = exhibit.width;
  const h = w * POSTER_RATIO;

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  return (
    <group
      position={[p.x, EYE_LINE + 0.1, p.z]}
      rotation-y={p.yaw}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (e.delta < 6) open(exhibit.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(e.distance < 14);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <mesh position={[0, 0.15, 0.006]}>
        <planeGeometry args={[w * 2.1, h * 1.55]} />
        <meshBasicMaterial
          map={glow}
          transparent
          depthWrite={false}
          toneMapped={false}
          opacity={0.55}
        />
      </mesh>
      <mesh position-z={0.03} castShadow>
        <boxGeometry args={[w + 0.09, h + 0.09, 0.06]} />
        <meshStandardMaterial
          color={hovered ? '#5fd9c4' : '#24211e'}
          roughness={0.5}
          metalness={0.1}
        />
      </mesh>
      <mesh position-z={0.0615}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial
          map={art}
          roughness={0.65}
          envMapIntensity={0.6}
        />
      </mesh>
      <group position={[w / 2 + 0.36, -0.42, 0]}>
        <mesh position-z={0.008} castShadow>
          <boxGeometry args={[0.42, 0.3, 0.016]} />
          <meshStandardMaterial color="#fbfaf7" roughness={0.8} />
        </mesh>
        <mesh position-z={0.0168}>
          <planeGeometry args={[0.42, 0.3]} />
          <meshStandardMaterial map={label} roughness={0.85} />
        </mesh>
      </group>
      {/* Spot on the ceiling track */}
      <group position={[0, 2.5, 1.1]} rotation-x={-0.55}>
        <mesh castShadow>
          <cylinderGeometry args={[0.05, 0.06, 0.2, 24]} />
          <meshStandardMaterial
            color="#24272a"
            metalness={0.5}
            roughness={0.5}
          />
        </mesh>
        <mesh position-y={-0.101} rotation-x={Math.PI / 2}>
          <circleGeometry args={[0.048, 24]} />
          <meshStandardMaterial
            color="#fff"
            emissive="#ffe9c4"
            emissiveIntensity={3}
          />
        </mesh>
      </group>
    </group>
  );
}

export function Works() {
  const glow = useMemo(() => glowTexture(), []);
  return EXHIBITS.map((exhibit) => (
    <Work key={exhibit.id} exhibit={exhibit} glow={glow} />
  ));
}
