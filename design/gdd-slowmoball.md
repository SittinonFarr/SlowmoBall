# Game Design Document — SlowMoBall

**Version:** 0.1 (approved 2026-11-26)
**Date:** 2026-11-26
**Status:** The single doc the real game is built from (`plan.md`, Phase 2, Step 1).
**Source:** Written from a full design interview (grilling session, 2026-11-26). Every entry under "Decision log" was explicitly accepted by the user.
**Companion docs:** `design/game-brief.md` (concept), `plan.md` (work breakdown).
**Frozen reference:** `prototypes/slowmoball/` (playable prototype; not edited for the real game).

> Numbers marked *(prototype)* are carried over from `prototypes/slowmoball/config.js` as **starting** values. They are tuning targets, not contracts — expect to change them in playtest.

---

## 1. Summary

SlowMoBall is a 3D wave-dodge arena game. You stand at the centre of a dark arena while a glowing ring of throwers hurls balls at you from every direction. Your weapon is **slow motion**: a button that buys the split second you need to read the storm and dodge. One ball that lands ends the run; your score is how long you survived.

**Question the game is built to answer:** Does dodging balls from all directions feel good — and does the slow-mo read create the "study the throw, then dodge" moment the concept sells?

**Intent:** Payoff builds. The slow-mo read is the moment the game sells.

**Kill condition:** If, after playing the slice, all-directions dodging with slow-mo isn't fun, drop the concept rather than decorate it.

---

## 2. Design pillars

1. **Threat comes from all around you — so *looking* is the game.** A 360° thrower ring means your camera is a weapon.
2. **Slow-mo is the panic button, not a power-up.** It buys a readable half-second; it must feel scarce.
3. **Every ball reads instantly.** Hot orange against near-black. Readability beats detail.
4. **One hit, instant restart, try again.** No health bars, no waiting, no load screens between attempts.

---

## 3. Target platform, audience & tech

- **Platform:** Desktop web (mouse + keyboard). Chrome / Edge / Firefox / Safari, **WebGL2**.
- **Mobile/touch:** out of scope for v1 — but the input layer is built so touch could be added later without a rewrite.
- **Audience:** Players who like Superhot's time control and bullet-hell dodging (graze-style near-miss reward).
- **Distribution:** **itch.io** (primary, free web build) with a **GitHub Pages** mirror.
- **Analytics/accounts:** none. No trackers, no login, no data collection.
- **Stack:** **Vite + three (npm) + TypeScript**. Static build output. Tests with **Vitest**; CI on **GitHub Actions** (run tests + production build on push).
- **Repo layout:** real game in a new **`game/`** folder; the prototype stays frozen in `prototypes/slowmoball/`.
- **Commands (recorded at scaffold):** run in `game/` — `npm run dev` (dev server), `npm test` (Vitest), `npm run typecheck`, `npm run build` → static `dist/` with **relative paths**, so the same bundle ships to both itch.io and Pages, `npm run preview`. Node 24 pinned via `game/.nvmrc`; CI (`.github/workflows/ci.yml`) runs typecheck + tests + build on every push.

---

## 4. Core loop

1. Turn the camera and read the incoming balls.
2. When the storm is too fast to read, hold slow-mo and find the gap.
3. Dodge-step through it; a **close pass** refills part of the meter.
4. Clear the wave; balls get faster and new throwers light up.
5. One hit ends the run. Score is how long you survived. Restart instantly.

---

## 5. Controls & camera

| Action | Binding |
|---|---|
| Look | Mouse (pointer lock; click canvas to lock) |
| Dodge-step | `W` `A` `S` `D` or arrow keys (camera-relative) |
| Slow-mo | Hold **Shift** or **right mouse** (configurable: hold **or** toggle) |
| Pause | `Esc` |
| Restart (from game over) | `R` |
| Back to title | `Esc` (from pause / game over) |

- **Camera:** third-person orbit behind the player, who stays at the arena centre. Distance `7` *(prototype)*, height `3.4` *(prototype)*, pitch clamped **0.12–0.9 rad**. Mouse sensitivity `0.0032` *(prototype)*, exposed as a slider.
- **No motion blur.** Camera shake is used for impact feedback only (toggleable).
- Cursor hidden during play; context menu suppressed.

---

## 6. Player

