import { homedir } from "node:os";
import { encode } from "@toon-format/toon";

export function collapseHomeDirectory(path: string, homeDir = homedir()): string {
  if (!path.startsWith(homeDir)) return path;
  return `~${path.slice(homeDir.length)}`;
}

export function homeHeaderOutput(options: {
  description: string;
  execPath?: string;
  homeDir?: string;
}): Record<string, unknown> {
  return {
    bin: collapseHomeDirectory(options.execPath ?? process.argv[1] ?? "", options.homeDir),
    description: options.description,
  };
}

export function renderOutput(output: Record<string, unknown>): string {
  return encode(output);
}
