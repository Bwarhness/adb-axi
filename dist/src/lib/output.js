import { homedir } from "node:os";
import { encode } from "@toon-format/toon";
export function collapseHomeDirectory(path, homeDir = homedir()) {
    if (!path.startsWith(homeDir))
        return path;
    return `~${path.slice(homeDir.length)}`;
}
export function homeHeaderOutput(options) {
    return {
        bin: collapseHomeDirectory(options.execPath ?? process.argv[1] ?? "", options.homeDir),
        description: options.description,
    };
}
export function renderOutput(output) {
    return encode(output);
}
export function renderError(message, code, suggestions = []) {
    const obj = { error: message, code };
    if (suggestions.length > 0)
        obj.help = suggestions;
    return renderOutput(obj);
}
//# sourceMappingURL=output.js.map