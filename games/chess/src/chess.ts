/**
 * Chess rules: move generation with castling, en passant and promotion, check,
 * checkmate and stalemate. Pure and synchronous, shared by the browser and the
 * rules test.
 *
 * Thin typed wrapper over `policies/chess-logic.policy` compiled to
 * `./chess-logic.generated.mjs` (shared runtime `@games/turn-net/policy-runtime`).
 *
 * Squares are 0..63, a8 = 0 through h1 = 63 (row 0 is rank 8), matching how
 * the board is drawn. Pieces are two-letter codes: color ('w' | 'b') then
 * kind ('p' | 'n' | 'b' | 'r' | 'q' | 'k').
 */
import {
  applyMove as policyApplyMove,
  attacked as policyAttacked,
  inCheck as policyInCheck,
  initialPosition as policyInitialPosition,
  isLegal as policyIsLegal,
  legalMoves as policyLegalMoves,
  outcome as policyOutcome,
  squareName as policySquareName,
  squareOf as policySquareOf,
} from './chess-logic.generated.mjs';

export type Color = 'w' | 'b';
export type Kind = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type Piece = `${Color}${Kind}`;
export type Board = (Piece | '')[];

export interface Position {
  board: Board;
  turn: Color;
  /** Castling rights still available: any of 'K', 'Q', 'k', 'q'. */
  castling: string;
  /** The square a pawn skipped over on the last move, or -1. */
  enPassant: number;
}

export interface Move {
  from: number;
  to: number;
  /** Promotion piece kind, for a pawn reaching the last rank. */
  promotion?: Exclude<Kind, 'p' | 'k'>;
}

export const FILES = 'abcdefgh';

function plainPosition(pos: Position): Position {
  return { board: pos.board, turn: pos.turn, castling: pos.castling, enPassant: pos.enPassant };
}

function sanitizeMove(move: Move): Move {
  return move.promotion !== undefined
    ? { from: move.from, to: move.to, promotion: move.promotion }
    : { from: move.from, to: move.to };
}

export function squareName(sq: number): string {
  if (!Number.isInteger(sq) || sq < 0 || sq > 63) return `${FILES[sq % 8]}${8 - Math.floor(sq / 8)}`;
  return policySquareName(sq) as string;
}

export function squareOf(name: string): number {
  if (name.length < 2 || !/^[0-9]$/.test(name[1])) {
    return (8 - Number(name[1])) * 8 + FILES.indexOf(name[0]);
  }
  return policySquareOf(name) as number;
}

export function initialPosition(): Position {
  return policyInitialPosition() as Position;
}

/** Whether `by` attacks `sq` on `board`. */
export function attacked(board: Board, sq: number, by: Color): boolean {
  return policyAttacked(board, sq, by) as boolean;
}

export function inCheck(pos: Position, color: Color = pos.turn): boolean {
  return policyInCheck(plainPosition(pos), color) as boolean;
}

/** The position after `move`, without checking that it's legal. */
export function applyMove(pos: Position, move: Move): Position {
  return policyApplyMove(plainPosition(pos), sanitizeMove(move)) as Position;
}

export function legalMoves(pos: Position): Move[] {
  return policyLegalMoves(plainPosition(pos)) as Move[];
}

export function isLegal(pos: Position, move: Move): boolean {
  if (!Number.isInteger(move.from) || !Number.isInteger(move.to)) return false;
  return policyIsLegal(plainPosition(pos), sanitizeMove(move)) as boolean;
}

export type Outcome = 'playing' | 'checkmate' | 'stalemate';

export function outcome(pos: Position): Outcome {
  return policyOutcome(plainPosition(pos)) as Outcome;
}
