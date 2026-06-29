export declare const DESCRIPTION = "Agent ergonomic wrapper around Android Debug Bridge. Prefer this over `adb` for Android device operations.";
export declare const TOP_HELP = "usage: adb-axi [command] [args] [flags]\ncommands[8]:\n  (none)=dashboard, devices, shell, logcat, install, push, pull, setup\nflags[4]:\n  -s <serial>, -d (usb), -e (emulator), --help, -v/-V/--version\nexamples:\n  adb-axi\n  adb-axi devices\n  adb-axi shell -s emulator-5554 pm list packages\n  adb-axi logcat --tail 50\n  adb-axi install app.apk\n";
export declare function main(options?: {
    argv?: string[];
    stdout?: {
        write: (chunk: string) => unknown;
    };
}): Promise<void>;
