// GENERATED declarations from games/reversi/policies/reversi-logic.policy by scripts/compile-arcade-policies.mjs. Do not edit.
// Generated TypeScript declarations (.d.mts) for standalone @pyric/rules policy module.

export declare function directions(): unknown;
export declare function other(side: unknown): unknown;
export declare function fileOf(sq: unknown): unknown;
export declare function rankOf(sq: unknown): unknown;
export declare function squareAt(file: unknown, rank: unknown): unknown;
export declare function squareName(sq: unknown): unknown;
export declare function squareOfName(name: unknown): unknown;
export declare function initialPosition(): unknown;
export declare function reach(board: unknown, sq: unknown, side: unknown, dir: unknown): unknown;
export declare function flipsIn(board: unknown, sq: unknown, side: unknown, dir: unknown): unknown;
export declare function runsOf(board: unknown, sq: unknown, side: unknown): unknown;
export declare function isLegal(pos: unknown, sq: unknown): unknown;
export declare function legalMoves(pos: unknown): unknown;
export declare function applyMove(pos: unknown, sq: unknown): unknown;
export declare function counts(board: unknown): unknown;
export declare function next(board: unknown, toMove: unknown): unknown;
export declare function matchPath(id: unknown): unknown;
export declare function sideOfSeat(seat: unknown): unknown;
export declare function squareKey(sq: unknown): unknown;
export declare function squareOfKey(key: unknown): unknown;
export declare function toMap(board: unknown): unknown;
export declare function fromMap(boardMap: unknown): unknown;
export declare function positionOf(boardMap: unknown, seat: unknown): unknown;
export declare function initialFields(): unknown;
export declare function moveUpdate(boardMap: unknown, currentTurn: unknown, moveCount: unknown, sq: unknown): unknown;
export declare function passUpdate(boardMap: unknown, currentTurn: unknown, moveCount: unknown): unknown;
export declare function moveOps(id: unknown, boardMap: unknown, currentTurn: unknown, moveCount: unknown, sq: unknown): unknown;
export declare function passOps(id: unknown, boardMap: unknown, currentTurn: unknown, moveCount: unknown): unknown;
export declare function mustPass(status: unknown, boardMap: unknown, currentTurn: unknown): unknown;
export declare function verifyMove(moveCount: unknown, currentTurn: unknown, board: unknown, prevBoard: unknown, lastAt: unknown, lastRuns: unknown, docCounts: unknown, status: unknown, winner: unknown): unknown;
