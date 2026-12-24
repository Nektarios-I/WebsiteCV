'use client';

/** Small building blocks used by every object in the room. */

import { Html, RoundedBox } from '@react-three/drei';
import type { ThreeElements, ThreeEvent } from '@react-three/fiber';
import { type ReactNode, useEffect, useState } from 'react';

import type { Vec3 } from '@/components/three/sculpt';
import { SECTIONS, type SectionId } from '@/lib/constants';
import { cn } from '@/lib/utils';

import { useDeskStore } from './store';

type MaterialProps = ThreeElements['meshStandardMaterial'];

interface BoxProps extends Omit<ThreeElements['group'], 'args' | 'scale'> {
  size: Vec3;
  radius?: number;
  material: MaterialProps;
}

/** Box with softened edges, so they catch the light. */
export function Box({ size, radius = 0.006, material, ...props }: BoxProps) {
  const [w, h, d] = size;
  return (
    <group {...props}>
      <RoundedBox
        args={[w, h, d]}
        radius={Math.min(radius, w / 2.01, h / 2.01, d / 2.01)}
        smoothness={3}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial {...material} />
      </RoundedBox>
    </group>
  );
}

interface TubeProps extends Omit<ThreeElements['mesh'], 'args' | 'material'> {
  top: number;
  bottom?: number;
  height: number;
  material: MaterialProps;
  segments?: number;
}

export function Tube({
  top,
  bottom = top,
  height,
  material,
  segments = 32,
  ...props
}: TubeProps) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <cylinderGeometry args={[top, bottom, height, segments]} />
      <meshStandardMaterial {...material} />
    </mesh>
  );
}

export const BLACK_METAL: MaterialProps = {
  color: '#1b1d20',
  metalness: 0.7,
  roughness: 0.42,
};
export const STEEL: MaterialProps = {
  color: '#b9bdc2',
  metalness: 0.9,
  roughness: 0.3,
};
export const BLACK_PLASTIC: MaterialProps = {
  color: '#1f2226',
  roughness: 0.6,
};
export const CERAMIC: MaterialProps = { color: '#e9e4da', roughness: 0.35 };

interface HotspotProps {
  section: SectionId;
  position: Vec3;
  rotation?: Vec3;
  /** Label position relative to the object. */
  label: Vec3;
  children: ReactNode;
}

/** Makes an object clickable and gives it a label that opens its section. */
export function Hotspot({
  section,
  position,
  rotation = [0, 0, 0],
  label,
  children,
}: HotspotProps) {
  const [hovered, setHovered] = useState(false);
  const open = useDeskStore((s) => s.open);
  const active = useDeskStore((s) => s.section);
  const name = SECTIONS.find((s) => s.id === section)!.label;

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    // Ignore the end of a drag that was meant to turn the camera.
    if (e.delta < 6) open(section);
  };

  return (
    <group position={position}>
      <group
        rotation={rotation}
        onClick={onClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        {children}
      </group>
      {active === null && (
        <Html position={label} center zIndexRange={[10, 0]}>
          <button
            type="button"
            onClick={() => open(section)}
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            className={cn(
              'short:hidden hidden rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:block',
              hovered
                ? 'border-accent bg-accent text-accent-foreground'
                : 'border-border bg-background/90 text-foreground',
            )}
          >
            {name}
          </button>
        </Html>
      )}
    </group>
  );
}
