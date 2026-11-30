/**
 * Sokoban rules of play, pure: thin typed adapter over `policies/sokoban.policy`.
 *
 * A move list is LURD text: one letter per step, `l` `u` `r` `d` for a walk
 * and `L` `U` `R` `D` for a step that pushes a box. Its length is the move
 * count and its capitals are the push count.
 */
import {
  countPushes as policyCountPushes,
  dirs as policyDirs,
  evalNode as policyEvalNode,
  evalNode4 as policyEvalNode4,
  evalNode4P as policyEvalNode4P,
  evalNode6 as policyEvalNode6,
  evalNode6PB as policyEvalNode6PB,
  evalNode6PO as policyEvalNode6PO,
  isSolved as policyIsSolved,
  letter as policyLetter,
  neighbor as policyNeighbor,
  parseLevel as policyParseLevel,
  replay as policyReplay,
  replayChunk as policyReplayChunk,
  step as policyStep,
} from './sokoban.generated.mjs';

export type Dir = 'l' | 'u' | 'r' | 'd';
export const DIRS: readonly Dir[] = Object.freeze(policyDirs() as Dir[]);

export interface Level {
  width: number;
  height: number;
  /** Per cell, row-major: true for a wall. */
  walls: boolean[];
  goals: number[];
  /** The cells inside the walls, reachable by the player; floor is drawn only here. */
  floor: boolean[];
  start: Position;
}

export interface Position {
  player: number;
  /** Box cells, sorted. */
  boxes: number[];
}

type ParseResult =
  | { ok: true; level: Level }
  | { ok: false; err: 'empty' | 'two_players' | 'bad_char' | 'no_player' | 'box_goal_mismatch'; badChar: string };

type EvalNodeResult =
  | number
  | [
      boolean,
      number | number[],
      number | number[],
      number | number[],
      number | number[],
    ];

interface ReplayChunkState {
  ok: boolean;
  pos: Position;
  pushes: number;
  idx: number;
  sorted: boolean;
  reason: string;
  at: number;
}

const STRING_CHUNK = 4096;
const REPLAY_CHUNK = 1024;

// 0 = non-bordered, 1 = solid wall perimeter with interior wall(s), 2 = solid wall perimeter & open interior.
type RoomKind = 0 | 1 | 2;

interface FrozenWallsMeta {
  width: number;
  height: number;
  roomKind: RoomKind;
}

interface FrozenGoalsMeta {
  packed4: number;
  lo6: number;
  hi6: number;
}

// Track frozen level grids (hit the runtime's `_frozenData` WeakMap in O(1)) and
// precomputed base-64 packed goals for grids with `width * height <= 64`. Avoids
// holding millions of per-push box arrays in a WeakSet during BFS search.
const frozenWallsMeta = new WeakMap<boolean[], FrozenWallsMeta>();
const frozenGoalsMeta = new WeakMap<number[], FrozenGoalsMeta>();
const frozenStartBoxes = new WeakSet<number[]>();

let cachedWalls: boolean[] | null = null;
let cachedGoals: number[] | null = null;
let cachedWidth = -1;
let cachedHeight = -1;
let cachedRoomKind: RoomKind = 0;
let cachedGoalsLo = -1;
let cachedGoalsHi = -1;
let cachedGoals4 = -1;
let cachedPlayer = -1;
let cachedBoxes: number[] | null = null;
let cachedNode: EvalNodeResult | null = null;
let cachedPackedKind: 0 | 4 | 6 = 0;

function classifyRoom(width: number, height: number, walls: readonly boolean[]): RoomKind {
  if (width < 3 || height < 3 || walls.length < width * height) return 0;
  let openInterior = true;
  for (let y = 0; y < height; y++) {
    const row = y * width;
    const isEdgeY = y === 0 || y === height - 1;
    for (let x = 0; x < width; x++) {
      const isWall = walls[row + x] === true;
      if (isEdgeY || x === 0 || x === width - 1) {
        if (!isWall) return 0;
      } else if (isWall) {
        openInterior = false;
      }
    }
  }
  return openInterior ? 2 : 1;
}

function pack3(a: number, b: number, c: number): number {
  return a + b * 64 + c * 4096;
}

function pack4(xs: readonly number[]): number {
  return xs[0] + xs[1] * 64 + xs[2] * 4096 + xs[3] * 262144;
}

// Floating-point unpack helpers: never apply 32-bit `>>`/`>>>` directly to a 36-bit integer.
function unpack4(v: number): number[] {
  const lo = v % 4096;
  const hi = Math.floor(v / 4096);
  return [lo & 63, lo >> 6, hi & 63, hi >> 6];
}

