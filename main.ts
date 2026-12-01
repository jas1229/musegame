// Rubik's Cube solver for make.fun rubiks-cube-solver-01-run-20261129.
// Two-phase (Kociemba / cubejs, MIT — cube.mjs + twophase.mjs, see NOTICE),
// searched in several orientations, not just one:
//   Stage A — the cube is solved with each of the 3 face pairs as the U/D
//   axis (identity, z90, x90 — see rotate.mjs), on the cube and on its
//   inverse (inverting the inverse's solution solves the original), each
//   within a fixed 2,000,000-node budget, phase-1 depth capped at 12.
//   The two-phase subgroup depends on the U/D axis, so different axes find
//   different short solutions; keep the shortest. Stop early at <=16 moves.
//   Stage B — cubes still >= 20 moves get one more pass on their best axis
//   (original + inverse) at 4,000,000 nodes.
// Deterministic: node counts only, never the clock. No network, no env.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { setupRotation, conjugateCube, mapMovesBack, invertMoves, invertCubeState } from './rotate.mjs';

const NODES_A = 4000000;
const NODES_B = 8000000;
const MAX_LEN = 22;
const MAX_D1 = 12;
const AXES = ['id', 'z90', 'x90'];

function solveVariant(cube, kind, nodes) {
  const { r, ri, faceMap } = setupRotation(kind);
  const rc = kind === 'id' ? cube : conjugateCube(cube, r, ri);
  let best = null;
  const a = solve(rc, { maxLength: MAX_LEN, nodes, maxD1: MAX_D1 });
  if (a.moves) best = mapMovesBack(a.moves, faceMap);
  const b = solve(invertCubeState(rc), { maxLength: MAX_LEN, nodes, maxD1: MAX_D1 });
  if (b.moves) {
    const m = invertMoves(mapMovesBack(b.moves, faceMap));
    if (!best || m.length < best.length) best = m;
  }
  return best;
}

function solveCube(cube) {
  let best = null;
  let bestAx = 'id';
  for (const ax of AXES) {
    const m = solveVariant(cube, ax, NODES_A);
    if (m && (!best || m.length < best.length)) { best = m; bestAx = ax; }
    if (best && best.length <= 16) break;
  }
  if (best === null) best = solve(cube, { maxLength: MAX_LEN, first: true }).moves;
  // Stage B: one deeper pass on the best axis for the cubes still at >= 20.
  if (best !== null && best.length >= 19) {
    const m = solveVariant(cube, bestAx, NODES_B);
    if (m && m.length < best.length) best = m;
  }
  return best;
}

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const best = solveCube(cube);
  if (best === null) throw new Error(`${id}: no solution found`);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.map(moveName).join(' ') + '\n');
}
