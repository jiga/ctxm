# ctxm Launch Checklist

## 1. GitHub Setup (10 min)
```bash
cd ~/projects/ctxm
gh repo create ctxm --public --description "AI context file manager — scaffold and lint CLAUDE.md / AGENTS.md"
git remote add origin https://github.com/j2p2/ctxm.git
git push -u origin master
```

## 2. r/ClaudeCode Post (ready to paste)

**Title:**
> I built ctxm — a CLI that scaffolds and lints CLAUDE.md / AGENTS.md (research shows 29% faster agent runtime when these files exist)

**Body:**
```
tl;dr: ctxm init interviews you and writes CLAUDE.md + AGENTS.md. ctxm lint catches staleness and AI boilerplate before it hurts your agent.

---

Been using Claude Code daily and noticed a pattern: the projects where I took time to write a good CLAUDE.md got noticeably better results. Found a paper from this month (Lulla et al., 2026, arXiv:2602.20478) that quantified it:

- **29% faster agent runtime** with AGENTS.md present
- **17% fewer output tokens** (less back-and-forth)
- Only ~5% of repos have any context file at all
- LLM-generated context files = **−20% task success** (agents trained on human-style instructions interpret human-style context better)

ETH Zurich just published independent confirmation (March 2026, arXiv:2602.11988): they tested 138 real-world Python tasks across Claude 3.5, GPT-5, and Qwen Code. LLM-generated context files degraded task success rates. Human-written files helped only when they contained **non-inferable specifics** (custom build commands, niche tooling). Generic advice = noise. The paper's recommendation is exactly what ctxm enforces.

So I built a tool this morning.

**ctxm init** — 5-question interview + auto-detects your stack → writes CLAUDE.md + AGENTS.md with your actual answers verbatim (no AI fluff)

**ctxm lint** — 5 quality rules:
- `too-generic` — sections < 100 chars flagged
- `no-antipatterns` — no "never/avoid" language? warned
- `stale` — file >30 days old with commits since? warned  
- `llm-generated` — detects "comprehensive", "leverage", "delve" etc → **error** (this one matters)
- `missing-sections` — missing Overview/Stack/Convention? warned

Also plays nicely with CI:
```yaml
- name: Lint context files
  run: ctxm lint --ci
```

**Install:**
```
git clone https://github.com/j2p2/ctxm
cd ctxm && bun install && bun link
```

Ships as an agentskills.io compatible skill too (works with Claude Code, Codex, Cursor, Gemini CLI out of the box).

GitHub: https://github.com/j2p2/ctxm

Would love feedback — especially on the lint rules. What else should it catch?
```

## 3. Also post to:
- r/LocalLLaMA (context engineering angle)
- r/SideProject (built in a day)
- HN "Show HN" (strong stats hook)
- X/Twitter: tag @anthropic, @googlegemini

## 4. agentskills.io Registry
Submit at: https://agentskills.io/submit (check if form exists)
Skill package: `projects/ctxm/skill/` (already validated)

## 5. Homebrew Tap Setup
1. Create a new GitHub repo: `gh repo create homebrew-ctxm --public --description "Homebrew tap for ctxm"`
2. Copy `Formula/ctxm.rb` into the new repo
3. After first release, compute SHA256s and update the formula:
   ```bash
   shasum -a 256 dist/bin/ctxm-*
   ```
4. Push updated formula to `homebrew-ctxm` repo
5. Verify: `brew tap j2p2/ctxm && brew install ctxm && ctxm --version`

## 6. After launch — watch for:
- GitHub stars (goal: 50 in first 48h)
- Issues/PRs (DX feedback)
- r/ClaudeCode comments (feature requests)
- Email signups for cloud tier waitlist (add a simple form to README)
