// GENERATED declarations from games/chess/policies/chess-logic.policy by scripts/compile-arcade-policies.mjs. Do not edit.
// Generated TypeScript declarations (.d.mts) for standalone @pyric/rules policy module.

export declare function squareName(sq: unknown): unknown;
export declare function squareOf(name: unknown): unknown;
export declare function initialPosition(): unknown;
export declare function attacked(board: unknown, sq: unknown, by: unknown): unknown;
export declare function inCheck(pos: unknown, color: unknown): unknown;
export declare function applyMove(pos: unknown, move: unknown): unknown;
export declare function legalMoves(pos: unknown): unknown;
export declare function isLegal(pos: unknown, move: unknown): unknown;
export declare function outcome(pos: unknown): unknown;
export declare function colorOf(seat: unknown): unknown;
export declare function toMap(board: unknown): unknown;
export declare function fromMap(boardMap: unknown): unknown;
export declare function positionOf(board: unknown, castling: unknown, enPassant: unknown, currentTurn: unknown): unknown;
export declare function initialFields(): unknown;
export declare function moveUpdate(board: unknown, castling: unknown, enPassant: unknown, currentTurn: unknown, moveCount: unknown, move: unknown): unknown;
export declare function verifyMove(doc: unknown): unknown;
