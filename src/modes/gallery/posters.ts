/** Draws the framed works. Each one illustrates the entry it stands for. */

import { canvasTexture, drawText, seeded } from '@/components/three/textures';

import type { Art, Exhibit } from './plan';

interface Palette {
  bg: string;
  ink: string;
  accent: string;
  soft: string;
}

const PALETTES: Palette[] = [
  { bg: '#12393d', ink: '#f3ead9', accent: '#e8a15a', soft: '#3f7f80' },
  { bg: '#c65f38', ink: '#fff3e2', accent: '#1f2b3d', soft: '#e79a72' },
  { bg: '#eadfca', ink: '#1f2b3d', accent: '#c65f38', soft: '#9bb0a0' },
  { bg: '#1f2b45', ink: '#f3ead9', accent: '#e2b04f', soft: '#51688f' },
  { bg: '#e0ae4c', ink: '#1f2b3d', accent: '#a4432a', soft: '#f4d999' },
  { bg: '#7e9b85', ink: '#14282b', accent: '#f6ecd9', soft: '#a9c0ac' },
  { bg: '#5b2f3c', ink: '#f7e9dc', accent: '#e79a72', soft: '#8f5a68' },
];

type Paint = (
  ctx: CanvasRenderingContext2D,
  p: Palette,
  /** Drawing area is 800 x 700 with the origin at its top left. */
) => void;

const circle = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
};

