<div align="center">

# WebsiteCV

**An interactive CV you can read in a minute or explore in 3D.**

<img alt="Next.js: 16" src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white">
<img alt="React Three Fiber: 3D" src="https://img.shields.io/badge/React%20Three%20Fiber-3D-20232a?style=flat-square&logo=threedotjs&logoColor=white">
<img alt="TypeScript: strict" src="https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white">

**[Live site](https://website-cv-rho.vercel.app)** · [3D desk](https://website-cv-rho.vercel.app/immersive) · [Gallery](https://website-cv-rho.vercel.app/gallery) · [Development](#development)

</div>

| [The desk](https://website-cv-rho.vercel.app/immersive) | [The gallery](https://website-cv-rho.vercel.app/gallery) |
|---|---|
| ![A 3D desk with monitors, shelves and a sleeping cat](public/previews/desk.webp) | ![A 3D museum room with a robot](public/previews/gallery.webp) |
| Click an object to open part of the CV | Walk a robot between rooms and open the framed works |

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/previews/architecture-dark.svg">
  <img alt="One content file feeds the home page, CV page, 3D desk and 3D gallery. Visitors without WebGL go to the CV page." src="public/previews/architecture-light.svg" width="100%">
</picture>

- **One source of content.** Edit [`site.config.ts`](site.config.ts) and every page and both 3D scenes change.
- **Built in code, not downloaded.** Textures are drawn on a canvas and the cat is sculpted from a distance function. The only model file is the robot, by [Quaternius](https://quaternius.com) (CC0).
- **No physics engine.** A floor plan decides where the robot can stand and where the camera fits.
- **Adapts to the device.** Effects switch off on phones and slow graphics cards.

## What is inside

| View | What you can do |
|---|---|
| **CV** | Read everything on one page, or download the PDF |
| **Desk** | Open six parts of the CV by clicking objects: about, experience, projects, skills, education and contact |
| **Gallery** | Visit five rooms: lobby, projects, experience, skills and education. A map jumps straight to any room |

## Making 3D work for everyone

A portfolio is no use if it does not open, so most of the work went into the cases where 3D usually fails.

- **Fast start.** A picture of the scene is shown while the 3D view loads. The robot model was cut from 3.2 MB to 255 KB.
- **Weak graphics cards.** Costly effects are dropped when the frame rate is low, without rebuilding the scene. The first version froze for about 7 seconds at that moment.
- **Every screen.** Panels move to the side or the bottom to fit computers, tablets and phones, also held sideways.
- **Less motion.** Visitors who ask their device for reduced motion get calmer scenes.

## Tests that protect the details

The robot cannot walk through a wall, even on a very slow frame. Every work in the gallery can be reached and none hangs across a door. Every CV entry appears in the gallery. No phone number is ever published. All of these are automated tests.

## Development

Needs Node.js 20 or newer and pnpm 10.

```bash
pnpm install
pnpm dev                      # http://localhost:3000

pnpm type-check && pnpm lint
pnpm test:run                 # unit tests
pnpm build && pnpm test:e2e   # browser tests
```

The 3D code is in [`src/modes`](src/modes), and shared parts are in [`src/components`](src/components). Every push to `main` is deployed by Vercel.
