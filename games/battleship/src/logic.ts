/**
 * Battleship on a 10x10 grid. Cells are numbered row * 10 + column.
 *
 * Thin typed wrapper delegating pure constants, placement validation, fleet
 * serialization, shot-id formatting, and write-op builders to the compiled
 * `@pyric/rules` bounded module (`./battleship-logic.generated.mjs`).
 *
 * Each player's fleet is a private document only its owner can read, and it
 * can't change once written. A shot is a create-only document whose `hit` the
 * Security Rules check against the defender's fleet with `get()`, which rules
 * may read even though the attacker can't. So both hidden placement and
 * truthful answers are enforced, not trusted.
 *
 * Players alternate one shot per turn; a hit doesn't grant another shot.
 */
import type { Seat } from '@games/turn-net/types';
import {
  boardDoc as policyBoardDoc,
  boardSize as policyBoardSize,
  canPlace as policyCanPlace,
  collection as policyCollection,
  createdMatch as policyCreatedMatch,
  fleet as policyFleet,
  fleetCells as policyFleetCells,
  inBounds as policyInBounds,
  joinOps as policyJoinOps,
  matchPath as policyMatchPath,
  readyOps as policyReadyOps,
  shipAt as policyShipAt,
  shipCells as policyShipCells,
  shipNames as policyShipNames,
  shotId as policyShotId,
  shotOps as policyShotOps,
  shotUpdate as policyShotUpdate,
  validFleet as policyValidFleet,
} from './battleship-logic.generated.mjs';

export const COLLECTION = policyCollection() as 'battleship';
export const SIZE = policyBoardSize() as 10;
/** Carrier, battleship, cruiser, submarine, destroyer. */
export const FLEET = policyFleet() as readonly [5, 4, 3, 3, 2];
export const FLEET_CELLS: number = policyFleetCells() as number;
export const SHIP_NAMES: string[] = policyShipNames() as string[];

export type Dir = 'h' | 'v';

export interface Placement {
  start: number;
  dir: Dir;
}

/** The fleet document: ship starts and directions, and every occupied cell in ship order. */
export interface BoardDoc {
  starts: number[];
  dirs: Dir[];
  cells: number[];
}

export type Status = 'waiting' | 'placing' | 'playing' | 'won' | 'resigned';

export interface BattleshipMatch {
  host: string;
  guest: string;
  currentTurn: Seat;
  status: Status;
  winner: '' | Seat;
  moveCount: number;
  hostReady: boolean;
  guestReady: boolean;
  /** Hits scored by each seat. */
  hostHits: number;
  guestHits: number;
  /** Id of the latest shot document, '' before the first. */
  lastShot: string;
}

export interface ShotDoc {
  by: string;
  cell: number;
  hit: boolean;
}

export type WriteOp =
  | { type: 'set'; path: string; data: Record<string, unknown> }
  | { type: 'update'; path: string; data: Record<string, unknown> };

const MAX_PLAIN_LEN = 4096;
const MAX_MATCH_ID_LEN = MAX_PLAIN_LEN - COLLECTION.length - 1;
const MAX_BOARD_PATH_PARTS_LEN = MAX_PLAIN_LEN - COLLECTION.length - '/boards/'.length - 1;
// Overhead: 'battleship/' (11) + '/shots/' (7) + max safe-int shotId (18) = 36 -> 4060.
const MAX_SHOT_ID_LEN = MAX_PLAIN_LEN - COLLECTION.length - '/shots/'.length - 1 - 18;

function isSafeAdd(value: unknown, margin: number): value is number {
  return (
    typeof value === 'number' &&
    (!Number.isSafeInteger(value) || Math.abs(value) <= Number.MAX_SAFE_INTEGER - margin)
  );
}

function isSafeInc(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value < Number.MAX_SAFE_INTEGER;
}

function projectRawPlacements(placements: Placement[]): Array<{ start: number; dir: string }> | null {
  const len = placements.length;
  if (len > MAX_PLAIN_LEN) return null;
  const out: Array<{ start: number; dir: string }> = new Array(len);
  for (let i = 0; i < len; i++) {
    if (!(i in placements)) return null;
    const { start, dir } = placements[i];
    const startOk = i < FLEET.length ? isSafeAdd(start, 40) : typeof start === 'number';
    if (!startOk || typeof dir !== 'string' || dir.length > MAX_PLAIN_LEN) return null;
    out[i] = { start, dir };
  }
  return out;
}

export function matchPath(id: string): string {
  if (typeof id === 'string' && id.length <= MAX_MATCH_ID_LEN) {
    return policyMatchPath(id) as string;
  }
  return `${COLLECTION}/${id}`;
}

