# 06: Thrower archetypes — lobber, spreader

**What to build:** The three thrower kinds in play: the straight thrower (baseline from 03), the lobber (slow ball on a high, readable arc), and the spreader (a small fan of three slower balls). Each telegraphs by its own shape and motion, and the wave table mixes them in by wave.

**Blocked by:** 05 (data-driven waves).

**Status:** ready-for-agent

- [ ] Lobber: slow ball, high readable arc; parameters in the wave table
- [ ] Spreader: fan of three slower balls; punishes standing still
- [ ] Each archetype telegraphs distinctly — shape/motion, not hue alone
- [ ] Wave table gains an archetype mix; introductions per GDD §9 (lobber ~wave 2, spreader ~wave 4)
- [ ] Archetype figures behind the factory seam (`makeThrower(kind)`)
- [ ] Unit tests cover the lob arc and the spread pattern