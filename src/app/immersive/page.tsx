import type { Metadata } from 'next';

import { PERSONAL } from '../../../site.config';
import { DeskLoader } from '@/modes/desk/DeskLoader';

export const metadata: Metadata = {
  title: 'My desk in 3D',
  description: `Look around a 3D workspace and read about ${PERSONAL.name}.`,
};

export default function DeskPage() {
  return (
    <>
      <h1 className="sr-only">{PERSONAL.name}: my desk in 3D</h1>
      <DeskLoader />
    </>
  );
}
