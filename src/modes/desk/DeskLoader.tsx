'use client';

import dynamic from 'next/dynamic';

import { LoadingScreen } from '@/components/three/SceneUi';

/** WebGL only exists in the browser, so the scene is never server-rendered. */
export const DeskLoader = dynamic(() => import('./DeskScene'), {
  ssr: false,
  loading: () => <LoadingScreen done={false} />,
});
