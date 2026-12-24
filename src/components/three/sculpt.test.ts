import * as THREE from 'three';
import { describe, expect, it } from 'vitest';

import { blend, capsule, sculpt } from './sculpt';

const white = new THREE.Color('white');

describe('sculpt', () => {
  const sphere = sculpt(
    (x, y, z) => Math.hypot(x, y, z) - 1,
    [-1.5, -1.5, -1.5],
    [1.5, 1.5, 1.5],
    0.1,
    () => white,
  );

  it('places vertices on the surface', () => {
    const p = sphere.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const r = Math.hypot(p.getX(i), p.getY(i), p.getZ(i));
      expect(Math.abs(r - 1)).toBeLessThan(0.03);
    }
  });

  it('winds every triangle outwards', () => {
    const p = sphere.getAttribute('position');
    const index = sphere.getIndex()!;
    const [a, b, c] = [0, 1, 2].map(() => new THREE.Vector3());
    for (let i = 0; i < index.count; i += 3) {
      a!.fromBufferAttribute(p, index.getX(i));
      b!.fromBufferAttribute(p, index.getX(i + 1));
      c!.fromBufferAttribute(p, index.getX(i + 2));
      const normal = b!.clone().sub(a!).cross(c!.clone().sub(a!));
      expect(normal.dot(a!)).toBeGreaterThan(0);
    }
  });
});

describe('distance helpers', () => {
  it('measures a tapered capsule', () => {
    expect(capsule(0, 2, 0, [0, 0, 0], [0, 1, 0], 0.2, 0.5)).toBeCloseTo(0.5);
    expect(capsule(1, 0, 0, [0, 0, 0], [0, 1, 0], 0.2, 0.5)).toBeCloseTo(0.8);
  });

  it('blends shapes only near each other', () => {
    expect(blend(1, 5, 0.5)).toBe(1);
    expect(blend(1, 1, 0.4)).toBeCloseTo(0.9);
  });
});
