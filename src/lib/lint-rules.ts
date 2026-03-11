import { existsSync, readFileSync, statSync } from "fs";
import { execSync } from "child_process";
import { join } from "path";

export type Severity = "warn" | "error";

export interface LintResult {
  rule: string;
  severity: Severity;
  file: string;
  message: string;
}

// --- Rule 1: too-generic ---
function checkTooGeneric(content: string, file: string): LintResult[] {
  const results: LintResult[] = [];
  const sections = content.split(/^## /m).slice(1); // split on H2

  for (const section of sections) {
    const nameMatch = section.match(/^(.+)/);
    if (!nameMatch) continue;
    const name = nameMatch[1].trim();
    const body = section.slice(nameMatch[0].length).trim();

    if (body.length < 60) {
      results.push({
        rule: "too-generic",
        severity: "warn",
        file,
        message: `Section '${name}' is too brief (${body.length} chars) — add specific conventions`,
      });
    }
  }

  return results;
}

// --- Rule 2: no-antipatterns ---
function checkNoAntipatterns(content: string, file: string): LintResult[] {
  const antiPatternWords = /\b(never|don'?t|avoid|do not|must not|forbidden|prohibited|refrain from|ought not|should not|not recommended)\b/ig;
  const matches = content.match(antiPatternWords) || [];
  if (matches.length < 2) {
    return [
      {
        rule: "no-antipatterns",
        severity: "warn",
        file,
        message: "No anti-patterns defined — add rules about what the AI should never do",
      },
    ];
  }
  return [];
}

// --- Rule 3: stale ---
function checkStale(filepath: string, file: string): LintResult[] {
  try {
    const stat = statSync(filepath);
    const mtime = stat.mtimeMs;
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;

    if (mtime < thirtyDaysAgo) {
      // Check git commits since mtime
      const since = new Date(mtime).toISOString().split("T")[0];
      try {
        const logOutput = execSync(`git log --oneline --since="${since}" -- . 2>/dev/null`, {
          cwd: join(filepath, ".."),
          encoding: "utf-8",
        });
        const commitCount = logOutput.trim().split("\n").filter(Boolean).length;
        if (commitCount > 0) {
          return [
            {
              rule: "stale",
              severity: "warn",
              file,
              message: `File may be stale (${commitCount} commits since last update)`,
            },
          ];
        }
      } catch {
        // Not a git repo or git not available — skip
      }
    }
  } catch {
    // Can't stat file — skip
  }
  return [];
}

// --- Rule 4: llm-generated ---
const LLM_PHRASES = [
  "comprehensive",
  "leverag",
  "delve",
  "i'll help you",
  "certainly",
  "absolutely",
  "feel free",
  "streamline",
  "cutting-edge",
  "robust and scalable",
  "in conclusion",
  "it's worth noting",
  "dive into",
  "game-changer",
  "best practices",
  "holistic",
  "synerg",
  "paradigm",
];

function checkLlmGenerated(content: string, file: string): LintResult[] {
  const lower = content.toLowerCase();
  const found = LLM_PHRASES.filter((phrase) => lower.includes(phrase));

  if (found.length >= 3) {
    return [
      {
        rule: "llm-generated",
        severity: "error",
        file,
        message: `AI-generated boilerplate detected (${found.slice(0, 3).map((f) => `"${f}"`).join(", ")}) — rewrite in your own voice (proven -20% task success)`,
      },
    ];
  }
  return [];
}

// --- Rule 5: missing-sections ---
const REQUIRED_SECTIONS: Record<string, string[][]> = {
  "CLAUDE.md": [
    ["overview", "project", "about", "what", "purpose", "building"],
    ["stack", "tech", "technology", "language", "framework", "tools", "coding", "principle", "architecture", "infra", "dependencies", "service"],
    ["convention", "pattern", "rules", "standard", "guideline", "style", "checklist", "shipping"],
  ],
  "AGENTS.md": [
    ["workspace", "project", "session", "directory", "layout", "every session", "memory"],
    ["safety", "security", "rules", "operator", "mindset"],
    ["agent", "behavior", "heartbeat", "group chat", "group", "messaging"],
  ],
};

function checkMissingSections(content: string, file: string): LintResult[] {
  const results: LintResult[] = [];
  const basename = file.split("/").pop() || file;
  const requiredGroups = REQUIRED_SECTIONS[basename];
  if (!requiredGroups) return [];

  const headings = content
    .split("\n")
    .filter((l) => l.startsWith("## "))
    .map((l) => l.slice(3).toLowerCase().trim());

  for (const group of requiredGroups) {
    const found = group.some((keyword) => headings.some((h) => h.includes(keyword)));
    if (!found) {
      results.push({
        rule: "missing-sections",
        severity: "warn",
        file,
        message: `Missing section: expected an H2 matching one of [${group.join(", ")}]`,
      });
    }
  }

  return results;
}

// --- Main lint runner ---
export function lintFile(filepath: string, filename: string): LintResult[] {
  if (!existsSync(filepath)) return [];

  const content = readFileSync(filepath, "utf-8");
  return [
    ...checkTooGeneric(content, filename),
    ...checkNoAntipatterns(content, filename),
    ...checkStale(filepath, filename),
    ...checkLlmGenerated(content, filename),
    ...checkMissingSections(content, filename),
  ];
}

export function lintDirectory(dir: string): LintResult[] {
  const results: LintResult[] = [];

  for (const file of ["CLAUDE.md", "AGENTS.md"]) {
    const filepath = join(dir, file);
    if (existsSync(filepath)) {
      results.push(...lintFile(filepath, file));
    } else {
      results.push({
        rule: "missing-sections",
        severity: "warn",
        file,
        message: `${file} not found`,
      });
    }
  }

  return results;
}
