/** Where the reading panel sits, shared by the page and both cameras. */

/** Phones, upright or sideways: no post-processing, simpler controls. */
export const PHONE_QUERY = '(max-width: 767px), (max-height: 500px)';

/** Matches `h-[62dvh]` on the bottom sheet. */
const SHEET = 0.62;

export interface FreeArea {
  /** True when the panel stands at the side instead of at the bottom. */
  side: boolean;
  width: number;
  height: number;
}

/** The part of the screen an open panel leaves free (see the `side` variant). */
export function freeArea(width: number, height: number): FreeArea {
  const side = width >= 1024 || (width > height && height <= 500);
  if (!side) return { side, width, height: height * (1 - SHEET) };
  // Matches `w-[min(30rem,52vw)]` plus the gap around it.
  return { side, width: width - Math.min(480, width * 0.52) - 16, height };
}
