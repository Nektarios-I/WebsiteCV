'use client';

import dynamic from 'next/dynamic';

import { LoadingScreen } from '@/components/three/SceneUi';
import { POSTERS } from '@/lib/constants';

/** WebGL only exists in the browser, so the scene is never server-rendered. */
export const GalleryLoader = dynamic(() => import('./GalleryScene'), {
  ssr: false,
  loading: () => <LoadingScreen done={false} poster={POSTERS.gallery} />,
});
