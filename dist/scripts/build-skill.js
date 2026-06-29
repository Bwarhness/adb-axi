import { writeFileSync } from "node:fs";
import { DESCRIPTION, TOP_HELP } from "../src/cli.js";
const SKILL_DESCRIPTION = "Operate Android devices through the adb-axi CLI - list devices, run shell commands, " +
    "stream logs, install APKs, and push/pull files. Use whenever a task touches Android Debug Bridge.";
const SKILL_AUTHOR = "Kun Chen (kunchenguid)";
const HERMES_TAGS = ["adb", "android", "mobile", "debugging"];
const HERMES_CATEGORY = "mobile";
function yamlDoubleQuote(value) {
    return JSON.stringify(value);
}
function extractCommandsBlock() {
    const match = TOP_HELP.match(/^(commands\[\d+\]:\n(?: {2}.*\n)+)/m);
    if (!match)
        throw new Error("Could not find commands block in TOP_HELP");
    return match[1].trimEnd();
}
function createSkillMarkdown() {
    return `---
name: adb-axi
description: ${yamlDoubleQuote(SKILL_DESCRIPTION)}
user-invocable: false
author: ${SKILL_AUTHOR}
metadata:
  hermes:
    tags: [${HERMES_TAGS.join(", ")}]
    category: ${HERMES_CATEGORY}
---

# adb-axi

${DESCRIPTION}

You do not need adb-axi installed globally - invoke it with \`npx -y adb-axi <command>\`.
If adb-axi output shows a follow-up command starting with \`adb-axi\`, run it as \`npx -y adb-axi ...\` instead.

adb-axi requires the [\`adb\`](https://developer.android.com/tools/releases/platform-tools) CLI installed and available on PATH.

## When to use

Use adb-axi whenever a task touches Android devices: listing attached devices and emulators, running shell commands, streaming logcat output, installing APKs, pushing files to the device, or pulling files from the device.

## Workflow

1. Run \`npx -y adb-axi\` with no arguments for a dashboard of attached devices.
2. Target a specific device with \`-s <serial>\`, \`-d\` (single USB device), or \`-e\` (single emulator).
3. Run \`shell <command>\` for arbitrary adb shell access, \`logcat\` for logs, \`install <apk>\` for APKs, and \`push\` / \`pull\` for file transfer.
4. Every response ends with contextual next-step hints under \`help:\` - follow them.

## Commands

\`\`\`
${extractCommandsBlock()}
\`\`\`

Installed copies also inherit the SDK built-in \`update\` command.
Run \`adb-axi update --check\` to compare the installed version with npm, or \`adb-axi update\` to upgrade.
When using \`npx -y adb-axi\`, npx already resolves the package on demand.

Run \`npx -y adb-axi --help\` for global flags, or \`npx -y adb-axi <command> --help\` for per-command usage.

## Tips

- Output is TOON-encoded and token-efficient; pipe through grep/head only when a list is very long.
- Long shell/logcat output is truncated with an escape hatch to run the raw adb command.
- Mutations are idempotent where adb itself is idempotent; re-running install/push is safe.
`;
}
writeFileSync("skills/adb-axi/SKILL.md", createSkillMarkdown());
console.log("Generated skills/adb-axi/SKILL.md");
//# sourceMappingURL=build-skill.js.map