# 07: Art Bible

**What to build:** The short art-direction doc that pins the look before the art pass: exact palette hexes, silhouette and proportion rules for the player and each thrower archetype, ball + telegraph readability rules (readable by shape/outline and animation, not hue alone), an explicit v1 inventory of what stays code-drawn, and a check that no planned effect breaks the 60 FPS target.

**Blocked by:** 03 (first death — the loop must exist to judge readability against).

**Status:** ready-for-agent

- [ ] Palette hexes pinned: floor, player cyan, ball orange-red, thrower blue, slow-mo tint, vignette — replaces the provisional GDD §15 palette
- [ ] Silhouette + proportion rules for the player and each archetype
- [ ] Ball + telegraph readability rules: shape/outline and animation carry the read, colourblind-safe
- [ ] v1 asset inventory: the explicit list of what stays code-drawn behind the factory seam
- [ ] Every planned effect (bloom, vignette, tint, flashes) checked against the 60 FPS budget
- [ ] The GDD's art section updated to point at the Bible