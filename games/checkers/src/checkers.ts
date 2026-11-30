/**
 * American checkers: men move one square diagonally forward, kings in any
 * diagonal direction; a capture jumps an adjacent opponent onto the empty
 * square beyond, captures are mandatory, a capturing piece keeps jumping while
 * it can, and a man reaching the far row is crowned and its move ends. A player
 * with no legal move loses.
 *
 * Squares are 0..63 with row 0 at the top (rank 8), as drawn. Dark ('d') starts
 * on the bottom three rows and moves first; light ('l') starts on the top.
 * Pieces: 'd' or 'l' for men, 'D' or 'L' for kings.
 */
import {
  applyMove as policyApplyMove,
  hasLost as policyHasLost,
  initialPosition as policyInitialPosition,
  isLegal as policyIsLegal,
  isPlayable as policyIsPlayable,
  legalMoves as policyLegalMoves,
  sideOf as policySideOf,
  squareName as policySquareName,
  squareOf as policySquareOf,
} from './checkers-logic.generated.mjs';

export type Side = 'd' | 'l';
export type Piece = 'd' | 'l' | 'D' | 'L';
export type Board = (Piece | '')[];

export interface Position {
  board: Board;
  turn: Side;
}

/** A move is the squares the piece visits, and the squares it captures on the way. */
export interface Move {
  path: number[];
  captures: number[];
}

const MAX_POLICY_STR = 4096;
const LONG_STR_SENTINEL = '?';
const LONG_TURN_SENTINEL = '?!';

function sanitizeBoard(board: Board): Board {
  const oversize = board.length > MAX_POLICY_STR;
  const limit = oversize ? 64 : board.length;
  let copy: Board | null = null;
  for (let i = 0; i < limit; i++) {
    const cell = board[i] as unknown;
    if (typeof cell === 'string' && cell.length > MAX_POLICY_STR) {
      if (copy === null) copy = board.slice(0, limit);
      copy[i] = LONG_STR_SENTINEL as Piece;
    }
  }
  return copy ?? (oversize ? board.slice(0, 64) : board);
}

function sanitizeTurn(turn: Side): Side {
  return typeof turn === 'string' && turn.length > MAX_POLICY_STR
    ? (LONG_TURN_SENTINEL as Side)
    : turn;
}

export function squareName(sq: number): string {
  if (!Number.isSafeInteger(sq) || sq < 0) return `${'abcdefgh'[sq % 8]}${8 - Math.floor(sq / 8)}`;
  return policySquareName(sq) as string;
}

export function squareOf(name: string): number {
  if (typeof name !== 'string') {
    const raw = name as unknown as Record<number, string>;
    return (8 - Number(raw[1])) * 8 + 'abcdefgh'.indexOf(raw[0]);
  }
  if (name.length < 2 || name.length > MAX_POLICY_STR || name[1] < '0' || name[1] > '9') {
    return (8 - Number(name[1])) * 8 + 'abcdefgh'.indexOf(name[0]);
  }
  return policySquareOf(name) as number;
}

/** Playing squares are the dark ones: a1, c1, ... where row + column is odd. */
export const isPlayable = (sq: number): boolean =>
  Number.isSafeInteger(sq) ? (policyIsPlayable(sq) as boolean) : false;

export function initialPosition(): Position {
  return policyInitialPosition() as Position;
}

export const sideOf = (p: Piece | ''): Side | '' =>
  typeof p === 'string' && p.length > MAX_POLICY_STR
    ? (p.toLowerCase() as Side | '')
    : (policySideOf(p) as Side | '');

export function legalMoves(pos: Position): Move[] {
  return policyLegalMoves({
    board: sanitizeBoard(pos.board),
    turn: sanitizeTurn(pos.turn),
  }) as Move[];
}

export function applyMove(pos: Position, move: Move): Position {
  const board = sanitizeBoard(pos.board);
  const turn = sanitizeTurn(pos.turn);
  const next = policyApplyMove(
    { board, turn },
    { path: move.path, captures: move.captures },
  ) as Position;
  if (board !== pos.board) {
    const from = Math.floor(move.path[0]);
    const to = Math.floor(move.path[move.path.length - 1]);
    const captured = new Set(move.captures.map((sq) => Math.floor(sq)));
    const restoreLen = next.board.length;
    for (let i = 0; i < restoreLen; i++) {
      if (i === from || i === to || captured.has(i)) continue;
      const orig = pos.board[i] as unknown;
      if (typeof orig === 'string' && orig.length > MAX_POLICY_STR) {
        next.board[i] = orig as Piece;
      }
    }
    const origFrom = pos.board[from] as unknown;
    if (typeof origFrom === 'string' && origFrom.length > MAX_POLICY_STR) {
      const farRow = pos.turn === 'd' ? 0 : 7;
      next.board[to] = (Math.floor(to / 8) === farRow ? origFrom.toUpperCase() : origFrom) as Piece;
    }
    if (pos.board.length > restoreLen) {
      for (let i = restoreLen; i < pos.board.length; i++) next.board.push(pos.board[i]);
    }
  }
  return next;
}

function copyFiniteNums(values: number[]): number[] | null {
  const out = new Array<number>(values.length);
  for (let i = 0; i < values.length; i++) {
    const value = values[i];
    if (!Number.isFinite(value)) return null;
    out[i] = value;
  }
  return out;
}

export function isLegal(pos: Position, move: Move): boolean {
  const { path, captures } = move;
  if (
    !Array.isArray(path) ||
    !Array.isArray(captures) ||
    path.length < 2 ||
    path.length > 10 ||
    captures.length > 9
  ) {
    return false;
  }
  const cleanPath = copyFiniteNums(path);
  if (cleanPath === null) return false;
  const cleanCaptures = copyFiniteNums(captures);
  if (cleanCaptures === null) return false;
  return policyIsLegal(
    { board: sanitizeBoard(pos.board), turn: sanitizeTurn(pos.turn) },
    { path: cleanPath, captures: cleanCaptures },
  ) as boolean;
}

/** The side to move has lost when it has no legal move. */
export function hasLost(pos: Position): boolean {
  return policyHasLost({
    board: sanitizeBoard(pos.board),
    turn: sanitizeTurn(pos.turn),
  }) as boolean;
}
