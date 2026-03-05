# ctxm — AI Context File Manager
## Design Brief (Mar 5, 2026)

---

## Why This Exists

Research-backed gap:
- **Only ~5%** of open-source repos use any context file (CLAUDE.md / AGENTS.md / .cursorrules) — massive blue ocean
- Repos **that do** have AGENTS.md: **29% faster agent runtime, 17% fewer output tokens** (Lulla et al., 2026)
- 72.6% of Claude Code projects specify app architecture in CLAUDE.md — but most are one-off hand-written files
- **LLM-generated context = -20% task success** (our own research, CLAUDE.md principle 8)

The arxiv paper (2602.20478) confirms: single-file manifests break down at ~1k-5k LOC. Projects need tiered context architecture. No tooling exists to scaffold, validate, or maintain this.

---

## Core Loop (Weekend MVP)

```
ctxm init     → interviews dev (5 Qs) + scans stack → writes CLAUDE.md / AGENTS.md / SPEC.md
ctxm lint     → scores quality (specificity, completeness, staleness) → actionable warnings
ctxm watch    → detects drift (new files, deps, arch changes) → prompts updates
```

---

## Architecture (informed by 2602.20478)

### Tier 1: Hot Memory (always loaded)
- `CLAUDE.md` — conventions, patterns, anti-patterns, known failure modes
- `AGENTS.md` — orchestration rules, agent roles, tool policies

### Tier 2: Cold Memory (on-demand)
- `specs/` folder — per-domain spec docs, loaded only when relevant
- `ctxm.toml` — manifest: which specs map to which file patterns

### Tier 3: Agents (future)
- Domain-expert agent definitions
- Trigger tables for automatic routing

---

## MVP Scope (2-day build with CC)

**Week 1 target: `ctxm init` + `ctxm lint`**

```
ctxm/
  cli/          # Node.js CLI (bun runtime)
    init.ts     # interview flow + stack scan + file generation
    lint.ts     # quality scorer
    watch.ts    # drift detection (fs.watch + git diff)
  prompts/      # LLM prompt templates for init interview
  rules/        # lint rules (YAML)
  README.md
```

**Init interview (5 Qs):**
1. What does this project do? (1 sentence)
2. What's the primary language/framework?
3. What are the 3 biggest "gotchas" a new dev would hit?
4. Any patterns that MUST be followed? (naming, structure, etc.)
5. What should the AI never do in this codebase?

**Stack scan (automatic):**
- Read package.json / go.mod / Cargo.toml / requirements.txt
- Check for existing CLAUDE.md / .cursorrules (import + score)
- Detect monorepo structure

**Lint rules (MVP set):**
- `too-generic`: < 200 chars in key sections → warn
- `no-antipatterns`: missing "never do X" section → warn
- `stale`: last modified > 30 days + git commits since → warn
- `llm-generated`: detect AI boilerplate phrases → error (proven -20% success)
- `missing-arch`: no architecture section → warn

---

## Who Pays

**Target:** individual devs and small teams using Claude Code / Cursor / Codex daily
- Pain: context files that rot, get ignored, or never existed
- Value: measurable speed improvement (cite the 29%/17% stat in marketing)

**Pricing:** 
- CLI: free/OSS (distribution + brand)
- `ctxm cloud`: $12/mo — drift monitoring, team sync, shared spec library
- `ctxm pro`: $29/mo — AI-powered init interview, weekly health reports

**100 users × $12/mo = $1.2K MRR** (base case, 90-day target)

---

## Competition

| Tool | Gap |
|------|-----|
| Google Conductor (Gemini CLI) | Gemini-only, no linting, no drift detection |
| Manual CLAUDE.md | No quality gates, no maintenance tooling |
| Cursor rules | Cursor-only, no multi-agent support |

**ctxm is tool-agnostic** — works with Claude Code, Codex, Cursor, Gemini CLI, anything that reads markdown.

---

## Build Path

1. `cc` scaffold the CLI (bun + commander.js)
2. `ctxm init` — hardcode the 5 Qs, basic stack scan, generate template files
3. `ctxm lint` — 5 rules, JSON output + human-readable
4. Test on this workspace (should score high — we have good CLAUDE.md/AGENTS.md)
5. Ship to GitHub, post on r/ClaudeCode

**Estimated: 1 focused deep-work session (3-4 hours)**

---

## References
- Lulla et al., 2026 — AGENTS.md = 29% runtime reduction, 17% token reduction
- arXiv 2602.20478 — Codified Context Infrastructure (108k LOC case study)
- r/ClaudeCode Feb 2026 — community asking for exactly this, no solution
- Our own CLAUDE.md principle 8 — LLM-generated context = -20% task success