- **Positioning is the identity: the player is anchored to the arena centre.** You never free-roam.
- **Movement = dodge-step impulses only** — no walk, no run, no held velocity. Each press of a direction key adds an impulse (`dodgeImpulse` `11` *(prototype)*) along the camera-relative basis.
- The player slides, decelerates, and is **pulled back to centre** by a spring:
  - friction `dodgeFriction` `6` *(prototype)*
  - spring `centerSpring` `2.2` *(prototype)*
  - hard clamp `maxOffset` `3.2` units from centre *(prototype)*
- **One hit = death.** No health, no armour, no second chance.
- On death: a brief death slow-mo (time scale eases to ~`0.12` for ~`1.0 s`), then the game-over screen.

---

## 7. Slow-motion system

| Value | Starting number *(prototype)* |
|---|---|
| Time scale while held | `slowmoScale` **0.25** (world runs ~4× slower) |
| Ease speed to/from slow-mo | `slowmoLerp` **8** |
| Meter size | `meterMax` **1.0** → ~**4 s** of continuous slow-mo |
| Drain while held | `meterDrain` **0.25 / s** |
| Passive regen while not held | `meterRegen` **0.06 / s** → full refill ≈ **16.7 s** |
| First-run prompt duration | `promptTime` **6 s** |

**Rules**
- Slow-mo only works if the meter has charge, the player is alive, playing, and not "cut".
- Holding drains the meter. At **0**, the meter is empty and the player is **cut** — locked out until released and recharged (meter label turns orange as a warning).
- Slow-mo eases in and out (`slowmoLerp`); it is not a hard instant switch.
- Slow-mo tints the whole screen blue (see Art direction) and stretches ball trails — the signature moment.

---

## 8. Near-miss (graze) system

- **Graze radius** = `grazeRadius` `1.6` + `ballRadius` `0.45` = **2.05 units** *(prototype)*.
- **Hit radius** = `hitRadius` `0.8` + `ballRadius` `0.45` = **1.25 units** *(prototype)* → death.
- A ball that enters the graze band (**once per ball**) counts as a **close pass**: it refills the meter by `grazeRefill` **0.12** *(prototype, capped at `meterMax`)* and spawns a short flash.
- **Purpose:** brave dodging funds more slow-mo — the "graze" reward loop.

---

## 9. Throwers & projectiles

### Placement
- Throwers sit on a ring at `throwerRingRadius` `11` *(prototype)*, facing the centre, spaced evenly by `2π / n`.
- The ring **rotates slightly each wave** (`offset = (wave − 1) × 0.42 rad` *(prototype)*) so the same gaps don't repeat.

### Counting & cadence (seed formulas — replaced by the wave table in §10)
- Throwers: `min(maxThrowers 12, baseThrowers 3 + (wave − 1) × throwersPerWave 2)` *(prototype)*
- Per-thrower cooldown: `max(minThrowCooldown 0.7, baseThrowCooldown 2.6 − (wave − 1) × cooldownPerWave 0.18)` *(prototype)*
- Ball speed: `min(maxBallSpeed 26, baseBallSpeed 9 + (wave − 1) × ballSpeedPerWave 1.2)` *(prototype)*

### Throw behaviour
- Throwers idle-sway, then enter a **wind-up** lasting `telegraphTime` **0.45 s** *(prototype)*.
- Throws **lead the player**: aim at `playerPos + playerVelocity × aimLead 0.5 × flightTime`, with random `aimSpread` **0.35** jitter *(prototype)*. This is why well-timed dodges work.
- Ball radius `ballRadius` `0.45`; trail = `trailLength` `0.5 s` of flight *(prototype)*.

### Telegraphs (fairness-critical)
- During wind-up the throwing arm swings back, a **chest crystal and eye slit shift from cool blue to hot warm colours**, and a **charge glow fades in**.
- Plus a **wind-up sound cue** (see Audio) so throws are readable even off-screen.
- Telegraph readability must survive colourblind players (see Accessibility): shape/outline, not hue alone.

### Archetypes (v1 scope: static ring + 3 types, introduced across waves)
| Archetype | Character | Introduced (target) | Notes |
|---|---|---|---|
| **Straight thrower** | fast, straight, leads your dodge | wave 1 | the baseline (prototype behaviour) |
| **Lobber** | slower ball, high arc, easy to read | ~wave 2 | gives the player breathing room |
| **Spreader** | fires a small fan of 3 slower balls | ~wave 4 | punishes standing still |

