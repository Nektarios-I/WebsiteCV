'use client';

import { useEffect, useState } from 'react';

import { SECTIONS } from '@/lib/constants';
import { cn } from '@/lib/utils';

/** In-page links that highlight the section being read. */
export function SectionNav() {
  const [active, setActive] = useState<string>(SECTIONS[0].id);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      const atEnd =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      let current: string = SECTIONS[0].id;
      for (const { id } of SECTIONS) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= line) current = id;
      }
      setActive(atEnd ? SECTIONS[SECTIONS.length - 1]!.id : current);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <nav aria-label="Sections">
      <ul className="-mx-3 flex overflow-x-auto [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible">
        {SECTIONS.map(({ id, label }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active === id ? 'location' : undefined}
              className={cn(
                'block px-3 py-2.5 text-sm transition-colors lg:border-l lg:py-1.5 lg:pl-4',
                active === id
                  ? 'text-accent lg:border-accent font-medium'
                  : 'text-muted hover:text-foreground lg:border-border',
              )}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
