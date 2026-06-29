import type { DeviceContext } from "../context.js";
export type { DeviceContext };
export interface AdbResult {
    stdout: string;
    stderr: string;
    exitCode: number;
}
export interface AdbOptions {
    timeout?: number;
    cwd?: string;
}
export declare class AdbError extends Error {
    readonly code: string;
    readonly suggestions: string[];
    constructor(message: string, code: string, suggestions?: string[]);
}
export declare function runAdb(ctx: DeviceContext | undefined, args: string[], options?: AdbOptions): Promise<AdbResult>;
export declare function requireAdb(): Promise<void>;