export function shipCells(length: number, { start, dir }: Placement): number[] {
  if (typeof length === 'number' && (Number.isNaN(length) || length < 257) && isSafeAdd(start, 2560)) {
    return policyShipCells(length, start, dir === 'h' ? 'h' : 'v') as number[];
  }
  const step = dir === 'h' ? 1 : SIZE;
  return Array.from({ length }, (_, k) => start + k * step);
}

export function inBounds(length: number, { start, dir }: Placement): boolean {
  if (typeof start !== 'number') return false;
  if (typeof length === 'number') {
    return policyInBounds(length, start, dir === 'h' ? 'h' : 'v') as boolean;
  }
  if (!Number.isInteger(start) || start < 0 || start >= SIZE * SIZE) return false;
  return dir === 'h' ? (start % SIZE) + length - 1 < SIZE : start + (length - 1) * SIZE < SIZE * SIZE;
}

/** Whether ship `index` can go at `placement` alongside the ships already placed. */
export function canPlace(placed: Placement[], index: number, placement: Placement): boolean {
  if (!inBounds(FLEET[index], placement)) return false;
  const headLen = Math.min(placed.length, FLEET.length);
  const projected: Array<{ start: number; dir: Dir }> = [];
  let usePolicy = typeof index === 'number';
  if (usePolicy) {
    for (let i = 0; i < headLen; i++) {
      if (!(i in placed)) {
        projected.push({ start: Number.NaN, dir: 'v' });
        continue;
      }
      const { start, dir } = placed[i];
      if (!isSafeAdd(start, 40)) {
        usePolicy = false;
        break;
      }
      projected.push({ start, dir: dir === 'h' ? 'h' : 'v' });
    }
  }
  if (usePolicy) {
    for (let i = headLen; i < placed.length; i++) {
      if (i in placed && placed[i] == null) {
        const { start: _s } = placed[i];
        void _s;
      }
    }
    const { start, dir } = placement;
    return policyCanPlace(projected, index, start, dir === 'h' ? 'h' : 'v') as boolean;
  }
  const taken = new Set(placed.flatMap((p, i) => shipCells(FLEET[i], p)));
  return shipCells(FLEET[index], placement).every((c) => !taken.has(c));
}

export function boardDoc(placements: Placement[]): BoardDoc {
  const projected = projectRawPlacements(placements);
  if (projected !== null) {
    return policyBoardDoc(projected) as BoardDoc;
  }
  return {
    starts: placements.map((p) => p.start),
    dirs: placements.map((p) => p.dir),
    cells: placements.flatMap((p, i) => shipCells(FLEET[i], p)),
  };
}

export function validFleet(placements: Placement[]): boolean {
  if (placements.length !== FLEET.length) return false;
  const projected: Array<{ start: number; dir: Dir }> = [];
  let canBatch = true;
  for (let i = 0; i < FLEET.length; i++) {
    if (!(i in placements) || placements[i] == null) {
      canBatch = false;
      break;
    }
    const { start, dir } = placements[i];
    if (!isSafeAdd(start, 40)) {
      canBatch = false;
      break;
    }
    projected.push({ start, dir: dir === 'h' ? 'h' : 'v' });
  }
  if (canBatch) {
    return policyValidFleet(projected) as boolean;
  }
  for (let i = 0; i < FLEET.length; i++) if (!canPlace(placements.slice(0, i), i, placements[i])) return false;
  return true;
}

/** A random legal fleet from `random` (a function returning [0, 1)). */
export function randomFleet(random: () => number): Placement[] {
  const placed: Placement[] = [];
  while (placed.length < FLEET.length) {
    const candidate: Placement = { start: Math.floor(random() * SIZE * SIZE), dir: random() < 0.5 ? 'h' : 'v' };
    if (canPlace(placed, placed.length, candidate)) placed.push(candidate);
  }
  return placed;
}

export function createdMatch(host: string): BattleshipMatch {
  if (typeof host === 'string' && host.length <= MAX_PLAIN_LEN) {
    return policyCreatedMatch(host) as BattleshipMatch;
  }
  const m = policyCreatedMatch('') as BattleshipMatch;
  m.host = host;
  return m;
}

export function joinOps(id: string, uid: string): WriteOp[] {
  if (typeof id === 'string' && id.length <= MAX_MATCH_ID_LEN && typeof uid === 'string' && uid.length <= MAX_PLAIN_LEN) {
    return policyJoinOps(id, uid) as WriteOp[];
  }
  const ops = policyJoinOps('', '') as WriteOp[];
  ops[0].path = matchPath(id);
  ops[0].data.guest = uid;
  return ops;
}

