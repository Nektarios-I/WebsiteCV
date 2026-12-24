# WebsiteCV

Interactive CV of Nektarios Ioannou, built with Next.js, TypeScript and React Three Fiber.

**Live site:** https://website-cv-rho.vercel.app

| Page         | What it is                                                             |
| ------------ | ---------------------------------------------------------------------- |
| `/`          | Short introduction and links to everything else                        |
| `/cv`        | The full CV on one page, with a PDF download                           |
| `/immersive` | A 3D desk. Each object opens a part of the CV. There is a sleeping cat |
| `/gallery`   | A 3D museum. Walk a robot between rooms and open the framed works      |

![The desk](./public/previews/desk.webp)

![The gallery](./public/previews/gallery.webp)

## Updating the content

All text lives in [`site.config.ts`](./site.config.ts). Every page and both 3D scenes read from it, so an edit there changes the whole site.

The PDF is `public/Nektarios_Ioannou_CV.pdf`. Replace the file to update it, and leave the phone number out because the file is public.

## Structure

```text
site.config.ts        All CV content
src/
  app/                Pages, metadata and sitemap
  components/
    cv/               CV sections, shared by the page and both 3D scenes
    three/            Shared 3D helpers: textures, sculpting, panel, loading
  modes/
    desk/             The 3D desk
    gallery/          The 3D museum
  lib/  hooks/        Small helpers
e2e/                  Browser tests
```

How the 3D works:

- Nearly everything is made in code when the page opens: textures are drawn on a canvas and the cat is sculpted from a distance function. The only model file is the gallery robot, by [Quaternius](https://quaternius.com) (CC0).
- The gallery has no physics engine. `plan.ts` holds the floor plan and `walk.ts` decides where you can stand and where the camera fits.
- Effects turn themselves off on phones and slow graphics cards. Visitors without WebGL are sent to the CV page.

## Development

Needs Node.js 20 or newer and pnpm 10.

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

Checks:

```bash
pnpm type-check
pnpm lint
pnpm test:run     # unit tests
pnpm build && pnpm test:e2e   # browser tests on the built site
```

## Deployment

Vercel deploys every push to `main` to production.
