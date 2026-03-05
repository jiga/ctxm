import { createInterface } from "readline";
import { existsSync, readFileSync, writeFileSync } from "fs";
import { join, resolve } from "path";
import { scanStack } from "../lib/stack-scan.js";
import { generateClaudeMd, generateAgentsMd, type InterviewAnswers } from "../lib/templates.js";

// ANSI colors
const BOLD = "\x1b[1m";
const GREEN = "\x1b[32m";
const CYAN = "\x1b[36m";
const YELLOW = "\x1b[33m";
const DIM = "\x1b[2m";
const RESET = "\x1b[0m";

function ask(rl: ReturnType<typeof createInterface>, question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(`${CYAN}? ${BOLD}${question}${RESET}\n  `, (answer) => {
      resolve(answer.trim());
    });
  });
}

export async function initCommand(): Promise<void> {
  const dir = resolve(".");

  console.log(`\n${BOLD}ctxm init${RESET} — generating context files\n`);

  // --- Stack scan ---
  console.log(`${DIM}Scanning project...${RESET}`);
  const stack = scanStack(dir);

  if (stack.languages.length > 0) {
    console.log(`${GREEN}  Detected:${RESET} ${stack.languages.join(", ")}`);
  }
  if (stack.frameworks.length > 0) {
    console.log(`${GREEN}  Frameworks:${RESET} ${stack.frameworks.join(", ")}`);
  }
  if (stack.isMonorepo) {
    console.log(`${GREEN}  Monorepo:${RESET} ${stack.monorepoTool || "yes"}`);
  }
  if (stack.dependencies.length > 0) {
    console.log(`${GREEN}  Dependencies:${RESET} ${stack.dependencies.length} found`);
  }

  // --- Check existing context files ---
  if (stack.existingContextFiles.length > 0) {
    console.log(`\n${YELLOW}  Existing context files found:${RESET} ${stack.existingContextFiles.join(", ")}`);
    for (const file of stack.existingContextFiles) {
      const filepath = join(dir, file);
      const content = readFileSync(filepath, "utf-8");
      const lines = content.split("\n").length;
      console.log(`${DIM}    ${file}: ${lines} lines${RESET}`);
    }
    console.log(`${DIM}  These will not be overwritten. New files will be generated alongside them.${RESET}\n`);
  }

  // --- Interview ---
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log(`\n${BOLD}Answer 5 questions to generate your context files:${RESET}\n`);

  const answers: InterviewAnswers = {
    projectDescription: await ask(rl, "What does this project do? (1 sentence)"),
    primaryStack: await ask(rl, "Primary language/framework?"),
    gotchas: await ask(rl, 'Top 3 "gotchas" a new dev would hit?'),
    patterns: await ask(rl, "Patterns that MUST be followed? (naming, structure, etc.)"),
    neverDo: await ask(rl, "What should the AI NEVER do in this codebase?"),
  };

  rl.close();

  // --- Generate files ---
  const claudePath = join(dir, "CLAUDE.md");
  const agentsPath = join(dir, "AGENTS.md");

  // Don't overwrite existing files without renaming
  const claudeOut = existsSync(claudePath) ? join(dir, "CLAUDE.ctxm.md") : claudePath;
  const agentsOut = existsSync(agentsPath) ? join(dir, "AGENTS.ctxm.md") : agentsPath;

  writeFileSync(claudeOut, generateClaudeMd(answers, stack));
  writeFileSync(agentsOut, generateAgentsMd(answers, stack));

  console.log(`\n${GREEN}${BOLD}Done!${RESET} Generated:`);
  console.log(`  ${GREEN}+${RESET} ${claudeOut.replace(dir + "/", "")}`);
  console.log(`  ${GREEN}+${RESET} ${agentsOut.replace(dir + "/", "")}`);
  console.log(`\n${DIM}Edit these files to make them yours. Run 'ctxm lint' to check quality.${RESET}\n`);
}
