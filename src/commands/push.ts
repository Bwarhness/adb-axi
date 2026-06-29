import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { runAdb, type DeviceContext } from "../lib/adb.js";

export const PUSH_HELP = `usage: adb-axi push [-s <serial>] <local-path> <remote-path>
Push a file or directory to the device.
examples:
  adb-axi push app.apk /sdcard/Download/
  adb-axi push data.txt /sdcard/data.txt
`;

export async function pushCommand(
  args: string[],
  ctx: DeviceContext,
): Promise<string> {
  const { local, remote } = parsePushArgs(args);

  if (!local || !remote) {
    return `error: push requires <local-path> and <remote-path>
help: Run \`adb-axi push <local-path> <remote-path>\``;
  }

  const fullLocal = resolve(local);
  if (!existsSync(fullLocal)) {
    return `error: local path not found: ${local}`;
  }

  const result = await runAdb(ctx, ["push", fullLocal, remote], { timeout: 120000 });
  const output = result.stdout.trim();

  return `push: ${local} -> ${remote}
${output || "ok"}`;
}

function parsePushArgs(args: string[]): { local?: string; remote?: string } {
  const nonFlags = args.filter((a) => !a.startsWith("-"));
  return { local: nonFlags[0], remote: nonFlags[1] };
}
