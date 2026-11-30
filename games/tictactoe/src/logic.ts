import type { GameDefinition, GameLogic, Outcome, Seat } from '@games/turn-net/types';
import {
  applyMove as policyApplyMove,
  cellName as policyCellName,
  cellNames as policyCellNames,
  fromBoardMap as policyFromBoardMap,
  initialBoard as policyInitialBoard,
  legalMoves as policyLegalMoves,
  lines as policyLines,
  outcome as policyOutcome,
  toFields as policyToFields,
} from './tictactoe-logic.generated.mjs';

/** Cells in row-major order: index = row * 3 + col. */
export type Cell = '' | Seat;
export type Board = Cell[];
/** A move is the index of the cell to mark. */
export type Move = number;

export const SIZE = 3;

export const LINES: ReadonlyArray<readonly [number, number, number]> =
  policyLines() as ReadonlyArray<readonly [number, number, number]>;

export function cellName(index: number): string {
  if (!Number.isInteger(index)) return `c${index % SIZE}r${Math.floor(index / SIZE)}`;
  return policyCellName(index) as string;
}

export const CELL_NAMES: string[] = policyCellNames() as string[];

export const logic: GameLogic<Board, Move> = {
  initial: () => policyInitialBoard() as Board,

  legalMoves: (board) => policyLegalMoves(board) as Move[],

  apply(board, move, seat) {
    if (!Number.isInteger(move)) throw new Error(`Cell ${cellName(move)} is taken`);
    return policyApplyMove(board, move, seat) as Board;
  },

  outcome: (board) => policyOutcome(board) as Outcome,
};

export const ticTacToe: GameDefinition<Board, Move> = {
  id: 'tictactoe',
  title: 'Tic-Tac-Toe',
  logic,
  toFields: (board, move) => policyToFields(board, move) as Record<string, unknown>,
  fromFields: (data) => {
    const raw = data.board as Record<string, Cell | null | undefined>;
    const normalized: Record<string, Cell | null> = {};
    for (const [k, v] of Object.entries(raw)) {
      if (v !== undefined) normalized[k] = v;
    }
    return policyFromBoardMap(normalized) as Board;
  },
};
