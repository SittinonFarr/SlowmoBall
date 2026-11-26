# 02: Arena, player, camera — the stand-in moment

**What to build:** The player stands at the centre of a dark, code-built arena; the camera sits behind them and turns with the mouse (pointer lock); each press of a direction key is a quick dodge-step that slides, decelerates, and springs back to centre. The survival timer runs on the HUD.

**Blocked by:** 01 (scaffold).

**Status:** ready-for-agent

- [ ] Arena floor reads as a dark stage against the fog; built in code, layout values in config
- [ ] Player figure stands lit at the arena centre, behind the factory seam (`makePlayer()`)
- [ ] Third-person orbit camera behind the player: distance/height per GDD §5, pitch clamped
- [ ] Mouse-look via pointer lock; sensitivity in config, exposed for the settings screen
- [ ] Dodge-step: impulse + friction + centre spring + hard clamp at maxOffset (GDD §6)
- [ ] No walking: no held-movement velocity; keys are impulses only
- [ ] HUD shows survival time
- [ ] Unit tests cover the dodge / spring / clamp math