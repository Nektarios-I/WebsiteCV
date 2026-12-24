import { describe, expect, it } from 'vitest';

import { cn, formatDate, formatRange } from './utils';

describe('cn', () => {
  it('drops falsy values and resolves Tailwind conflicts', () => {
    expect(cn('px-4 py-2', false, undefined, 'px-6')).toBe('py-2 px-6');
  });
});

describe('formatDate', () => {
  it('formats YYYY-MM without shifting the month', () => {
    expect(formatDate('2026-01')).toBe('Jan 2026');
    expect(formatDate('2025-12')).toBe('Dec 2025');
  });

  it('leaves other text unchanged', () => {
    for (const text of ['Present', 'Summer 2024', '2026', '2026-13']) {
      expect(formatDate(text)).toBe(text);
    }
  });
});

describe('formatRange', () => {
  it('joins both ends', () => {
    expect(formatRange('2026-06', '2026-08')).toBe('Jun 2026 – Aug 2026');
    expect(formatRange('2022-09', 'Present')).toBe('Sep 2022 – Present');
  });

  it('copes with missing ends', () => {
    expect(formatRange('Summer 2024')).toBe('Summer 2024');
    expect(formatRange()).toBe('');
  });
});
