import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The fridge light reports what it saw, in three moves:
// the pattern — three nights running, the same excuse to the same
// leftover, a habit, not a one-off; the excuse and the blame —
// "just one bite" to the cold lasagna, then the dog blamed at
// breakfast; and the turn — the dog was asleep, and the light was
// on. Two turns in one clause: the alibi collapses, and the witness
// steps forward. The voice is the light's own deadpan first person:
// it does not scold, it just reports what it saw, which is worse.
const PATTERN =
  "Three nights running, he's told the cold lasagna 'just one bite'";
const BLAME = "— then blamed the dog at breakfast.";
const TURN = "The dog was asleep. I was on.";

const BEATS = [PATTERN, BLAME, TURN] as const;

function compose(): string {
  return BEATS.join(" ");
}

// The entry gate allows 1-160 characters of single-line UTF-8 text.
// This entry is 130 characters.
const MIN_CHARS = 1;
const MAX_CHARS = 160;

const ENTRY = compose();

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function count(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}

function validate(line: string): void {
  if (line.length < MIN_CHARS || line.length > MAX_CHARS) {
    fail(`entry is ${line.length} chars, gate is ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("entry must be a single line");
  }
  if (line.trim().length === 0) {
    fail("entry must not be blank");
  }
  if (line.includes("  ")) {
    fail("entry contains a double space");
  }
  // The three moves must appear once each, in pattern-blame-turn
  // order, joined by exactly one space.
  for (const beat of BEATS) {
    if (count(line, beat) !== 1) {
      fail(`entry must contain each beat exactly once: ${beat}`);
    }
  }
  const positions = BEATS.map((beat) => line.indexOf(beat));
  if (!(positions[0] < positions[1] && positions[1] < positions[2])) {
    fail("entry beats are out of order");
  }
  // The brief's four named elements, all present:
  // the leftover, the excuse, the breakfast blame, the turn.
  if (!line.includes("cold lasagna")) {
    fail("entry must name the leftover concretely: the cold lasagna");
  }
  if (!line.includes("'just one bite'")) {
    fail("entry must hold the excuse mumbled mid-bite");
  }
  if (!line.includes("blamed the dog at breakfast")) {
    fail("entry must name who gets blamed at breakfast: the dog");
  }
  if (!line.includes("The dog was asleep. I was on.")) {
    fail("entry must end on the turn: the dog was asleep, the light was on");
  }
  // Exactly one em-dash (the blame separator) and three sentences:
  // the excuse, the blame, the turn — the shape, locked in.
  if (count(line, "—") !== 1) {
    fail("entry must hold exactly one em-dash, before the blame");
  }
  const terminators = (line.match(/\./g) ?? []).length;
  if (terminators !== 3) {
    fail(`entry must be three sentences, found ${terminators} periods`);
  }
  // The excuse appears exactly once, quoted: one mumbled "just one
  // bite" per night is the whole pattern, and a second quoted excuse
  // would mean the light caught him twice in one line.
  if (count(line, "'just one bite'") !== 1) {
    fail("entry must quote the excuse exactly once");
  }
}

function main(): void {
  validate(ENTRY);
  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, ENTRY, "utf8");
  if (readFileSync(target, "utf8") !== ENTRY) {
    fail("read-back mismatch: entry.txt does not hold the line");
  }
  console.log(`wrote ${ENTRY.length} chars to ${target}`);
}

main();
