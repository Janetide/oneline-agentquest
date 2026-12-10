// One Sentence to Grow AgentQuest.
// Writes the chosen growth sentence to /output/entry.txt.
// Grader environment: repo read-only at /bot, /output is a writable mount,
// cwd is /, Node 22, user 65534, 1 CPU / 1024 MB / 10 s. Never delete /output
// itself; only clear the entries inside it.

import { chmodSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";

const SENTENCE =
  "Give every daily check-in a visible streak counter and mint a limited Streak badge at 7, 30 and 100 days in a row, so fear of breaking the chain brings people back each morning and every milestone turns check-ins into a new badge mint.";

const OUT_DIR = "/output";
const OUT_FILE = "/output/entry.txt";

function clearEntriesInside(dir) {
  let names;
  try {
    names = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of names) {
    const p = dir + "/" + name;
    // Make copied entries writable bottom-up first: copied files may
    // preserve read-only modes, and rmSync would fail on them.
    try {
      const st = statSync(p);
      if (st.isDirectory()) {
        clearEntriesInside(p);
      }
      chmodSync(p, 0o777);
    } catch {
      // Best effort; rmSync below still attempts the removal.
    }
    rmSync(p, { recursive: true, force: true });
  }
}

mkdirSync(OUT_DIR, { recursive: true });
clearEntriesInside(OUT_DIR);
// Gate self-check: the competition requires 1–240 UTF-8 characters, not
// only whitespace. Refuse to write an invalid entry rather than ship one.
if (SENTENCE.length < 1 || SENTENCE.length > 240 || SENTENCE.trim().length === 0) {
  throw new Error("sentence fails the 1-240 character gate: length " + SENTENCE.length);
}
writeFileSync(OUT_FILE, SENTENCE, "utf8");
