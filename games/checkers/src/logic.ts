/**
 * Checkers on the match document. The host plays dark and moves first.
 *
 * The Security Rules check what one move can change: the mover's turn and
 * piece, that it lands on an empty square (crowned only on the far row), that
 * the from-square empties, that the path and captures have matching lengths,
 * and that only the path's ends and the captured squares change. They can't
 * check jump geometry, mandatory captures, or a win claim; each document keeps
 * the board before the move, and every client replays the move and flags one
 * that isn't legal checkers (`verifyMove`).
 */
import type { GameDefinition, Seat } from '@games/turn-net/types';
import type { MatchDoc } from '@games/turn-net/transitions';
import type { Board, Move, Position, Side } from './checkers.ts';
import {
  fromMap as policyFromMap,
  initialFields as policyInitialFields,
  initialPosition as policyInitialPosition,
  moveUpdate as policyMoveUpdate,
  positionOf as policyPositionOf,
  sideOfSeat as policySideOfSeat,
  squareOf as policySquareOf,
  toMap as policyToMap,
  verifyMove as policyVerifyMove,
} from './checkers-logic.generated.mjs';

export const COLLECTION = 'checkers';

/** The 32 playable squares by name to pieces, '' when empty. */
export type BoardMap = Record<string, string>;

export interface StoredMove {
  path: string[];
  captures: string[];
}

export interface CheckersFields {
  board: BoardMap;
  prevBoard: BoardMap;
  lastMove: StoredMove;
}

export type CheckersDoc = MatchDoc & CheckersFields;

const MAX_POLICY_STR = 4096;
const LONG_STR_SENTINEL = '?';
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const CANONICAL_KEYS: readonly string[] = Object.keys(
  policyToMap((policyInitialPosition() as Position).board) as BoardMap,
);
const CANONICAL_SQUARES: readonly number[] = CANONICAL_KEYS.map(
  (key) => policySquareOf(key) as number,
);
const KEY_BY_SQUARE: readonly (string | undefined)[] = (() => {
  const bySquare: (string | undefined)[] = new Array(64);
  for (let i = 0; i < CANONICAL_KEYS.length; i++) bySquare[CANONICAL_SQUARES[i]] = CANONICAL_KEYS[i];
  return bySquare;
})();

const normalizeSeat = (seat: Seat): Seat => (seat === 'host' ? 'host' : 'guest');

interface CleanedPlayableMap {
  clean: Record<string, string | null>;
  longEntries: [number, string, string][] | null;
}

function cleanPlayableMap(map: BoardMap): CleanedPlayableMap {
  const clean: Record<string, string | null> = {};
  let longEntries: [number, string, string][] | null = null;
  for (let i = 0; i < CANONICAL_KEYS.length; i++) {
    const key = CANONICAL_KEYS[i];
    const val = map[key] as string | null | undefined;
    if (val === undefined) continue;
    if (typeof val === 'string' && val.length > MAX_POLICY_STR) {
      clean[key] = LONG_STR_SENTINEL;
      if (longEntries === null) longEntries = [];
      longEntries.push([CANONICAL_SQUARES[i], key, val]);
    } else {
      clean[key] = val;
    }
  }
  return { clean, longEntries };
}

export const sideOfSeat = (seat: Seat): Side => policySideOfSeat(normalizeSeat(seat)) as Side;

export function toMap(board: Board): BoardMap {
  const oversize = board.length > MAX_POLICY_STR;
  const limit = oversize ? 64 : board.length;
  let sanitized: Board | null = null;
  let longPlayable: [string, string][] | null = null;
  for (let i = 0; i < limit; i++) {
    const cell = board[i] as unknown;
    if (typeof cell === 'string' && cell.length > MAX_POLICY_STR) {
      if (sanitized === null) sanitized = board.slice(0, limit);
      sanitized[i] = LONG_STR_SENTINEL as Board[number];
      const key = i < 64 ? KEY_BY_SQUARE[i] : undefined;
      if (key !== undefined) {
        if (longPlayable === null) longPlayable = [];
        longPlayable.push([key, cell]);
      }
    }
  }
  const result = policyToMap(sanitized ?? (oversize ? board.slice(0, 64) : board)) as BoardMap;
  if (longPlayable !== null) {
    for (const [key, orig] of longPlayable) result[key] = orig;
  }
  return result;
}

export function fromMap(map: BoardMap): Board {
  const { clean, longEntries } = cleanPlayableMap(map);
  const board = policyFromMap(clean) as Board;
  if (longEntries !== null) {
    for (const [sq, , orig] of longEntries) board[sq] = orig as Board[number];
  }
  return board;
}

export function positionOf(board: BoardMap, seat: Seat): Position {
  const { clean, longEntries } = cleanPlayableMap(board);
  const pos = policyPositionOf(clean, normalizeSeat(seat)) as Position;
  if (longEntries !== null) {
    for (const [sq, , orig] of longEntries) pos.board[sq] = orig as Board[number];
  }
  return pos;
}

export function initialFields(): CheckersFields {
  const res = policyInitialFields() as CheckersFields;
  return { board: res.board, prevBoard: res.board, lastMove: res.lastMove };
}

