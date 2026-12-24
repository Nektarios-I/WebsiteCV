/**
 * Turns a signed distance function into one smooth mesh (surface nets).
 * Used for organic shapes that would look like stacked primitives otherwise.
 */

import * as THREE from 'three';

export type Vec3 = readonly [number, number, number];
export type Distance = (x: number, y: number, z: number) => number;

/** Smooth minimum: blends two shapes over the distance `k`. */
export function blend(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - (h * h * k) / 4;
}

/** Distance to a tapered capsule from `a` (radius ra) to `b` (radius rb). */
export function capsule(
  x: number,
  y: number,
  z: number,
  a: Vec3,
  b: Vec3,
  ra: number,
  rb: number,
): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const px = x - a[0];
  const py = y - a[1];
  const pz = z - a[2];
  const len2 = dx * dx + dy * dy + dz * dz || 1e-9;
  const t = Math.min(1, Math.max(0, (px * dx + py * dy + pz * dz) / len2));
  return (
    Math.hypot(px - dx * t, py - dy * t, pz - dz * t) - (ra + (rb - ra) * t)
  );
}

export function sculpt(
  distance: Distance,
  min: Vec3,
  max: Vec3,
  cell: number,
  colorAt: (x: number, y: number, z: number) => THREE.Color,
): THREE.BufferGeometry {
  const nx = Math.ceil((max[0] - min[0]) / cell) + 1;
  const ny = Math.ceil((max[1] - min[1]) / cell) + 1;
  const nz = Math.ceil((max[2] - min[2]) / cell) + 1;
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k);

  const field = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++)
        field[at(i, j, k)] = distance(
          min[0] + i * cell,
          min[1] + j * cell,
          min[2] + k * cell,
        );

  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const vertexOf = new Int32Array(nx * ny * nz).fill(-1);

  // One vertex per cell that the surface crosses, at the mean crossing point.
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let sx = 0;
        let sy = 0;
        let sz = 0;
        let count = 0;
        for (let axis = 0; axis < 3; axis++)
          for (let u = 0; u < 2; u++)
            for (let v = 0; v < 2; v++) {
              const c: [number, number, number] = [0, 0, 0];
              c[(axis + 1) % 3] = u;
              c[(axis + 2) % 3] = v;
              const a = field[at(i + c[0], j + c[1], k + c[2])]!;
              const start = [...c] as [number, number, number];
              c[axis] = 1;
              const b = field[at(i + c[0], j + c[1], k + c[2])]!;
              if (a < 0 === b < 0) continue;
              start[axis] = a / (a - b);
              sx += start[0];
              sy += start[1];
              sz += start[2];
              count++;
            }
        if (!count) continue;
        const x = min[0] + (i + sx / count) * cell;
        const y = min[1] + (j + sy / count) * cell;
        const z = min[2] + (k + sz / count) * cell;
        vertexOf[at(i, j, k)] = positions.length / 3;
        positions.push(x, y, z);
        const e = cell * 0.5;
        const gx = distance(x + e, y, z) - distance(x - e, y, z);
        const gy = distance(x, y + e, z) - distance(x, y - e, z);
        const gz = distance(x, y, z + e) - distance(x, y, z - e);
        const len = Math.hypot(gx, gy, gz) || 1;
        normals.push(gx / len, gy / len, gz / len);
        const color = colorAt(x, y, z);
        colors.push(color.r, color.g, color.b);
      }

  // One quad per grid edge that the surface crosses.
  const indices: number[] = [];
  const step = [1, nx, nx * ny] as const;
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const o = at(i, j, k);
        for (let axis = 0; axis < 3; axis++) {
          const inside = field[o]! < 0;
          if (inside === field[o + step[axis]!]! < 0) continue;
          const u = step[(axis + 1) % 3]!;
          const v = step[(axis + 2) % 3]!;
          const a = vertexOf[o]!;
          const b = vertexOf[o - u]!;
          const c = vertexOf[o - u - v]!;
          const d = vertexOf[o - v]!;
          if (inside) indices.push(a, b, c, a, c, d);
          else indices.push(a, c, b, a, d, c);
        }
      }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  return geometry;
}
