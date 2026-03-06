# ctxm — AI context file manager

Scaffold, lint, and maintain `CLAUDE.md` / `AGENTS.md` for AI coding agents.

```
ctxm init    # interview → writes CLAUDE.md + AGENTS.md
ctxm lint    # scores quality, catches rot and AI boilerplate
```

---

## Why

`CLAUDE.md` and `AGENTS.md` files give AI agents project-specific memory. The research is clear:

- **29% faster** agent runtime with AGENTS.md present (Lulla et al., 2026)
- **17% fewer output tokens** — less back-and-forth, more first-pass accuracy
- **~5% of repos** have any context file at all — most projects leave this performance on the table
- **LLM-generated context = −20% task success** — AI-written CLAUDE.md files actively hurt (our lint catches this)

The problem: these files are hand-written once, then forgotten. They rot. `ctxm` fixes that.

---

## Install

**Option 1 — bun (recommended, fastest)**
```bash
# Install bun if needed: curl -fsSL https://bun.sh/install | bash
git clone https://github.com/j2p2/ctxm
cd ctxm && bun install && bun link
```

**Option 2 — npm global install (after build)**
```bash
git clone https://github.com/j2p2/ctxm
cd ctxm && bun install && npm install -g .
```

**Option 3 — npx (no install)**
```bash
# coming soon via npm registry
npx ctxm init
```

---

## Usage

### `ctxm init`

Runs a 5-question interview + scans your stack, then writes `CLAUDE.md` and `AGENTS.md`.

```
$ ctxm init

ctxm init — AI context file scaffolder

Scanning project stack...
  ✓ Detected: TypeScript, React, Vite, Tailwind

? What does this project do? (1 sentence)
> Personal finance tracker with AI categorization

? Top 3 gotchas a new dev would hit?
> 1. Auth token refresh happens in middleware, not components...

[5 questions total]

✓ Wrote CLAUDE.md (247 lines)
✓ Wrote AGENTS.md (89 lines)
```

Answers go in verbatim — no paraphrasing, no AI fluff. The files are yours.

### `ctxm lint`

Scores your existing context files. Exits `0` (clean), `1` (warnings), `2` (errors).

```
$ ctxm lint

ctxm lint — /path/to/project

  WARN  too-generic       CLAUDE.md — "Architecture" section is too brief (< 100 chars)
  WARN  no-antipatterns   CLAUDE.md — No anti-patterns defined ("never do X")
  WARN  stale             AGENTS.md — 47 commits since last update (last modified 38 days ago)
  ERROR llm-generated     CLAUDE.md — AI boilerplate detected: "leverage", "comprehensive"
                          Rewrite in your own voice. AI-generated context = −20% task success.

Summary: 1 error, 3 warnings
```

**Lint rules:**

| Rule | Severity | Catches |
|------|----------|---------|
| `too-generic` | warn | Sections < 100 chars — too vague to help |
| `no-antipatterns` | warn | Missing "never/don't/avoid" language |
| `stale` | warn | File older than 30 days with commits since |
| `llm-generated` | error | AI boilerplate phrases (proven −20% task success) |
| `missing-sections` | warn | Missing Overview, Stack, or Convention sections |

### Flags

```bash
ctxm lint --path ./other-project   # lint a specific directory
ctxm lint --json                   # JSON output for CI
ctxm lint --ci                     # same as --json, exits non-zero on any finding
```

### CI integration (GitHub Actions)

```yaml
- name: Lint context files
  run: ctxm lint --ci
```

Fails the build if CLAUDE.md/AGENTS.md are stale or contain AI boilerplate. Keep your context honest.

---

## What it writes

**CLAUDE.md** — for the AI agent reading your codebase:
- Project overview (from your answer, verbatim)
- Stack + key dependencies (auto-detected + confirmed)
- Architecture notes
- Conventions that must be followed
- Anti-patterns ("never do X")
- Known gotchas

**AGENTS.md** — for agent orchestration:
- Workspace layout
- Memory/state rules
- Safety boundaries
- Behavior guidelines

Both files follow the format that Claude Code, Codex, Cursor, and Gemini CLI all read natively. Tool-agnostic by design.

---

## Research

- [Lulla et al., 2026](https://arxiv.org/abs/2602.20478) — AGENTS.md presence: 29% runtime reduction, 17% token reduction
- [arXiv 2602.20478](https://arxiv.org/abs/2602.20478) — Codified Context Infrastructure: case study of 108k-line codebase, 283 sessions
- Santos et al., 2025 — 72.6% of Claude Code projects specify architecture in CLAUDE.md
- Only ~5% of open-source repos have adopted any context file format (Mohsenimofidi et al., 2025)

---

## Roadmap

- [ ] `ctxm watch` — file system + git watcher, prompts updates when drift detected
- [ ] `ctxm update` — AI-assisted refresh: reads git log since last update, proposes additions
- [ ] Cloud drift monitoring + team sync (`ctxm cloud`, $12/mo)

---

## License

MIT
