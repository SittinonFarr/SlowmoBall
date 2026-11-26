# 03: First death — throwers, balls, restart

**What to build:** The first threat and the full death–restart cycle: a small ring of straight throwers around the arena edge that idle-sway, telegraph a wind-up, then throw a leading ball with a glowing trail. One ball that lands ends the run; the game-over screen shows survived time and best; R restarts instantly; best time persists.

**Blocked by:** 02 (arena, player, camera).

**Status:** ready-for-agent

- [ ] Throwers placed evenly on the ring radius, facing the centre (GDD §9)
- [ ] Idle sway → wind-up telegraph (telegraphTime) → throw
- [ ] Throws lead the player's dodge, with aim-spread jitter (GDD §9)
- [ ] Balls fly with glowing trails; hit radius = death (GDD §8)
- [ ] Game-over screen: "you were hit", survived time, best time, R restarts instantly
- [ ] Best time persists in localStorage
- [ ] Unit tests cover ring placement, lead aim, and hit detection