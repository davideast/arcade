// GENERATED declarations from games/sokoban/policies/sokoban.policy by scripts/compile-arcade-policies.mjs. Do not edit.
// Generated TypeScript declarations (.d.mts) for standalone @pyric/rules policy module.

export declare function collection(): unknown;
export declare function maxMoves(): unknown;
export declare function contentType(): unknown;
export declare function dirs(): unknown;
export declare function evalNode4(w: unknown, h: unknown, walls: unknown, goals: unknown, p: unknown, b0: unknown, b1: unknown, b2: unknown, b3: unknown): unknown;
export declare function evalNode6(w: unknown, h: unknown, walls: unknown, goals: unknown, p: unknown, b0: unknown, b1: unknown, b2: unknown, b3: unknown, b4: unknown, b5: unknown): unknown;
export declare function evalNode4P(w: unknown, h: unknown, walls: unknown, pg: unknown, p: unknown, pb: unknown): unknown;
export declare function evalNode6PB(w: unknown, walls: unknown, gLo: unknown, gHi: unknown, p: unknown, bLo: unknown, bHi: unknown): unknown;
export declare function evalNode6PO(whp: unknown, gLo: unknown, gHi: unknown, bLo: unknown, bHi: unknown): unknown;
export declare function parseLevel(rows: unknown): unknown;
export declare function neighbor(width: unknown, height: unknown, at: unknown, d: unknown): unknown;
export declare function evalNode(w: unknown, h: unknown, walls: unknown, goals: unknown, player: unknown, boxes: unknown): unknown;
export declare function step(level: unknown, pos: unknown, d: unknown): unknown;
export declare function isSolved(level: unknown, pos: unknown): unknown;
export declare function letter(d: unknown, pushed: unknown): unknown;
export declare function countPushes(moves: unknown): unknown;
export declare function replayChunk(level: unknown, startPos: unknown, startPushes: unknown, startIdx: unknown, alreadySorted: unknown, moves: unknown): unknown;
export declare function replay(level: unknown, moves: unknown): unknown;
export declare function scoresPath(level: unknown): unknown;
export declare function scorePath(level: unknown, uid: unknown): unknown;
export declare function objectPath(uid: unknown, level: unknown, solve: unknown, moves: unknown, pushes: unknown): unknown;
export declare function buildSolveWrites(uid: unknown, level: unknown, solve: unknown, moveCount: unknown, pushes: unknown, text: unknown): unknown;
export declare function solveWrites(uid: unknown, level: unknown, solve: unknown, moves: unknown): unknown;
export declare function improves(best: unknown, next: unknown): unknown;
export declare function compareRankKey(aMoves: unknown, aPushes: unknown, aMillis: unknown, bMoves: unknown, bPushes: unknown, bMillis: unknown): unknown;
export declare function verifyReplayResult(entry: unknown, result: unknown, metadata: unknown): unknown;
export declare function verifyEntry(level: unknown, entry: unknown, text: unknown, metadata: unknown): unknown;
