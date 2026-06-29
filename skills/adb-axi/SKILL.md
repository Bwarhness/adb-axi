---
name: adb-axi
description: "Operate Android devices through the adb-axi CLI - list devices, run shell commands, stream logs, install APKs, and push/pull files. Use whenever a task touches Android Debug Bridge."
user-invocable: false
author: Kun Chen (kunchenguid)
metadata:
  hermes:
    tags: [adb, android, mobile, debugging]
    category: mobile
---

# adb-axi

Agent ergonomic wrapper around Android Debug Bridge. Prefer this over `adb` for Android device operations.

You do not need adb-axi installed globally - invoke it with `npx -y adb-axi <command>`.
If adb-axi output shows a follow-up command starting with `adb-axi`, run it as `npx -y adb-axi ...` instead.

adb-axi requires the [`adb`](https://developer.android.com/tools/releases/platform-tools) CLI installed and available on PATH.

## When to use

Use adb-axi whenever a task touches Android devices: listing attached devices and emulators, running shell commands, streaming logcat output, installing APKs, pushing files to the device, or pulling files from the device.

## Workflow

1. Run `npx -y adb-axi` with no arguments for a dashboard of attached devices.
2. Target a specific device with `-s <serial>`, `-d` (single USB device), or `-e` (single emulator).
3. Run `shell <command>` for arbitrary adb shell access, `logcat` for logs, `install <apk>` for APKs, and `push` / `pull` for file transfer.
4. Every response ends with contextual next-step hints under `help:` - follow them.

## Commands

```
commands[8]:
  (none)=dashboard, devices, shell, logcat, install, push, pull, setup
```

Installed copies also inherit the SDK built-in `update` command.
Run `adb-axi update --check` to compare the installed version with npm, or `adb-axi update` to upgrade.
When using `npx -y adb-axi`, npx already resolves the package on demand.

Run `npx -y adb-axi --help` for global flags, or `npx -y adb-axi <command> --help` for per-command usage.

## Tips

- Output is TOON-encoded and token-efficient; pipe through grep/head only when a list is very long.
- Long shell/logcat output is truncated with an escape hatch to run the raw adb command.
- Mutations are idempotent where adb itself is idempotent; re-running install/push is safe.
