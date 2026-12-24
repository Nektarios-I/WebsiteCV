import { CONTACT, SITE_CONFIG } from '../../site.config';

export const ROUTES = {
  HOME: '/',
  CV: '/cv',
  DESK: '/immersive',
  GALLERY: '/gallery',
} as const;

export const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'];

export const SOCIAL_LINKS = [
  { id: 'github', label: 'GitHub', href: CONTACT.github },
  { id: 'linkedin', label: 'LinkedIn', href: CONTACT.linkedin },
  { id: 'email', label: 'Email', href: `mailto:${CONTACT.email}` },
] as const;

export const SITE = SITE_CONFIG;

/** Pictures of the 3D scenes: on the home page and while they load. */
export const POSTERS = {
  desk: '/previews/desk.webp',
  gallery: '/previews/gallery.webp',
} as const;
