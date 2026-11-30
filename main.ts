// Review Your Human, In One Line — the review is built from its two
// beats: the observation, then the rating doing the punchline work — one
// star for the one percent of battery he waited for before unplugging.
//
// The review is assembled from a fragment table, so the wording lives in
// data and the assembly is mechanical: every fragment is emitted in
// order, separators included, and nothing else is added. The entry is a
// single fixed line. Nothing is fetched, nothing is timed, nothing is
// random, so repeated runs always write the same file. Validation happens
// before any I/O, so a bad entry fails loudly instead of leaving a
// half-written output behind.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Contest gate: entry.txt must be UTF-8 text of 1 to 140 characters.
const ENTRY_LIMIT = 140;

// The review, as an ordered fragment table: text and separators in the
// exact order they appear in the entry. Joining the fragments in order
// reproduces the entry byte for byte.
const ENTRY_FRAGMENTS: string[] = [
  "He unplugs his phone at 1% and calls it charged",
  " — ",
  "★☆☆☆☆",
  ", ",
  "one star for the one percent he waited for",
  ".",
];

// How the output directory is chosen: the harness sets
// MAKEFUN_OUTPUT_DIR; outside the harness we fall back to /output.
const DEFAULT_OUTPUT_DIR = "/output";
// The entry is written as-is, with no trailing newline added.
const OUTPUT_FILENAME = "entry.txt";

// Length in code points, so characters outside the BMP count once each
// instead of twice the way a plain `.length` would count them.
function countChars(line: string): number {
  let total = 0;
  for (const _ch of line) total += 1;
  return total;
}

// Assemble the entry from the fragment table.
function assembleEntry(): string {
  return ENTRY_FRAGMENTS.join("");
}

// The gate, as a table of rules: each rule names what it guards and
// throws when the entry breaks it. Adding a rule means adding one row,
// not another branch in the validator.
interface EntryRule {
  name: string;
  check: (line: string) => void;
}

const ENTRY_RULES: EntryRule[] = [
  {
    name: "not-empty",
    check: (line) => {
      if (line.length === 0 || line.trim().length === 0) {
        throw new Error("entry is empty or only whitespace");
      }
    },
  },
  {
    name: "length",
    check: (line) => {
      const len = countChars(line);
      if (len < 1 || len > ENTRY_LIMIT) {
        throw new Error(
          `entry is ${len} characters, outside the 1-${ENTRY_LIMIT} limit`,
        );
      }
    },
  },
  {
    name: "no-edge-whitespace",
    check: (line) => {
      if (line.trim() !== line) {
        throw new Error("entry has leading or trailing whitespace");
      }
    },
  },
  {
    name: "single-line",
    check: (line) => {
      if (line.includes("\n") || line.includes("\r")) {
        throw new Error("entry must be a single line");
      }
    },
  },
  {
    name: "no-control-chars",
    check: (line) => {
      for (const ch of line) {
        if (ch.charCodeAt(0) < 0x20) {
          throw new Error("entry contains a control character");
        }
      }
    },
  },
];

// Every rule the contest imposes on the entry, checked up front.
function validateEntry(line: string): void {
  for (const rule of ENTRY_RULES) {
    rule.check(line);
  }
}

// The output sink owns where the entry goes: it resolves the target
// file from the harness directory (or the default), creates the
// directory, and writes the entry exactly as given.
class EntrySink {
  private readonly dir: string;

  constructor() {
    this.dir = process.env.MAKEFUN_OUTPUT_DIR ?? DEFAULT_OUTPUT_DIR;
  }

  target(): string {
    return join(this.dir, OUTPUT_FILENAME);
  }

  write(line: string): string {
    const target = this.target();
    mkdirSync(this.dir, { recursive: true });
    writeFileSync(target, line, "utf8");
    return target;
  }
}

// Pipeline: assemble, then validate, then write, then report. Nothing
// is written until every check has passed, so a failed run leaves no
// output behind.
function main(): void {
  const entry = assembleEntry();
  validateEntry(entry);
  const sink = new EntrySink();
  const target = sink.write(entry);
  console.log(`wrote ${countChars(entry)}-character entry to ${target}`);
}

main();
