import Image from 'next/image';
import Link from 'next/link';

import { PERSONAL } from '../../site.config';
import { CvButton } from '@/components/cv/details';
import { ArrowRight } from '@/components/Icons';
import { SocialLinks } from '@/components/SocialLinks';
import { ROUTES } from '@/lib/constants';

const WORLDS = [
  {
    href: ROUTES.DESK,
    title: 'My desk',
    text: 'Look around a 3D workspace. Click an object to read about me.',
    image: '/previews/desk.webp',
    alt: '3D room with a desk, monitors, a window at night and a sleeping cat',
  },
  {
    href: ROUTES.GALLERY,
    title: 'The gallery',
    text: 'Walk a robot through a small museum of my projects and experience.',
    image: '/previews/gallery.webp',
    alt: '3D museum hall with framed projects on the walls',
  },
];

export default function HomePage() {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-dvh max-w-6xl flex-col justify-center px-6 py-16 lg:px-10"
    >
      <header className="max-w-3xl">
        <h1 className="text-5xl font-semibold tracking-tight text-balance sm:text-7xl">
          {PERSONAL.name}
        </h1>
        <p className="mt-6 text-xl leading-relaxed text-balance sm:text-2xl">
          {PERSONAL.title} at the University of Cyprus.{' '}
          <span className="text-muted">{PERSONAL.tagline}</span>
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link
            href={ROUTES.CV}
            className="bg-accent text-accent-foreground inline-flex h-11 items-center gap-2 rounded-lg px-5 text-sm font-semibold transition-opacity hover:opacity-90"
          >
            Read my CV
            <ArrowRight />
          </Link>
          <CvButton />
          <SocialLinks />
        </div>
      </header>

      <section aria-labelledby="worlds-title" className="mt-16 sm:mt-20">
        <h2 id="worlds-title" className="text-muted text-sm">
          Or explore it in 3D
        </h2>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          {WORLDS.map(({ href, title, text, image, alt }) => (
            <Link
              key={href}
              href={href}
              className="group border-border bg-surface hover:border-accent/60 overflow-hidden rounded-2xl border transition-colors"
            >
              <div className="relative aspect-[16/9] overflow-hidden">
                <Image
                  src={image}
                  alt={alt}
                  fill
                  priority
                  sizes="(min-width: 768px) 560px, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              </div>
              <div className="flex items-center justify-between gap-6 p-5">
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-muted mt-1 text-sm leading-relaxed">
                    {text}
                  </p>
                </div>
                <ArrowRight className="text-muted group-hover:text-accent h-5 w-5 shrink-0 transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
