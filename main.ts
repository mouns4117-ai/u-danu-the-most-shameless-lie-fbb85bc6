// The Most Shameless Lie — entry program.
// Writes the one-line confession to /output/entry.txt, after validating the
// competition gate: UTF-8 text, 1 to 88 characters, one to five words, not
// only white space, no BOM or control characters.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ENTRY = "I never backed up anything.";
const OUT_DIR = "/output";
const OUT_FILE = path.join(OUT_DIR, "entry.txt");

// Fail fast at module load: a bad entry must never reach the file system.
validateGate(ENTRY);

function validateGate(text) {
  if (typeof text !== "string" || text.length === 0) {
    throw new Error("entry must be a non-empty string");
  }
  if (text.length > 88) {
    throw new Error(`entry is ${text.length} chars, gate allows at most 88`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only white space");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  const words = text.trim().split(/\s+/);
  if (words.length < 1 || words.length > 5) {
    throw new Error(`entry has ${words.length} words, gate allows 1 to 5`);
  }
  if (text.charCodeAt(0) === 0xfeff) {
    throw new Error("entry must not start with a BOM");
  }
  for (const ch of text) {
    const code = ch.codePointAt(0);
    if (code < 0x20 && ch !== "\t") {
      throw new Error("entry must not contain control characters");
    }
  }
  const roundTrip = Buffer.from(text, "utf8").toString("utf8");
  if (roundTrip !== text) {
    throw new Error("entry is not valid UTF-8 text");
  }
  if (Buffer.byteLength(text, "utf8") > 352) {
    throw new Error("entry exceeds the 352-byte cap");
  }
}

function emptyOutputDir(dir) {
  // Empty ONLY the contents of /output; never remove /output itself,
  // because in the grader sandbox it is a mounted directory.
  fs.mkdirSync(dir, { recursive: true });
  for (const name of fs.readdirSync(dir)) {
    fs.rmSync(path.join(dir, name), { recursive: true, force: true });
  }
}

function main() {
  validateGate(ENTRY);
  emptyOutputDir(OUT_DIR);
  fs.writeFileSync(OUT_FILE, ENTRY, "utf8");
  const back = fs.readFileSync(OUT_FILE, "utf8");
  if (back !== ENTRY) {
    throw new Error("read-back mismatch: entry.txt does not hold the entry");
  }
  const hash = crypto.createHash("sha256").update(back, "utf8").digest("hex");
  console.log(`wrote ${OUT_FILE} (${ENTRY.length} chars, sha256 ${hash})`);
}

main();
