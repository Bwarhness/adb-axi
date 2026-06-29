import { encode } from "@toon-format/toon";
import { listDevices, type DeviceContext } from "../context.js";

export const DEVICES_HELP = `usage: adb-axi devices
List all attached Android devices and emulators.
`;

export async function devicesCommand(
  _args: string[],
  _ctx: DeviceContext | undefined,
): Promise<string> {
  const devices = await listDevices();

  if (devices.length === 0) {
    return `devices: 0 attached
help[2]:
  Connect a device via USB or start an emulator
  Run \`adb-axi setup hooks\` to install session hooks`;
  }

  const rows = devices.map((d) => ({
    serial: d.serial,
    state: d.state,
    model: d.model ?? "unknown",
    product: d.product ?? "unknown",
  }));

  return [
    `devices: ${devices.length} attached`,
    encode({ devices: rows }),
    `help[2]:
  Run \`adb-axi shell -s <serial> ...\` to run a command on a device
  Run \`adb-axi logcat -s <serial>\` to stream logs`,
  ].join("\n");
}
