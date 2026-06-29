import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { DeviceContext } from "../context.js";

export type { DeviceContext };

const execFileAsync = promisify(execFile);

export interface AdbResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

export interface AdbOptions {
  timeout?: number;
  cwd?: string;
}

export class AdbError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly suggestions: string[] = [],
  ) {
    super(message);
  }
}

function buildAdbArgs(ctx: DeviceContext | undefined, args: string[]): string[] {
  if (!ctx) return args;
  return ["-s", ctx.serial, ...args];
}

function formatAdbCommand(ctx: DeviceContext | undefined, args: string[]): string {
  const fullArgs = buildAdbArgs(ctx, args);
  return `adb ${fullArgs.join(" ")}`;
}

export async function runAdb(
  ctx: DeviceContext | undefined,
  args: string[],
  options: AdbOptions = {},
): Promise<AdbResult> {
  const fullArgs = buildAdbArgs(ctx, args);
  try {
    const { stdout, stderr } = await execFileAsync("adb", fullArgs, {
      timeout: options.timeout ?? 30000,
      cwd: options.cwd,
    });
    return { stdout, stderr, exitCode: 0 };
  } catch (error) {
    if (error instanceof Error && "code" in error) {
      if (error.code === "ENOENT") {
        throw new AdbError(
          "adb not found on PATH. Install Android SDK platform-tools and ensure adb is available.",
          "ADB_NOT_FOUND",
          ["Run 'adb version' to verify installation."],
        );
      }
      const execError = error as {
        stdout?: string;
        stderr?: string;
        code?: number;
      };
      throw new AdbError(
        execError.stderr?.trim() || `adb exited with code ${execError.code ?? 1}`,
        "ADB_FAILED",
        [`Run \`${formatAdbCommand(ctx, args)}\` to see raw output.`],
      );
    }
    throw error;
  }
}

export async function requireAdb(): Promise<void> {
  try {
    await execFileAsync("adb", ["version"], { timeout: 5000 });
  } catch {
    throw new AdbError(
      "adb not found on PATH. Install Android SDK platform-tools and ensure adb is available.",
      "ADB_NOT_FOUND",
      ["Run 'adb version' to verify installation."],
    );
  }
}
