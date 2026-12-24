// Which model a conversation was last answered by, read from the end of its transcript.
import { open } from "node:fs/promises";

const TAIL_BYTES = 512 * 1024;

/** The model id of the last answer of the main conversation; null when there is none in the last part of the file. */
export async function savedModel(file) {
  const handle = await open(file, "r").catch(() => null);
  if (!handle) return null;
  try {
    const { size } = await handle.stat();
    const buffer = Buffer.alloc(Math.min(size, TAIL_BYTES));
    await handle.read(buffer, 0, buffer.length, size - buffer.length);
    for (const line of buffer.toString("utf8").split("\n").reverse()) {
      if (!line.includes('"assistant"')) continue;
      let entry;
      try { entry = JSON.parse(line); } catch { continue; } // the first line may be cut
      if (entry.type === "assistant" && !entry.isSidechain && /^claude-/.test(entry.message?.model || "")) return entry.message.model;
    }
    return null;
  } finally {
    await handle.close();
  }
}
