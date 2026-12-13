import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line is built from three beats, each a named constant:
// - the pattern: three nights running, the same excuse to the same
//   leftover — the light has been watching, and this is a habit, not
//   a one-off;
// - the excuse and the blame: "just one bite" to the cold lasagna,
//   then the dog blamed at breakfast (the brief's concrete leftover,
//   mumbled excuse, and breakfast blame, all named);
// - the turn: the dog was asleep, and the light was on. Two turns in
//   one clause — the alibi collapses, and the witness steps forward.
// The voice is the fridge light's own deadpan first person: it does
//   not scold, it just reports what it saw, which is worse.
const PATTERN_BEAT =
  "Three nights running, he's told the cold lasagna 'just one bite'";
const BLAME_BEAT = "— then blamed the dog at breakfast.";
const TURN_BEAT = "The dog was asleep. I was on.";

function buildLine(): string {
  return `${PATTERN_BEAT} ${BLAME_BEAT} ${TURN_BEAT}`;
}

// Entry gate: /output/entry.txt must be UTF-8 text of 1 to 160
// characters, not only white space. This line is 130 chars.
const MIN_CHARS = 1;
const MAX_CHARS = 160;

const LINE = buildLine();

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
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
  if (!line.startsWith(`${PATTERN_BEAT} ${BLAME_BEAT} ${TURN_BEAT}`)) {
    fail("entry beats did not compose cleanly");
  }
  if (line.includes("  ")) {
    fail("entry contains a double space");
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
  if ((line.match(/—/g) ?? []).length !== 1) {
    fail("entry must hold exactly one em-dash, before the blame");
  }
  const terminators = (line.match(/\./g) ?? []).length;
  if (terminators !== 3) {
    fail(`entry must be three sentences, found ${terminators} periods`);
  }
}

function main(): void {
  validate(LINE);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== LINE) {
    fail("read-back mismatch: entry.txt does not hold the line");
  }
  console.log(`wrote ${LINE.length} chars to ${target}`);
}

main();
