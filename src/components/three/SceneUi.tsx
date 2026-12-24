'use client';

/** Page furniture shared by both 3D scenes. */

import { AnimatePresence, motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { type ReactNode, useEffect, useRef } from 'react';

import { ArrowLeft, Close } from '@/components/Icons';
import { ROUTES } from '@/lib/constants';
import { cn } from '@/lib/utils';

/** Solid backgrounds only: blurring over a live canvas is slow. */
export const chip =
  'inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-background/90 px-4 text-sm font-medium transition-colors hover:border-accent hover:text-accent';

export function SceneHeader() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-between p-4">
      <Link href={ROUTES.HOME} className={cn(chip, 'pointer-events-auto')}>
        <ArrowLeft />
        Home
      </Link>
      <Link href={ROUTES.CV} className={cn(chip, 'pointer-events-auto')}>
        Read my CV
      </Link>
    </div>
  );
}

interface LoadingScreenProps {
  done: boolean;
  /** Picture of the scene, shown until the real one can take its place. */
  poster: string;
}

export function LoadingScreen({ done, poster }: LoadingScreenProps) {
  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          role="status"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="bg-background absolute inset-0 z-10"
        >
          <Image
            src={poster}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <p className="border-border bg-background/90 absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full border py-2.5 pr-5 pl-4 text-sm whitespace-nowrap">
            <span className="border-border border-t-accent h-4 w-4 animate-spin rounded-full border-2" />
            Preparing the 3D view
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface SidePanelProps {
  /** Changes when the content changes; null closes the panel. */
  id: string | null;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Right-hand panel where there is width for it, bottom sheet otherwise. */
export function SidePanel({ id, title, onClose, children }: SidePanelProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const open = id !== null;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (previous instanceof HTMLElement) {
        previous.focus({ preventScroll: true });
      }
    };
  }, [open, onClose]);

  useEffect(() => {
    bodyRef.current?.scrollTo(0, 0);
  }, [id]);

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          role="dialog"
          aria-label={title}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="border-border bg-background side:inset-y-4 side:right-4 side:left-auto side:h-auto side:w-[min(30rem,52vw)] side:rounded-2xl short:inset-y-2 short:right-2 fixed inset-x-0 bottom-0 z-40 flex h-[62dvh] flex-col rounded-t-2xl border"
        >
          <div className="border-border flex items-center justify-between border-b py-2 pr-2 pl-6">
            <h2 className="font-semibold">{title}</h2>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close panel"
              className="text-muted hover:text-foreground flex h-11 w-11 items-center justify-center rounded-lg"
            >
              <Close className="h-5 w-5" />
            </button>
          </div>
          <div
            ref={bodyRef}
            className="flex-1 overflow-y-auto overscroll-contain p-6"
          >
            {children}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
