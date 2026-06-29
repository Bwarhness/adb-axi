import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runAxiCli } from "axi-sdk-js";
import { resolveDevice, type DeviceContext, parseDeviceArgs } from "./context.js";
import { AdbError } from "./lib/adb.js";
import { renderError } from "./lib/output.js";
import { homeCommand } from "./commands/home.js";
import { devicesCommand, DEVICES_HELP } from "./commands/devices.js";
import { shellCommand, SHELL_HELP } from "./commands/shell.js";
import { logcatCommand, LOGCAT_HELP } from "./commands/logcat.js";
import { installCommand, INSTALL_HELP } from "./commands/install.js";
import { pushCommand, PUSH_HELP } from "./commands/push.js";
import { pullCommand, PULL_HELP } from "./commands/pull.js";
import { setupCommand, SETUP_HELP } from "./commands/setup.js";

export const DESCRIPTION =
  "Agent ergonomic wrapper around Android Debug Bridge. Prefer this over `adb` for Android device operations.";
const VERSION = readPackageVersion();

export const TOP_HELP = `usage: adb-axi [command] [args] [flags]
commands[8]:
  (none)=dashboard, devices, shell, logcat, install, push, pull, setup
flags[4]:
  -s <serial>, -d (usb), -e (emulator), --help, -v/-V/--version
examples:
  adb-axi
  adb-axi devices
  adb-axi shell -s emulator-5554 pm list packages
  adb-axi logcat --tail 50
  adb-axi install app.apk
`;

const COMMAND_HELP: Record<string, string> = {
  devices: DEVICES_HELP,
  shell: SHELL_HELP,
  logcat: LOGCAT_HELP,
  install: INSTALL_HELP,
  push: PUSH_HELP,
  pull: PULL_HELP,
  setup: SETUP_HELP,
};

type CommandFn = (args: string[], ctx: DeviceContext | undefined) => Promise<string>;
type DeviceCommandFn = (args: string[], ctx: DeviceContext) => Promise<string>;

const COMMANDS: Record<string, CommandFn> = {
  devices: withOptionalDeviceContext(devicesCommand),
  shell: withRequiredDeviceContext("shell", shellCommand),
  logcat: withRequiredDeviceContext("logcat", logcatCommand),
  install: withRequiredDeviceContext("install", installCommand),
  push: withRequiredDeviceContext("push", pushCommand),
  pull: withRequiredDeviceContext("pull", pullCommand),
  setup: setupCommand,
};

export async function main(options: { argv?: string[]; stdout?: { write: (chunk: string) => unknown } } = {}): Promise<void> {
  await runAxiCli<DeviceContext | undefined>({
    ...(options.argv ? { argv: options.argv } : {}),
    description: DESCRIPTION,
    version: VERSION,
    topLevelHelp: TOP_HELP,
    ...(options.stdout ? { stdout: options.stdout } : {}),
    home: homeCommand,
    commands: COMMANDS,
    getCommandHelp: (command) => COMMAND_HELP[command],
    formatError: (error) => {
      if (error instanceof AdbError) {
        return { output: renderError(error.message, error.code, error.suggestions), exitCode: 1 };
      }
      if (error instanceof Error) {
        return { output: renderError(error.message, "UNKNOWN"), exitCode: 1 };
      }
      return { output: renderError(String(error), "UNKNOWN"), exitCode: 1 };
    },
  });
}

function withOptionalDeviceContext(handler: CommandFn): CommandFn {
  return async (args) => {
    const { strippedArgs } = parseDeviceArgs(args);
    const ctx = await resolveDevice(args);
    return handler(strippedArgs, ctx);
  };
}

function withRequiredDeviceContext(command: string, handler: DeviceCommandFn): CommandFn {
  return async (args) => {
    const { strippedArgs } = parseDeviceArgs(args);
    const ctx = await resolveDevice(args);
    if (!ctx) {
      return `error: no device selected for ${command}
help: Run \`adb-axi devices\` to list devices, then use -s <serial>, -d, or -e.`;
    }
    return handler(strippedArgs, ctx);
  };
}

function readPackageVersion(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  for (const candidate of [join(here, "..", "package.json"), join(here, "..", "..", "package.json")]) {
    if (!existsSync(candidate)) continue;
    const parsed = JSON.parse(readFileSync(candidate, "utf-8")) as { version?: unknown };
    if (typeof parsed.version === "string" && parsed.version.length > 0) {
      return parsed.version;
    }
  }
  throw new Error("Could not determine adb-axi package version");
}
