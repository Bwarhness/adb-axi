import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { runAdb, type DeviceContext } from "../lib/adb.js";

export const INSTALL_HELP = `usage: adb-axi install [-s <serial>] <apk-path>
Install an APK on the selected device.
flags:
  -r, --reinstall  reinstall existing app
examples:
  adb-axi install app.apk
  adb-axi install -r build/app.apk
`;

export async function installCommand(
  args: string[],
  ctx: DeviceContext,
): Promise<string> {
  const { path, reinstall } = parseInstallArgs(args);

  if (!path) {
    return `error: install requires an apk path
help: Run \`adb-axi install <apk-path>\``;
  }

  const fullPath = resolve(path);
  if (!existsSync(fullPath)) {
    return `error: apk not found: ${path}
help: Provide a valid path to an .apk file.`;
  }

  const adbArgs = ["install"];
  if (reinstall) adbArgs.push("-r");
  adbArgs.push(fullPath);

  const result = await runAdb(ctx, adbArgs, { timeout: 120000 });
  const output = result.stdout.trim();

  if (output.includes("Success")) {
    return `install: success${reinstall ? " (reinstall)" : ""}
help:
  Run \`adb-axi shell -s ${ctx.serial} pm list packages\` to verify
  Run \`adb-axi shell -s ${ctx.serial} am start -n <package>/.<activity>\` to launch`;
  }

  return `install: failed
${output}`;
}

function parseInstallArgs(args: string[]): { path?: string; reinstall: boolean } {
  let path: string | undefined;
  let reinstall = false;

  for (const arg of args) {
    if (arg === "-r" || arg === "--reinstall") {
      reinstall = true;
      continue;
    }
    if (!arg.startsWith("-")) {
      path = arg;
    }
  }

  return { path, reinstall };
}
