# ctxm — Build the MVP CLI

Read DESIGN.md first (it has the full spec).

Build a Node.js CLI tool called `ctxm` using **bun** runtime + **commander.js**.

## What to build (MVP — 2 commands only)

### `ctxm init`
Interactive 5-question interview + stack scan → generates CLAUDE.md and AGENTS.md

**Interview questions (ask in sequence, use readline):**
1. What does this project do? (1 sentence)
2. Primary language/framework?
3. Top 3 "gotchas" a new dev would hit? (free text)
4. Patterns that MUST be followed? (naming, structure, etc.)
5. What should the AI NEVER do in this codebase?

**Stack scan (auto, before interview):**
- Read package.json / go.mod / Cargo.toml / pyproject.toml / requirements.txt if present
- Detect monorepo (workspaces field, pnpm-workspace.yaml, etc.)
- Check for existing CLAUDE.md / .cursorrules / AGENTS.md (report if found, offer to import key sections)

**Output files:**
- `CLAUDE.md` — structured with sections: Project Overview, Stack, Architecture, Conventions, Anti-patterns, Gotchas
- `AGENTS.md` — structured with: Workspace, Memory Rules, Safety, Agent Behavior

Templates should be human-quality — specific, actionable. Use interview answers verbatim where possible (no paraphrasing).

---

### `ctxm lint`
Scores existing CLAUDE.md / AGENTS.md quality. Exits 0 if clean, 1 if warnings, 2 if errors.

**5 lint rules:**
1. `too-generic` — any section < 100 chars → WARN "Section '{name}' is too brief — add specific conventions"
2. `no-antipatterns` — missing "never" / "don't" / "avoid" language → WARN "No anti-patterns defined"  
3. `stale` — file mtime > 30 days AND git log shows commits since → WARN "File may be stale ({N} commits since last update)"
4. `llm-generated` — detects phrases like "comprehensive", "leverag", "delve", "I'll help you", "certainly", "absolutely", "feel free" → ERROR "AI-generated boilerplate detected — rewrite in your own voice (proven -20% task success)"
5. `missing-sections` — checks for required H2 sections (Overview/Project, Stack/Tech, Convention/Pattern) → WARN "Missing section: {name}"

Output format: human-readable by default, `--json` flag for CI use.

---

## File structure

```
projects/ctxm/
  src/
    index.ts          # CLI entry (commander setup)
    commands/
      init.ts         # init command
      lint.ts         # lint command
    lib/
      stack-scan.ts   # detect stack from project files
      templates.ts    # CLAUDE.md + AGENTS.md template generators
      lint-rules.ts   # lint rule implementations
  package.json        # bun runtime, commander dep
  tsconfig.json
  README.md
```

## Key requirements
- Use bun (not node) — shebang: `#!/usr/bin/env bun`
- TypeScript throughout
- No external deps except `commander` (keep it lean)
- `ctxm lint` works on current directory (or --path flag)
- `ctxm init` works on current directory
- Clean, colorized output (use ANSI codes directly, no chalk dep)
- Add a `bin` field in package.json so `bun link` makes it globally available

## Definition of done
- `bun run src/index.ts init` runs the interview and writes CLAUDE.md + AGENTS.md
- `bun run src/index.ts lint` reads existing files and outputs lint results
- No TypeScript errors
- Commit everything with message "feat: ctxm MVP — init + lint commands"

When completely finished, run:
openclaw system event --text "Done: ctxm MVP built — init + lint commands ready" --mode now
