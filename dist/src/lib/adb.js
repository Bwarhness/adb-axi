import { execFile } from "node:child_process";
import { promisify } from "node:util";
const execFileAsync = promisify(execFile);
export class AdbError extends Error {
    code;
    suggestions;
    constructor(message, code, suggestions = []) {
        super(message);
        this.code = code;
        this.suggestions = suggestions;
    }
}
function buildAdbArgs(ctx, args) {
    if (!ctx)
        return args;
    return ["-s", ctx.serial, ...args];
}
function formatAdbCommand(ctx, args) {
    const fullArgs = buildAdbArgs(ctx, args);
    return `adb ${fullArgs.join(" ")}`;
}
export async function runAdb(ctx, args, options = {}) {
    const fullArgs = buildAdbArgs(ctx, args);
    try {
        const { stdout, stderr } = await execFileAsync("adb", fullArgs, {
            timeout: options.timeout ?? 30000,
            cwd: options.cwd,
        });
        return { stdout, stderr, exitCode: 0 };
    }
    catch (error) {
        if (error instanceof Error && "code" in error) {
            if (error.code === "ENOENT") {
                throw new AdbError("adb not found on PATH. Install Android SDK platform-tools and ensure adb is available.", "ADB_NOT_FOUND", ["Run 'adb version' to verify installation."]);
            }
            const execError = error;
            throw new AdbError(execError.stderr?.trim() || `adb exited with code ${execError.code ?? 1}`, "ADB_FAILED", [`Run \`${formatAdbCommand(ctx, args)}\` to see raw output.`]);
        }
        throw error;
    }
}
export async function requireAdb() {
    try {
        await execFileAsync("adb", ["version"], { timeout: 5000 });
    }
    catch {
        throw new AdbError("adb not found on PATH. Install Android SDK platform-tools and ensure adb is available.", "ADB_NOT_FOUND", ["Run 'adb version' to verify installation."]);
    }
}
//# sourceMappingURL=adb.js.map