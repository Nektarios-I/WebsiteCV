import { describe, expect, it } from 'vitest';

import { freeArea } from './layout';

describe('freeArea', () => {
  it('keeps room beside the panel on wide screens', () => {
    expect(freeArea(1440, 810)).toEqual({
      side: true,
      width: 944,
      height: 810,
    });
  });

  it('keeps room above the sheet on phones and tablets', () => {
    const phone = freeArea(390, 780);
    expect(phone.side).toBe(false);
    expect(phone.width).toBe(390);
    expect(phone.height).toBeCloseTo(296.4);
    expect(freeArea(820, 1180).side).toBe(false);
  });

  it('puts the panel at the side of a phone held sideways', () => {
    const phone = freeArea(844, 390);
    expect(phone.side).toBe(true);
    expect(phone.height).toBe(390);
    expect(phone.width).toBeGreaterThan(844 * 0.4);
  });
});
