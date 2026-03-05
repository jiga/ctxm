# ctxm Lint Rules — Reference

## Rule: `llm-generated` (ERROR)

Detects AI-generated boilerplate language that degrades agent performance.

**Flagged phrases:** "comprehensive", "leverage", "leverag", "delve", "I'll help you", "certainly", "absolutely", "feel free", "of course", "great question", "as an AI"

**Why:** Studies show LLM-generated context files produce ~20% worse task success rates compared to human-written ones. Agents trained on human-style instructions interpret human-style context better.

**Fix:** Rewrite flagged sentences in plain, direct language. Compare:
- ❌ "Leverage comprehensive best practices to ensure robust implementation"  
- ✅ "Use TypeScript strict mode. Never use `any`. All functions need return types."

---

## Rule: `stale` (WARN)

Flags files older than 30 days when git log shows commits since last modification.

**Logic:**
1. Get file mtime
2. If mtime > 30 days ago: check `git log --since=<mtime> -- .` for commits
3. If commits exist: warn with count

**Fix:** Update the file or run `ctxm init` to regenerate. At minimum, bump the mtime: `touch CLAUDE.md`.

---

## Rule: `too-generic` (WARN)

Flags any H2 section with body content < 100 characters.

**Why:** Short sections provide no actionable guidance. "Follow best practices" is worse than nothing — it wastes context tokens and signals nothing to the agent.

**Fix:** Add specifics. File paths, naming conventions, example commands, actual anti-patterns you've hit.

---

## Rule: `no-antipatterns` (WARN)

Checks for presence of "never", "don't", "do not", "avoid", "prohibited" anywhere in the file.

**Why:** Anti-patterns are the highest-signal content in CLAUDE.md. Agents need to know what NOT to do more than what to do — they already know general best practices.

**Fix:** Add a section like:
```markdown
## Anti-patterns
- Never commit directly to main — always PR
- Never use `console.log` in production code, use the logger
- Never skip the migration check before schema changes
```

---

## Rule: `missing-sections` (WARN)

Checks for H2 sections matching these patterns (case-insensitive):

**CLAUDE.md required:**
- `/overview|project/` — project description
- `/stack|tech|technology/` — language, framework, key deps
- `/convention|pattern|rules/` — coding standards

**AGENTS.md required:**
- `/workspace|project/` — directory layout, key paths
- `/agent|behavior/` — agent operating rules

**Fix:** Add the missing H2 headers. Content can be brief initially; `too-generic` will flag if too short.