*(Archetype parameters are tuning placeholders; exact numbers set with the wave table in Step 3–4.)*

---

## 10. Waves & difficulty

- **Endless. No win state.** Waves are `waveLength` **20 s** each *(prototype)*, announced by a banner (`waveBannerTime` `1.6 s` *(prototype)*).
- **Difficulty is data-driven**, not computed live. A single **wave table** holds per-wave values (thrower count, archetype mix, ball speed, cooldown) and is **seeded from the prototype formulas above**, then hand-tuned.
- Escalation **soft-caps** so late waves **plateau** — hard but not impossible.
- **Target:** a typical run is **1–5 minutes**; the first real trouble arrives by **wave 3**.

**Seed wave table (from the prototype formulas — tune from here):**

| Wave | Throwers | Ball speed | Cooldown (s) | Archetypes |
|---|---|---|---|---|
| 1 | 3 | 9.0 | 2.60 | straight |
| 2 | 5 | 10.2 | 2.42 | + lobber |
| 3 | 7 | 11.4 | 2.24 | straight + lobber |
| 4 | 9 | 12.6 | 2.06 | + spreader |
| 5 | 11 | 13.8 | 1.88 | mix |
| 6 | 12 (cap) | 15.0 | 1.70 | mix |
| 8 | 12 | 17.4 | 1.34 | mix |
| 10 | 12 | 19.8 | 0.98 | mix |
| 12 | 12 | 22.2 | 0.70 (floor) | mix |
| 15 | 12 | 25.8 | 0.70 | mix |
| 16+ | 12 | 26.0 (cap) | 0.70 | mix |

---

## 11. Win / lose & scoring

- **Lose:** one ball hits you → run over.
- **Win:** none. Endless survival.
- **Score:** **survival time in seconds (to 0.1 s)** is the headline. The game-over screen also shows **wave reached** and **close passes**.
- **Persistence (localStorage):** best time, best wave, settings, tutorial-seen. No server, no leaderboard.

---

## 12. Shell, flow & screens

**Flow:** Title → Play → (Esc) Pause → Game over → Retry (`R`) or Title.

| Screen | Contents |
|---|---|
| **Title** | game name, Play, Settings, best time |
| **Pause** (`Esc`) | resume, restart, settings, quit to title |
| **Settings** | master volume, mouse sensitivity, slow-mo **hold/toggle**, screen-shake toggle, assist on/off |
| **Game over** | "You were hit", survived `X`s, wave `N`, close passes, best, "Press R to try again", Esc to title |

A player must be able to go from title → run → title **without opening the console**.

---

## 13. HUD

- Top-left: survival **time**, **`WAVE n`**, **`BEST`**.
- Centre-bottom: **slow-mo meter** bar, with the hint "SHIFT — SLOW-MO · CLOSE PASSES REFILL IT". Meter label turns orange when cut.
- **Wave banner** on each new wave.
- **First-run prompt** ("HOLD SHIFT FOR SLOW-MO").
- **Slow-mo tint** (blue screen wash) while active; **red vignette** on hit; short **graze flash** on each close pass.

---

## 14. Onboarding

- **First run only**, contextual prompts: move/dodge → hold slow-mo → "close passes refill it".
- Remembered via a `tutorial-seen` flag; never shown again.
- **No separate tutorial level and no practice mode.** Teach by playing.

---

## 15. Art direction & graphics system

**Look:** dark-neon, high contrast — Superhot's time-power readability, Beat Saber's dark neon, bullet-hell graze clarity.

**Provisional palette** *(final hexes pinned in the Art Bible — see §16)*:

| Element | Colour |
|---|---|
| Background / fog | `#05070c` (fog density `0.026` *(prototype)*) |
| Arena floor | `#0b0e16` *(prototype)* |
| Player body (emissive cyan) | `#1fc4ef` + a cyan point light `#66e0ff` *(prototype)* |
| Thrower ring / arena rings | `#2a5f9e` / `#3f8fd9` *(prototype)* |
| Thrower eye slit | `#9fd8ff` *(prototype)* |
| Ball (hot orange) | `#ff8844`, glow `#ff6622` *(prototype)* |
| Slow-mo tint | blue screen wash (value set in Art Bible) |
| Hit vignette | red |