const ART: Record<Exclude<Art, 'list'>, Paint> = {
  agents(ctx, p) {
    const [cx, cy] = [400, 350];
    ctx.lineWidth = 5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const r = i % 2 ? 200 : 285;
      const [x, y] = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      ctx.strokeStyle = p.soft;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.fillStyle = i % 2 ? p.soft : p.ink;
      circle(ctx, x, y, i % 2 ? 30 : 46);
      ctx.fill();
    }
    ctx.fillStyle = p.accent;
    circle(ctx, cx, cy, 104);
    ctx.fill();
    ctx.strokeStyle = p.bg;
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(355, 352);
    ctx.lineTo(388, 386);
    ctx.lineTo(448, 318);
    ctx.stroke();
  },
  voice(ctx, p) {
    const rand = seeded(8);
    for (let i = 0; i < 25; i++) {
      const envelope = Math.sin(((i + 1) / 26) * Math.PI);
      const h = 50 + envelope * (180 + rand() * 360);
      ctx.fillStyle = i % 5 === 2 ? p.accent : p.ink;
      ctx.beginPath();
      ctx.roundRect(22 + i * 31, 350 - h / 2, 17, h, 9);
      ctx.fill();
    }
  },
  pitch(ctx, p) {
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 6;
    ctx.strokeRect(40, 110, 720, 480);
    ctx.beginPath();
    ctx.moveTo(400, 110);
    ctx.lineTo(400, 590);
    ctx.stroke();
    circle(ctx, 400, 350, 84);
    ctx.stroke();
    ctx.strokeRect(40, 230, 110, 240);
    ctx.strokeRect(650, 230, 110, 240);
    const points = [
      [130, 420],
      [260, 220],
      [350, 460],
      [490, 270],
      [590, 430],
      [690, 350],
    ] as const;
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 9;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    ctx.fillStyle = p.accent;
    for (const [x, y] of points) {
      circle(ctx, x, y, 21);
      ctx.fill();
    }
  },
  arches(ctx, p) {
    const arch = (x: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, 640);
      ctx.lineTo(x, 640 - h + w / 2);
      ctx.arc(x + w / 2, 640 - h + w / 2, w / 2, Math.PI, 0);
      ctx.lineTo(x + w, 640);
      ctx.fill();
    };
    ctx.fillStyle = p.accent;
    circle(ctx, 590, 190, 105);
    ctx.fill();
    arch(80, 330, 520, p.soft);
    arch(145, 200, 390, p.ink);
    arch(450, 260, 300, p.ink);
    arch(515, 130, 190, p.accent);
  },
  jump(ctx, p) {
    const at = (t: number) =>
      [70 + t * 660, 590 - Math.sin(t * Math.PI) * 420] as const;
    ctx.fillStyle = p.soft;
    ctx.fillRect(30, 620, 740, 12);
    for (let i = 0; i <= 10; i++)
      ctx.fillRect(68 + i * 66, 632, 5, i % 5 ? 20 : 42);
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 6;
    ctx.setLineDash([4, 20]);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let t = 0; t <= 1.001; t += 0.02) {
      const [x, y] = at(t);
      if (t) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    [0, 0.17, 0.34, 0.5, 0.66, 0.83, 1].forEach((t, i) => {
      const [x, y] = at(t);
      ctx.fillStyle = i === 3 ? p.accent : p.ink;
      circle(ctx, x, y, i === 3 ? 62 : 30);
      ctx.fill();
    });
  },
  force(ctx, p) {
    const y = (t: number) => {
      const g = (c: number, w: number) => Math.exp(-(((t - c) / w) ** 2));
      return (
        470 +
        g(0.24, 0.07) * 130 -
        g(0.45, 0.09) * 350 +
        (t > 0.57 && t < 0.77 ? 150 : 0) -
        g(0.8, 0.028) * 400
      );
    };
    ctx.strokeStyle = p.soft;
    ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(30, 80 + i * 95);
      ctx.lineTo(770, 80 + i * 95);
      ctx.stroke();
    }
    ctx.beginPath();
    for (let x = 30; x <= 770; x += 4) ctx.lineTo(x, y((x - 30) / 740));
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 13;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.fillStyle = p.accent;
    circle(ctx, 30 + 740 * 0.45, y(0.45), 30);
    ctx.fill();
    circle(ctx, 30 + 740 * 0.8, y(0.8), 30);
    ctx.fill();
  },
  cards(ctx, p) {
    const card = (angle: number, color: string, ink: string, label: string) => {
      ctx.save();
      ctx.translate(400, 720);
      ctx.rotate(angle);
      ctx.translate(0, -390);
      ctx.fillStyle = color;
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 26;
      ctx.beginPath();
      ctx.roundRect(-130, -190, 260, 380, 26);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = ink;
      ctx.font = `600 74px ${ctx.font.split('px ')[1]}`;
      ctx.fillText(label, -104, -108);
      ctx.translate(0, 40);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-52, -52, 104, 104);
      ctx.restore();
    };
    card(-0.5, p.soft, p.bg, 'A');
    card(0.5, p.accent, p.bg, 'K');
    card(0, p.ink, p.bg, '7');
  },
  dashboard(ctx, p) {
    const tile = (x: number, y: number, w: number, h: number, c: string) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 18);
      ctx.fill();
    };
    tile(40, 60, 440, 340, p.ink);
    [0.45, 0.7, 0.55, 0.9, 0.75, 1].forEach((v, i) => {
      ctx.fillStyle = i === 5 ? p.accent : p.soft;
      ctx.fillRect(84 + i * 61, 360 - v * 250, 40, v * 250);
    });
    tile(510, 60, 250, 340, p.soft);
    ctx.lineWidth = 44;
    ctx.strokeStyle = p.bg;
    circle(ctx, 635, 230, 74);
    ctx.stroke();
    ctx.strokeStyle = p.accent;
    ctx.beginPath();
    ctx.arc(635, 230, 74, -Math.PI / 2, Math.PI * 0.85);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      tile(40, 430 + i * 82, 720, 62, i === 1 ? p.accent : p.soft);
    }
  },
  signals(ctx, p) {
    ctx.lineWidth = 11;
    ctx.lineJoin = 'round';
    [p.ink, p.accent, p.soft].forEach((color, row) => {
      ctx.strokeStyle = color;
      ctx.beginPath();
      for (let x = 30; x <= 770; x += 4) {
        const t = (x - 30) / 740;
        const burst = Math.exp(-(((t - 0.35 - row * 0.12) / 0.13) ** 2));
        const wave = Math.sin(t * (46 + row * 12) + row) * (12 + burst * 96);
        ctx.lineTo(x, 150 + row * 200 + wave);
      }
      ctx.stroke();
    });
  },
  pose(ctx, p) {
    const j: Record<string, [number, number]> = {
      head: [430, 110],
      neck: [415, 200],
      hip: [385, 390],
      elbowA: [530, 200],
      handA: [610, 110],
      elbowB: [310, 250],
      handB: [250, 350],
      kneeA: [500, 480],
      footA: [450, 620],
      kneeB: [300, 510],
      footB: [200, 610],
    };
    const bones: [string, string][] = [
      ['neck', 'hip'],
      ['neck', 'elbowA'],
      ['elbowA', 'handA'],
      ['neck', 'elbowB'],
      ['elbowB', 'handB'],
      ['hip', 'kneeA'],
      ['kneeA', 'footA'],
      ['hip', 'kneeB'],
      ['kneeB', 'footB'],
    ];
    ctx.strokeStyle = p.soft;
    ctx.lineWidth = 4;
    ctx.strokeRect(150, 30, 510, 640);
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 20;
    ctx.lineCap = 'round';
    for (const [a, b] of bones) {
      ctx.beginPath();
      ctx.moveTo(...j[a]!);
      ctx.lineTo(...j[b]!);
      ctx.stroke();
    }
    ctx.fillStyle = p.accent;
    for (const [name, [x, y]] of Object.entries(j)) {
      circle(ctx, x, y, name === 'head' ? 54 : 23);
      ctx.fill();
    }
  },
  columns(ctx, p) {
    ctx.fillStyle = p.accent;
    circle(ctx, 400, 240, 170);
    ctx.fill();
    ctx.fillStyle = p.ink;
    ctx.beginPath();
    ctx.moveTo(90, 270);
    ctx.lineTo(400, 110);
    ctx.lineTo(710, 270);
    ctx.fill();
    ctx.fillRect(110, 286, 580, 34);
    for (let i = 0; i < 5; i++) ctx.fillRect(140 + i * 116, 338, 56, 230);
    ctx.fillRect(100, 584, 600, 30);
    ctx.fillStyle = p.soft;
    ctx.fillRect(60, 626, 680, 30);
  },
  steps(ctx, p) {
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i === 5 ? p.accent : i % 2 ? p.ink : p.soft;
      ctx.fillRect(70 + i * 112, 560 - i * 78, 100, 90 + i * 78);
    }
    ctx.fillStyle = p.accent;
    circle(ctx, 680, 88, 52);
    ctx.fill();
  },
  chase(ctx, p) {
    ctx.lineWidth = 6;
    const branch = (
      x: number,
      y: number,
      spread: number,
      depth: number,
      seed: number,
    ) => {
      if (depth < 4) {
        for (const s of [-1, 1]) {
          // One branch keeps going; the others stop, as in a fair chase.
          if (depth > 1 && s === -1 && seed % 3 === 0) continue;
          const [nx, ny] = [x + s * spread, y + 138];
          ctx.strokeStyle = p.soft;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(nx, ny);
          ctx.stroke();
          branch(nx, ny, spread / 2, depth + 1, seed * 2 + (s > 0 ? 1 : 0));
        }
      }
      ctx.fillStyle = depth === 0 || depth === 4 ? p.accent : p.ink;
      circle(ctx, x, y, 36 - depth * 5);
      ctx.fill();
    };
    branch(400, 70, 190, 0, 1);
  },
};

