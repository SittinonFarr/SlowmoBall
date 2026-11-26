# SlowMoBall — Project Plan

We work one step at a time. After each step, stop and wait for approval before starting the next. Each step gets its own commit.

## Done: Phase 1 (prototype)
Committed as `4e8ea3f`, tagged `one-shot/slowmoball`.

- Concept and brief written (`design/game-brief.md`, `prototypes/slowmoball/brief.md`).
- Playable browser build: `prototypes/slowmoball/index.html`.
- Tuning values in one file: `prototypes/slowmoball/config.js`.
- Basic evidence: play screenshot, nearest-game note, brief keywords.

### Phase 1 cleanup (open, commit before Phase 2 starts)
- [x] Retake the slow-mo screenshot after the time scale settles (`evidence/play-slowmo.png`).
- [x] Take a real gameover screenshot (`evidence/gameover.png`).
- [x] Take the figures-scene screenshot (`evidence/figures.png`).
- [x] Write `evidence/self-check.tsv`, `evidence/checklist.tsv`, `evidence/check-run.yaml`.
- [x] Mark Features done in both brief copies.
- [x] Delete `evidence/gameover-candidate.png` (not a real gameover shot; not committed).

## Phase 2: Real game

Each step below has a goal, tasks, and a done check.

### 1. Confirm the design
Goal: one design doc that the real game is built from.
- Write `design/gdd-slowmoball.md` covering: core loop, controls, slow-mo rules (speed, meter drain, refill, near-miss threshold), throwers and their timing, waves, win/lose, scoring, first-release scope.
- Carry over prototype values from `config.js` as starting numbers.
- List open questions separately for the user to answer.

Done when: the user approves the doc with no open questions blocking the core loop.

### 2. Pick the stack
Goal: a project that builds and runs with version control in place.
- Default is browser + Three.js (r149 or newer); name another engine if preferred.
- Create the project layout, pick a dev server, add a README with run steps.
- Decide how the build is shipped (single HTML folder vs. bundler) and write it down.

Done when: a blank scene runs from the chosen command and the stack is recorded in the design doc.

### 3. Core loop
Goal: the prototype's loop rebuilt cleanly on the chosen stack.
- Arena, player, movement and dodge-step, mouse-look third-person camera.
- Thrower ring placing throwers around the arena; balls thrown and hit detection.
- Slow-mo with meter, drain, and refill; near-miss detection.
- Death, restart, survival-time score, best time saved.

Done when: the loop plays start to finish and matches the design doc numbers.

### 4. Waves and difficulty
Goal: escalating waves that stay fair.
- Wave schedule (count, speed, throw rate by wave number).
- Telegraphs so the player can read incoming throws.

Done when: a 3-minute run shows clear escalation and the user signs off on the curve.

### 5. Feel and feedback
Goal: the game reads well and feels good.
- Hit, near-miss, and slow-mo entry/exit effects.
- Camera shake and readable telegraphs.
- Dark neon look applied to the arena and balls.

Done when: the user confirms the feel in a side-by-side with the core loop build.

### 6. Art and audio
Goal: replace code-drawn placeholders where they matter, add sound.
- Decide which figures and effects stay code-drawn and which get real assets.
- Add sound for throws, hits, near misses, and slow-mo.
- Each asset change is reviewed before it goes in.

Done when: the user approves the art and audio pass.

### 7. Menus and progress
Goal: a complete shell around the game.
- Title screen, pause, settings (volume, sensitivity, controls), best-time saves.

Done when: a player can go from title to a run and back without the console.

### 8. Playtesting
Goal: real feedback on the real build.
- Run sessions with real players, log findings with `playtest-report`.
- Fix the top issues, one commit per fix batch.

Done when: the top issues from the playtest are fixed or recorded as accepted.

### 9. Polish and performance
Goal: smooth on the target devices.
- Frame-rate check on low and mid devices, fix hot spots, clean up bugs from playtesting.

Done when: the target frame rate holds in the agreed test scenarios.

### 10. Release prep
Goal: a build someone else can play.
- Production build, hosting or store setup, release checklist, final notes.

Done when: the release checklist passes and the user approves the release.

## Workflow
- The prototype stays in `prototypes/slowmoball/` as a reference and is not edited for the real game.
- The real game lives in `game/`, built from the design doc, not copied from the prototype.
- Each step runs the same way:
  1. I post a short task list and any open questions.
  2. You answer and approve the list.
  3. I build it and show a run check (screenshot or a short play note).
  4. You approve the result.
  5. I commit it as `step N: <name>` and move on only after approval.
- Decisions go into the design doc with the date they were made.
- Playtest notes go in `playtests/`, one file per session.
- Stage changes only through `/gate-check` or `/start`.

## Working rules
- Each step has a goal, a short task list, and a done check.
- Stop after each step and wait for approval before the next.
- One commit per step.
- Skills ask before writing files and before advancing a stage.
