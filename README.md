# jadenfix.github.io

My personal site: **[jadenfix.github.io](https://jadenfix.github.io)**. Research, projects with live demos, and notes.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/media/lake-night.webp">
  <img src="public/media/lake-day.webp" width="100%" alt="A mountain lake below craggy, snow-fluted peaks, painted in ink and watercolour.">
</picture>

## How it looks

The site is set in one valley, painted in ink and watercolour.

- **The hero** is one view painted three times in register: day, dusk and night. The clock in the header sets the hour and the three sheets crossfade, so the valley relights as the hands turn. Moving the pointer over the painting carries a patch of the other half of the day across it.
- **Twenty companion scenes**, each painted by day and by night, sit beside the thing they stand for: a branching pine with one looped bough for the credit-assignment paper, a bear for the bear-market thesis, a cable ferry for transport, a chain bridge for the chain, and so on through the projects, the sections, the paper pages, every note and the memories.
- **The palette follows the paintings.** It is one spectrum from noon (paper, ink, the red of the gate) to midnight (the painting's night sky, lantern light), defined at a few stops and mixed in OKLab. A first visit follows the OS colour scheme.
- **The demos** are live, and sit on panels of the night colour at any hour. They all draw with one palette (`src/demos/ink.ts`), taken from the page's midnight, and share one slider and one button.
- **One format.** Every image is WebP, the terminal recordings included; every painting is 1600 by 800.

## Where things are

| | |
|:--|:--|
| `src/palette.ts` | The colour stops and the maths that mixes them. No DOM. |
| `src/theme.ts` | The time of day, held as one number and written to CSS variables. |
| `src/TimeDial.tsx` | The clock and the day, dusk, night buttons. |
| `src/Landscape.tsx` | The hero painting. |
| `src/Sheet.tsx` | The companion paintings, and what each scene shows. |
| `src/App.tsx` | Pages, sections, and which scene stands beside what. |
| `src/demos/`, `src/sim/` | The live demos. `src/demos/ink.ts` is their palette. |
| `src/posts/` | Notes, in Markdown. |
| `public/media/` | The paintings (`lake-*.webp`, `art/*.webp`) and recordings. |

## Run it

```bash
npm install
npm run dev        # local server
npm run build      # type-check and build to dist/
npm run lint
npm run check      # every text colour clears WCAG AA at every hour; one palette, one image format
```

Pushing to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`).

Stack: React, TypeScript, Vite, Tailwind.
