/** What the monitors, notebook and tablet show. Drawn from the CV content. */

import {
  CONTACT,
  EXPERIENCE,
  PERSONAL,
  PROJECTS,
  SKILLS,
} from '../../../../site.config';
import { canvasTexture, drawText } from '@/components/three/textures';
import { formatRange } from '@/lib/utils';

const BG = '#0f1418';
const TEXT = '#eef2f3';
const MUTED = '#93a1a8';
const ACCENT = '#5fd9c4';

export function projectsScreen(font: string) {
  return canvasTexture(2048, 870, (ctx, w, h) => {
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = TEXT;
    ctx.font = `600 64px ${font}`;
    ctx.fillText('Projects', 72, 122);
    const [cols, gap, top] = [3, 32, 178];
    const cw = (w - 144 - gap * (cols - 1)) / cols;
    const ch = (h - top - 72 - gap) / 2;
    PROJECTS.slice(0, 6).forEach((project, i) => {
      const x = 72 + (i % cols) * (cw + gap);
      const y = top + Math.floor(i / cols) * (ch + gap);
      ctx.fillStyle = '#1a2227';
      ctx.beginPath();
      ctx.roundRect(x, y, cw, ch, 20);
      ctx.fill();
      ctx.fillStyle = ACCENT;
      ctx.font = `600 26px ${font}`;
      ctx.fillText(project.category, x + 34, y + 58);
      ctx.fillStyle = TEXT;
      ctx.font = `600 34px ${font}`;
      ctx.fillText(project.title, x + 34, y + 112);
      ctx.fillStyle = MUTED;
      ctx.font = `400 27px ${font}`;
      drawText(ctx, project.description, x + 34, y + 162, cw - 68, 37, 3);
    });
  });
}

export function skillsScreen(font: string) {
  return canvasTexture(720, 1240, (ctx, w, h) => {
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = TEXT;
    ctx.font = `600 58px ${font}`;
    ctx.fillText('Skills', 56, 112);
    let y = 200;
    for (const group of SKILLS) {
      ctx.fillStyle = ACCENT;
      ctx.font = `600 32px ${font}`;
      ctx.fillText(group.category, 56, y);
      ctx.fillStyle = MUTED;
      ctx.font = `400 29px ${font}`;
      y = drawText(ctx, group.skills.join(', '), 56, y + 44, w - 112, 40, 3);
      y += 38;
    }
  });
}

export function contactScreen(font: string) {
  return canvasTexture(900, 640, (ctx, w, h) => {
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = TEXT;
    ctx.font = `600 76px ${font}`;
    ctx.fillText('Say hello', 64, 150);
    ctx.font = `400 40px ${font}`;
    ctx.fillStyle = MUTED;
    ctx.fillText(PERSONAL.location, 64, 216);
    ctx.fillStyle = ACCENT;
    ctx.fillText(CONTACT.email, 64, 350);
    ctx.fillStyle = TEXT;
    ctx.fillText('LinkedIn  /  GitHub', 64, 430);
  });
}

/** An open spread: one role per page. */
export function notebookPages(font: string) {
  return canvasTexture(1400, 960, (ctx, w, h) => {
    ctx.fillStyle = '#f3ecdc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(70,100,130,0.16)';
    for (let y = 150; y < h - 40; y += 48) ctx.fillRect(40, y, w - 80, 2);
    const fold = ctx.createLinearGradient(w / 2 - 90, 0, w / 2 + 90, 0);
    fold.addColorStop(0, 'rgba(80,60,40,0)');
    fold.addColorStop(0.5, 'rgba(80,60,40,0.4)');
    fold.addColorStop(1, 'rgba(80,60,40,0)');
    ctx.fillStyle = fold;
    ctx.fillRect(w / 2 - 90, 0, 180, h);
    EXPERIENCE.slice(0, 2).forEach((entry, i) => {
      const x = 64 + (i * w) / 2;
      const width = w / 2 - 140;
      ctx.fillStyle = '#26333c';
      ctx.font = `600 46px ${font}`;
      ctx.fillText(entry.company, x, 110);
      ctx.fillStyle = '#a3512c';
      ctx.font = `400 30px ${font}`;
      ctx.fillText(formatRange(entry.startDate, entry.endDate), x, 188);
      ctx.fillStyle = '#26333c';
      ctx.font = `400 33px ${font}`;
      const y = drawText(ctx, entry.role, x, 284, width, 48, 3);
      ctx.fillStyle = '#56626a';
      drawText(ctx, entry.summary, x, y + 48, width, 48, 5);
    });
  });
}
