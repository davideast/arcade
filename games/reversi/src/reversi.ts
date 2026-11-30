/**
 * Reversi (Othello) on an 8x8 board. Dark ('d') moves first from the standard
 * start: light on d4 and e5, dark on d5 and e4. A move places a disc on an
 * empty square so that it brackets at least one straight run of opponent
 * discs, in any of the eight directions, against another of the mover's
 * discs; every bracketed run flips. A player with no such move passes, and
 * the game ends when neither player can move. The player with more discs
 * wins; equal counts draw.
 *
 * Squares are 0..63 with row 0 at the top (rank 8), as drawn.
 */
import {
  applyMove as policyApplyMove,
  counts as policyCounts,
  directions as policyDirections,
  fileOf as policyFileOf,
  flipsIn as policyFlipsIn,
  initialPosition as policyInitialPosition,
  isLegal as policyIsLegal,
  legalMoves as policyLegalMoves,
  next as policyNext,
  other as policyOther,
  rankOf as policyRankOf,
  reach as policyReach,
  runsOf as policyRunsOf,
  squareAt as policySquareAt,
  squareName as policySquareName,
  squareOfName as policySquareOfName,
} from './reversi-logic.generated.mjs';

export type Side = 'd' | 'l';
export type Cell = Side | '';
export type Board = Cell[];

export interface Position {
  board: Board;
  turn: Side;
}

/**
 * The eight directions as [file step, rank step], in the order of a move's
 * stored runs. The rules step through the same order by key: +1, +11, +10,
 * +9, -1, -11, -10, -9 (east, north-east, north, north-west, west,
 * south-west, south, south-east).
 */
export const DIRECTIONS: readonly (readonly [number, number])[] =
  policyDirections() as readonly (readonly [number, number])[];

export const other = (side: Side): Side => policyOther(side) as Side;

export const fileOf = (sq: number) => {
  if (!Number.isInteger(sq)) return sq % 8;
  if (Object.is(sq, -0) || (sq < 0 && sq % 8 === 0)) return -0;
  return policyFileOf(sq) as number;
};

export const rankOf = (sq: number) =>
  !Number.isFinite(sq) ? 8 - Math.floor(sq / 8) : (policyRankOf(sq) as number);

/** The square at file 0..7 and rank 1..8, or -1 off the board. */
export function squareAt(file: number, rank: number): number {
  return policySquareAt(file, rank) as number;
}

/** The square's name for people: 'a1' .. 'h8'. */
export function squareName(sq: number): string {
  if (!Number.isInteger(sq)) return `${'abcdefgh'[sq % 8]}${8 - Math.floor(sq / 8)}`;
  return policySquareName(sq) as string;
}

export function squareOfName(name: string): number {
  if (name.length > 0 && 'abcdefgh'.includes(name[0]) && Number.isNaN(Number(name[1]))) return NaN;
  return policySquareOfName(name) as number;
}

export function initialPosition(): Position {
  return policyInitialPosition() as Position;
}

/** The number of opponent discs in an unbroken line from `sq` in direction `dir`, 0..7. */
export function reach(board: Board, sq: number, side: Side, dir: number): number {
  if (!Number.isInteger(dir)) throw new TypeError('Invalid direction index');
  return policyReach(board, sq, side, dir) as number;
}

/** The discs a move at `sq` flips in direction `dir`: the reach when a disc of `side` ends it, else 0. */
export function flipsIn(board: Board, sq: number, side: Side, dir: number): number {
  if (!Number.isInteger(dir)) throw new TypeError('Invalid direction index');
  return policyFlipsIn(board, sq, side, dir) as number;
}

/** The reach in each direction, the record a move stores. */
export function runsOf(board: Board, sq: number, side: Side): number[] {
  return policyRunsOf(board, sq, side) as number[];
}

export function isLegal(pos: Position, sq: number): boolean {
  if (!Number.isInteger(sq)) return false;
  return policyIsLegal({ board: pos.board, turn: pos.turn }, sq) as boolean;
}

export function legalMoves(pos: Position): number[] {
  return policyLegalMoves({ board: pos.board, turn: pos.turn }) as number[];
}

export interface Placed {
  board: Board;
  /** The reach in each direction, as stored in the match. */
  runs: number[];
  /** The squares that flipped. */
  flipped: number[];
}

export function applyMove(pos: Position, sq: number): Placed {
  return policyApplyMove({ board: pos.board, turn: pos.turn }, sq) as Placed;
}

export function counts(board: Board): { d: number; l: number } {
  return policyCounts(board) as { d: number; l: number };
}

/** What follows a position: the side to move plays, passes, or the game is over. */
export function next(board: Board, toMove: Side): 'move' | 'pass' | 'over' {
  return policyNext(board, toMove) as 'move' | 'pass' | 'over';
}
