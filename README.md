<img src="public/favicon.svg" alt="Believe in Akshat" width="96">

# Akshat Sharma: portfolio

Source for [believeinakshat.vercel.app](https://believeinakshat.vercel.app), an interactive single-page portfolio built with React 18, TypeScript, Vite and Three.js.

The idea, the steps, the colours and the tools: [how it was made](docs/how-it-was-made.md).

## Highlights

- **Shader-rendered star and black hole** in the opening section, written in GLSL and drawn with Three.js. It is loaded separately, so the text appears first.
- **Playable projects:** the AIRS threat game, a NasDock guessing game, a HealthWise game about lowering health risks, a Sila game about calling customers back in time, an AxCrypt game about breaking locks, real game sales charts and a small Gola you can spin.
- **Certificates** as a moving strip of pictures. Point at one, or tap it, for a closer look.
- **Drifting particles** behind the whole page, which stretch as you scroll and make way for the pointer. The pause button on the opening screen stops them.
- **Light and dark themes**, keyboard access, and reduced motion for visitors who ask for it.

## Run it

Needs Node.js 20 or 22.

```
npm install
npm run dev         # http://localhost:5173
npm run typecheck
npm run lint
npm run build       # production files in dist/
```

Vercel publishes every change to `main`.

## Project layout

| Path | What it holds |
|---|---|
| `src/data/index.ts` | All jobs, skills, projects and certifications. Most text changes start here. |
| `src/components/sections/` | One file for each section of the page |
| `src/components/projects/` | The project drawer, and each project's text (`list.tsx`) |
| `src/games/` | The Game Sales page. `python scripts/games-data.py data.csv` makes its dots from the original project's data. |
| `src/made/` | The "How it was made" page. All its text is in `projects.json`, and `npm run made-docs` copies it into each project's own repo. |
| `src/components/demos/` | The interactive demos inside the project cards |
| `src/components/portal/` | The star and black hole, with their shaders |
| `src/components/layout/` | Header and logo |
| `src/hooks/` | Theme and active section |
| `src/assets/` | Photo and certificate pictures |
| `src/index.css` | All styles and theme colours |
| `public/airs/` | A generated copy of the AIRS dashboard. Do not edit it here. |
| `public/gola/` | A generated copy of Gola. Do not edit it here. |
| `public/healthwise/` | A generated copy of HealthWise. Do not edit it here. |
| `public/logos/` | Logos for AxCrypt and Game Sales. The other projects bring their own `icon.svg`. |
| `public/nasdock/` | A generated copy of the NasDock page, with invented companies. Do not edit it here. |
| `public/sila/` | A generated copy of Sila, demo only. Do not edit it here. |

## Updating Gola

Gola is the 3D globe site behind the easter egg in the opening section. Change it in its own repository, then run this from its folder:

```
npm run export -- ../Portfolio/public/gola
```

## Updating the AIRS page

Change it in the [AIRS repository](https://github.com/believeinakshat/AIRS), then run this from its folder:

```
python -m airs.export ../Portfolio/public/airs
```

It replays saved results from the [UNSW-NB15 dataset](https://research.unsw.edu.au/projects/unsw-nb15-dataset) by Nour Moustafa and Jill Slay.

## Updating HealthWise

Change it in the [healthWise repository](https://github.com/believeinakshat/healthWise), then run this from its folder:

```
npm run export -- ../Portfolio/public/healthwise
```

## Updating the NasDock page

Change it in the [NasDock repository](https://github.com/believeinakshat/Nasdock), then run this from its folder:

```
python -m nasdock.sample ../Portfolio/public/nasdock
```

The companies are invented and their prices are simulated, so no market data is published here.

## Updating Sila

Change it in the [Sila repository](https://github.com/believeinakshat/Sila), then run this from its folder:

```
npm run export -- ../Portfolio/public/sila
```

This copy is the demo. It has no accounts and saves only in the visitor's browser.
