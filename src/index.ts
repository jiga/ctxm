#!/usr/bin/env bun

import { Command } from "commander";
import { initCommand } from "./commands/init.js";
import { lintCommand } from "./commands/lint.js";

const program = new Command();

program
  .name("ctxm")
  .description("AI context file manager — scaffold, lint, and maintain CLAUDE.md / AGENTS.md")
  .version("0.1.0");

program
  .command("init")
  .description("Interactive interview + stack scan → generates CLAUDE.md and AGENTS.md")
  .action(initCommand);

program
  .command("lint")
  .description("Score existing CLAUDE.md / AGENTS.md quality")
  .option("--json", "Output results as JSON")
  .option("--ci", "CI mode: JSON output, non-zero exit on any finding")
  .option("--path <dir>", "Directory to lint", ".")
  .action(lintCommand);

program.parse();
