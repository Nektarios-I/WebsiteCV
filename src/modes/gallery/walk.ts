/**
 * Walking and camera limits, worked out on the floor plan. Rooms are
 * rectangles and people are circles, so no physics engine is needed.
 */

import {
  EXHIBITS,
  type Exhibit,
  FURNITURE,
  onWall,
  PASSAGES,
  type Rect,
  ROOM_IDS,
  type RoomId,
  ROOMS,
} from './plan';

const inside = (r: Rect, x: number, z: number, margin: number) =>
  x > r.x0 + margin &&
  x < r.x1 - margin &&
  z > r.z0 + margin &&
  z < r.z1 - margin;

/** Passages are only narrowed sideways; lengthways they overlap the rooms. */
function insidePassage(r: Rect, x: number, z: number, margin: number) {
  const alongZ = r.z1 - r.z0 < r.x1 - r.x0;
  return alongZ
    ? x > r.x0 + margin && x < r.x1 - margin && z > r.z0 && z < r.z1
    : x > r.x0 && x < r.x1 && z > r.z0 + margin && z < r.z1 - margin;
}

/** True when a circle of the given radius fits here without touching a wall. */
export function fits(x: number, z: number, radius: number): boolean {
  return (
    ROOM_IDS.some((id) => inside(ROOMS[id].rect, x, z, radius)) ||
    PASSAGES.some((p) => insidePassage(p, x, z, radius))
  );
}

function blocked(x: number, z: number, radius: number): boolean {
  return FURNITURE.some(
    (f) =>
      Math.abs(x - f.x) < f.hx + radius && Math.abs(z - f.z) < f.hz + radius,
  );
}

const RADIUS = 0.35;
const canStand = (x: number, z: number) =>
  fits(x, z, RADIUS) && !blocked(x, z, RADIUS);

/** Moves one axis at a time, so you slide along walls instead of sticking. */
export function step(
  from: { x: number; z: number },
  dx: number,
  dz: number,
): { x: number; z: number } {
  let { x, z } = from;
  // Small steps, so a slow frame cannot jump through anything.
  const parts = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.1));
  for (let i = 0; i < parts; i++) {
    if (canStand(x + dx / parts, z)) x += dx / parts;
    if (canStand(x, z + dz / parts)) z += dz / parts;
  }
  return { x, z };
}

/** How far along a line the camera can go before it would leave the building. */
export function clearDistance(
  x: number,
  z: number,
  dirX: number,
  dirZ: number,
  max: number,
): number {
  const inc = 0.05;
  let d = 0;
  while (
    d + inc <= max &&
    fits(x + dirX * (d + inc), z + dirZ * (d + inc), 0.2)
  ) {
    d += inc;
  }
  return d;
}

export function roomAt(x: number, z: number): RoomId | null {
  return ROOM_IDS.find((id) => inside(ROOMS[id].rect, x, z, 0)) ?? null;
}

/** The work the visitor is standing at, if any. */
export function nearestExhibit(x: number, z: number): Exhibit | null {
  const room = roomAt(x, z);
  let best: Exhibit | null = null;
  let bestDistance = 2.7;
  for (const exhibit of EXHIBITS) {
    if (exhibit.room !== room) continue;
    const p = onWall(exhibit.room, exhibit.wall, exhibit.along);
    const distance = Math.hypot(x - p.x, z - p.z);
    if (distance < bestDistance) {
      best = exhibit;
      bestDistance = distance;
    }
  }
  return best;
}
