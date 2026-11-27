# SlowMoBall

The real game. The frozen browser prototype lives in `prototypes/slowmoball/`; the design doc lives in `design/gdd-slowmoball.md`.

## Commands

All commands run from this folder.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on http://localhost:5173 — currently the blank scene placeholder |
| `npm test` | Unit tests (Vitest), run once |
| `npm run typecheck` | TypeScript check, no emit |
| `npm run build` | Production build into `dist/` — relative paths, so the same bundle ships to itch.io and GitHub Pages |
| `npm run preview` | Serve the built `dist/` locally |

Node 24, pinned via `.nvmrc`. CI (`.github/workflows/ci.yml` at the repo root) runs typecheck + tests + build on every push.