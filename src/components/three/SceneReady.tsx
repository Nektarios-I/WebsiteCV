'use client';

import { useEffect } from 'react';

/** Reports once the first complete frame is on screen. */
export function SceneReady({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(onReady);
    });
    return () => cancelAnimationFrame(frame);
  }, [onReady]);
  return null;
}
