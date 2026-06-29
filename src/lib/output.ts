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

export function renderError(message: string, code: string, suggestions: string[] = []): string {
  const obj: Record<string, unknown> = { error: message, code };
  if (suggestions.length > 0) obj.help = suggestions;
  return renderOutput(obj);
}
