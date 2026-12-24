/**
 * Procedural textures. Everything is drawn on a canvas at start-up, so the 3D
 * scenes need no image downloads.
 */

import * as THREE from 'three';

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

interface TextureOptions {
  /** Colour maps are sRGB; bump and roughness maps are plain data. */
  data?: boolean;
  repeat?: [number, number];
}

export function canvasTexture(
  width: number,
  height: number,
  draw: Draw,
  { data = false, repeat }: TextureOptions = {},
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  if (!data) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  if (repeat) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(...repeat);
  }
  return texture;
}

/** Small seeded generator, so scenes look the same on every visit. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Darkens (negative) or lightens (positive) a hex colour. */
export function shade(hex: string, amount: number): string {
  const color = new THREE.Color(hex);
  color.offsetHSL(0, 0, amount);
  return `#${color.getHexString()}`;
}

/** Draws one board with grain running along x. */
function board(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  rand: () => number,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = shade(color, (rand() - 0.5) * 0.05);
  ctx.fillRect(x, y, w, h);
  const lines = Math.round(h / 2.2);
  for (let i = 0; i < lines; i++) {
    const ly = y + (i / lines) * h;
    const phase = rand() * Math.PI * 2;
    const amp = 1 + rand() * 3;
    ctx.strokeStyle = rand() > 0.35 ? '#000' : '#fff';
    ctx.globalAlpha = 0.03 + rand() * 0.09;
    ctx.lineWidth = 0.5 + rand() * 1.6;
    ctx.beginPath();
    for (let px = 0; px <= w; px += 16) {
      const py = ly + Math.sin(px * 0.008 + phase) * amp;
      if (px === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function woodTexture(color: string, repeat?: [number, number]) {
  const rand = seeded(7);
  return canvasTexture(
    1024,
    512,
    (ctx, w, h) => board(ctx, 0, 0, w, h, color, rand),
    { repeat },
  );
}

/** Long floor boards with staggered joints. */
export function plankTexture(color: string, repeat: [number, number]) {
  const rand = seeded(21);
  return canvasTexture(
    1024,
    1024,
    (ctx, w, h) => {
      const rows = 8;
      const rowH = h / rows;
      for (let r = 0; r < rows; r++) {
        const joint = ((r * 0.37 + 0.2) % 1) * w;
        const parts: [number, number][] = [
          [0, joint],
          [joint, w],
        ];
        for (const [a, b] of parts) {
          board(ctx, a, r * rowH, b - a, rowH, color, rand);
        }
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(0, r * rowH, w, 2);
        ctx.fillRect(joint, r * rowH, 2, rowH);
      }
    },
    { repeat },
  );
}

/** Herringbone parquet, one seamless tile. */
export function herringboneTexture(color: string, repeat: [number, number]) {
  const rand = seeded(5);
  return canvasTexture(
    1024,
    1024,
    (ctx, size) => {
      const short = size / 8;
      const long = short * 4;
      const drawBoard = (x: number, y: number, vertical: boolean) => {
        const tone = shade(color, (rand() - 0.5) * 0.07);
        // Repeat across the edges so the tile is seamless.
        for (const ox of [-size, 0, size]) {
          for (const oy of [-size, 0, size]) {
            ctx.save();
            ctx.translate(x + ox, y + oy);
            if (vertical) {
              ctx.translate(short, 0);
              ctx.rotate(Math.PI / 2);
            }
            board(ctx, 0, 0, long, short, tone, seeded(Math.round(x + y * 9)));
            ctx.strokeStyle = 'rgba(0,0,0,0.28)';
            ctx.lineWidth = 2;
            ctx.strokeRect(0, 0, long, short);
            ctx.restore();
          }
        }
      };
      for (let i = 0; i < 8; i++) {
        drawBoard((i * short) % size, i * short, false);
        drawBoard((i * short + size - short) % size, i * short, true);
      }
    },
    { repeat },
  );
}

/** Fine speckle for plaster walls and fabric, used as a bump map. */
export function noiseTexture(repeat: [number, number], contrast = 40) {
  const rand = seeded(3);
  return canvasTexture(
    256,
    256,
    (ctx, w, h) => {
      const image = ctx.createImageData(w, h);
      for (let i = 0; i < image.data.length; i += 4) {
        const v = 128 + (rand() - 0.5) * contrast;
        image.data[i] = image.data[i + 1] = image.data[i + 2] = v;
        image.data[i + 3] = 255;
      }
      ctx.putImageData(image, 0, 0);
    },
    { data: true, repeat },
  );
}

/** Wraps text to a width and draws it; returns the y below the last line. */
export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 10,
): number {
  let line = '';
  let lines = 0;
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
      line = word;
      if (++lines >= maxLines) return y;
    } else {
      line = next;
    }
  }
  ctx.fillText(line, x, y);
  return y + lineHeight;
}
