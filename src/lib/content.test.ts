import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import * as config from '../../site.config';

const { EDUCATION, EXPERIENCE, PROJECTS, RESUME, SKILLS, THESIS } = config;

describe('site content', () => {
  it('has unique ids', () => {
    const ids = [...EXPERIENCE, ...EDUCATION, ...PROJECTS, THESIS].map(
      (entry) => entry.id,
    );
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has no empty sections', () => {
    for (const entry of [...EXPERIENCE, ...PROJECTS]) {
      expect(entry.highlights.length).toBeGreaterThan(0);
    }
    for (const group of SKILLS) expect(group.skills.length).toBeGreaterThan(0);
  });

  it('only uses https links', () => {
    for (const { links } of PROJECTS) {
      for (const url of Object.values(links)) {
        expect(url).toMatch(/^https:\/\//);
      }
    }
  });

  it('does not publish a phone number', () => {
    const source = readFileSync(join(process.cwd(), 'site.config.ts'), 'utf8');
    expect(source).not.toMatch(/\+357|\b9\d{7}\b/);
  });

  it('ships the CV file it links to', () => {
    expect(existsSync(join(process.cwd(), 'public', RESUME.file))).toBe(true);
  });
});
