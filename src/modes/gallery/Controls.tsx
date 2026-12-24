'use client';

/** Keyboard, touch stick, and the buttons around the scene. */

import { useEffect, useRef, useState } from 'react';

import { Camera, MapIcon } from '@/components/Icons';
import { chip } from '@/components/three/SceneUi';
import { useMediaQuery } from '@/hooks';
import { cn } from '@/lib/utils';

import { EXHIBITS, ROOMS } from './plan';
import { input, useGalleryStore } from './store';

const KEYS: Record<string, [number, number]> = {
  KeyW: [0, 1],
  ArrowUp: [0, 1],
  KeyS: [0, -1],
  ArrowDown: [0, -1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
};

function useKeyboard() {
  useEffect(() => {
    const held = new Set<string>();
    const update = () => {
      let [x, y] = [0, 0];
      for (const code of held) {
        const [kx, ky] = KEYS[code]!;
        x += kx;
        y += ky;
      }
      input.x = Math.sign(x);
      input.y = Math.sign(y);
    };
    const release = () => {
      held.clear();
      input.run = false;
      update();
    };
    const down = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const { panel, near, open, close } = useGalleryStore.getState();
      input.run = e.shiftKey;
      if (e.code === 'KeyM') {
        if (panel === 'map') close();
        else open('map');
        return;
      }
      if (panel) return;
      if (e.code === 'KeyE' && near) open(near);
      if (KEYS[e.code]) {
        e.preventDefault();
        held.add(e.code);
        update();
      }
    };
    const up = (e: KeyboardEvent) => {
      input.run = e.shiftKey;
      if (held.delete(e.code)) update();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', release);
      release();
    };
  }, []);
}

function TouchStick() {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const set = (x: number, y: number) => {
    setKnob({ x, y });
    input.x = x;
    input.y = -y;
    input.run = Math.hypot(x, y) > 0.95;
  };
  useEffect(
    () => () => {
      input.x = input.y = 0;
      input.run = false;
    },
    [],
  );
  const track = (e: React.PointerEvent) => {
    if (!base.current?.hasPointerCapture(e.pointerId)) return;
    const box = base.current.getBoundingClientRect();
    const r = box.width / 2;
    const x = (e.clientX - box.left - r) / r;
    const y = (e.clientY - box.top - r) / r;
    const length = Math.max(1, Math.hypot(x, y));
    set(x / length, y / length);
  };
  return (
    <div
      ref={base}
      aria-hidden
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        track(e);
      }}
      onPointerMove={track}
      onPointerUp={() => set(0, 0)}
      onPointerCancel={() => set(0, 0)}
      className="border-border bg-background/60 pointer-events-auto relative h-28 w-28 touch-none rounded-full border select-none"
    >
      <div
        className="bg-foreground/85 absolute top-1/2 left-1/2 h-12 w-12 rounded-full"
        style={{
          transform: `translate(calc(-50% + ${knob.x * 36}px), calc(-50% + ${knob.y * 36}px))`,
        }}
      />
    </div>
  );
}

export function Controls() {
  useKeyboard();
  const touch = useMediaQuery('(pointer: coarse)');
  const { room, near, panel, firstPerson, hasMoved, open, toggleView } =
    useGalleryStore();
  if (panel) return null;
  const work = EXHIBITS.find((e) => e.id === near);

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 p-4">
      <div className="flex flex-1 flex-col items-start">
        {touch ? (
          <TouchStick />
        ) : (
          <p
            aria-live="polite"
            className="text-background bg-foreground/90 rounded-lg px-4 py-2.5 text-sm font-medium"
          >
            {ROOMS[room].name}
          </p>
        )}
      </div>

      <div
        className={cn(
          'short:bottom-4 absolute inset-x-4 bottom-36 flex justify-center lg:bottom-4',
          // Between the two header buttons, where a sideways phone has room.
          !work && 'short:inset-x-40 short:top-4 short:bottom-auto',
        )}
      >
        {work ? (
          <button
            type="button"
            onClick={() => open(work.id)}
            className="bg-accent text-accent-foreground pointer-events-auto flex min-h-11 max-w-72 items-center gap-3 rounded-lg px-5 py-2 text-left text-sm font-semibold"
          >
            Read: {work.title}
            {!touch && (
              <kbd className="rounded border border-current/40 px-1.5 text-xs">
                E
              </kbd>
            )}
          </button>
        ) : (
          !hasMoved && (
            <p className="bg-background/90 max-w-md rounded-lg px-4 py-2.5 text-center text-sm">
              {touch
                ? 'Use the stick to walk and drag to look around. Tap a picture to read it.'
                : 'Walk with WASD or the arrow keys, drag to look around, and click a picture to read it.'}
            </p>
          )
        )}
      </div>

      <div className="pointer-events-auto flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={toggleView}
          aria-pressed={firstPerson}
          className={cn(chip, 'justify-center')}
        >
          <Camera />
          {firstPerson ? 'Follow view' : 'Eye view'}
        </button>
        <button
          type="button"
          onClick={() => open('map')}
          className={cn(chip, 'justify-center')}
        >
          <MapIcon />
          Map
        </button>
      </div>
    </div>
  );
}
