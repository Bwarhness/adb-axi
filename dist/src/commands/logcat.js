import { runAdb } from "../lib/adb.js";
import { truncateText } from "../lib/format.js";
export const LOGCAT_HELP = `usage: adb-axi logcat [-s <serial>] [--tail <n>] [--filter <expr>]
View device logcat output.
flags:
  --tail <n>     show last n lines (default: 100)
  --filter <tag> optional substring filter
examples:
  adb-axi logcat
  adb-axi logcat --tail 20 --filter AndroidRuntime
`;
export async function logcatCommand(args, ctx) {
    const { tail, filter, stripped } = parseLogcatArgs(args);
    const adbArgs = ["logcat", "-d", "-t", String(tail)];
    const result = await runAdb(ctx, adbArgs, { timeout: 60000 });
    let lines = result.stdout.trim().split("\n");
    if (filter) {
        lines = lines.filter((line) => line.toLowerCase().includes(filter.toLowerCase()));
    }
    if (lines.length === 0) {
        return `logcat: 0 lines matched`;
    }
    const text = lines.join("\n");
    const { text: truncated, truncated: isTruncated, totalLength } = truncateText(text, 8000);
    const output = [
        `logcat: ${lines.length} lines`,
        truncated,
    ];
    if (isTruncated) {
        output.push(`help: Run \`adb -s ${ctx.serial} logcat -d -t ${tail}${filter ? ` | grep -i ${filter}` : ""}\` for full output (${totalLength} chars)`);
    }
    return output.join("\n");
}
function parseLogcatArgs(args) {
    let tail = 100;
    let filter;
    const stripped = [];
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        if (arg === "--tail" && i + 1 < args.length) {
            const value = Number.parseInt(args[i + 1], 10);
            if (!Number.isNaN(value) && value > 0)
                tail = value;
            i++;
            continue;
        }
        if (arg.startsWith("--tail=") && arg.length > 7) {
            const value = Number.parseInt(arg.slice(7), 10);
            if (!Number.isNaN(value) && value > 0)
                tail = value;
            continue;
        }
        if (arg === "--filter" && i + 1 < args.length) {
            filter = args[i + 1];
            i++;
            continue;
        }
        if (arg.startsWith("--filter=") && arg.length > 9) {
            filter = arg.slice(9);
            continue;
        }
        stripped.push(arg);
    }
    return { tail, filter, stripped };
}
//# sourceMappingURL=logcat.js.map