export const POSTER_RATIO = 1.3;

export function poster(exhibit: Exhibit, font: string) {
  const p = PALETTES[exhibit.palette % PALETTES.length]!;
  return canvasTexture(1000, 1000 * POSTER_RATIO, (ctx, w, h) => {
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = p.accent;
    ctx.font = `600 34px ${font}`;
    ctx.fillText(exhibit.overline, 84, 120);

    if (exhibit.art === 'list') {
      ctx.fillStyle = p.ink;
      ctx.font = `600 78px ${font}`;
      let y = drawText(ctx, exhibit.title, 84, 220, w - 168, 88, 2);
      ctx.fillStyle = p.soft;
      ctx.fillRect(84, y - 40, w - 168, 5);
      y += 56;
      const lines = exhibit.lines ?? [];
      const size = Math.min(120, 640 / Math.max(5, lines.length));
      const widest = Math.max(
        ...lines.map((line) => {
          ctx.font = `400 ${size}px ${font}`;
          return ctx.measureText(line).width;
        }),
      );
      const fitted = size * Math.min(1, (w - 168) / widest);
      ctx.font = `400 ${fitted}px ${font}`;
      ctx.fillStyle = p.ink;
      for (const line of lines) {
        ctx.fillText(line, 84, (y += size * 0.58));
        y += size * 0.75;
      }
      return;
    }

    ctx.save();
    ctx.translate(100, 190);
    ctx.font = `600 74px ${font}`;
    ART[exhibit.art](ctx, p);
    ctx.restore();
    ctx.fillStyle = p.ink;
    ctx.font = `600 66px ${font}`;
    const twoLines = ctx.measureText(exhibit.title).width > w - 168;
    drawText(ctx, exhibit.title, 84, twoLines ? 1085 : 1170, w - 168, 78, 3);
  });
}

/** Small card beside the frame, like in a real museum. */
export function wallLabel(exhibit: Exhibit, font: string) {
  return canvasTexture(560, 400, (ctx, w, h) => {
    ctx.fillStyle = '#fbfaf7';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1d2226';
    ctx.font = `600 38px ${font}`;
    const y = drawText(ctx, exhibit.title, 38, 72, w - 76, 46, 3);
    ctx.fillStyle = '#555d63';
    ctx.font = `400 29px ${font}`;
    drawText(ctx, exhibit.text, 38, y + 18, w - 76, 40, 5);
  });
}

/** Lettering applied straight to the wall. */
export function lettering(
  title: string,
  subtitle: string | null,
  font: string,
  color: string,
) {
  return canvasTexture(2048, 384, (ctx, w, h) => {
    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.font = `600 ${subtitle ? 176 : 190}px ${font}`;
    ctx.fillText(title, w / 2, subtitle ? 190 : 250);
    if (subtitle) {
      ctx.font = `400 84px ${font}`;
      ctx.globalAlpha = 0.75;
      ctx.fillText(subtitle, w / 2, h - 60);
    }
  });
}
