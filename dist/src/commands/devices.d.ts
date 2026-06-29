import { type DeviceContext } from "../context.js";
export declare const DEVICES_HELP = "usage: adb-axi devices\nList all attached Android devices and emulators.\n";
export declare function devicesCommand(_args: string[], _ctx: DeviceContext | undefined): Promise<string>;
