import type { Metadata } from 'next';
import Link from 'next/link';

import { PERSONAL } from '../../../site.config';
import { CvButton, SectionContent } from '@/components/cv/details';
import { SectionNav } from '@/components/cv/SectionNav';
import { ArrowLeft } from '@/components/Icons';
import { JsonLd } from '@/components/seo/JsonLd';
import { SocialLinks } from '@/components/SocialLinks';
import { ROUTES, SECTIONS } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'CV',
  description: `Experience, projects, skills and education of ${PERSONAL.name}.`,
  alternates: { canonical: ROUTES.CV },
};

export default function CvPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 lg:grid lg:grid-cols-[17rem_1fr] lg:gap-20 lg:px-10">
      <JsonLd type="ProfilePage" />

      <header className="pt-8 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:py-14">
        <Link
          href={ROUTES.HOME}
          className="text-muted hover:text-foreground inline-flex items-center gap-2 py-2 text-sm transition-colors"
        >
          <ArrowLeft />
          Home
        </Link>
        <h1 className="mt-8 text-4xl font-semibold tracking-tight">
          {PERSONAL.name}
        </h1>
        <p className="text-muted mt-2">{PERSONAL.title}</p>
        <div className="mt-6">
          <CvButton />
        </div>
        <div className="mt-10 hidden lg:block">
          <SectionNav />
        </div>
        <SocialLinks className="mt-6 -ml-3 lg:mt-auto" />
      </header>

      <div className="border-border bg-background/95 sticky top-0 z-10 -mx-6 mt-6 border-b px-6 lg:hidden">
        <SectionNav />
      </div>

      <main id="main-content" className="pb-24 lg:pt-14">
        {SECTIONS.map(({ id, label }) => (
          <section
            key={id}
            id={id}
            aria-labelledby={`${id}-title`}
            className="border-border scroll-mt-12 border-b py-14 first:pt-10 last:border-0 lg:scroll-mt-0 lg:first:pt-0"
          >
            <h2
              id={`${id}-title`}
              className="mb-8 text-2xl font-semibold tracking-tight"
            >
              {label}
            </h2>
            <SectionContent id={id} />
          </section>
        ))}
      </main>
    </div>
  );
}
