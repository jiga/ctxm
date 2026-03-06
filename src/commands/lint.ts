import { resolve } from "path";
import { lintDirectory, type LintResult } from "../lib/lint-rules.js";

// ANSI colors
const BOLD = "\x1b[1m";
const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const GREEN = "\x1b[32m";
const DIM = "\x1b[2m";
const RESET = "\x1b[0m";

function severityIcon(severity: string): string {
  return severity === "error" ? `${RED}ERROR${RESET}` : `${YELLOW}WARN${RESET}`;
}

export function lintCommand(opts: { json?: boolean; path?: string; ci?: boolean }): void {
  const dir = resolve(opts.path || ".");
  const results = lintDirectory(dir);

  if (opts.json || opts.ci) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    console.log(`\n${BOLD}ctxm lint${RESET} — ${dir}\n`);

    if (results.length === 0) {
      console.log(`${GREEN}${BOLD}All clear!${RESET} No issues found.\n`);
    } else {
      for (const r of results) {
        console.log(`  ${severityIcon(r.severity)}  ${DIM}${r.rule}${RESET}  ${r.file}`);
        console.log(`         ${r.message}\n`);
      }

      const errors = results.filter((r) => r.severity === "error").length;
      const warns = results.filter((r) => r.severity === "warn").length;
      console.log(
        `${DIM}Summary:${RESET} ${errors > 0 ? `${RED}${errors} error(s)${RESET}` : "0 errors"}, ${warns > 0 ? `${YELLOW}${warns} warning(s)${RESET}` : "0 warnings"}\n`
      );
    }
  }

  // Exit codes: 0 = clean, 1 = warnings only, 2 = has errors
  const hasErrors = results.some((r) => r.severity === "error");
  const hasWarnings = results.some((r) => r.severity === "warn");

  if (hasErrors) process.exit(2);
  if (hasWarnings) process.exit(1);
}
