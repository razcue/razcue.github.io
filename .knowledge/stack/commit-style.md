---
name: commit-style
title: Commit message style
type: rule
status: active
tags: [git, commits, release]
summary: English Conventional Commits without scope, bulleted body wrapped at 100; every commit is a release (version bump, changelog entry, vX.Y.Z tag).
---

- `type: subject` in English, no scope, header up to 72 characters.
- Body: one bullet per change, saying what changed and why. Wrap at 100 characters and indent
  continuation lines by two spaces: commitlint rejects longer lines.
- One commit holds everything pending and is a release. Follow "Versioning & Releases" in `AGENTS.md`
  first (bump, `CHANGELOG.md`, `npm run version:check`).
- The user runs every git write: hand over the message file and the add, commit, tag and push commands.
