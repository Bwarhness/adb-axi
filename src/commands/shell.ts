import { runAdb, type DeviceContext } from "../lib/adb.js";
import { truncateText } from "../lib/format.js";

export const SHELL_HELP = `usage: adb-axi shell [-s <serial>] <command> [args...]
Run a shell command on the selected device.
examples:
  adb-axi shell pm list packages
  adb-axi shell -s emulator-5554 dumpsys battery
  adb-axi shell ls /sdcard
`;

export async function shellCommand(
  args: string[],
  ctx: DeviceContext,
): Promise<string> {
  if (args.length === 0) {
    return `error: shell requires a command
help: Run \`adb-axi shell <command> [args...]\``;
  }

  const result = await runAdb(ctx, ["shell", ...args]);
  const trimmed = result.stdout.trim();
  if (trimmed.length === 0) {
    return `shell: ok (no output)`;
  }

  const { text, truncated, totalLength } = truncateText(trimmed, 8000);
  const output = [
    `shell[${ctx.model ?? ctx.serial}]:`,
    text,
  ];

  if (truncated) {
    output.push(
      `help: Run \`adb ${ctx.serial ? `-s ${ctx.serial} ` : ""}shell ${args.join(" ")}\` for full output (${totalLength} chars)`,
    );
  }

  return output.join("\n");
}
