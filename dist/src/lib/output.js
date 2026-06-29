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
//# sourceMappingURL=output.js.map