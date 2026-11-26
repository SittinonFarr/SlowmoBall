# 04: Slow-mo — meter, graze, the signature moment

**What to build:** The game's signature: holding Shift eases the world to slow motion, drains a meter; when the meter empties the player is cut — locked out until it recharges; a close pass through the graze band refills part of the meter and flashes; the screen washes blue while slow-mo is active.

**Blocked by:** 03 (first death).

**Status:** ready-for-agent

- [ ] Hold Shift → world eases to slowmoScale and back (slowmoLerp), GDD §7
- [ ] Meter drains while held; regenerates while released (GDD §7 values)
- [ ] Empty meter = cut: locked out until recharged; meter label turns orange
- [ ] Graze band counts once per ball: refills grazeRefill (capped) and spawns a flash (GDD §8)
- [ ] Blue time-shift tint while slow-mo is active
- [ ] Fixed-step sim: timeScale multiplies the accumulator (GDD §23), one uniform slowdown
- [ ] Unit tests cover drain/regen/cut, graze once-per-ball, and the refill cap