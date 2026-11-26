# 09: Game shell — title, pause, settings, persistence

**What to build:** The complete frame around the run: a title screen, pause, settings (master volume, mouse sensitivity, slow-mo hold-vs-toggle, screen-shake toggle), the finished game-over screen, persistence of best time / settings / tutorial-seen, and first-run-only contextual onboarding. A player goes title → run → title without touching the console.

**Blocked by:** 04 (slow-mo — settings toggle its behaviour; game-over shows close passes).

**Status:** ready-for-agent

- [ ] Title screen: game name, play, settings, best time
- [ ] Esc pauses: resume, restart, settings, quit to title
- [ ] Settings: master volume, mouse sensitivity, slow-mo hold *or* toggle, screen-shake toggle
- [ ] Game-over screen complete: hit message, survived time, wave reached, close passes, best, R retry, Esc to title
- [ ] localStorage persistence: best time/wave, settings, tutorial-seen
- [ ] First-run onboarding prompts only, contextual, never again after the flag (GDD §14)
- [ ] Full loop title → run → title verified without opening DevTools/console