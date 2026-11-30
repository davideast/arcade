/**
 * Reversi on the match document. The host plays dark and moves first.
 *
 * Thin wrapper delegating pure codec, move/pass update, and replay-verification
 * logic to the compiled `reversi-logic.policy` bounded module while isolating
 * non-plain `ReversiDoc` metadata (`createdAt` Timestamp/FieldValue/Date) and
 * explicit `undefined` map entries at the runtime boundary.
 */
import type { GameDefinition, Seat } from '@games/turn-net/types';
import type { MatchDoc } from '@games/turn-net/transitions';
import {
  fileOf,
  rankOf,
  squareAt,
  type Board,
  type Cell,
  type Position,
  type Side,
} from './reversi.ts';
import {
  fromMap as policyFromMap,
  initialFields as policyInitialFields,
  matchPath as policyMatchPath,
  moveOps as policyMoveOps,
  moveUpdate as policyMoveUpdate,
  mustPass as policyMustPass,
  passOps as policyPassOps,
  passUpdate as policyPassUpdate,
  positionOf as policyPositionOf,
  sideOfSeat as policySideOfSeat,
  squareKey as policySquareKey,
  squareOfKey as policySquareOfKey,
  toMap as policyToMap,
  verifyMove as policyVerifyMove,
} from './reversi-logic.generated.mjs';

export const COLLECTION = 'reversi';

/** Square keys ('11' .. '88') to discs, '' when empty. */
export type BoardMap = Record<string, Cell>;

export interface StoredMove {
  /** The square played, or '' for a pass. */
  at: string;
  /** The reach in each direction, or [] for a pass. */
  runs: number[];
}

export interface ReversiFields {
  board: BoardMap;
  prevBoard: BoardMap;
  lastMove: StoredMove;
  counts: { d: number; l: number };
  /** Every square mapped to each side's disc. Constant; the rules diff a board against it to find a side's squares. */
  full: { d: BoardMap; l: BoardMap };
}

export type ReversiDoc = MatchDoc & ReversiFields;

export type WriteOp =
  | { type: 'set'; path: string; data: Record<string, unknown> }
  | { type: 'update'; path: string; data: Record<string, unknown> };

function hasUndefinedValue(record: Record<string, unknown>): boolean {
  for (const key of Object.keys(record)) {
    if (record[key] === undefined) return true;
  }
  return false;
}

function stripUndefined(record: Record<string, unknown>): Record<string, unknown> {
  if (!hasUndefinedValue(record)) return record;
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(record)) {
    if (value !== undefined) clean[key] = value;
  }
  return clean;
}

export const matchPath = (id: string) => policyMatchPath(id) as string;

export const sideOfSeat = (seat: Seat): Side => policySideOfSeat(seat) as Side;

export function squareKey(sq: number): string {
  if (!Number.isInteger(sq)) return `${rankOf(sq)}${fileOf(sq) + 1}`;
  return policySquareKey(sq) as string;
}

export function squareOfKey(key: string): number {
  if (key.length < 2 || Number.isNaN(Number(key[0])) || Number.isNaN(Number(key[1]))) {
    return squareAt(Number(key[1]) - 1, Number(key[0]));
  }
  return policySquareOfKey(key) as number;
}

export function toMap(board: Board): BoardMap {
  return policyToMap(board) as BoardMap;
}

export function fromMap(map: BoardMap): Board {
  return policyFromMap(stripUndefined(map)) as Board;
}

export function positionOf(board: BoardMap, seat: Seat): Position {
  return policyPositionOf(stripUndefined(board), seat) as Position;
}

export function initialFields(): ReversiFields {
  const out = policyInitialFields() as ReversiFields;
  return { ...out, prevBoard: out.board };
}

/** The match fields after the player on turn places a disc on `sq`. */
export function moveUpdate(doc: ReversiDoc, sq: number) {
  const up = policyMoveUpdate(stripUndefined(doc.board), doc.currentTurn, doc.moveCount, sq) as {
    board: BoardMap;
    prevBoard: BoardMap;
    lastMove: { at: string; runs: number[] };
    counts: { d: number; l: number };
    currentTurn: Seat;
    moveCount: number;
    status: 'playing' | 'draw' | 'won';
    winner: '' | 'host' | 'guest';
  };
  return {
    board: up.board,
    prevBoard: doc.board,
    lastMove: up.lastMove,
    counts: up.counts,
    currentTurn: up.currentTurn,
    moveCount: up.moveCount,
    status: up.status,
    winner: up.winner,
  } satisfies Partial<ReversiDoc>;
}

