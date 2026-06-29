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
export declare function parseDeviceArgs(args: string[]): ParsedDeviceArgs;
/**
 * List adb devices with metadata. Returns an empty array when adb is not on PATH
 * or when no devices are attached.
 */
export declare function listDevices(): Promise<DeviceInfo[]>;
export declare function parseDevicesOutput(output: string): DeviceInfo[];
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
export declare function resolveDevice(args: string[]): Promise<DeviceContext | undefined>;
export declare function deviceFlag(ctx: DeviceContext | undefined): string[];
export declare function deviceHint(ctx: DeviceContext | undefined): string;