**Graphics system — decisions**
- **Geometry is procedural (built in code).** No authored 3D models (no Blender/GLB) for v1. Everything (player, throwers, balls, arena) is composed from primitives — capsules, boxes, cylinders, spheres — matching the prototype's "every figure drawn, no emoji, no plain circles".
- **Figures live behind a factory seam** so this is reversible:
  `makePlayer()`, `makeThrower(kind)`, `makeBall()`, `makeArena()` in one module (`src/figures/`). Gameplay code never touches geometry directly — swapping to models later is a swap behind one interface.
- **Material style:** stylized **emissive** (`MeshStandardMaterial` with emissive) + bright `MeshBasicMaterial` accents + additive glow sprites. **No PBR realism, no toon shading.**
- **Post-processing:** **bloom** (via `EffectComposer` / `UnrealBloomPass` from three's examples), a subtle **vignette**, **camera shake**, and hit/graze screen feedback. Bloom can be toggled off for weak machines (quality toggle).
- **Arena composition:** one arena, **built in code**, with its layout values in `config`. No scene editor, no glTF scene file for v1.
- **Animation:** code-driven transforms only (bob, lean, arm swing, charge lerp) — no skeletal animation, no `AnimationMixer`.

---

## 16. Art Bible (a required step *before* the art pass)

Before plan Step 6 (Art & audio), produce a short Art Bible that pins:
1. **Exact palette hexes** for floor, player cyan, ball orange-red, thrower blue, slow-mo tint, vignette.
2. **Silhouette & proportion rules** for the player and each thrower archetype.
3. **Ball + telegraph readability rules** — threats must read by **shape/outline**, not hue alone (feeds Accessibility §18).
4. **v1 asset inventory** — an explicit list of what stays code-drawn.
5. Confirm no post-processing/effect violates the 60 FPS target.

---

## 17. Audio

**SFX only in v1. No music.** Supplied from a CC0 / permissively-licensed library (source decided during Step 6).

Required cues:
- thrower **wind-up** (the fairness cue — must be audible off-screen)
- **throw** whoosh
- **ball impact** (hit)
- **graze** chime (close pass — rewarding)
- **slow-mo enter / exit** whooshes
- **wave start** stinger (short)

Master volume in Settings. Every cue reviewed before it ships.

---

## 18. Accessibility

Shipped in v1:
1. **Colourblind-safe threat readability** — ball glow and thrower telegraphs readable via **shape/outline and animation**, not hue alone.
2. **Screen-shake toggle.**
3. **Slow-mo hold *or* toggle** (player choice).
4. **Optional assist mode** — e.g. a slower opening and/or extra starting meter. *(Exact values are tuning, set with the wave table.)*

---

## 19. Performance & targets

- **Target:** **60 FPS** on a mid-range desktop GPU.
- **Quality toggle:** bloom on/off (and a lower pixel-ratio "cheap" path for weaker machines).
- Frame-rate check on low and mid devices in Step 9; fix hot spots.
- WebGL2 required; pixel ratio capped at 2.

---

## 20. First-release scope

**In scope (v1)**
- The full anchored dodge loop, slow-mo meter + graze refill, one-hit death, endless waves.
- Data-driven wave table + straight/lobber/spreader throwers.
- Dark-neon procedural art, bloom + juice, SFX.
- Title / pause / settings / game-over shell, HUD, onboarding, local best time.
- Accessibility set (§18), 60 FPS target, itch.io + Pages build.

**Out of scope (v1) — frozen**
- Mobile / touch.
- Online leaderboards / accounts.
- Unlocks, upgrades or perks between runs.
- Extra arenas or themes.
- Music.
- Story / campaign.

---

## 21. Proposed project structure (`game/`)

*(To be confirmed in Step 2. Tests/CI belong here too.)*

```
game/
  index.html
  package.json          vite.config.ts   tsconfig.json
  src/
    main.ts             boot, canvas, resize, frame loop
    config.ts           typed tuning values + the wave table
    state.ts            game state / scene machine (title, play, pause, gameover)
    input.ts            keyboard + mouse, pointer lock, hold-vs-toggle bindings
    player.ts           anchored dodge physics
    camera.ts           third-person orbit + shake
    slowmo.ts           meter, drain, regen, graze refill, timeScale
    throwers.ts         ring placement, archetypes, wind-up/telegraph, throw
    projectiles.ts      balls, trajectories, trails
    collision.ts        hit / graze checks
    waves.ts            wave-table driver + banner
    scoring.ts          survival time, best, persistence
    hud.ts              DOM HUD
    screens.ts          title / pause / settings / gameover UI
    fx.ts               bursts, tint, vignette, shake, bloom hooks
    audio.ts            SFX playback
    figures/            THE FACTORY SEAM
      index.ts          makePlayer(), makeThrower(kind), makeBall(), makeArena()
      player.ts  thrower.ts  ball.ts  arena.ts
  tests/
    slowmo.test.ts  waves.test.ts  collision.test.ts
  public/               audio / textures
  .github/workflows/ci.yml
```

**Frozen reference:** `prototypes/slowmoball/` — read, never edited for the real game.

---

## 22. Build order (work breakdown)

Follows `plan.md`'s 10 steps, with two insertions. One commit per step; stop and wait for approval after each; each step produces a screenshot or short play note.

1. **Confirm the design** — this document.
2. **Pick the stack** — `game/` scaffold, Vite + three + TS, **Vitest + GitHub Actions CI**, dev server, README.
3. **Core loop** — anchored dodge, camera, throwers, balls, slow-mo meter, graze, death/restart, timer.
4. **Waves & difficulty** — the data-driven wave table + archetypes + telegraphs.
5. **Feel & feedback** — hit / graze / slow-mo effects, camera shake, bloom + vignette, dark-neon look.
6. **Art Bible** *(inserted)* — §16.
7. **Art & audio** — apply the Art Bible; add SFX.
8. **Menus & progress** — title / pause / settings / game over, best-time saves. *(plan.md step 7)*
9. **Playtesting** — real sessions, structured reports, fix top issues.
10. **Polish & performance** — 60 FPS pass, bug cleanup.
11. **Release prep** — production build, itch.io + Pages, release checklist.

---

## 23. Tuning values (carried from the prototype)

Source: `prototypes/slowmoball/config.js`. **Starting numbers only.**

| Group | Key | Start | Min | Max | Step |
|---|---|---|---|---|---|
| Arena | `arenaRadius` | 14 | 8 | 24 | 1 |
| Arena | `throwerRingRadius` | 11 | 6 | 16 | 0.5 |
| Waves | `waveLength` | 20 | 10 | 60 | 1 |
| Waves | `waveBannerTime` | 1.6 | 0.5 | 5 | 0.1 |
| Waves | `baseThrowers` | 3 | 1 | 8 | 1 |
| Waves | `throwersPerWave` | 2 | 0 | 4 | 1 |
| Waves | `maxThrowers` | 12 | 4 | 24 | 1 |
| Throwing | `baseBallSpeed` | 9 | 3 | 30 | 0.5 |
| Throwing | `ballSpeedPerWave` | 1.2 | 0 | 6 | 0.1 |
| Throwing | `maxBallSpeed` | 26 | 10 | 40 | 0.5 |
| Throwing | `baseThrowCooldown` | 2.6 | 0.5 | 8 | 0.1 |
| Throwing | `cooldownPerWave` | 0.18 | 0 | 1 | 0.02 |
| Throwing | `minThrowCooldown` | 0.7 | 0.2 | 2 | 0.05 |
| Throwing | `telegraphTime` | 0.45 | 0.15 | 1.5 | 0.05 |
| Throwing | `aimLead` | 0.5 | 0 | 1 | 0.05 |
| Throwing | `aimSpread` | 0.35 | 0 | 2 | 0.05 |
| Balls | `ballRadius` | 0.45 | 0.2 | 1 | 0.05 |
| Balls | `hitRadius` | 0.8 | 0.4 | 2 | 0.05 |
| Balls | `grazeRadius` | 1.6 | 0.8 | 4 | 0.1 |
| Balls | `grazeRefill` | 0.12 | 0 | 0.5 | 0.01 |
| Balls | `trailLength` | 0.5 | 0.1 | 1.5 | 0.05 |
| Slow-mo | `meterMax` | 1 | 0.5 | 2 | 0.05 |
| Slow-mo | `meterDrain` | 0.25 | 0.05 | 1 | 0.01 |
| Slow-mo | `meterRegen` | 0.06 | 0 | 0.3 | 0.005 |
| Slow-mo | `slowmoScale` | 0.25 | 0.05 | 0.8 | 0.05 |
| Slow-mo | `slowmoLerp` | 8 | 2 | 20 | 1 |
| Slow-mo | `promptTime` | 6 | 2 | 20 | 1 |
| Dodging | `dodgeImpulse` | 11 | 4 | 24 | 0.5 |
| Dodging | `dodgeFriction` | 6 | 1 | 14 | 0.5 |
| Dodging | `centerSpring` | 2.2 | 0 | 8 | 0.2 |
| Dodging | `maxOffset` | 3.2 | 1 | 6 | 0.1 |
| Camera | `cameraDistance` | 7 | 3 | 14 | 0.5 |
| Camera | `cameraHeight` | 3.4 | 1 | 8 | 0.2 |
| Camera | `mouseSensitivity` | 0.0032 | 0.0005 | 0.01 | 0.0005 |
| Engine | `fixedStep` | 1/60 | 1/120 | 1/30 | 1/120 |

**Simulation model:** fixed-timestep simulation (`fixedStep` `1/60` *(prototype)*) with a decoupled render accumulator; `timeScale` multiplies the accumulator so slow-mo slows the whole simulation uniformly.

---

## 24. Decision log

All decisions below were explicitly accepted by the user in the design interview on **2026-11-26**.

| # | Decision | Choice | Rationale (short) |
|---|---|---|---|
| D1 | What the game is for | Small polished free browser game (itch.io) | Publishable; sets the polish bar |
| D2 | Platform | Desktop web only; input future-proofed for touch | Mouse-look is core |
| D3 | Movement identity | Anchored to arena centre (dodge-step) | "Eye of the storm" *is* the game |
| D4 | Core loop | Locked to prototype rules (tune only) | It's the concept |
| D5 | Stack | Vite + three + TypeScript in `game/` | Fast iteration, types, static output |
| D6 | Prototype | Frozen as reference | Clean rebuild from the design |
| D7 | Tests/CI | Vitest + GitHub Actions | Safety for a 10-step build |
| D8 | Work breakdown | `plan.md`'s 10 steps (+ Art Bible, + tests) | Proven structure |
| D9 | Difficulty data | Data-driven wave table (seed = prototype formulas) | Hand-tunable, testable |
| D10 | Enemy variety | Static ring + 3 archetypes over waves | Depth without breaking the concept |
| D11 | Run structure | Endless, soft-capped plateau, 1–5 min runs | Fair late game, no win state |
| D12 | Content | Single arena | Scope control |
| D13 | Meta | No unlocks; local best time only | Honest, tight scope |
| D14 | Audio | SFX only in v1; no music | Feel matters; music later |
| D15 | Visual polish | Bloom + vignette + shake + hit/graze feedback | The signature layer |
| D16 | Accessibility | Colourblind readability, shake toggle, hold/toggle, assist | Ship inclusive from day one |
| D17 | Asset representation | Procedural geometry, behind a factory seam | Readability, iteration speed, AI-editable |
| D18 | Material style | Stylized emissive + glow sprites + bloom | Cheapest, highest contrast |
| D19 | Environment | Arena built in code, values in config | One arena; no editor needed |
| D20 | Camera | Third-person orbit + mouse-look + pointer lock | Confirmed prototype feel |
| D21 | Shell | Title / pause / settings / game over; localStorage saves | Complete v1 frame |
| D22 | Onboarding | First-run contextual prompts only | Teach by playing |
| D23 | Distribution | itch.io primary, GitHub Pages mirror | Free, simple |
| D24 | Analytics | None | No accounts/data |
| D25 | Perf/platform targets | WebGL2, 60 FPS mid-range, quality toggle | Playable everywhere |
| D26 | Title | Keep "SlowMoBall" (working title) | No time on naming now |

---

## 25. Open questions

**Blocking the core loop: none.**

**Non-blocking (resolve during build, not design):**
- Exact per-wave numbers in the wave table (Step 4).
- Archetype parameters (speed / spread / count) — Step 4.
- Assist-mode values (Step 8).
- SFX source library (Step 7).
- Final palette hexes (Art Bible, Step 6).

---

## 26. References

- `design/game-brief.md` — original concept brief.
- `plan.md` — the 10-step work breakdown.
- `prototypes/slowmoball/` — playable prototype (frozen reference).
- Neighbour games: Superhot (time-power readability), Beat Saber (dark neon), Touhou-style graze bullet-hells (near-miss reward).
