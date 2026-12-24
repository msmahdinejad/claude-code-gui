// Which file an executable path stands for right now. Claude Code can be updated in place (npm, its own installer, a script):
// the path stays the same while processes started earlier keep running the old version.
import { realpathSync, statSync } from "node:fs";

/** A string that changes when the file behind `path` is replaced; null when there is no such file. */
export function executableStamp(path) {
  if (!path) return null;
  try {
    const file = realpathSync(path);
    const info = statSync(file);
    return [file, info.ino, info.size, info.mtimeMs].join("|");
  } catch {
    return null;
  }
}
