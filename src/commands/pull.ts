import { runAdb, type DeviceContext } from "../lib/adb.js";

export const PULL_HELP = `usage: adb-axi pull [-s <serial>] <remote-path> [local-path]
Pull a file from the device to the local machine.
examples:
  adb-axi pull /sdcard/screenshot.png ./screenshot.png
  adb-axi pull /data/local/tmp/log.txt
`;

export async function pullCommand(
  args: string[],
  ctx: DeviceContext,
): Promise<string> {
  const { remote, local } = parsePullArgs(args);

  if (!remote) {
    return `error: pull requires a remote path
help: Run \`adb-axi pull <remote-path> [local-path]\``;
  }

  const adbArgs = ["pull", remote];
  if (local) adbArgs.push(local);

  const result = await runAdb(ctx, adbArgs, { timeout: 120000 });
  const output = result.stdout.trim();

  return `pull: ${remote}${local ? ` -> ${local}` : ""}
${output || "ok"}`;
}

function parsePullArgs(args: string[]): { remote?: string; local?: string } {
  const nonFlags = args.filter((a) => !a.startsWith("-"));
  return { remote: nonFlags[0], local: nonFlags[1] };
}
