import Link from 'next/link';

import { ROUTES } from '@/lib/constants';

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-dvh max-w-6xl flex-col items-start justify-center px-6 lg:px-10"
    >
      <h1 className="text-4xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-muted mt-4">This page does not exist or has moved.</p>
      <Link href={ROUTES.HOME} className="text-accent mt-6 hover:underline">
        Go to the home page
      </Link>
    </main>
  );
}
