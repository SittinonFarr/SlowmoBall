# AGENTS.md

## Current state
- Nearly empty repo: git has one commit (`setup`) and only `.gitignore` is tracked.
- No game code, engine choice, package manifest, lockfile, CI, or test/lint/build config exists yet. There are no build or test commands to run; don't guess any.
- No game concept or design docs are written in the repo yet.

## Layout
- `.opencode/skills/` is a local skill library: one `SKILL.md` per skill, some with `references/` and `CONTRACT.md`.
- `.gitignore` excludes `.opencode`, so skill edits are not committed or shared through git.
- The skills come from a Claude Code studio template and reference files that do not exist here: `CLAUDE.md`, `project.yaml`, `.claude/scripts/*.sh`, `.claude/docs/*.md`, `design/`, `production/`, `prototypes/`. Check that a path exists before relying on it. Create it only when the skill asks.

## Workflow conventions (from the skills)
- Start new work with `/start`, which routes to the right skill. `/setup-engine` chooses the engine; the default is `web` unless the user names another.
- Project stage lives in `project.yaml` (`project.stage`) and is mirrored to `production/stage.txt`. Change it only through `/gate-check` or `/start`, never by hand.
- Skills ask before writing files and before advancing a stage. Keep that confirmation step; don't write files silently.
- `modes.rigor`, `modes.automation`, and `project.goal` in `project.yaml` control how much paperwork skills require. Change them with `/project-settings`.

## Agent skills

### Issue tracker

Issues and specs live as local markdown files under `.scratch/<feature-slug>/` (spec at `spec.md`, one file per ticket under `issues/`). See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-label vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
