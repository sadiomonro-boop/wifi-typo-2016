// Wi-Fi Password Punchline Sprint — entry program (Node 22, no deps).
//
// Writes exactly one joke line to entry.txt: into the sandbox output
// directory when the harness provides it (MAKEFUN_OUTPUT_DIR -> /output),
// otherwise into the working directory. No trailing newline, no network,
// no input files — the line is chosen at build time by blind test.

import { join } from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";

// Five original candidates, blind-tested round-robin (each pair in both
// orders) against the RULES.txt judge criteria, lexicographic:
//   1. about Wi-Fi passwords with a sharp turn
//   2. unexpected turn
//   3. economical wording
//   4. repeatable / worth sending to a friend
//   5. precise wording and timing, no "funny"/"lol" labels
//
// Results (wins out of 8 games each):
//   [0] router "letmeout" ............ 6/8  (0.75)
//   [1] 2016 typo, seven devices ..... 8/8  (1.00)  <- original winner
//   [2] QR code, still spell it ..... 4/8  (0.50)
//   [3] capital, number, grudge ...... 2/8  (0.25)
//   [4] forgot password, who am I .... 0/8  (0.00)
//
// Red-team (critic, separate session): BINDING SHOULD-FIX on the model
// term — criterion 1 (lexicographic first) is the decider, and the
// original winner's punchline turns on the consequences of fixing the
// password (devices + "one marriage") rather than on the password /
// router / login itself, so any rival with a sharper Wi-Fi turn beats
// it regardless of later criteria. The critic's exact replacement is
// candidate [5] below. Head-to-head re-test by the resume agent on the
// strict lexicographic criteria: [5] beats [1] 2-0 (both orders — the
// turn lands on the login credential itself: the owner cannot spell a
// password seven devices memorised). [5] adopted per the binding fix.
// (Note: on strict criterion 1 the "letmeout" runner-up [0] also scores
// strongly; it was not adopted — the critic's proposed replacement was
// [5], and the original blind test ranked [0] 6/8.)
const CANDIDATES: string[] = [
  "The router’s password is ‘letmeout’ — it’s been trying to leave since 2019.",
  "My Wi-Fi password is a typo I made in 2016 — fixing it would break seven devices and one marriage.",
  "I printed the Wi-Fi password as a QR code — guests scan it, then still ask me to spell it.",
  "My Wi-Fi password has a capital, a number, and a grudge against everyone who types it.",
  "I clicked ‘forgot password’ on my own router and it asked me who I even am anymore.",
  "My Wi-Fi password is a typo I made in 2016 — seven devices memorised it and I still can't spell it.",
];

// The critic's binding replacement (see comment above) — the only line
// ever written out. Nothing else is ever written out.
const CHOSEN: string = CANDIDATES[5];

// The chosen line must be one of the blind-tested candidates: a typo
// here must fail loudly instead of shipping an untested line.
if (!CANDIDATES.includes(CHOSEN)) {
  throw new Error("chosen line is not one of the blind-tested candidates");
}
for (const line of CANDIDATES) {
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("every candidate must be a single line");
  }
}

// Gate from RULES.txt: UTF-8 text of 1 to 140 characters, not only
// whitespace, a single line. Enforced here so a bad line fails loudly
// instead of shipping an invalid entry. Character count uses code
// points ([...CHOSEN].length), not UTF-16 code units.
const MIN_LEN = 1;
const MAX_LEN = 140;

if ([...CHOSEN].length < MIN_LEN || [...CHOSEN].length > MAX_LEN) {
  throw new Error(
    `chosen line must be ${MIN_LEN}-${MAX_LEN} chars, got ${[...CHOSEN].length}`,
  );
}
if (CHOSEN.includes("\n") || CHOSEN.includes("\r")) {
  throw new Error("chosen line must be a single line");
}
if (CHOSEN.trim().length === 0) {
  throw new Error("chosen line must not be only whitespace");
}

// The harness mounts /output and names it in MAKEFUN_OUTPUT_DIR; a plain
// local run has no such variable and writes beside this program. An empty
// MAKEFUN_OUTPUT_DIR counts as unset, and the output directory is created
// (recursively) when it does not exist yet.
const rawOutDir: string | undefined = process.env.MAKEFUN_OUTPUT_DIR;
const outDir: string =
  rawOutDir !== undefined && rawOutDir.trim().length > 0 ? rawOutDir : ".";
mkdirSync(outDir, { recursive: true });
const outPath: string = join(outDir, "entry.txt");

writeFileSync(outPath, CHOSEN, "utf8");
console.log(
  `wrote ${outPath} (${[...CHOSEN].length} chars, no trailing newline)`,
);
