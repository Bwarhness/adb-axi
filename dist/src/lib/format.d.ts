export interface TruncationResult {
    text: string;
    truncated: boolean;
    totalLength: number;
}
export declare function truncateText(text: string, limit?: number): TruncationResult;
