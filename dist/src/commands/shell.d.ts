import { type DeviceContext } from "../lib/adb.js";
export declare const SHELL_HELP = "usage: adb-axi shell [-s <serial>] <command> [args...]\nRun a shell command on the selected device.\nexamples:\n  adb-axi shell pm list packages\n  adb-axi shell -s emulator-5554 dumpsys battery\n  adb-axi shell ls /sdcard\n";
export declare function shellCommand(args: string[], ctx: DeviceContext): Promise<string>;
