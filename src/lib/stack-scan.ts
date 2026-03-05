import { existsSync, readFileSync } from "fs";
import { join } from "path";

export interface StackInfo {
  languages: string[];
  frameworks: string[];
  dependencies: string[];
  devDependencies: string[];
  isMonorepo: boolean;
  monorepoTool?: string;
  existingContextFiles: string[];
}

const CONTEXT_FILES = ["CLAUDE.md", "AGENTS.md", ".cursorrules", ".cursor/rules"];

const MANIFEST_FILES: Record<string, { lang: string; parse: (content: string) => { deps: string[]; devDeps: string[]; frameworks: string[] } }> = {
  "package.json": {
    lang: "TypeScript/JavaScript",
    parse: (content: string) => {
      try {
        const pkg = JSON.parse(content);
        const deps = Object.keys(pkg.dependencies || {});
        const devDeps = Object.keys(pkg.devDependencies || {});
        const all = [...deps, ...devDeps];
        const frameworks: string[] = [];
        if (all.includes("react")) frameworks.push("React");
        if (all.includes("next")) frameworks.push("Next.js");
        if (all.includes("vue")) frameworks.push("Vue");
        if (all.includes("svelte")) frameworks.push("Svelte");
        if (all.includes("express")) frameworks.push("Express");
        if (all.includes("fastify")) frameworks.push("Fastify");
        if (all.includes("hono")) frameworks.push("Hono");
        if (all.includes("commander")) frameworks.push("Commander.js");
        return { deps, devDeps, frameworks };
      } catch {
        return { deps: [], devDeps: [], frameworks: [] };
      }
    },
  },
  "go.mod": {
    lang: "Go",
    parse: (content: string) => {
      const deps = content
        .split("\n")
        .filter((l) => l.startsWith("\t") && !l.includes("//"))
        .map((l) => l.trim().split(" ")[0]);
      const frameworks: string[] = [];
      if (deps.some((d) => d.includes("gin-gonic"))) frameworks.push("Gin");
      if (deps.some((d) => d.includes("echo"))) frameworks.push("Echo");
      if (deps.some((d) => d.includes("fiber"))) frameworks.push("Fiber");
      return { deps, devDeps: [], frameworks };
    },
  },
  "Cargo.toml": {
    lang: "Rust",
    parse: (content: string) => {
      const deps = content
        .split("\n")
        .filter((l) => l.match(/^\w+\s*=/))
        .map((l) => l.split("=")[0].trim());
      return { deps, devDeps: [], frameworks: [] };
    },
  },
  "pyproject.toml": {
    lang: "Python",
    parse: (content: string) => {
      const deps: string[] = [];
      const frameworks: string[] = [];
      const depSection = content.match(/\[project\][\s\S]*?dependencies\s*=\s*\[([\s\S]*?)\]/);
      if (depSection) {
        deps.push(
          ...depSection[1]
            .split("\n")
            .map((l) => l.replace(/[",]/g, "").trim())
            .filter(Boolean)
        );
      }
      if (deps.some((d) => d.startsWith("flask"))) frameworks.push("Flask");
      if (deps.some((d) => d.startsWith("fastapi"))) frameworks.push("FastAPI");
      if (deps.some((d) => d.startsWith("django"))) frameworks.push("Django");
      return { deps, devDeps: [], frameworks };
    },
  },
  "requirements.txt": {
    lang: "Python",
    parse: (content: string) => {
      const deps = content
        .split("\n")
        .map((l) => l.split("==")[0].split(">=")[0].split("~=")[0].trim())
        .filter((l) => l && !l.startsWith("#"));
      const frameworks: string[] = [];
      if (deps.includes("flask") || deps.includes("Flask")) frameworks.push("Flask");
      if (deps.includes("fastapi")) frameworks.push("FastAPI");
      if (deps.includes("django") || deps.includes("Django")) frameworks.push("Django");
      return { deps, devDeps: [], frameworks };
    },
  },
};

function detectMonorepo(dir: string): { isMonorepo: boolean; tool?: string } {
  // Check package.json workspaces
  const pkgPath = join(dir, "package.json");
  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, "utf-8"));
      if (pkg.workspaces) return { isMonorepo: true, tool: "npm/yarn workspaces" };
    } catch {}
  }

  // Check pnpm-workspace.yaml
  if (existsSync(join(dir, "pnpm-workspace.yaml"))) {
    return { isMonorepo: true, tool: "pnpm workspaces" };
  }

  // Check lerna.json
  if (existsSync(join(dir, "lerna.json"))) {
    return { isMonorepo: true, tool: "Lerna" };
  }

  // Check turborepo
  if (existsSync(join(dir, "turbo.json"))) {
    return { isMonorepo: true, tool: "Turborepo" };
  }

  return { isMonorepo: false };
}

export function scanStack(dir: string): StackInfo {
  const result: StackInfo = {
    languages: [],
    frameworks: [],
    dependencies: [],
    devDependencies: [],
    isMonorepo: false,
    existingContextFiles: [],
  };

  // Scan manifests
  for (const [filename, config] of Object.entries(MANIFEST_FILES)) {
    const filepath = join(dir, filename);
    if (existsSync(filepath)) {
      const content = readFileSync(filepath, "utf-8");
      if (!result.languages.includes(config.lang)) {
        result.languages.push(config.lang);
      }
      const parsed = config.parse(content);
      result.dependencies.push(...parsed.deps);
      result.devDependencies.push(...parsed.devDeps);
      result.frameworks.push(...parsed.frameworks);
    }
  }

  // Detect monorepo
  const mono = detectMonorepo(dir);
  result.isMonorepo = mono.isMonorepo;
  result.monorepoTool = mono.tool;

  // Check existing context files
  for (const file of CONTEXT_FILES) {
    if (existsSync(join(dir, file))) {
      result.existingContextFiles.push(file);
    }
  }

  return result;
}
