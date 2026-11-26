# 01: Scaffold the real game project

**What to build:** A fresh, running project for the real game in `game/`, separate from the frozen prototype: the dev command boots a blank three.js scene (a lit test object on a dark background), the production build command outputs a static bundle, the test runner runs a first trivial test, and CI runs tests + build on every push. The stack and commands get recorded back into the design doc.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] `game/` runs: the dev command opens a blank three.js scene — dark background, one lit test object
- [ ] Production build command outputs a static bundle
- [ ] Test runner (Vitest) runs a first trivial test and passes
- [ ] CI workflow (GitHub Actions) runs tests + production build on push
- [ ] Stack, commands, and how the build ships recorded in the GDD (§3) and a README
- [ ] The prototype stays untouched (`prototypes/slowmoball/` unchanged)