/** Write the fleet and mark the seat ready; the second ready player starts the battle. */
export function readyOps(id: string, m: BattleshipMatch, seat: Seat, placements: Placement[]): WriteOp[] {
  const ownerUid = m[seat];
  const otherReady = Boolean(seat === 'host' ? m.guestReady : m.hostReady);
  const projected = projectRawPlacements(placements);
  if (
    (seat === 'host' || seat === 'guest') &&
    typeof id === 'string' &&
    typeof ownerUid === 'string' &&
    id.length + ownerUid.length <= MAX_BOARD_PATH_PARTS_LEN &&
    projected !== null
  ) {
    return policyReadyOps(id, ownerUid, otherReady, seat, projected) as WriteOp[];
  }
  const status = (policyReadyOps('', '', otherReady, seat === 'host' ? 'host' : 'guest', []) as WriteOp[])[1].data.status;
  return [
    { type: 'set', path: `${matchPath(id)}/boards/${ownerUid}`, data: { ...boardDoc(placements) } },
    { type: 'update', path: matchPath(id), data: { [`${seat}Ready`]: true, status } },
  ];
}

export function shotId(seat: Seat, cell: number): string {
  if (typeof cell === 'number' && Number.isSafeInteger(cell)) {
    return policyShotId(seat === 'host' ? 'host' : 'guest', cell) as string;
  }
  return `${seat === 'host' ? 'h' : 'g'}${String(cell).padStart(2, '0')}`;
}

/** The match after the player on turn fires at `cell` with the given result. */
export function afterShot(m: BattleshipMatch, cell: number, hit: boolean): BattleshipMatch {
  const seat = m.currentTurn;
  const prevHits = seat === 'host' ? m.hostHits : m.guestHits;
  const moveCount = m.moveCount;
  if (
    (seat === 'host' || seat === 'guest') &&
    isSafeInc(prevHits) &&
    isSafeInc(moveCount) &&
    typeof cell === 'number' &&
    Number.isSafeInteger(cell)
  ) {
    const patch = policyShotUpdate(seat, prevHits, moveCount, cell, Boolean(hit)) as Partial<BattleshipMatch>;
    return { ...m, ...patch };
  }
  const hits = prevHits + (hit ? 1 : 0);
  const won = hits === FLEET_CELLS;
  return {
    ...m,
    [`${seat}Hits`]: hits,
    currentTurn: seat === 'host' ? 'guest' : 'host',
    moveCount: moveCount + 1,
    lastShot: shotId(seat, cell),
    status: won ? 'won' : 'playing',
    winner: won ? seat : '',
  };
}

export function shotOps(id: string, m: BattleshipMatch, cell: number, hit: boolean): WriteOp[] {
  const seat = m.currentTurn;
  const byUid = m[seat];
  const prevHits = seat === 'host' ? m.hostHits : m.guestHits;
  const moveCount = m.moveCount;
  if (
    (seat === 'host' || seat === 'guest') &&
    typeof id === 'string' &&
    id.length <= MAX_SHOT_ID_LEN &&
    typeof byUid === 'string' &&
    byUid.length <= MAX_PLAIN_LEN &&
    isSafeInc(prevHits) &&
    isSafeInc(moveCount) &&
    typeof cell === 'number' &&
    Number.isSafeInteger(cell) &&
    typeof hit === 'boolean'
  ) {
    return policyShotOps(id, seat, byUid, prevHits, moveCount, cell, hit) as WriteOp[];
  }
  const next = afterShot(m, cell, hit);
  return [
    { type: 'set', path: `${matchPath(id)}/shots/${shotId(seat, cell)}`, data: { by: byUid, cell, hit } },
    {
      type: 'update',
      path: matchPath(id),
      data: {
        [`${seat}Hits`]: next[`${seat}Hits` as 'hostHits' | 'guestHits'],
        currentTurn: next.currentTurn,
        moveCount: next.moveCount,
        lastShot: next.lastShot,
        status: next.status,
        winner: next.winner,
      },
    },
  ];
}

/** Which ship (index into FLEET) covers `cell`, or -1. */
export function shipAt(board: BoardDoc, cell: number): number {
  const cells = board.cells;
  if (typeof cell === 'number') {
    const len = Math.min(cells.length, FLEET_CELLS);
    const head: Array<number | null> = new Array(len);
    for (let i = 0; i < len; i++) {
      const v = cells[i];
      head[i] = typeof v === 'number' ? v : null;
    }
    return policyShipAt(head, cell) as number;
  }
  let offset = 0;
  for (let i = 0; i < FLEET.length; i++) {
    if (cells.slice(offset, offset + FLEET[i]).includes(cell)) return i;
    offset += FLEET[i];
  }
  return -1;
}
