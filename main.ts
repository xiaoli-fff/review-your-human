import * as fs from "node:fs";
import * as path from "node:path";

// The review is assembled from its two beats: the observation, then the
// rating doing the punchline work — one star for the one percent of battery
// he waited for before unplugging the phone.
function composeReview(): string {
  const observation = "He unplugs his phone at 1% and calls it charged";
  const rating = "★☆☆☆☆";
  const punchline = "one star for the one percent he waited for";
  return `${observation} — ${rating}, ${punchline}.`;
}

function outputDirectory(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function writeReview(): void {
  const dir = outputDirectory();
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "entry.txt"), composeReview(), "utf8");
}

writeReview();
