'use client';

import { use } from 'react';

let pending: Promise<string> | undefined;

function loadFont(): Promise<string> {
  const family = getComputedStyle(document.body).fontFamily;
  return Promise.all(
    [400, 600].map((weight) => document.fonts.load(`${weight} 32px ${family}`)),
  ).then(
    () => family,
    () => family,
  );
}

/** Suspends until the site font can be used in canvas textures. */
export function useSiteFont(): string {
  pending ??= loadFont();
  return use(pending);
}
