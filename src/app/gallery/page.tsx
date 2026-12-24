import type { Metadata } from 'next';

import { PERSONAL } from '../../../site.config';
import { GalleryLoader } from '@/modes/gallery/GalleryLoader';

export const metadata: Metadata = {
  title: 'The gallery',
  description: `Walk through a 3D museum of ${PERSONAL.name}'s projects, experience and studies.`,
};

export default function GalleryPage() {
  return (
    <>
      <h1 className="sr-only">{PERSONAL.name}: the gallery</h1>
      <GalleryLoader />
    </>
  );
}
