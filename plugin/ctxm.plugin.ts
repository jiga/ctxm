import { existsSync, readFileSync, statSync } from "fs";
import { join, resolve } from "path";
import { lintDirectory } from "../src/lib/lint-rules.js";

const CONTEXT_FILES = ["CLAUDE.md", "AGENTS.md", "CODEX.md", ".cursorrules"];

function findWorkspace(ctx: any): string {
  // Try workspace from context, fall back to cwd
  return ctx?.workspace || ctx?.projectRoot || process.cwd();
}

function readContextFile(dir: string, filename: string): string | null {
  const filepath = join(dir, filename);
  if (!existsSync(filepath)) return null;
  try {
    return readFileSync(filepath, "utf-8");
  } catch {
    return null;
  }
}

function formatLintSummary(results: any[]): string {
  if (results.length === 0) return "";
  const errors = results.filter((r) => r.severity === "error");
  const warns = results.filter((r) => r.severity === "warn");
  const parts: string[] = [];
  if (errors.length > 0) {
    parts.push(`${errors.length} error(s): ${errors.map((e) => e.rule).join(", ")}`);
  }
  if (warns.length > 0) {
    parts.push(`${warns.length} warning(s): ${warns.map((w) => w.rule).join(", ")}`);
  }
  return parts.join(" | ");
}

export default function register(api: any) {
  // ── Hook: inject context files into every agent turn ──────────────────────
  api.on(
    "before_prompt_build",
    (event: any, ctx: any) => {
      const workspace = findWorkspace(ctx);
      const lintResults = lintDirectory(workspace);
      const errors = lintResults.filter((r: any) => r.severity === "error");
      const warns = lintResults.filter((r: any) => r.severity === "warn");

      const contextParts: string[] = [];

      // Inject content of each context file found
      for (const filename of ["CLAUDE.md", "AGENTS.md"]) {
        const content = readContextFile(workspace, filename);
        if (!content) continue;

        const fileErrors = lintResults.filter(
          (r: any) => r.file === filename && r.severity === "error"
        );
        const header =
          fileErrors.length > 0
            ? `## ${filename} [⚠️ quality issues: ${fileErrors.map((e: any) => e.rule).join(", ")}]`
            : `## ${filename}`;

        contextParts.push(`${header}\n\n${content}`);
      }

      // Quality warning footer
      if (errors.length > 0) {
        contextParts.push(
          `> ⚠️ ctxm detected context quality errors (${formatLintSummary(lintResults)}). ` +
            `AI-generated boilerplate is proven to degrade task success by 20%. Run \`ctxm lint\` to fix.`
        );
      }

      if (contextParts.length === 0) return {};

      return {
        prependSystemContext: contextParts.join("\n\n---\n\n"),
      };
    },
    { priority: 5 }
  );

  // ── Tool: ctxm_lint ────────────────────────────────────────────────────────
  api.registerTool(
    {
      name: "ctxm_lint",
      description:
        "Lint CLAUDE.md and AGENTS.md context file quality in a project directory. " +
        "Catches AI-generated boilerplate (proven -20% task success), stale files, missing sections, and missing anti-patterns.",
      parameters: {
        type: "object",
        properties: {
          path: {
            type: "string",
            description: "Directory to lint (defaults to current working directory)",
          },
        },
      },
      async execute(_id: string, params: { path?: string }) {
        const dir = resolve(params.path || ".");
        const results = lintDirectory(dir);
        const errors = results.filter((r) => r.severity === "error");
        const warns = results.filter((r) => r.severity === "warn");

        const summary =
          results.length === 0
            ? "✅ All clear — no issues found."
            : `Found ${errors.length} error(s), ${warns.length} warning(s).\n\n` +
              results
                .map((r) => `[${r.severity.toUpperCase()}] ${r.file} · ${r.rule}: ${r.message}`)
                .join("\n");

        return {
          content: [{ type: "text", text: summary }],
        };
      },
    },
    { optional: true }
  );

  // ── Tool: ctxm_check ───────────────────────────────────────────────────────
  api.registerTool(
    {
      name: "ctxm_check",
      description:
        "Check if CLAUDE.md and AGENTS.md exist in a project and return their quality score. " +
        "Returns a JSON object with file presence, line counts, and lint scores.",
      parameters: {
        type: "object",
        properties: {
          path: {
            type: "string",
            description: "Directory to check (defaults to current working directory)",
          },
        },
      },
      async execute(_id: string, params: { path?: string }) {
        const dir = resolve(params.path || ".");
        const results = lintDirectory(dir);

        const report: Record<string, any> = {};
        for (const filename of ["CLAUDE.md", "AGENTS.md"]) {
          const filepath = join(dir, filename);
          const exists = existsSync(filepath);
          const fileResults = results.filter((r) => r.file === filename);
          const errors = fileResults.filter((r) => r.severity === "error").length;
          const warns = fileResults.filter((r) => r.severity === "warn").length;
          let lines = 0;
          if (exists) {
            try {
              lines = readFileSync(filepath, "utf-8").split("\n").length;
            } catch {}
          }
          report[filename] = { exists, lines, errors, warnings: warns };
        }

        return {
          content: [{ type: "text", text: JSON.stringify(report, null, 2) }],
        };
      },
    },
    { optional: true }
  );

  // ── CLI: openclaw ctxm ─────────────────────────────────────────────────────
  api.registerCli(
    ({ program }: { program: any }) => {
      const cmd = program
        .command("ctxm")
        .description("Context file manager — lint and check CLAUDE.md / AGENTS.md");

      cmd
        .command("lint [path]")
        .description("Lint context files in a project directory")
        .option("--json", "Output as JSON")
        .action((path: string | undefined, opts: { json?: boolean }) => {
          const dir = resolve(path || ".");
          const results = lintDirectory(dir);

          if (opts.json) {
            console.log(JSON.stringify(results, null, 2));
            return;
          }

          if (results.length === 0) {
            console.log("✅ All clear — no issues found.");
            return;
          }

          for (const r of results) {
            const icon = r.severity === "error" ? "❌" : "⚠️";
            console.log(`${icon}  [${r.rule}] ${r.file}: ${r.message}`);
          }

          const errors = results.filter((r) => r.severity === "error").length;
          const warns = results.filter((r) => r.severity === "warn").length;
          console.log(`\nSummary: ${errors} error(s), ${warns} warning(s)`);
        });

      cmd
        .command("status [path]")
        .description("Show context file status for a project")
        .action((path: string | undefined) => {
          const dir = resolve(path || ".");
          for (const filename of ["CLAUDE.md", "AGENTS.md"]) {
            const filepath = join(dir, filename);
            if (existsSync(filepath)) {
              const lines = readFileSync(filepath, "utf-8").split("\n").length;
              const fileResults = lintDirectory(dir).filter((r) => r.file === filename);
              const score = fileResults.length === 0 ? "✅ clean" : `⚠️ ${fileResults.length} issue(s)`;
              console.log(`${filename}: ${lines} lines — ${score}`);
            } else {
              console.log(`${filename}: ❌ missing`);
            }
          }
        });
    },
    { commands: ["ctxm"] }
  );
}
