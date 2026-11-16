# Game Brief — SlowMoBall

**Working title:** SlowMoBall *(inferred (strong) — the project folder is named this)*

**Pitch:** Stand in the eye of the storm: a ring of throwers hurls balls at you from every direction, and your slow-mo button is the split second you buy to read the storm and dodge.

**Genre:** 3D wave-dodge arena (third-person bullet-dodging).

**In your words:**
> "you are the player on the center of enemy and the enemy is around you and it will throw a ball from many direction, player duty is control the charector to dodge a ball around player from enemy throw and the special is you can press some button to slowmotion a look a ball before you dodge this will make this game enjoyable , make it 3d game because it must look around to dodge"

- Brainstorm picks: **Eye of the Storm** — stand and look; limited slow-mo meter; survive waves, one hit ends the run, score is survival time; browser first.
- 1. Camera: third-person
- 2. Look: mouse to look around
- 3. Feel: fast and frantic — slow-mo is the panic button
- 4. Look: dark arena
- 5. Waves: balls get faster and throwers get added; first real trouble by the third wave
- 6. Near misses: a ball that passes close refills some of your slow-mo meter
- 7. A slice of the game

**Controls:** Third-person camera behind the character; the mouse turns it. A / W / S / D (or arrows) dodge-step that way — quick sidesteps, the character stays at the arena center. Hold Shift (or right mouse) for slow-mo. *(keybinds guessed)*

**Look and references:** A near-black arena floor; the player a lit cyan figure; balls hot orange-red with glowing trails so every incoming ball reads at a glance; throwers a deep-blue glowing ring at the arena edge. Slow-mo washes the world in a blue time-shift tint and stretches the trails — the signature moment. References: Superhot (time-power readability), Beat Saber (dark arena, neon), graze bullet-hells like Touhou (near-miss reward). Every figure drawn, no emoji, no plain circles. *(palette and tints guessed from "dark arena")*

**First minute:** You spawn at the center of a dark ring, camera behind you. A few throwers light up and lob slow practice balls; you mouse-turn and dodge-step. A one-line prompt says hold Shift for slow-mo. By the first two-direction volley the storm is frantic and you burn slow-mo to read it — a near miss flashes and refills part of the meter. *(details guessed)*

**Question:** Does dodging balls from all directions feel enjoyable — and does the slow-mo read create the "study the throw, then dodge" moment the concept sells?

**Hooks:**
- A 360° ring of throwers: threat comes from behind you, so looking around *is* the game.
- Slow-mo meter: hold to buy the split second that makes an impossible volley readable.
- Near-miss refill: grazing a ball feeds the meter, so brave dodging keeps slow-mo coming.

**Core loop:**
- Turn the camera and read the incoming balls.
- When the storm is too fast to read, hold slow-mo and find the gap.
- Dodge-step through it; a near miss refills part of the meter.
- Clear the wave; balls get faster and new throwers light up.
- One hit ends the run; score is how long you survived. Restart instantly, try again.

**Goal & fail state:** Survive as many waves as possible; the score is survival time and the wave reached. One ball that lands ends the run.

**Features:**
- [ ] Mouse-look third-person camera behind the player at the arena center
- [ ] Ring of throwers lobbing balls from many directions, with glowing trails
- [ ] Dodge-step movement — quick sidesteps, no walking
- [ ] Hold-button slow-mo with a draining meter and time-shift tint
- [ ] Near-miss graze that refills slow-mo
- [ ] Escalating waves: faster balls, more throwers, first real trouble by wave 3
- [ ] One-hit death, survival-time score, instant restart

**Your systems:**
- Slow-mo meter: in the slice
- Wave escalation: in the slice

**Out of scope:**
- Upgrades or perks between waves: add it as a feature
- New arenas or themes: change it after play
- Online leaderboards: needs a server — local best score instead

**Avoid:** None stated yet.

**Build order:**
1. The slice, riskiest first: balls flying in from all directions, the dodge-step, and the slow-mo hold — the read-and-dodge feel.
2. Then the near-miss refill, wave escalation, one-hit death, score and instant restart.
3. Then readability polish: trails, tint, thrower telegraphs.

**Intent:** Payoff builds — the slow-mo read is the moment the game sells ("this will make this game enjoyable" — your words).

**Kill condition:** If after playing the slice the all-directions dodge with slow-mo isn't fun, drop the concept rather than decorate it. *(guessed)*

**Who it's for / what they feel:** Players who like Superhot's time control and bullet-hell dodging; the feeling is focused panic, then the satisfaction of a read. *(guessed)*

**Games you love / don't:** None named by you. Built against Superhot, Beat Saber, and graze bullet-hells. *(guessed)*

**Keep:** *(empty — fills after you play)*
