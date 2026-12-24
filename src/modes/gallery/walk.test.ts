import { describe, expect, it } from 'vitest';

import { EDUCATION, EXPERIENCE, PROJECTS, SKILLS } from '../../../site.config';
import { EXHIBITS, onWall, ROOM_IDS, ROOMS } from './plan';
import { clearDistance, fits, nearestExhibit, roomAt, step } from './walk';

/** Walks in a straight line in small frames. */
function walk(
  from: { x: number; z: number },
  dx: number,
  dz: number,
  frames = 400,
) {
  let p = from;
  for (let i = 0; i < frames; i++) p = step(p, dx, dz);
  return p;
}

describe('gallery walking', () => {
  it('starts in free space in every room', () => {
    for (const id of ROOM_IDS) {
      const { x, z } = ROOMS[id].spawn;
      expect(roomAt(x, z)).toBe(id);
      expect(step({ x, z }, 0.05, 0).x).not.toBe(x);
    }
  });

  it.each([
    ['projects', 0, -0.05],
    ['education', 0, 0.05],
    ['experience', -0.05, 0],
    ['skills', 0.05, 0],
  ] as const)('reaches %s through its door', (room, dx, dz) => {
    const p = walk({ x: 0, z: 0 }, dx, dz, 170);
    expect(roomAt(p.x, p.z)).toBe(room);
  });

  it('stops at walls and slides along them', () => {
    const p = walk({ x: 3, z: 0 }, 0.03, -0.05);
    expect(fits(p.x, p.z, 0.3)).toBe(true);
    expect(roomAt(p.x, p.z)).toBe('lobby');
    expect(p.z).toBeLessThan(-5.5);
  });

  it('never tunnels through a wall on a very slow frame', () => {
    const p = step({ x: 4, z: 0 }, 0, -30);
    expect(roomAt(p.x, p.z)).toBe('lobby');
  });

  it('keeps the camera inside the building', () => {
    const d = clearDistance(4, 0, 0, 1, 20);
    expect(d).toBeGreaterThan(5);
    expect(d).toBeLessThan(6);
  });
});

describe('gallery exhibits', () => {
  it('shows every CV entry', () => {
    const shown = new Set(EXHIBITS.map((e) => e.id));
    for (const { id } of [...PROJECTS, ...EXPERIENCE, ...EDUCATION]) {
      expect(shown.has(id), id).toBe(true);
    }
    expect(EXHIBITS.filter((e) => e.kind === 'skill')).toHaveLength(
      SKILLS.length,
    );
    expect(shown.size).toBe(EXHIBITS.length);
  });

  it('can be reached and is not hung across a door or a corner', () => {
    for (const e of EXHIBITS) {
      const p = onWall(e.room, e.wall, e.along);
      const at = { x: p.x + p.nx * 1.4, z: p.z + p.nz * 1.4 };
      expect(fits(at.x, at.z, 0.35), e.id).toBe(true);
      expect(nearestExhibit(at.x, at.z)?.id).toBe(e.id);
      for (const s of [-1, 1]) {
        const x = p.x + p.nx * 0.05 + (s * p.nz * e.width) / 2;
        const z = p.z + p.nz * 0.05 + (s * p.nx * e.width) / 2;
        expect(roomAt(x, z), e.id).toBe(e.room);
        const door = ROOMS[e.room].doors[e.wall];
        if (door) expect(Math.abs(e.along) - e.width / 2).toBeGreaterThan(1.5);
      }
    }
  });
});
