import { type DeviceContext } from "../lib/adb.js";
export declare const LOGCAT_HELP = "usage: adb-axi logcat [-s <serial>] [--tail <n>] [--filter <expr>]\nView device logcat output.\nflags:\n  --tail <n>     show last n lines (default: 100)\n  --filter <tag> optional substring filter\nexamples:\n  adb-axi logcat\n  adb-axi logcat --tail 20 --filter AndroidRuntime\n";
export declare function logcatCommand(args: string[], ctx: DeviceContext): Promise<string>;