/** The match fields after the player on turn passes. */
export function passUpdate(doc: ReversiDoc) {
  const up = policyPassUpdate(stripUndefined(doc.board), doc.currentTurn, doc.moveCount) as {
    prevBoard: BoardMap;
    lastMove: { at: string; runs: number[] };
    currentTurn: Seat;
    moveCount: number;
  };
  return {
    prevBoard: doc.board,
    lastMove: up.lastMove,
    currentTurn: up.currentTurn,
    moveCount: up.moveCount,
  } satisfies Partial<ReversiDoc>;
}

export const moveOps = (id: string, doc: ReversiDoc, sq: number): WriteOp[] => {
  const ops = policyMoveOps(id, stripUndefined(doc.board), doc.currentTurn, doc.moveCount, sq) as WriteOp[];
  return [{ type: 'update', path: ops[0].path, data: { ...ops[0].data, prevBoard: doc.board } }];
};

export const passOps = (id: string, doc: ReversiDoc): WriteOp[] => {
  const ops = policyPassOps(id, stripUndefined(doc.board), doc.currentTurn, doc.moveCount) as WriteOp[];
  return [{ type: 'update', path: ops[0].path, data: { ...ops[0].data, prevBoard: doc.board } }];
};

/** Whether the player on turn must pass: a match in play where their side has no move. */
export function mustPass(doc: ReversiDoc): boolean {
  return policyMustPass(doc.status, stripUndefined(doc.board), doc.currentTurn) as boolean;
}

/**
 * Whether the last write is legal Reversi: a move legal from the stored
 * previous board that produced the stored board, counts and result, or a
 * pass by a player with no move.
 */
export function verifyMove(doc: ReversiDoc): boolean {
  if (doc.moveCount === 0) return true;
  const lastAt = doc.lastMove.at;
  const boardHasUndef = hasUndefinedValue(doc.board);
  const prevHasUndef = hasUndefinedValue(doc.prevBoard);
  const status = doc.status === undefined ? null : doc.status;
  const winner = doc.winner === undefined ? null : doc.winner;
  if (lastAt === '') {
    if (boardHasUndef || prevHasUndef) {
      const aKeys = Object.keys(doc.board);
      const bKeys = Object.keys(doc.prevBoard);
      if (aKeys.length !== bKeys.length || !aKeys.every((k) => doc.board[k] === doc.prevBoard[k])) {
        return false;
      }
      const cleanPrev = stripUndefined(doc.prevBoard);
      return policyVerifyMove(doc.moveCount, doc.currentTurn, cleanPrev, cleanPrev, '', [], {}, status, winner) as boolean;
    }
    return policyVerifyMove(doc.moveCount, doc.currentTurn, doc.board, doc.prevBoard, '', [], {}, status, winner) as boolean;
  }
  if (boardHasUndef) return false;
  const rawRuns = doc.lastMove.runs ?? [];
  if (Array.isArray(rawRuns) && rawRuns.some((v) => v === undefined)) return false;
  const cleanCounts =
    doc.counts && typeof doc.counts === 'object'
      ? stripUndefined(doc.counts as unknown as Record<string, unknown>)
      : null;
  return policyVerifyMove(
    doc.moveCount,
    doc.currentTurn,
    doc.board,
    stripUndefined(doc.prevBoard),
    lastAt,
    rawRuns,
    cleanCounts,
    status,
    winner,
  ) as boolean;
}

export const reversi: GameDefinition<ReversiFields, number> = {
  id: COLLECTION,
  title: 'Reversi',
  logic: {
    initial: initialFields,
    legalMoves: () => [],
    apply: (state) => state,
    outcome: () => ({ status: 'playing' }),
  },
  toFields: (state) => ({ ...state }),
  fromFields: (data) => data as unknown as ReversiFields,
};
