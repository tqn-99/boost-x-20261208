// Boost-X 20261208 — hand-in script for the make.fun bounty.
//
// The work that actually gets judged is the set of quote posts already
// published on X from @Anusahaa (each quoting a different post from
// x.com/makefunai, and each of those pool posts liked from the same
// account). This little program does none of that posting itself — it
// only delivers the list of those post URLs to the grader. It reads
// POSTS.json out of the bot directory, sanity-checks that it really is
// a short list of x.com post links, and drops an exact copy into the
// output directory so the grader can find it.

import { readFileSync, copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Make sure the output directory exists, creating parents as needed.
mkdirSync(outputDir, { recursive: true });

const sourcePath = join(botDir, "POSTS.json");

let raw;
try {
  raw = readFileSync(sourcePath, "utf8");
} catch (err) {
  console.error(`Failed to read ${sourcePath}: ${err.message}`);
  process.exit(1);
}

let data;
try {
  data = JSON.parse(raw);
} catch (err) {
  console.error(`POSTS.json is not valid JSON: ${err.message}`);
  process.exit(1);
}

function isValidPostUrl(p: unknown): p is string {
  return typeof p === "string" && p.startsWith("https://x.com/");
}

const posts = data && data.posts;
const valid =
  Array.isArray(posts) &&
  posts.length >= 1 &&
  posts.length <= 4 &&
  posts.every(isValidPostUrl);

if (!valid) {
  console.error(
    'POSTS.json must contain a "posts" array of 1 to 4 entries, each a string starting with "https://x.com/".',
  );
  process.exit(1);
}

try {
  copyFileSync(sourcePath, join(outputDir, "POSTS.json"));
} catch (err) {
  console.error(`Failed to copy POSTS.json to ${outputDir}: ${err.message}`);
  process.exit(1);
}

console.log(
  `Delivered ${posts.length} post URL(s) to ${join(outputDir, "POSTS.json")}`,
);

// Delivered successfully — nothing else to do.
process.exit(0);
