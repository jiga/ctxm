---
name: ctxm
description: "Scaffold, lint, and maintain CLAUDE.md and AGENTS.md context files for AI coding agents. Use when: (1) a project is missing CLAUDE.md or AGENTS.md and you need to create them, (2) user asks to scaffold or set up agent context files, (3) user asks to check, lint, or validate existing CLAUDE.md/AGENTS.md quality, (4) context files are stale or may contain AI-generated boilerplate, (5) setting up a new project for use with Claude Code, Codex, Cursor, or Gemini CLI."
---

# ctxm

CLI tool for scaffolding and linting AI context files. Requires `bun` and `ctxm` installed globally (`bun link` in the ctxm project).

**Install check:**
```bash
which ctxm || echo "not installed — run: cd ~/projects/ctxm && bun link"
```

---

## ctxm init — Scaffold context files

Runs a 5-question interview + auto-detects the project stack, then writes `CLAUDE.md` and `AGENTS.md`.

```bash
# Run in the target project directory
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
# Lint current directory
ctxm lint

# Lint a specific project
ctxm lint --path /path/to/project

# JSON output for CI
ctxm lint --json

# CI mode (non-zero exit on any finding)
ctxm lint --ci
```

**Exit codes:** `0` clean · `1` warnings · `2` errors

**Lint rules:**

| Rule | Severity | What it catches |
|------|----------|-----------------|
| `too-generic` | warn | Sections < 100 chars — too vague to help the agent |
| `no-antipatterns` | warn | No "never/don't/avoid" language — missing guardrails |
| `stale` | warn | File >30 days old with git commits since last update |
| `llm-generated` | **error** | AI boilerplate ("comprehensive", "leverage", "delve", "certainly") — proven −20% task success |
| `missing-sections` | warn | Missing Overview, Stack, or Convention H2 sections |

---

## Interpreting lint output

- **`llm-generated` errors** → rewrite that section in the user's own voice; remove filler phrases
- **`stale` warnings** → run `ctxm init` again or manually update the affected sections  
- **`missing-sections` warnings** → add the missing H2 sections; they're required for agents to parse context reliably
- **`too-generic` warnings** → expand the flagged section with specific details, file paths, or examples

---

## Typical workflow

```bash
# New project — scaffold from scratch
cd ~/projects/my-app
ctxm init

# Existing project — check quality
ctxm lint

# After fixing warnings — verify clean
ctxm lint && echo "✓ context files healthy"

# CI gate — fail build if context is stale or has AI boilerplate
ctxm lint --ci
```

---

## Notes

- ctxm is tool-agnostic: generates files that work with Claude Code, Codex, Cursor, Gemini CLI, and any agent that reads markdown
- Files are written with the user's exact answers, not paraphrased — keep them specific
- See `references/lint-rules.md` for detailed rule logic and customization guidance
