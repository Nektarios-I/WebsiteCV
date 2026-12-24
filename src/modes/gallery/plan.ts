/**
 * Floor plan of the gallery: rooms, doors, furniture and where each work hangs.
 * Units are metres; x runs east and z runs south.
 */

import {
  CONTACT,
  EDUCATION,
  EXPERIENCE,
  PERSONAL,
  PROJECTS,
  SKILLS,
  THESIS,
} from '../../../site.config';
import { formatRange } from '@/lib/utils';

export type RoomId =
  | 'lobby'
  | 'projects'
  | 'experience'
  | 'skills'
  | 'education';

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

export type Side = 'north' | 'south' | 'east' | 'west';

export interface Room {
  name: string;
  rect: Rect;
  /** Side of the room that has a door, with the sign shown above it. */
  doors: Partial<Record<Side, string>>;
  /** Where the visitor appears when jumping here from the map. */
  spawn: { x: number; z: number; yaw: number };
}

export const HEIGHT = 4.4;
export const DOOR = { width: 3, height: 2.9 } as const;
export const WALL = 0.4;

export const ROOMS: Record<RoomId, Room> = {
  lobby: {
    name: 'Lobby',
    rect: { x0: -6, x1: 6, z0: -6, z1: 6 },
    doors: {
      north: 'Projects',
      west: 'Experience',
      east: 'Skills',
      south: 'Education',
    },
    spawn: { x: 0, z: 2.6, yaw: 0 },
  },
  projects: {
    name: 'Projects',
    rect: { x0: -8, x1: 8, z0: -17.4, z1: -6.4 },
    doors: { south: 'Lobby' },
    spawn: { x: 0, z: -9, yaw: 0 },
  },
  experience: {
    name: 'Experience',
    rect: { x0: -17.4, x1: -6.4, z0: -5.5, z1: 5.5 },
    doors: { east: 'Lobby' },
    spawn: { x: -9, z: 0, yaw: Math.PI / 2 },
  },
  skills: {
    name: 'Skills',
    rect: { x0: 6.4, x1: 17.4, z0: -5.5, z1: 5.5 },
    doors: { west: 'Lobby' },
    spawn: { x: 9, z: 0, yaw: -Math.PI / 2 },
  },
  education: {
    name: 'Education',
    rect: { x0: -6, x1: 6, z0: 6.4, z1: 15.4 },
    doors: { north: 'Lobby' },
    spawn: { x: 0, z: 9, yaw: Math.PI },
  },
};

export const ROOM_IDS = Object.keys(ROOMS) as RoomId[];

/** Openings in the walls around the lobby, as walkable strips. */
const half = DOOR.width / 2;
export const PASSAGES: Rect[] = [
  { x0: -half, x1: half, z0: -7.4, z1: -5 },
  { x0: -half, x1: half, z0: 5, z1: 7.4 },
  { x0: -7.4, x1: -5, z0: -half, z1: half },
  { x0: 5, x1: 7.4, z0: -half, z1: half },
];

export type Art =
  | 'agents'
  | 'voice'
  | 'pitch'
  | 'arches'
  | 'jump'
  | 'force'
  | 'cards'
  | 'dashboard'
  | 'signals'
  | 'pose'
  | 'columns'
  | 'steps'
  | 'chase'
  | 'list';

export interface Exhibit {
  id: string;
  kind:
    | 'about'
    | 'contact'
    | 'project'
    | 'experience'
    | 'skill'
    | 'education'
    | 'thesis';
  room: RoomId;
  title: string;
  /** Small line above the title. */
  overline: string;
  /** Text on the wall label, or the lines of a typographic poster. */
  text: string;
  lines?: readonly string[];
  art: Art;
  palette: number;
  wall: Side;
  /** Position along the wall, measured from its middle. */
  along: number;
  width: number;
}

const PROJECT_ART: Record<string, Art> = {
  acp: 'agents',
  whisper: 'voice',
  football: 'pitch',
  corehouse: 'arches',
  slj: 'jump',
  cmj: 'force',
  kouppi: 'cards',
};
const PROJECT_SPOTS: [Side, number][] = [
  ['north', 0],
  ['north', -4.8],
  ['north', 4.8],
  ['west', -2.4],
  ['west', 2.4],
  ['east', -2.4],
  ['east', 2.4],
];
const EXPERIENCE_ART: Record<string, Art> = {
  'hfm-bi': 'dashboard',
  'humeral-intern': 'signals',
  'humeral-research': 'pose',
};
const EXPERIENCE_SPOTS: [Side, number][] = [
  ['west', 0],
  ['north', 0],
  ['south', 0],
];
const SKILL_SPOTS: [Side, number][] = [
  ['north', -2.4],
  ['north', 2.4],
  ['east', -2.4],
  ['east', 2.4],
  ['south', 2.4],
  ['south', -2.4],
];
const EDUCATION_SPOTS: [Side, number][] = [
  ['west', 0],
  ['east', 0],
];

