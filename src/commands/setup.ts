import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DESCRIPTION } from "../cli.js";
import { collapseHomeDirectory, homeHeaderOutput } from "../lib/output.js";

export const SETUP_HELP = `usage: adb-axi setup hooks
Install session-start hooks for Claude Code, Codex, and OpenCode.
`;

export async function setupCommand(args: string[]): Promise<string> {
  const subcommand = args[0];

  if (subcommand !== "hooks") {
    return `error: unknown setup subcommand: ${subcommand ?? "(none)"}
help: Run \`adb-axi setup hooks\``;
  }

  const results: string[] = [];
  results.push(installClaudeHook());
  results.push(installCodexHook());
  results.push(installOpenCodeHook());

  const header = homeHeaderOutput({ description: DESCRIPTION });
  return [
    `setup: installed hooks`,
    ...results,
    `help:
  Run \`adb-axi\` with no args to see the dashboard
  Run \`adb-axi setup hooks\` again to repair paths`,
  ].join("\n");
}

function installClaudeHook(): string {
  const home = process.env.HOME ?? process.env.USERPROFILE;
  if (!home) return "claude: skipped (no home directory)";
  const settingsDir = join(home, ".claude");
  const settingsPath = join(settingsDir, "settings.json");
  return writeHook(settingsPath, "claude");
}

function installCodexHook(): string {
  const home = process.env.HOME ?? process.env.USERPROFILE;
  if (!home) return "codex: skipped (no home directory)";
  const hooksDir = join(home, ".codex");
  const hooksPath = join(hooksDir, "hooks.json");
  return writeHook(hooksPath, "codex");
}

function installOpenCodeHook(): string {
  const home = process.env.HOME ?? process.env.USERPROFILE;
  if (!home) return "opencode: skipped (no home directory)";
  const pluginDir = join(home, ".config", "opencode", "plugins", "adb-axi");
  mkdirSync(pluginDir, { recursive: true });
  return `opencode: plugin stub at ${collapseHomeDirectory(pluginDir)} (manual install required)`;
}

function writeHook(path: string, agent: string): string {
  const dir = dirname(path);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  const hook = {
    hooks: {
      SessionStart: "npx -y adb-axi",
    },
  };

  if (existsSync(path)) {
    try {
      const existing = JSON.parse(readFileSync(path, "utf-8")) as Record<string, unknown>;
      Object.assign(existing, hook);
      writeFileSync(path, JSON.stringify(existing, null, 2));
      return `${agent}: updated ${collapseHomeDirectory(path)}`;
    } catch {
      return `${agent}: failed to update ${collapseHomeDirectory(path)}`;
    }
  }

  writeFileSync(path, JSON.stringify(hook, null, 2));
  return `${agent}: created ${collapseHomeDirectory(path)}`;
}