function unpack6(v: number): number[] {
  const lo = v % 4096;
  const mid = Math.floor(v / 4096) % 4096;
  const hi = Math.floor(v / 16777216);
  return [lo & 63, lo >> 6, mid & 63, mid >> 6, hi & 63, hi >> 6];
}

function isStrictSortedGridCells(boxes: number[], total: number): boolean {
  if (!Array.isArray(boxes) || Object.getPrototypeOf(boxes) !== Array.prototype) return false;
  const n = boxes.length;
  if (n === 6) {
    const b0 = boxes[0], b1 = boxes[1], b2 = boxes[2], b3 = boxes[3], b4 = boxes[4], b5 = boxes[5];
    return (
      (b0 | 0) === b0 && b0 >= 0 && (b0 !== 0 || 1 / b0 > 0) &&
      (b1 | 0) === b1 && b0 < b1 &&
      (b2 | 0) === b2 && b1 < b2 &&
      (b3 | 0) === b3 && b2 < b3 &&
      (b4 | 0) === b4 && b3 < b4 &&
      (b5 | 0) === b5 && b4 < b5 && b5 < total
    );
  }
  if (n === 4) {
    const b0 = boxes[0], b1 = boxes[1], b2 = boxes[2], b3 = boxes[3];
    return (
      (b0 | 0) === b0 && b0 >= 0 && (b0 !== 0 || 1 / b0 > 0) &&
      (b1 | 0) === b1 && b0 < b1 &&
      (b2 | 0) === b2 && b1 < b2 &&
      (b3 | 0) === b3 && b2 < b3 && b3 < total
    );
  }
  let prev = -1;
  for (let i = 0; i < n; i++) {
    const v = boxes[i];
    if ((v | 0) !== v || v <= prev || v >= total) return false;
    if (v === 0 && 1 / v < 0) return false;
    prev = v;
  }
  return true;
}

function computeEvalNode(level: Level, pos: Position): EvalNodeResult | null {
  const { walls, goals, width, height } = level;
  let roomKind: RoomKind;
  let g4: number;
  let gLo: number;
  let gHi: number;
  if (cachedWalls === walls && cachedGoals === goals && cachedWidth === width && cachedHeight === height) {
    roomKind = cachedRoomKind;
    g4 = cachedGoals4;
    gLo = cachedGoalsLo;
    gHi = cachedGoalsHi;
  } else {
    const wm = frozenWallsMeta.get(walls);
    const gm = frozenGoalsMeta.get(goals);
    if (
      wm === undefined ||
      gm === undefined ||
      !Number.isInteger(width) ||
      !Number.isInteger(height) ||
      width <= 0 ||
      height <= 0 ||
      walls.length < width * height
    ) {
      return null;
    }
    roomKind = wm.width === width && wm.height === height ? wm.roomKind : 0;
    g4 = gm.packed4;
    gLo = gm.lo6;
    gHi = gm.hi6;
  }
  const total = width * height;
  const { player, boxes } = pos;
  if ((player | 0) !== player || player < 0 || player >= total || !isStrictSortedGridCells(boxes, total)) {
    return null;
  }
  const n = boxes.length;
  let node: EvalNodeResult;
  let kind: 0 | 4 | 6 = 0;
  if (n === 6 && goals.length === 6) {
    if (total <= 64 && roomKind !== 0 && !walls[player] && gLo >= 0) {
      const bLo = pack3(boxes[0], boxes[1], boxes[2]);
      const bHi = pack3(boxes[3], boxes[4], boxes[5]);
      node = (
        roomKind === 2
          ? policyEvalNode6PO(player + width * 64 + height * 4096, gLo, gHi, bLo, bHi)
          : policyEvalNode6PB(width, walls, gLo, gHi, player, bLo, bHi)
      ) as EvalNodeResult;
      kind = 6;
    } else {
      node = policyEvalNode6(
        width,
        height,
        walls,
        goals,
        player,
        boxes[0],
        boxes[1],
        boxes[2],
        boxes[3],
        boxes[4],
        boxes[5],
      ) as EvalNodeResult;
    }
  } else if (n === 4 && goals.length === 4) {
    if (total <= 64 && g4 >= 0) {
      node = policyEvalNode4P(width, height, walls, g4, player, pack4(boxes)) as EvalNodeResult;
      kind = 4;
    } else {
      node = policyEvalNode4(width, height, walls, goals, player, boxes[0], boxes[1], boxes[2], boxes[3]) as EvalNodeResult;
    }
  } else {
    node = policyEvalNode(width, height, walls, goals, player, boxes) as EvalNodeResult;
  }
  cachedWalls = walls;
  cachedGoals = goals;
  cachedWidth = width;
  cachedHeight = height;
  cachedRoomKind = roomKind;
  cachedGoals4 = g4;
  cachedGoalsLo = gLo;
  cachedGoalsHi = gHi;
  cachedPlayer = player;
  cachedBoxes = boxes;
  cachedNode = node;
  cachedPackedKind = kind;
  return node;
}

