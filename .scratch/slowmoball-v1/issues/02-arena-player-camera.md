# 02: Arena, player, camera — the stand-in moment

**What to build:** The player stands at the centre of a dark, code-built arena; the camera sits behind them and turns with the mouse (pointer lock); each press of a direction key is a quick dodge-step that slides, decelerates, and springs back to centre. The survival timer runs on the HUD.

**Blocked by:** 01 (scaffold).

**Status:** ready-for-agent

- [x] Arena floor reads as a dark stage against the fog; built in code, layout values in config
- [x] Player figure stands lit at the arena centre, behind the factory seam (`makePlayer()`)
- [x] Third-person orbit camera behind the player: distance/height per GDD §5, pitch clamped
- [x] Mouse-look via pointer lock; sensitivity in config, exposed for the settings screen
- [x] Dodge-step: impulse + friction + centre spring + hard clamp at maxOffset (GDD §6)
- [x] No walking: no held-movement velocity; keys are impulses only
- [x] HUD shows survival time
- [x] Unit tests cover the dodge / spring / clamp math