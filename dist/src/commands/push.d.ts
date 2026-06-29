import { type DeviceContext } from "../lib/adb.js";
export declare const PUSH_HELP = "usage: adb-axi push [-s <serial>] <local-path> <remote-path>\nPush a file or directory to the device.\nexamples:\n  adb-axi push app.apk /sdcard/Download/\n  adb-axi push data.txt /sdcard/data.txt\n";
export declare function pushCommand(args: string[], ctx: DeviceContext): Promise<string>;
