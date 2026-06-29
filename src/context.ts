import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export interface DeviceContext {
  /** Serial number passed to adb -s. */
  serial: string;
  /** Optional product/model from adb devices -l. */
  model?: string;
  /** Optional device product name. */
  product?: string;
  /** Transport: usb, product, model, device. */
  transport?: string;
  /** How the context was selected. */
  source: "flag" | "only" | "default";
}

export interface DeviceInfo {
  serial: string;
  state: string;
  product?: string;
  model?: string;
  device?: string;
  transport?: string;
}

export interface ParsedDeviceArgs {
  serialFlag: string | undefined;
  strippedArgs: string[];
  /** True if -e (emulator) was requested. */
  emulator: boolean;
  /** True if -d (usb device) was requested. */
  usb: boolean;
}

/**
 * Parse adb device-selection flags from a command's args.
 * adb supports -s <serial>, -d (usb), -e (emulator). We mirror those exactly.
 */
export function parseDeviceArgs(args: string[]): ParsedDeviceArgs {
  const stripped: string[] = [];
  let serialFlag: string | undefined;
  let emulator = false;
  let usb = false;

  for (let index = 0; index < args.length; index++) {
    const arg = args[index];

    if (arg === "-s" && index + 1 < args.length) {
      serialFlag = args[index + 1];
      index++;
      continue;
    }

    if (arg.startsWith("-s=") && arg.length > 3) {
      serialFlag = arg.slice(3);
      continue;
    }

    if (arg === "-d") {
      usb = true;
      continue;
    }

    if (arg === "-e") {
      emulator = true;
      continue;
    }

    stripped.push(arg);
  }

  return { serialFlag, strippedArgs: stripped, emulator, usb };
}

/**
 * List adb devices with metadata. Returns an empty array when adb is not on PATH
 * or when no devices are attached.
 */
export async function listDevices(): Promise<DeviceInfo[]> {
  try {
    const { stdout } = await execFileAsync("adb", ["devices", "-l"], {
      timeout: 10000,
    });
    return parseDevicesOutput(stdout);
  } catch {
    return [];
  }
}

export function parseDevicesOutput(output: string): DeviceInfo[] {
  const lines = output.trim().split("\n");
  const devices: DeviceInfo[] = [];

  for (const line of lines) {
    if (line.startsWith("List of devices") || line.trim() === "") continue;
    const parts = line.trim().split(/\s+/);
    const serial = parts[0];
    const state = parts[1] ?? "unknown";
    const info: DeviceInfo = { serial, state };

    for (let i = 2; i < parts.length; i++) {
      const [key, value] = parts[i].split(":");
      if (!value) continue;
      if (key === "product") info.product = value;
      if (key === "model") info.model = value;
      if (key === "device") info.device = value;
      if (key === "transport") info.transport = value;
    }

    devices.push(info);
  }

  return devices;
}

/**
 * Resolve which device a command should target.
 *
 * Rules:
 * - If -s <serial> is provided, use it (error if not found).
 * - If -d is provided, use the single usb-attached device (error if not exactly one).
 * - If -e is provided, use the single emulator (error if not exactly one).
 * - If exactly one device is attached and no flag is given, use it.
 * - Otherwise require explicit selection.
 */
export async function resolveDevice(
  args: string[],
): Promise<DeviceContext | undefined> {
  const { serialFlag, strippedArgs, emulator, usb } = parseDeviceArgs(args);
  const devices = await listDevices();
  const online = devices.filter((d) => d.state === "device");

  // If the command is not device-scoped (e.g. setup, version), allow no context.
  // Callers decide whether context is required.
  if (!serialFlag && !emulator && !usb && online.length === 0) {
    return undefined;
  }

  if (serialFlag) {
    const match = online.find((d) => d.serial === serialFlag);
    if (!match) {
      throw new Error(
        `device ${serialFlag} not found or offline. Run 'adb-axi devices' to list devices.`,
      );
    }
    return {
      serial: match.serial,
      model: match.model,
      product: match.product,
      transport: match.transport,
      source: "flag",
    };
  }

  if (usb) {
    const usbDevices = online.filter((d) => d.transport === "usb");
    if (usbDevices.length === 0) {
      throw new Error(
        "no usb device attached. Run 'adb-axi devices' to list devices.",
      );
    }
    if (usbDevices.length > 1) {
      throw new Error(
        "multiple usb devices attached; use -s <serial> to choose one.",
      );
    }
    const match = usbDevices[0];
    return {
      serial: match.serial,
      model: match.model,
      product: match.product,
      transport: match.transport,
      source: "flag",
    };
  }

  if (emulator) {
    const emulators = online.filter((d) =>
      /^(emulator|tcp:\d+)/.test(d.serial),
    );
    if (emulators.length === 0) {
      throw new Error(
        "no emulator running. Run 'adb-axi devices' to list devices.",
      );
    }
    if (emulators.length > 1) {
      throw new Error(
        "multiple emulators running; use -s <serial> to choose one.",
      );
    }
    const match = emulators[0];
    return {
      serial: match.serial,
      model: match.model,
      product: match.product,
      transport: match.transport,
      source: "flag",
    };
  }

  if (online.length === 1) {
    const match = online[0];
    return {
      serial: match.serial,
      model: match.model,
      product: match.product,
      transport: match.transport,
      source: "only",
    };
  }

  throw new Error(
    "multiple devices attached; use -s <serial>, -d, or -e to choose one. Run 'adb-axi devices' to list devices.",
  );
}

export function deviceFlag(ctx: DeviceContext | undefined): string[] {
  if (!ctx) return [];
  return ["-s", ctx.serial];
}

export function deviceHint(ctx: DeviceContext | undefined): string {
  if (!ctx) return "";
  const label = ctx.model ?? ctx.serial;
  return ` (device: ${label})`;
}
