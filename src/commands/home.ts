import { encode } from "@toon-format/toon";
import { DESCRIPTION } from "../cli.js";
import { listDevices, parseDeviceArgs, resolveDevice } from "../context.js";
import { homeHeaderOutput, renderOutput as renderToon } from "../lib/output.js";

export async function homeCommand(args: string[]): Promise<string> {
  parseDeviceArgs(args);
  const ctx = await resolveDevice(args).catch(() => undefined);
  const devices = await listDevices();
  const online = devices.filter((d) => d.state === "device");
  const offline = devices.filter((d) => d.state !== "device");

  const header = homeHeaderOutput({ description: DESCRIPTION });

  if (devices.length === 0) {
    return renderOutput(
      header,
      `devices: 0 attached`,
      `help[2]:
  Run \`adb-axi devices\` after connecting a device
  Run \`adb-axi setup hooks\` to install session hooks`,
    );
  }

  const rows = online.map((d) => ({
    serial: d.serial,
    state: d.state,
    model: d.model ?? "unknown",
  }));

  const blocks: Array<Record<string, unknown> | string> = [
    header,
    `devices: ${online.length} online${offline.length > 0 ? `, ${offline.length} offline` : ""}`,
  ];

  if (rows.length > 0) {
    blocks.push(encode({ devices: rows }));
  }

  const target = ctx ?? online[0];
  blocks.push(`help[3]:
  Run \`adb-axi shell${deviceHintForSerial(target)} ...\` to execute a command
  Run \`adb-axi logcat${deviceHintForSerial(target)}\` to view logs
  Run \`adb-axi devices\` for full device details`);

  return renderOutput(...blocks);
}

function deviceHintForSerial(device: { serial: string } | undefined): string {
  if (!device) return "";
  return ` -s ${device.serial}`;
}

function renderOutput(...parts: Array<Record<string, unknown> | string>): string {
  const strings = parts.map((p) => (typeof p === "string" ? p : renderToon(p)));
  return strings.filter(Boolean).join("\n");
}
