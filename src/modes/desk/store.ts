import { create } from 'zustand';

import type { SectionId } from '@/lib/constants';
import type { Vec3 } from '@/components/three/sculpt';

export interface View {
  position: Vec3;
  target: Vec3;
}

export const HOME_VIEW: View = {
  position: [0.75, 1.62, 2.05],
  target: [0.16, 0.92, -1.7],
};

/** Close-up for each section, framed on the object that opens it. */
export const VIEWS: Record<SectionId, View> = {
  about: { position: [-0.45, 1.2, -0.75], target: [-0.66, 0.9, -1.84] },
  experience: { position: [0.62, 1.55, -0.85], target: [0.5, 0.78, -1.74] },
  projects: { position: [0.05, 1.25, -0.75], target: [0, 1.12, -2.15] },
  skills: { position: [0.42, 1.22, -0.8], target: [0.68, 1.1, -2.1] },
  education: { position: [1.35, 1.8, -0.5], target: [1.12, 1.75, -2.35] },
  contact: { position: [0.85, 1.1, -0.95], target: [0.96, 0.86, -1.85] },
};

interface DeskStore {
  section: SectionId | null;
  open: (section: SectionId) => void;
  close: () => void;
}

export const useDeskStore = create<DeskStore>((set) => ({
  section: null,
  open: (section) => set({ section }),
  close: () => set({ section: null }),
}));
