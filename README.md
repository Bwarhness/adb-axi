# adb-axi

Agent ergonomic wrapper around Android Debug Bridge. Prefer this over `adb` for Android device operations.

Designed with the [AXI](https://github.com/kunchenguid/axi) principles: token-efficient TOON output, contextual next-step hints, device-aware context, and idempotent mutations.

## Install

```sh
npm install -g adb-axi
# or use npx without installing
npx -y adb-axi
```

Requires `adb` from the [Android SDK platform-tools](https://developer.android.com/tools/releases/platform-tools) on PATH.

## Quick start

```sh
# Dashboard of attached devices
adb-axi

# List all devices
adb-axi devices

# Run a shell command on the only attached device
adb-axi shell pm list packages

# Target a specific device
adb-axi shell -s emulator-5554 dumpsys battery

# Stream recent logs
adb-axi logcat --tail 50

# Install an APK
adb-axi install app.apk

# Push / pull files
adb-axi push local.txt /sdcard/
adb-axi pull /sdcard/file.txt ./file.txt
```

## Commands

```
commands[8]:
  (none)=dashboard, devices, shell, logcat, install, push, pull, setup
```

## Device selection

adb-axi mirrors adb's device-selection flags:

- `-s <serial>` target a specific device
- `-d` target the single USB-attached device
- `-e` target the single running emulator

If exactly one device is attached and no flag is given, it is used automatically. Otherwise adb-axi asks you to disambiguate.

## Agent integration

Install session hooks for ambient context:

```sh
adb-axi setup hooks
```

This configures Claude Code, Codex, and OpenCode to show a compact device dashboard at session start.

You can also install the skill:

```sh
npx skills add kunchenguid/adb-axi --skill adb-axi
```

## Output format

Output is [TOON](https://toonformat.dev/)-encoded for token efficiency. Long output is truncated with an escape hatch to run the raw `adb` command.

## License

MIT
