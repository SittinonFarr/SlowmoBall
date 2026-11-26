# 11: Performance & polish pass

**What to build:** Smoothness on target machines: a frame-rate check on low and mid hardware against the 60 FPS target, hot spots fixed, the quality-toggle path verified (bloom off, capped pixel ratio), and playtest polish leftovers cleaned up.

**Blocked by:** 10 (playtest round).

**Status:** ready-for-agent

- [ ] Frame rate measured on low + mid hardware; 60 FPS holds in the agreed test scenarios
- [ ] Hot spots identified and fixed (renderer cost, GC churn, overdraw)
- [ ] Quality-toggle path verified: bloom off, pixel ratio capped at 2 (GDD §19)
- [ ] Bug and polish leftovers from the playtest addressed or explicitly accepted