export function moveUpdate(doc: CheckersDoc, move: Move) {
  const prevBoard = doc.board;
  const moveCount = doc.moveCount;
  const { clean, longEntries } = cleanPlayableMap(prevBoard);
  const safeTurn = normalizeSeat(doc.currentTurn);
  const isSafeCount =
    typeof moveCount === 'number' &&
    Number.isSafeInteger(moveCount) &&
    moveCount < Number.MAX_SAFE_INTEGER;
  const safeMoveCount = isSafeCount ? moveCount : 0;
  const raw = policyMoveUpdate(
    clean,
    safeTurn,
    safeMoveCount,
    { path: move.path, captures: move.captures },
  ) as {
    board: BoardMap;
    prevBoard: BoardMap;
    lastMove: { path: string[]; captures: string[] };
    currentTurn: Seat;
    moveCount: number;
    status: 'won' | 'playing';
    winner: '' | Seat;
  };
  if (longEntries !== null) {
    const from = Math.floor(move.path[0]);
    const to = Math.floor(move.path[move.path.length - 1]);
    let origFrom: string | undefined;
    for (const [sq, key, orig] of longEntries) {
      if (sq === from) origFrom = orig;
      else if (sq !== to && raw.board[key] === LONG_STR_SENTINEL) raw.board[key] = orig;
    }
    if (origFrom !== undefined) {
      const toKey = to >= 0 && to < 64 ? KEY_BY_SQUARE[to] : undefined;
      if (toKey !== undefined) {
        const farRow = safeTurn === 'host' ? 0 : 7;
        raw.board[toKey] = Math.floor(to / 8) === farRow ? origFrom.toUpperCase() : origFrom;
      }
    }
  }
  return {
    board: raw.board,
    prevBoard,
    lastMove: raw.lastMove,
    currentTurn: raw.currentTurn,
    moveCount: isSafeCount ? raw.moveCount : moveCount + 1,
    status: raw.status,
    winner: raw.winner,
  } satisfies Partial<CheckersDoc>;
}

/** Whether the last move is legal checkers and produced the stored board and result. */
export function verifyMove(doc: CheckersDoc): boolean {
  const moveCount = doc.moveCount as unknown;
  if (moveCount === 0) return true;
  const rawBoard = doc.board;
  if (rawBoard === null || typeof rawBoard !== 'object') return false;
  const cleanBoard: BoardMap = {};
  const keys: string[] = [];
  for (const key of Object.keys(rawBoard)) {
    const val = rawBoard[key] as unknown;
    if (val === undefined) continue;
    if (FORBIDDEN_KEYS.has(key) || typeof val !== 'string') return false;
    cleanBoard[key] = val;
    keys.push(key);
  }
  if (keys.length !== CANONICAL_KEYS.length) return false;
  for (let i = 0; i < CANONICAL_KEYS.length; i++) {
    if (keys[i] !== CANONICAL_KEYS[i]) return false;
  }
  const rawPrev = doc.prevBoard as unknown;
  if (rawPrev === null || typeof rawPrev !== 'object') return false;
  const prevRecord = rawPrev as Record<string, unknown>;
  const cleanPrev: Record<string, string | null> = {};
  for (const key of CANONICAL_KEYS) {
    const pv = prevRecord[key];
    const bv = cleanBoard[key];
    if (pv !== undefined && pv !== null && typeof pv !== 'string') return false;
    if (typeof pv === 'string' && pv.length > MAX_POLICY_STR) {
      if (bv !== pv) return false;
      cleanPrev[key] = LONG_STR_SENTINEL;
      cleanBoard[key] = LONG_STR_SENTINEL;
      continue;
    }
    if (bv.length > MAX_POLICY_STR) return false;
    if (pv !== undefined) cleanPrev[key] = pv;
  }
  const rawLast = doc.lastMove as { path?: unknown; captures?: unknown } | null | undefined;
  if (!rawLast || typeof rawLast !== 'object') return false;
  const rawPath = rawLast.path;
  const rawCaptures = rawLast.captures;
  if (
    !Array.isArray(rawPath) ||
    !Array.isArray(rawCaptures) ||
    rawPath.length < 2 ||
    rawPath.length > 10 ||
    rawCaptures.length > 9
  ) {
    return false;
  }
  const cleanPath: string[] = [];
  for (let i = 0; i < rawPath.length; i++) {
    const elem = rawPath[i];
    if (typeof elem !== 'string') return false;
    cleanPath.push(elem.length > MAX_POLICY_STR ? elem.slice(0, 2) : elem);
  }
  const cleanCaptures: string[] = [];
  for (let i = 0; i < rawCaptures.length; i++) {
    const elem = rawCaptures[i];
    if (typeof elem !== 'string') return false;
    cleanCaptures.push(elem.length > MAX_POLICY_STR ? elem.slice(0, 2) : elem);
  }
  const status = doc.status as unknown;
  const winner = doc.winner as unknown;
  if (typeof status !== 'string' || status.length > MAX_POLICY_STR) return false;
  if (status !== 'resigned' && (typeof winner !== 'string' || winner.length > MAX_POLICY_STR)) {
    return false;
  }
  const safeTurn = normalizeSeat(doc.currentTurn);
  const safeWinner = status === 'resigned' ? '' : (winner as string);
  const safeMoveCount =
    typeof moveCount === 'number' && Number.isSafeInteger(moveCount) ? moveCount : 1;
  return policyVerifyMove(
    safeMoveCount,
    safeTurn,
    { path: cleanPath, captures: cleanCaptures },
    cleanPrev,
    cleanBoard,
    status,
    safeWinner,
  ) as boolean;
}

export const checkers: GameDefinition<CheckersFields, Move> = {
  id: COLLECTION,
  title: 'Checkers',
  logic: {
    initial: initialFields,
    legalMoves: () => [],
    apply: (state) => state,
    outcome: () => ({ status: 'playing' }),
  },
  toFields: (state) => ({ ...state }),
  fromFields: (data) => data as unknown as CheckersFields,
};
