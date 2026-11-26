# 05: Data-driven waves

**What to build:** Endless escalation from a table, not live formulas: a wave table — seeded from the prototype formulas — drives per-wave thrower count, ball speed, and cooldown; a banner announces each wave; late waves soft-cap so difficulty plateaus instead of becoming impossible.

**Blocked by:** 03 (first death).

**Status:** ready-for-agent

- [ ] Wave table replaces the seed formulas as the source of difficulty (GDD §10)
- [ ] Table seeded from the prototype formulas, then hand-tunable
- [ ] Wave banner on each new wave (waveBannerTime)
- [ ] Soft-cap / plateau on late waves
- [ ] Ring rotates slightly each wave so gaps don't repeat (GDD §9)
- [ ] HUD shows the wave number
- [ ] Unit tests cover table lookup and wave advance