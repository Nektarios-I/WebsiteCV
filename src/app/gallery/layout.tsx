import type { ReactNode } from 'react';

export default function SceneLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main-content" className="relative h-dvh w-full overflow-hidden">
      {children}
    </main>
  );
}