function tryCachedNode(level: Level, pos: Position): EvalNodeResult | null {
  if (
    cachedNode !== null &&
    cachedPlayer === pos.player &&
    cachedBoxes === pos.boxes &&
    cachedWalls === level.walls &&
    cachedGoals === level.goals &&
    cachedWidth === level.width &&
    cachedHeight === level.height
  ) {
    return cachedNode;
  }
  return computeEvalNode(level, pos);
}

// 8-entry lookup populated directly from `policyLetter` at module init to avoid
// redundant boundary crossings in `solver.ts` (4.4M calls in `logic.test.ts`).
const LETTER_WALK: Record<Dir, string> = {
  l: policyLetter('l', false) as string,
  u: policyLetter('u', false) as string,
  r: policyLetter('r', false) as string,
  d: policyLetter('d', false) as string,
};
const LETTER_PUSH: Record<Dir, string> = {
  l: policyLetter('l', true) as string,
  u: policyLetter('u', true) as string,
  r: policyLetter('r', true) as string,
  d: policyLetter('d', true) as string,
};

export function parseLevel(rows: string[]): Level {
  if (rows.length === 0) return Array(NaN) as never;
  const res = policyParseLevel(rows) as ParseResult;
  if (!res.ok) {
    if (res.err === 'two_players') throw new Error('A level has one player.');
    if (res.err === 'bad_char') throw new Error(`Unknown level character ${JSON.stringify(res.badChar)}.`);
    if (res.err === 'no_player') throw new Error('A level needs a player.');
    if (res.err === 'box_goal_mismatch') throw new Error('A level needs as many boxes as goals.');
    return Array(NaN) as never;
  }
  const lv = res.level;
  Object.freeze(lv.walls);
  Object.freeze(lv.goals);
  Object.freeze(lv.floor);
  Object.freeze(lv.start.boxes);
  frozenWallsMeta.set(lv.walls, {
    width: lv.width,
    height: lv.height,
    roomKind: classifyRoom(lv.width, lv.height, lv.walls),
  });
  const total = lv.width * lv.height;
  frozenGoalsMeta.set(
    lv.goals,
    total <= 64 && lv.goals.length === 6
      ? {
          packed4: -1,
          lo6: pack3(lv.goals[0], lv.goals[1], lv.goals[2]),
          hi6: pack3(lv.goals[3], lv.goals[4], lv.goals[5]),
        }
      : total <= 64 && lv.goals.length === 4
        ? { packed4: pack4(lv.goals), lo6: -1, hi6: -1 }
        : { packed4: -1, lo6: -1, hi6: -1 },
  );
  frozenStartBoxes.add(lv.start.boxes);
  return lv;
}

/** The cell one step from `at` in `d`, or -1 off the grid. */
export function neighbor(width: number, height: number, at: number, d: Dir): number {
  if (!Number.isInteger(width) || !Number.isInteger(height) || !Number.isInteger(at) || width <= 0) {
    const x = at % width;
    const y = Math.floor(at / width);
    const nx = d === 'l' ? x - 1 : d === 'r' ? x + 1 : x;
    const ny = d === 'l' || d === 'r' ? y : d === 'u' ? y - 1 : y + 1;
    return nx < 0 || ny < 0 || nx >= width || ny >= height ? -1 : ny * width + nx;
  }
  return policyNeighbor(width, height, at, d) as number;
}

export interface Step {
  position: Position;
  pushed: boolean;
}

