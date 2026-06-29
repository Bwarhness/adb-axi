import { type DeviceContext } from "../lib/adb.js";
export declare const INSTALL_HELP = "usage: adb-axi install [-s <serial>] <apk-path>\nInstall an APK on the selected device.\nflags:\n  -r, --reinstall  reinstall existing app\nexamples:\n  adb-axi install app.apk\n  adb-axi install -r build/app.apk\n";
export declare function installCommand(args: string[], ctx: DeviceContext): Promise<string>;
