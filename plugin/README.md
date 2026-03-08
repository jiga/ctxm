# ctxm OpenClaw Plugin

Makes ctxm work as an OpenClaw gateway plugin.

## Install

```bash
openclaw plugins install ctxm
```

## What it does

- **Auto-inject**: `before_prompt_build` hook reads CLAUDE.md/AGENTS.md from your workspace and prepends them to every agent turn — no manual copy-paste
- **Quality warnings**: If lint errors found (AI-generated boilerplate, stale files), warns in system context
- **Agent tools**: `ctxm_lint`, `ctxm_check` (opt-in via tools.allow)
- **CLI**: `openclaw ctxm lint [path]`, `openclaw ctxm status [path]`

## Config

```json5
{
  plugins: {
    entries: {
      ctxm: {
        enabled: true,
        config: {
          autoInject: true,
          warnOnIssues: true
        }
      }
    }
  }
}
```
