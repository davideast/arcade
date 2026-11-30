/**
 * Chess on the match document. The host plays white.
 *
 * Thin typed wrapper over `policies/chess-logic.policy` compiled to
 * `./chess-logic.generated.mjs` (shared runtime `@games/turn-net/policy-runtime`).
 *
 * The Security Rules check what one move can change without searching the
 * board: the mover's turn, that the moving piece is theirs, that it arrives on
 * the target square (or promotes there), that the from-square empties, that no
 * king is captured, and that only the squares a move touches change. They
 * can't check piece geometry, check, or a checkmate claim; each document keeps
 * the position before the move, and every client replays the move with the
 * chess rules and flags one that doesn't hold (`verifyMove`).
 */
import type { GameDefinition, Seat } from '@games/turn-net/types';
import type { MatchDoc } from '@games/turn-net/transitions';
import type { Board, Color, Move, Position } from './chess.ts';
import {
  colorOf as policyColorOf,
  fromMap as policyFromMap,
  initialFields as policyInitialFields,
  moveUpdate as policyMoveUpdate,
  positionOf as policyPositionOf,
  toMap as policyToMap,
  verifyMove as policyVerifyMove,
} from './chess-logic.generated.mjs';

export const COLLECTION = 'chess';

/** Squares by name ('a8' .. 'h1') to piece codes, '' when empty. */
export type BoardMap = Record<string, string>;

export interface StoredMove {
  from: string;
  to: string;
  /** '' or the promotion kind. */
  promotion: string;
  /** Other squares the move changes: the rook for castling, the captured pawn for en passant. */
  extra: string[];
}

export interface ChessFields {
  board: BoardMap;
  castling: string;
  enPassant: string;
  prevBoard: BoardMap;
  prevCastling: string;
  prevEnPassant: string;
  lastMove: StoredMove;
}

export type ChessDoc = MatchDoc & ChessFields;

function stripUndefined(map: Record<string, string | null | undefined>): Record<string, string | null> {
  const clean: Record<string, string | null> = {};
  for (const [k, v] of Object.entries(map)) {
    if (v !== undefined) clean[k] = v;
  }
  return clean;
}

const CANONICAL_SQUARES: readonly string[] = Object.keys((policyInitialFields() as ChessFields).board);

export const colorOf = (seat: Seat): Color => policyColorOf(seat) as Color;

export function toMap(board: Board): BoardMap {
  return policyToMap(board) as BoardMap;
}

export function fromMap(map: BoardMap): Board {
  return policyFromMap(stripUndefined(map)) as Board;
}

export function positionOf(doc: Pick<ChessDoc, 'board' | 'castling' | 'enPassant' | 'currentTurn'>): Position {
  return policyPositionOf(stripUndefined(doc.board), doc.castling, doc.enPassant, doc.currentTurn) as Position;
}

export function initialFields(): ChessFields {
  return policyInitialFields() as ChessFields;
}

type MoveUpdateResult = {
  board: BoardMap;
  castling: string;
  enPassant: string;
  prevBoard: BoardMap;
  prevCastling: string;
  prevEnPassant: string;
  lastMove: StoredMove;
  currentTurn: Seat;
  moveCount: number;
  status: 'won' | 'draw' | 'playing';
  winner: '' | Seat;
};

/** The update for `move` from the stored position. */
export function moveUpdate(doc: ChessDoc, move: Move): MoveUpdateResult {
  const cleanMove = move.promotion !== undefined
    ? { from: move.from, to: move.to, promotion: move.promotion }
    : { from: move.from, to: move.to };
  const update = policyMoveUpdate(
    stripUndefined(doc.board),
    doc.castling,
    doc.enPassant,
    doc.currentTurn,
    doc.moveCount,
    cleanMove,
  ) as MoveUpdateResult;
  return update satisfies Partial<ChessDoc>;
}

/**
 * Whether the last move is a legal chess move that produced the stored board,
 * rights, en passant square and result. The rules can't check this.
 */
export function verifyMove(doc: ChessDoc): boolean {
  if (doc.moveCount === 0) return true;
  const board = stripUndefined(doc.board);
  const keys = Object.keys(board);
  if (keys.length !== 64 || keys.some((k, i) => k !== CANONICAL_SQUARES[i])) return false;
  return policyVerifyMove({
    moveCount: doc.moveCount,
    currentTurn: doc.currentTurn,
    status: doc.status,
    winner: doc.winner,
    board,
    castling: doc.castling,
    enPassant: doc.enPassant,
    prevBoard: stripUndefined(doc.prevBoard),
    prevCastling: doc.prevCastling,
    prevEnPassant: doc.prevEnPassant,
    lastMove: {
      from: doc.lastMove.from,
      to: doc.lastMove.to,
      promotion: doc.lastMove.promotion,
      extra: doc.lastMove.extra,
    },
  }) as boolean;
}

/** Lobby definition for the shared turn-net create and join. */
export const chess: GameDefinition<ChessFields, Move> = {
  id: COLLECTION,
  title: 'Chess',
  logic: {
    initial: initialFields,
    legalMoves: () => [],
    apply: (state) => state,
    outcome: () => ({ status: 'playing' }),
  },
  toFields: (state) => ({ ...state }),
  fromFields: (data) => data as unknown as ChessFields,
};