export const EXHIBITS: Exhibit[] = [
  {
    id: 'about',
    kind: 'about',
    room: 'lobby',
    title: 'About me',
    overline: PERSONAL.title,
    text: PERSONAL.tagline,
    lines: ['Machine', 'learning,', 'data and', 'reliable', 'software.'],
    art: 'list',
    palette: 0,
    wall: 'north',
    along: -3.75,
    width: 1.7,
  },
  {
    id: 'contact',
    kind: 'contact',
    room: 'lobby',
    title: 'Contact',
    overline: PERSONAL.location,
    text: CONTACT.email,
    lines: ['Email,', 'LinkedIn', 'and', 'GitHub.'],
    art: 'list',
    palette: 1,
    wall: 'north',
    along: 3.75,
    width: 1.7,
  },
  ...PROJECTS.slice(0, PROJECT_SPOTS.length).map(
    (entry, i): Exhibit => ({
      id: entry.id,
      kind: 'project',
      room: 'projects',
      title: entry.title,
      overline: entry.category,
      text: entry.description,
      art: PROJECT_ART[entry.id] ?? 'agents',
      palette: i,
      wall: PROJECT_SPOTS[i]![0],
      along: PROJECT_SPOTS[i]![1],
      width: i === 0 ? 2.1 : 1.8,
    }),
  ),
  ...EXPERIENCE.slice(0, EXPERIENCE_SPOTS.length).map(
    (entry, i): Exhibit => ({
      id: entry.id,
      kind: 'experience',
      room: 'experience',
      title: `${entry.company}: ${entry.role}`,
      overline: formatRange(entry.startDate, entry.endDate),
      text: entry.summary,
      art: EXPERIENCE_ART[entry.id] ?? 'dashboard',
      palette: i + 2,
      wall: EXPERIENCE_SPOTS[i]![0],
      along: EXPERIENCE_SPOTS[i]![1],
      width: 2.1,
    }),
  ),
  ...SKILLS.slice(0, SKILL_SPOTS.length).map(
    (group, i): Exhibit => ({
      id: `skill-${i}`,
      kind: 'skill',
      room: 'skills',
      title: group.category,
      overline: 'Skills',
      text: group.skills.join(', '),
      lines: group.skills,
      art: 'list',
      palette: i,
      wall: SKILL_SPOTS[i]![0],
      along: SKILL_SPOTS[i]![1],
      width: 1.8,
    }),
  ),
  {
    id: THESIS.id,
    kind: 'thesis',
    room: 'education',
    title: THESIS.title,
    overline: THESIS.subtitle,
    text: THESIS.topics.join(', '),
    art: 'chase',
    palette: 0,
    wall: 'south',
    along: 0,
    width: 2.1,
  },
  ...EDUCATION.slice(0, EDUCATION_SPOTS.length).map(
    (entry, i): Exhibit => ({
      id: entry.id,
      kind: 'education',
      room: 'education',
      title: entry.institution,
      overline: entry.degree,
      text: entry.grade,
      art: i === 0 ? 'columns' : 'steps',
      palette: i + 3,
      wall: EDUCATION_SPOTS[i]![0],
      along: EDUCATION_SPOTS[i]![1],
      width: 1.8,
    }),
  ),
];

export interface Placement {
  x: number;
  z: number;
  /** Rotation around y that makes the work face into the room. */
  yaw: number;
  /** Unit vector pointing from the wall into the room. */
  nx: number;
  nz: number;
}

/** Turns "wall + distance from its middle" into a place in the building. */
export function onWall(room: RoomId, wall: Side, along: number): Placement {
  const { x0, x1, z0, z1 } = ROOMS[room].rect;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  switch (wall) {
    case 'north':
      return { x: cx + along, z: z0, yaw: 0, nx: 0, nz: 1 };
    case 'south':
      return { x: cx - along, z: z1, yaw: Math.PI, nx: 0, nz: -1 };
    case 'west':
      return { x: x0, z: cz - along, yaw: Math.PI / 2, nx: 1, nz: 0 };
    case 'east':
      return { x: x1, z: cz + along, yaw: -Math.PI / 2, nx: -1, nz: 0 };
  }
}

export interface Furniture {
  type: 'bench' | 'plant' | 'sculpture' | 'cap' | 'visitor';
  x: number;
  z: number;
  yaw: number;
  /** Half sizes of the area to walk around. */
  hx: number;
  hz: number;
}

export const FURNITURE: Furniture[] = [
  { type: 'bench', x: 0, z: -12.6, yaw: 0, hx: 1, hz: 0.25 },
  { type: 'bench', x: -12.4, z: 0, yaw: Math.PI / 2, hx: 0.25, hz: 1 },
  { type: 'sculpture', x: 12.2, z: 0, yaw: 0, hx: 0.5, hz: 0.5 },
  { type: 'cap', x: 3.4, z: 13.4, yaw: 0, hx: 0.45, hz: 0.45 },
  { type: 'plant', x: -5.35, z: -2.6, yaw: 0, hx: 0.3, hz: 0.3 },
  { type: 'plant', x: 5.35, z: -2.6, yaw: 1, hx: 0.3, hz: 0.3 },
  { type: 'plant', x: -7.3, z: -16.7, yaw: 2, hx: 0.3, hz: 0.3 },
  { type: 'plant', x: 7.3, z: -16.7, yaw: 3, hx: 0.3, hz: 0.3 },
  { type: 'visitor', x: -3.9, z: -14.9, yaw: 2.9, hx: 0.3, hz: 0.3 },
  { type: 'visitor', x: 14.4, z: -2.6, yaw: 1.7, hx: 0.3, hz: 0.3 },
];