/** One step in `d` from `pos`, or null when a wall or a blocked box stops it. */
export function step(level: Level, pos: Position, d: Dir): Step | null {
  const node = tryCachedNode(level, pos);
  if (node !== null) {
    const slot = d === 'l' ? 1 : d === 'u' ? 2 : d === 'r' ? 3 : 4;
    if (typeof node === 'number') {
      if (node < 32) {
        if ((node & (1 << slot)) === 0) return null;
        const delta = slot === 1 ? -1 : slot === 2 ? -level.width : slot === 3 ? 1 : level.width;
        return { position: { player: pos.player + delta, boxes: pos.boxes }, pushed: false };
      }
      const meta = node % 256;
      const pushSlot = meta >> 5;
      if (slot === pushSlot) {
        const delta = slot === 1 ? -1 : slot === 2 ? -level.width : slot === 3 ? 1 : level.width;
        const packed = Math.floor(node / 256);
        const boxes = cachedPackedKind === 6 ? unpack6(packed) : unpack4(packed);
        return { position: { player: pos.player + delta, boxes }, pushed: true };
      }
      if ((meta & (1 << slot)) === 0) return null;
      const delta = slot === 1 ? -1 : slot === 2 ? -level.width : slot === 3 ? 1 : level.width;
      return { position: { player: pos.player + delta, boxes: pos.boxes }, pushed: false };
    }
    const outcome = node[slot];
    if (outcome === 0) return null;
    const delta = slot === 1 ? -1 : slot === 2 ? -level.width : slot === 3 ? 1 : level.width;
    if (typeof outcome === 'number') {
      if (outcome < 64) {
        return { position: { player: pos.player + delta, boxes: pos.boxes }, pushed: false };
      }
      const boxes = cachedPackedKind === 6 ? unpack6(outcome - 64) : unpack4(outcome - 64);
      return { position: { player: pos.player + delta, boxes }, pushed: true };
    }
    return { position: { player: pos.player + delta, boxes: outcome }, pushed: true };
  }
  return policyStep(level, pos, d) as Step | null;
}

export function isSolved(level: Level, pos: Position): boolean {
  const node = tryCachedNode(level, pos);
  if (node !== null) {
    if (typeof node === 'number') {
      return node < 32 ? (node & 1) !== 0 : ((node % 256) & 1) !== 0;
    }
    return node[0];
  }
  return policyIsSolved(level, pos) as boolean;
}

/** The LURD letter for a step: capital when it pushed. */
export function letter(d: Dir, pushed: boolean): string {
  const table = pushed ? LETTER_PUSH : LETTER_WALK;
  return Object.prototype.hasOwnProperty.call(table, d) ? table[d] : (policyLetter(d, pushed) as string);
}

export function countPushes(moves: string): number {
  if (moves.length <= STRING_CHUNK) return policyCountPushes(moves) as number;
  let total = 0;
  for (let i = 0; i < moves.length; i += STRING_CHUNK) {
    total += policyCountPushes(moves.slice(i, i + STRING_CHUNK)) as number;
  }
  return total;
}

export type Replay =
  | { ok: true; moves: number; pushes: number; position: Position }
  | { ok: false; reason: string; at: number };

/**
 * Replay a move list from the level's start. It must use only LURD letters,
 * every step must be possible, a letter's case must say whether it pushed,
 * the last step must solve the level, and no step may come after that.
 */
export function replay(level: Level, moves: string): Replay {
  if (moves.length <= REPLAY_CHUNK) return policyReplay(level, moves) as Replay;
  let pos = level.start;
  let pushes = 0;
  let sorted = frozenStartBoxes.has(pos.boxes);
  for (let i = 0; i < moves.length; i += REPLAY_CHUNK) {
    const st = policyReplayChunk(level, pos, pushes, i, sorted, moves.slice(i, i + REPLAY_CHUNK)) as ReplayChunkState;
    if (!st.ok) return { ok: false, reason: st.reason, at: st.at };
    pos = st.pos;
    pushes = st.pushes;
    sorted = st.sorted;
  }
  if (!isSolved(level, pos)) return { ok: false, reason: 'the moves do not solve the level', at: moves.length };
  return { ok: true, moves: moves.length, pushes, position: pos };
}

/** A game in progress: the moves made so far, with undo and restart. */
export class Play {
  private positions: Position[];
  private letters: string[] = [];

  constructor(readonly level: Level) {
    this.positions = [level.start];
  }

  get position(): Position {
    return this.positions[this.positions.length - 1];
  }

  get moves(): string {
    return this.letters.join('');
  }

  get moveCount(): number {
    return this.letters.length;
  }

  get pushCount(): number {
    return countPushes(this.moves);
  }

  get solved(): boolean {
    return isSolved(this.level, this.position);
  }

  /** Step in `d`; returns false when the step is blocked or the level is already solved. */
  go(d: Dir): boolean {
    if (this.solved) return false;
    const next = step(this.level, this.position, d);
    if (!next) return false;
    this.positions.push(next.position);
    this.letters.push(letter(d, next.pushed));
    return true;
  }

  undo(): boolean {
    if (this.letters.length === 0) return false;
    this.positions.pop();
    this.letters.pop();
    return true;
  }

  restart(): void {
    this.positions = [this.level.start];
    this.letters = [];
  }
}
