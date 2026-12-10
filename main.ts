import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// SOL Tomorrow: The Sharpest One-Line Call — one sentence, one call.
// An exact SOL/USD price call for tomorrow (December 11, 2026) plus the
// single catalyst behind it, unhedged. Grounded in the live market at
// build time (2026-12-10 ~08:30 UTC): SOL $60.21 (Finnhub, 08:24 UTC),
// $60.81 (Coinbase), $60.83 (Darvas composite, +2.01% 24h), Dec 9 close
// $61.69, Dec 9 high $61.85, Dec 9 low $58.88, 7d -13.86%, 30d -29.86%,
// and an oversold-relief signal reported Dec 10. After a 30% monthly
// drawdown the bounce has a concrete mechanism: shorts cover into the
// Dec 9 high, so the call is a measured continuation of the relief
// rally toward $62.50, not a vague "up" and not a crash call.
const PRICE_CALL = 62.5;
const PRIOR_HIGH = 61.85;
const LINE =
  "SOL closes December 11 at $62.50 as the oversold relief rally keeps " +
  "running — shorts cover into the $61.85 December 9 high after a 30% " +
  "monthly drawdown.";

// Entry gate: /output/entry.txt must be UTF-8 text of 1 to 180
// characters, not only white space. This line is 152 chars.
const MIN_CHARS = 1;
const MAX_CHARS = 180;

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
  if (!line.includes(`$${PRICE_CALL.toFixed(2)}`)) {
    fail(`entry must state the $${PRICE_CALL.toFixed(2)} price call`);
  }
  if (!line.includes("December 11")) {
    fail("entry must name the day of the call");
  }
  if (!line.includes(`$${PRIOR_HIGH.toFixed(2)}`)) {
    fail(`entry must state the $${PRIOR_HIGH.toFixed(2)} prior high`);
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
    fail("read-back mismatch: entry.txt does not hold the call");
  }
  console.log(`wrote ${LINE.length} chars to ${target}`);
}

main();
