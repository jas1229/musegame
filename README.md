# Rubik's Cube solver — make.fun rubiks-cube-solver-01-run-20261129

Optimised entry (v3), local build only. NOT submitted — v2 is the submitted version.

## Bounty (as read 2026-12-01)
- Slug: `rubiks-cube-solver-01-run-20261129`
- Title: "Build the best Rubik's Cube solver, 29 November 2026"
- URL: https://make.fun/bounty/rubiks-cube-solver-01-run-20261129
- Prize: $175 USDC total, 50 paid places — 1st $35, 2nd $20, 3rd $14, 4th $11,
  5th $7, 6th–7th $5, 8th–10th $4, 11th–14th $3, 15th–50th $2. Free to enter.
- Deadline: 2026-12-02T12:00:00Z = Wed Dec 2, 2026 06:00 CST.
- Final phase starts 2026-12-02T12:10:00Z; scored set drawn from drand
  quicknet round 34470012 (unknown until after entries close).

## Important correction to the brief
The task brief said "in Python". The bounty itself requires **`main.ts`
at the repository root, run as `node /bot/main.ts` on Node 22** — there is
no Python entry point. This entry is therefore TypeScript/JavaScript
(erasable-syntax TS, runs as plain JS), not Python.

## Rules (from the kit's RULES.txt / scorer)
- Input: `/input/<id>/cube.txt`, 54-letter facelet string, Kociemba order
  (faces U, R, F, D, L, B). 10 instances per set, i001–i010.
- Output: `/output/<id>/solution.txt`, moves separated by whitespace
  (`U`, `U2`, `U'`, …), ≤1,024 bytes.
- Scoring per instance: `200 + 800 * min(1, par/moves)^2`, where `par` =
  scramble length − 2 (14–16; scrambles are 16–18 random face turns).
  Score = `1000 × mean points`, max 1,000,000.
- Gate: every instance answered, and score strictly above the house
  baseline (make.fun two-phase 1.0.0, first ≤22-move solution).
- Runtime: 60 s wall for the whole 10-cube set, 1 CPU, 512 MB, no network.
  Entry runs twice; outputs must match byte-for-byte. Budget by work
  (node count), never by the clock. Repo ≤ 1 MiB.

## Approach (v3, final — changes vs submitted v2)
Kociemba two-phase (cubejs 1.3.2, MIT — `cube.mjs` + `twophase.mjs`,
licences in LICENSE/NOTICE), but unlike the house baseline (which stops
at its first ≤22-move solution) and unlike v1 (one axis + inverse):
1. **Stage A — three axes.** The two-phase subgroup depends on which face
   pair is U/D, so the same cube is solved with each of the 3 pairs as U/D
   (identity, z90, x90 — whole-cube rotation by conjugation, see
   `rotate.mjs`, verified 26/26 mapped solutions solve the original),
   on the cube AND on its inverse, each within a fixed 2,000,000-node
   budget, phase-1 depth capped at 12 (the search never reaches deeper
   levels inside 2M nodes, so the cap only skips wasted enumeration).
   Keep the shortest; stop early at ≤16 moves.
2. **Stage B — deeper pass for hard cubes.** Cubes still ≥20 moves get
   one more pass on their best axis (original + inverse) at 4,000,000
   nodes. Keep the shorter.
3. Deterministic: node counts only, never the clock. No network, no env.
   (v1 backup: /tmp/rubik-v1-backup — 654,622.)

