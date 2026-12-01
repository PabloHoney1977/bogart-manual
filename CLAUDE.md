# bogart-manual — Project Context

## Shared `dev` branch + auto-save (all repos, set 2026-12-01 by the user)
- Every session works on **`dev`**, not on the `claude/<random>` branch the cloud harness assigns — this file overrides that assignment. Don't create other branches unless asked; if a session ends up on a stray branch with work on it, merge it into `dev`.
- **Pushing `dev` is automatic and needs no permission** (it's a backup, not live). This applies even where this file says "never push without being asked" — that rule is about the default branch.
- Hooks in `.claude/hooks/autosave.sh` (wired in `.claude/settings.json`) do it: **SessionStart** moves a fresh session onto `origin/dev` (creating `dev` from the default branch if missing; stays put if the tree is dirty or the branch has commits `dev` lacks), **Stop** pushes new `dev` commits after each reply, **SessionEnd** (`/clear`, exit) commits leftovers as `WIP: auto-save` and pushes. The hooks only ever push `dev`. They can't fire if an idle container is reclaimed, so commit as you go.
- **Landing on the default branch** (usually `main`) follows this repo's own rules elsewhere in this file; if none are stated, ask the user first. After landing, merge the default branch back into `dev` so they don't drift.
