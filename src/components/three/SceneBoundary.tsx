'use client';

import Link from 'next/link';
import { Component, type ReactNode } from 'react';

import { ROUTES } from '@/lib/constants';

function supportsWebGL(): boolean {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'));
  } catch {
    return false;
  }
}

/** Offers the plain CV when a 3D scene cannot run on this device. */
export class SceneBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  override state = { failed: !supportsWebGL() };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(error: unknown) {
    console.error('3D scene failed:', error);
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="flex h-full flex-col items-center justify-center px-6 text-center">
        <h1 className="text-2xl font-semibold">
          This 3D scene can’t run on your device
        </h1>
        <p className="text-muted mt-3 max-w-md leading-relaxed">
          It needs WebGL, which is unavailable or turned off in this browser.
          The CV page has all the same information.
        </p>
        <Link
          href={ROUTES.CV}
          className="bg-accent text-accent-foreground mt-6 rounded-lg px-5 py-3 text-sm font-semibold"
        >
          Read my CV
        </Link>
      </div>
    );
  }
}
