/** Shape of the content in `site.config.ts`. */

export interface ExperienceEntry {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate?: string;
  location: string;
  summary: string;
  highlights: string[];
  technologies: string[];
}

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  startDate?: string;
  endDate?: string;
  location: string;
  grade: string;
  coursework?: string[];
}

export interface ThesisEntry {
  id: string;
  title: string;
  subtitle: string;
  startDate: string;
  endDate: string;
  topics: string[];
  highlights: string[];
}

export interface ProjectEntry {
  id: string;
  title: string;
  description: string;
  highlights: string[];
  technologies: string[];
  category: string;
  date: string;
  links: { live?: string; github?: string };
}

export interface SkillGroup {
  category: string;
  skills: string[];
}
