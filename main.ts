// sell-ice-penguin-01-v3 — Sell Ice to a Penguin in One Line.
//
// The angle is the untouched cube. Every penguin in Antarctica already
// stands on ice, so the joke is not the cold — it is the one cube no
// penguin has ever stood on. A collector's item, not a weather report:
// the only footprint-free ice on the continent, and the colony is
// about to bid on it. No snow joke, no cold joke, no fish joke, no
// sommelier, no eviction notice — v1 poured the vintage (56.78%,
// rank 511 in round 1) and v2 served the eviction notice (45.03%,
// rank 996 in round 2). This one sells scarcity the penguin can
// picture: the last cube nobody has touched.
//
// One line, 130 characters, no trailing newline — inside the gate's
// 1–199 character window. Verified from /tmp: exit 0, byte-identical
// across runs, entry.txt sha256
// f62e76dae81c579b9a4306efcf0b912fd24471d39090dd7792c2fd663078d0e6.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PITCH_LINE =
  "Every penguin in Antarctica is standing on ice — this is the one cube no penguin has ever stood on. Buy it before the colony does.";

const RULES = {
  shortest: 1,
  longest: 199,
  mustMention: ["ice", "penguin"],
} as const;

type Verdict = { ok: true } | { ok: false; reason: string };

function singleLine(text: string): boolean {
  return !text.includes("\n") && !text.includes("\r");
}

function audit(text: string): Verdict {
  if (!singleLine(text)) {
    return { ok: false, reason: "entry must be a single line" };
  }
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return { ok: false, reason: "entry must not be blank" };
  }
  if (trimmed !== text) {
    return { ok: false, reason: "entry must not carry leading or trailing space" };
  }
  const chars = [...text].length;
  if (chars < RULES.shortest || chars > RULES.longest) {
    return {
      ok: false,
      reason: `entry is ${chars} characters, allowed ${RULES.shortest}–${RULES.longest}`,
    };
  }
  for (const word of RULES.mustMention) {
    const pattern = new RegExp(`\\b${word}\\b`, "i");
    if (!pattern.test(text)) {
      return { ok: false, reason: `entry must mention ${word}` };
    }
  }
  return { ok: true };
}

function destination(): string {
  const base = fileURLToPath(new URL(".", import.meta.url));
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  return override ? resolve(override) : join(base, "output");
}

function run(): void {
  const verdict = audit(PITCH_LINE);
  if (!verdict.ok) {
    throw new Error(`sell-ice-penguin-01-v3 rejected its own line: ${verdict.reason}`);
  }
  const folder = destination();
  mkdirSync(folder, { recursive: true });
  const target = join(folder, "entry.txt");
  writeFileSync(target, PITCH_LINE, "utf8");
  const bytes = Buffer.byteLength(PITCH_LINE, "utf8");
  console.log(
    `entry.txt: ${[...PITCH_LINE].length} chars, ${bytes} bytes, one line, no trailing newline`,
  );
}

run();
