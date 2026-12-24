'use client';

/** What the side panel shows: the map, or the CV entry behind a work. */

import {
  EDUCATION,
  EXPERIENCE,
  PROJECTS,
  SKILLS,
  THESIS,
} from '../../../site.config';
import {
  EducationDetail,
  ExperienceDetail,
  ProjectDetail,
  SectionContent,
  SkillDetail,
  ThesisDetail,
} from '@/components/cv/details';
import { SidePanel } from '@/components/three/SceneUi';
import { cn } from '@/lib/utils';

import { type Exhibit, EXHIBITS, ROOM_IDS, type RoomId, ROOMS } from './plan';
import { useGalleryStore } from './store';

function ExhibitContent({ exhibit }: { exhibit: Exhibit }) {
  const { id, kind } = exhibit;
  switch (kind) {
    case 'about':
    case 'contact':
      return <SectionContent id={kind} />;
    case 'project':
      return <ProjectDetail entry={PROJECTS.find((e) => e.id === id)!} />;
    case 'experience':
      return <ExperienceDetail entry={EXPERIENCE.find((e) => e.id === id)!} />;
    case 'education':
      return <EducationDetail entry={EDUCATION.find((e) => e.id === id)!} />;
    case 'thesis':
      return <ThesisDetail entry={THESIS} />;
    case 'skill':
      return (
        <SkillDetail
          group={SKILLS.find((g) => g.category === exhibit.title)!}
        />
      );
  }
}

/** Same layout as the building, seen from above. */
const CELL: Record<RoomId, string> = {
  projects: 'col-start-2 row-start-1',
  experience: 'col-start-1 row-start-2',
  lobby: 'col-start-2 row-start-2',
  skills: 'col-start-3 row-start-2',
  education: 'col-start-2 row-start-3',
};

function MapContent() {
  const { room, jump, open } = useGalleryStore();
  return (
    <div>
      <p className="text-muted text-sm">Pick a room to go there.</p>
      <div className="mt-4 grid grid-cols-3 grid-rows-3 gap-1.5">
        {ROOM_IDS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => jump(id)}
            aria-current={id === room ? 'location' : undefined}
            className={cn(
              'flex h-20 flex-col items-center justify-center rounded-lg border text-sm font-medium transition-colors',
              CELL[id],
              id === room
                ? 'border-accent text-accent'
                : 'border-border bg-surface hover:border-accent',
            )}
          >
            {ROOMS[id].name}
            {id === room && (
              <span className="mt-0.5 text-xs font-normal">You are here</span>
            )}
          </button>
        ))}
      </div>
      <h3 className="mt-8 font-semibold">Everything on display</h3>
      <ul className="border-border mt-3 border-t">
        {EXHIBITS.map((e) => (
          <li key={e.id} className="border-border border-b">
            <button
              type="button"
              onClick={() => open(e.id)}
              className="hover:text-accent flex min-h-11 w-full items-center justify-between gap-4 py-2 text-left text-sm"
            >
              <span>{e.title}</span>
              <span className="text-muted shrink-0 text-xs">
                {ROOMS[e.room].name}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Panels() {
  const { panel, close } = useGalleryStore();
  const exhibit = EXHIBITS.find((e) => e.id === panel);
  const title = !exhibit
    ? 'Gallery map'
    : exhibit.room === 'lobby'
      ? exhibit.title
      : ROOMS[exhibit.room].name;
  return (
    <SidePanel id={panel} title={title} onClose={close}>
      {exhibit ? (
        <ExhibitContent exhibit={exhibit} />
      ) : (
        panel === 'map' && <MapContent />
      )}
    </SidePanel>
  );
}
