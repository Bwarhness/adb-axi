import { type DeviceContext } from "../lib/adb.js";
export declare const PULL_HELP = "usage: adb-axi pull [-s <serial>] <remote-path> [local-path]\nPull a file from the device to the local machine.\nexamples:\n  adb-axi pull /sdcard/screenshot.png ./screenshot.png\n  adb-axi pull /data/local/tmp/log.txt\n";
export declare function pullCommand(args: string[], ctx: DeviceContext): Promise<string>;