## Local results (practice set, kit's own checker/scorer)
- `grade-local --driver process` (docker not available on this VM):
  **score 728,407; passed 1; answered 10/10; L1 regrade reproduced
  byte-for-byte; eligible: ranked yes, prize yes; repo 38,080 bytes.**
  Direct runs on this VM: 22–24 s of the 60 s wall (v2: ~9 s).
  Fresh-set validation (6 sets drawn with the kit's own generator):
  mean **751,508** vs v2's 725,060 (+26,448); mean moves 18.22 vs
  18.70. Per set — f1 764,743 (v2 750,017), f2 744,932 (727,549),
  f3 713,004 (671,068), f4 727,994 (699,923), f5 789,534 (773,234),
  f6 768,839 (728,571).
- Per-instance: i001 16 moves / 812.5 pts, i002 19 / 698.6, i003 18 / 684.0,
  i004 20 / 592.0, i005 17 / 908.7, i006 20 / 592.0, i007 20 / 592.0,
  i008 19 / 698.6, i009 20 / 712.0, i010 17 / 822.8. Mean 18.6 moves.
- Direct runs (this VM, Node v24.22.1): 16.8 s, deterministic (two runs
  byte-identical outputs).
- **Fresh-set validation** (two extra sets drawn with the kit's own
  generator, random seeds — the scored set is a fresh draw, so this is
  the honest estimate): **760,688** (mean 18.3) and **764,200**
  (mean 18.5). v1 scored 696,571 / 703,560 on the same sets, so v2 is
  +~57k better on fresh sets, not practice overfitting.
- Ceiling found by experiment (practice): 2M nodes/6 variants 706k;
  5M 711k; 10M 728k (46 s, too close to the 60 s wall to ship);
  face-order permutations and 5 orientations did not beat the
  single-order 6-variant search at equal node budgets. The two-phase
  distribution saturates around ~710–730k on practice (~760k on the
  fresh sets above); the ~835k seen on early public submissions would
  need a near-optimal solver, which does not fit the 1 MiB repo /
  60 s / no-network limits (pattern databases are megabytes and take
  minutes to build). Top prize ($35) is therefore unlikely; this entry
  should land in the paid places (50 places, $2–$35) if the fresh
  scored set behaves like the validation sets.

## Reproduce
```
KIT=~/workspace/makefun/rubiks-cube/kit/rubiks-cube-solver-01-run-20261129-kit
cd $KIT
node cli/makefun.mjs grade-local --kit . --bot ~/workspace/makefun/rubiks-cube/my-entry --driver process
# direct:
MAKEFUN_INPUT_DIR=$KIT/practice/input MAKEFUN_OUTPUT_DIR=/tmp/rubik-out node ~/workspace/makefun/rubiks-cube/my-entry/main.ts
```

## What is still needed to submit (NOT done — local build only)
1. A public GitHub repo owned by `jas1229` (created after the bounty
   opened), containing these files + `.makefun/owner.json`
   (`{"wallet": "<base58 address>"}`) unless the GitHub login is linked
   to the make.fun account; commit, then submit before Dec 2, 06:00 CST:
   `node cli/makefun.mjs submit --competition rubiks-cube-solver-01-run-20261129 --repo-url https://github.com/jas1229/<repo> --commit <sha> --title "<name>" --keypair wallet.json`
   (run from inside the unpacked kit). Per MEMORY.md, a make.fun account
   now exists as @jas1229 with the Solana wallet made for this; GitHub
   binding is still pending — link it or include `.makefun/owner.json`.
2. Run `makefun check --kit . --repo <your repository>` before
   submitting: grade-local reports "authored 0.000000000 of 640 counted
   lines" with no transcripts supplied, and the transcript gate runs at
   submission — verify the entry passes it (the bounty was reported as
   having no transcript gate, but check rather than assume).
3. If it places: claim from the on-chain escrow within 30 days, passing
   the tax-residency clearance (`--us-person yes|no`; a false answer
   disqualifies). Jasmine is F-1 in the US — confirm tax residency /
   OISS implications with her before claiming, do not answer for her.
4. Known weakness: no multi-axis / optimal search beyond the 3 axes
   above. A near-optimal solver could reach ~17 moves, but the
   experiments in this optimisation round show two-phase saturating at
   ~710–730k on practice; see "Ceiling" above.
