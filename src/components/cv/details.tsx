/**
 * CV content blocks, shared by the CV page, the 3D desk and the gallery so all
 * three always say the same thing.
 */

import type { ReactNode } from 'react';

import {
  CONTACT,
  EDUCATION,
  EXPERIENCE,
  PERSONAL,
  PROJECTS,
  RESUME,
  SKILLS,
  THESIS,
} from '../../../site.config';
import { ArrowUpRight, Download } from '@/components/Icons';
import type { SectionId } from '@/lib/constants';
import { formatRange } from '@/lib/utils';
import type {
  EducationEntry,
  ExperienceEntry,
  ProjectEntry,
  SkillGroup,
  ThesisEntry,
} from '@/types';

function Tags({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className="border-border text-muted rounded-md border px-2.5 py-1 text-xs"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="text-muted mt-4 space-y-2.5 text-[0.9375rem] leading-relaxed">
      {items.map((item) => (
        <li key={item} className="relative pl-5">
          <span className="bg-accent/70 absolute top-[0.65em] left-0 h-1 w-1 rounded-full" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function Heading({ title, meta }: { title: string; meta: string }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <h3 className="text-lg leading-snug font-semibold text-balance">
        {title}
      </h3>
      {meta && (
        <p className="text-muted shrink-0 text-sm tabular-nums">{meta}</p>
      )}
    </div>
  );
}

function ExternalLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-accent inline-flex items-center gap-1 py-1 text-sm font-medium underline-offset-4 hover:underline"
    >
      {children}
      <ArrowUpRight className="h-3.5 w-3.5" />
    </a>
  );
}

export function ExperienceDetail({ entry }: { entry: ExperienceEntry }) {
  return (
    <article>
      <Heading
        title={entry.role}
        meta={formatRange(entry.startDate, entry.endDate)}
      />
      <p className="mt-1 text-sm">
        <span className="text-accent font-medium">{entry.company}</span>
        <span className="text-muted"> · {entry.location}</span>
      </p>
      <Bullets items={entry.highlights} />
      <Tags items={entry.technologies} />
    </article>
  );
}

export function ProjectDetail({ entry }: { entry: ProjectEntry }) {
  const { live, github } = entry.links;
  return (
    <article>
      <Heading title={entry.title} meta={entry.date} />
      <p className="text-accent mt-1 text-sm font-medium">{entry.category}</p>
      <p className="mt-3 leading-relaxed">{entry.description}</p>
      <Bullets items={entry.highlights} />
      <Tags items={entry.technologies} />
      {(live || github) && (
        <div className="mt-4 flex gap-5">
          {live && <ExternalLink href={live}>Visit site</ExternalLink>}
          {github && <ExternalLink href={github}>GitHub</ExternalLink>}
        </div>
      )}
    </article>
  );
}

export function ThesisDetail({ entry }: { entry: ThesisEntry }) {
  return (
    <article>
      <Heading
        title={entry.title}
        meta={formatRange(entry.startDate, entry.endDate)}
      />
      <p className="text-accent mt-1 text-sm font-medium">{entry.subtitle}</p>
      <Bullets items={entry.highlights} />
      <Tags items={entry.topics} />
    </article>
  );
}

export function EducationDetail({ entry }: { entry: EducationEntry }) {
  return (
    <article>
      <Heading
        title={entry.degree}
        meta={formatRange(entry.startDate, entry.endDate)}
      />
      <p className="mt-1 text-sm">
        <span className="text-accent font-medium">{entry.institution}</span>
        <span className="text-muted"> · {entry.location}</span>
      </p>
      <p className="mt-3 font-medium">{entry.grade}</p>
      {entry.coursework && <Tags items={entry.coursework} />}
    </article>
  );
}

export function SkillDetail({ group }: { group: SkillGroup }) {
  return (
    <article>
      <h3 className="font-semibold">{group.category}</h3>
      <p className="text-muted mt-1.5 text-[0.9375rem] leading-relaxed">
        {group.skills.join(', ')}
      </p>
    </article>
  );
}

export function CvButton() {
  return (
    <a
      href={RESUME.file}
      download
      className="border-border hover:border-accent hover:text-accent inline-flex h-11 items-center gap-2 rounded-lg border px-5 text-sm font-medium transition-colors"
    >
      <Download />
      {RESUME.label}
    </a>
  );
}

function About() {
  return (
    <div className="space-y-4 leading-relaxed">
      <p>{PERSONAL.bio}</p>
      <p className="text-muted">{PERSONAL.goal}</p>
    </div>
  );
}

function Contact() {
  return (
    <div>
      <p className="leading-relaxed">
        The best way to reach me is by email. I am based in {PERSONAL.location}.
      </p>
      <dl className="mt-6 space-y-4 text-[0.9375rem]">
        <div>
          <dt className="text-muted text-sm">Email</dt>
          <dd>
            <a
              className="text-accent break-all underline-offset-4 hover:underline"
              href={`mailto:${CONTACT.email}`}
            >
              {CONTACT.email}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-muted text-sm">LinkedIn</dt>
          <dd>
            <ExternalLink href={CONTACT.linkedin}>
              nektarios-ioannou
            </ExternalLink>
          </dd>
        </div>
        <div>
          <dt className="text-muted text-sm">GitHub</dt>
          <dd>
            <ExternalLink href={CONTACT.github}>Nektarios-I</ExternalLink>
          </dd>
        </div>
      </dl>
      <div className="mt-8">
        <CvButton />
      </div>
    </div>
  );
}

const stack = 'space-y-12';

/** Full content of one CV section. */
export function SectionContent({ id }: { id: SectionId }) {
  switch (id) {
    case 'about':
      return <About />;
    case 'experience':
      return (
        <div className={stack}>
          {EXPERIENCE.map((entry) => (
            <ExperienceDetail key={entry.id} entry={entry} />
          ))}
        </div>
      );
    case 'projects':
      return (
        <div className={stack}>
          {PROJECTS.map((entry) => (
            <ProjectDetail key={entry.id} entry={entry} />
          ))}
        </div>
      );
    case 'skills':
      return (
        <div className="space-y-7">
          {SKILLS.map((group) => (
            <SkillDetail key={group.category} group={group} />
          ))}
        </div>
      );
    case 'education':
      return (
        <div className={stack}>
          <ThesisDetail entry={THESIS} />
          {EDUCATION.map((entry) => (
            <EducationDetail key={entry.id} entry={entry} />
          ))}
        </div>
      );
    case 'contact':
      return <Contact />;
  }
}
