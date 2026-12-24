import { create } from 'zustand';

import type { RoomId } from './plan';

interface GalleryStore {
  room: RoomId;
  /** Work the visitor is standing at. */
  near: string | null;
  /** Open panel: an exhibit id, "map", or nothing. */
  panel: string | null;
  firstPerson: boolean;
  /** Set while the screen fades for a jump from the map. */
  jumpTo: RoomId | null;
  hasMoved: boolean;
  open: (panel: string) => void;
  close: () => void;
  toggleView: () => void;
  jump: (room: RoomId) => void;
  reset: () => void;
}

const initial = {
  room: 'lobby' as RoomId,
  near: null,
  panel: null,
  firstPerson: false,
  jumpTo: null,
  hasMoved: false,
};

export const useGalleryStore = create<GalleryStore>((set) => ({
  ...initial,
  open: (panel) => set({ panel }),
  close: () => set({ panel: null }),
  toggleView: () => set((s) => ({ firstPerson: !s.firstPerson })),
  jump: (room) => set({ jumpTo: room, panel: null }),
  reset: () => set(initial),
}));

/** Analogue input shared by the keyboard and the touch stick; -1 to 1. */
export const input = { x: 0, y: 0, run: false };
