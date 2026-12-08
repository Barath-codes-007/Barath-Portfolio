# BARATH — Personal Engineering Portfolio & Systems Lab

Personal engineering portfolio for **Barath Raj (BARATH)** — Software Engineer, AI Systems Builder, and Technology Architect in India.

Built with **React 18**, **TypeScript**, **Vite 6**, HTML5 2D Canvas, and an original clean-room **Multi-Agent Construction Swarm Engine**.

> **Preserved Legacy App:** The previous Python/Flask + SQLAlchemy portfolio CMS is preserved in [`legacy-flask/`](./legacy-flask/).

---


## Live Portfolio

**Visit my website:** [BARATH — Personal Engineering Portfolio](https://barath-codes-007.github.io/Barath-Portfolio/)

Explore my projects, engineering work, and interactive opening construction animation.


## Key Features

- **Opening Construction Swarm (`src/engine/swarm/`):** Clean-room TypeScript multi-agent cursor engine (`10–18` colored SVG cursors) that compiles the live DOM blueprint and reconstructs boxes, media frames, pen-tool dividers, alignment ruler guides, sibling component duplications, and typography character-by-character before transitioning into live flocking and `Go live` reveal.
- **Interactive Web Audio Synthesizer (`audio.ts`):** Gesture-unlocked Web Audio E-major pentatonic harmonic chimes and mechanical key ticks (`M` or Sound button).
- **Custom Interactive Cursor (`CustomCursor.tsx`):** Precision Noir & Crimson pointer + magnetic reticle with contextual action labels on fine-pointer desktop screens.
- **Noir & Crimson Op-Art Aesthetic:** High-contrast `#050505` obsidian canvas, `#ef4444` signal crimson accents, glassmorphic cards, and `Bebas Neue` + `Caveat` + `Plus Jakarta Sans` + `JetBrains Mono` typography.
- **Ambient 2D Canvas (`AuroraCanvas.tsx`):** Eased pointer-parallax atmospheric orbs and concentric telemetry rings that automatically pause when off-screen, backgrounded, or under reduced motion.
- **Interactive Architecture Explorer (`ArchitectureExplorer.tsx`):** WAI-ARIA `tablist` inspecting the 6-layer deterministic civic digital twin (**CIVITRACE**), with full keyboard Arrow/Home/End navigation.
- **Filterable Systems Matrix & Archive (`MatrixSection.tsx`):** Domain filtering (`All Systems`, `AI & Vision`, `Systems & Tools`, `Interactive & WebGL`) plus an expandable Extended Repository Archive.
- **Strict Accessibility & Responsive Support:** Honors `prefers-reduced-motion: reduce`, includes a keyboard skip-link, mobile drawer navigation (`<=768px`), responsive Swarm HUD down to `360px`, and a branded Noir & Crimson `404.html`.

---

## Screenshots

Captured from the production build across desktop (`1440×900`) and mobile (`390×844`):

- **Opening Construction Swarm:** [01_desktop_1440_swarm_building.png](./docs/screenshots/01_desktop_1440_swarm_building.png) · [02_desktop_1440_swarm_complete.png](./docs/screenshots/02_desktop_1440_swarm_complete.png)
- **Hero Stage (Desktop & Mobile):** [03_desktop_1440_hero.png](./docs/screenshots/03_desktop_1440_hero.png) · [10_mobile_390_hero.png](./docs/screenshots/10_mobile_390_hero.png)
- **Flagships 6-Layer Architecture Explorer:** [05_desktop_1440_flagships_L4.png](./docs/screenshots/05_desktop_1440_flagships_L4.png)
- **Systems Matrix & Mobile Swarm HUD:** [06_desktop_1440_matrix.png](./docs/screenshots/06_desktop_1440_matrix.png) · [12_mobile_390_swarm.png](./docs/screenshots/12_mobile_390_swarm.png)

All verification screenshots are stored in [`docs/screenshots/`](./docs/screenshots/).

---

## Local Development

```bash
# Install dependencies
npm install

# Start Vite dev server
npm run dev

# Run TypeScript check
npm run typecheck

# Run unit & component tests (Vitest + Testing Library)
npm test

# Build production bundle to dist/
npm run build
```

### URL Query Flags
- `?swarm=off` — Skip the opening construction swarm and enter the live site immediately.
- `?swarm=once` — Run the construction swarm once per browser session.
- `?swarm=on` — Force-run the construction swarm on load.

---

## Deployment

- **GitHub Pages:** Configured via [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) with `VITE_BASE_PATH=/Barath-Portfolio/`.
- **Vercel / Static Hosts:** Configured via [`vercel.json`](./vercel.json) serving `dist/`.

---

## Repository Layout

```text
Barath-Portfolio/
├── .github/workflows/deploy.yml   # GitHub Pages CI/CD
├── legacy-flask/                  # Preserved original Flask + CMS application
├── public/                        # favicon.svg, 404.html, robots.txt, sitemap.xml
├── src/
│   ├── components/
│   │   ├── layout/                # NavDock, MobileDrawer, SectionDivider, CustomCursor, Toast
│   │   ├── sections/              # Hero, About, Flagships, Matrix, Contact
│   │   └── ui/                    # ArchitectureExplorer, GlassCard, TechTag
│   ├── data/                      # Verified profile, flagships, and matrix project data
│   ├── engine/
│   │   ├── aurora/                # 2D Canvas ambient Noir & Crimson field
│   │   └── swarm/                 # Clean-room TypeScript Construction Swarm & Audio
│   ├── hooks/                     # Reduced motion, scroll reveal, intersection nav, clipboard toast
│   ├── styles/                    # Design tokens, global styles, keyframes
│   └── test/                      # Vitest + React Testing Library test suite
├── index.html
├── package.json
├── tsconfig.json
├── vercel.json
└── vite.config.ts
```

---

## License

MIT — see [LICENSE](./LICENSE).
