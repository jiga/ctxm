---
name: ctxm
description: "Scaffold, lint, and maintain CLAUDE.md and AGENTS.md context files for AI coding agents. Use when: (1) a project is missing CLAUDE.md or AGENTS.md and you need to create them, (2) user asks to scaffold or set up agent context files, (3) user asks to check, lint, or validate existing CLAUDE.md/AGENTS.md quality, (4) context files are stale or may contain AI-generated boilerplate, (5) setting up a new project for use with Claude Code, Codex, Cursor, or Gemini CLI."
license: MIT
compatibility: Requires bun and ctxm installed globally (cd ~/projects/ctxm && bun link). Works with Claude Code, Codex, Cursor, Gemini CLI, and any agent that reads markdown.
metadata:
  author: j2p2
  version: "0.1.0"
  homepage: https://github.com/j2p2/ctxm
allowed-tools: Bash(ctxm:*) Bash(bun:*)
---

# ctxm

CLI tool for scaffolding and linting AI context files.

**Install check:**
```bash
which ctxm || echo "not installed — run: cd ~/projects/ctxm && bun link"
```

---

## ctxm init — Scaffold context files

Runs a 5-question interview + auto-detects the project stack, then writes `CLAUDE.md` and `AGENTS.md`.

```bash
cd /path/to/project
ctxm init
```

The interview asks:
1. What does this project do? (1 sentence)
2. Primary language/framework?
3. Top 3 gotchas a new dev would hit?
4. Patterns that MUST be followed?
5. What should the AI NEVER do?

Stack is auto-detected from `package.json`, `go.mod`, `Cargo.toml`, `pyproject.toml`, `requirements.txt`.
Existing `.cursorrules` / `CLAUDE.md` are detected and you're offered to import them.

**Output:** `CLAUDE.md` + `AGENTS.md` in the current directory.

---

## ctxm lint — Quality check existing files

```bash
ctxm lint                          # lint current directory
ctxm lint --path /path/to/project  # lint a specific project
ctxm lint --json                   # JSON output
ctxm lint --ci                     # CI mode, non-zero exit on any finding
```

**Exit codes:** `0` clean · `1` warnings · `2` errors

**Lint rules:**

| Rule | Severity | What it catches |
|------|----------|-----------------|
| `too-generic` | warn | Sections < 100 chars |
| `no-antipatterns` | warn | No "never/don't/avoid" language |
| `stale` | warn | File >30 days old with git commits since |
| `llm-generated` | **error** | AI boilerplate — proven −20% task success |
| `missing-sections` | warn | Missing Overview, Stack, or Convention H2s |

See [references/lint-rules.md](references/lint-rules.md) for rule details and fix guidance.

---

## Typical workflow

```bash
# New project
cd ~/my-app && ctxm init

# Check quality
ctxm lint

# CI gate
ctxm lint --ci
```
