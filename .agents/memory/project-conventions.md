---
type: project
created: 2026-05-25
updated: 2026-07-12
---

# Project Conventions

## Git Workflow
- **Never push directly to `main`** (and avoid committing new feature/fix work directly on `main`).
- Always create a new dedicated branch for each change set (small, focused branches so the user can review them separately and run AI code review on top).
- Branch name format should follow: `feature/[task-slug]` or `fix/[bug-slug]`.
- Keep commits and pushes small and incremental per branch.

## Supported AI platforms (AG Kit)
- AG Kit **only supports Gemini CLI and Google Antigravity**.
- Do not claim compatibility with Claude Code, Cursor, Copilot, Windsurf, or other assistants unless the user explicitly expands scope.
- Copy on the website, docs, FAQ, README, and marketing should describe AG Kit as a toolkit for Gemini CLI / Antigravity-style agent setups.
