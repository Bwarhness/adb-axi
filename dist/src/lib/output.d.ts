export declare function collapseHomeDirectory(path: string, homeDir?: string): string;
export declare function homeHeaderOutput(options: {
    description: string;
    execPath?: string;
    homeDir?: string;
}): Record<string, unknown>;
export declare function renderOutput(output: Record<string, unknown>): string;
export declare function renderError(message: string, code: string, suggestions?: string[]): string;
