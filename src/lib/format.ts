export interface TruncationResult {
  text: string;
  truncated: boolean;
  totalLength: number;
}

const MARKER_OVERHEAD = 50;

export function truncateText(text: string, limit = 8000): TruncationResult {
  const totalLength = text.length;
  if (totalLength <= limit) {
    return { text, truncated: false, totalLength };
  }

  if (totalLength <= limit + MARKER_OVERHEAD) {
    return { text, truncated: false, totalLength };
  }

  const headBudget = Math.floor(limit * 0.4);
  const tailBudget = limit - headBudget;
  const headCut = text.lastIndexOf("\n", headBudget);
  const head = headCut > 0 ? text.slice(0, headCut) : text.slice(0, headBudget);
  const tailStart = text.indexOf("\n", totalLength - tailBudget);
  const tail =
    tailStart > 0 && tailStart < totalLength
      ? text.slice(tailStart + 1)
      : text.slice(totalLength - tailBudget);
  const omitted = totalLength - head.length - tail.length;
  const result = `${head}\n\n... (${omitted} chars omitted, ${totalLength} total) ...\n\n${tail}`;
  return { text: result, truncated: true, totalLength };
}
