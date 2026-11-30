// GENERATED declarations from games/pool/policies/pool-logic.policy by scripts/compile-arcade-policies.mjs. Do not edit.
// Generated TypeScript declarations (.d.mts) for standalone @pyric/rules policy module.

export declare function solids(): unknown;
export declare function stripes(): unknown;
export declare function initialFields(rack: unknown): unknown;
export declare function groupOf(seat: unknown, hostGroup: unknown): unknown;
export declare function groupBalls(group: unknown): unknown;
export declare function shotUpdate(seat: unknown, hostGroup: unknown, docBalls: unknown, docPotted: unknown, moveCount: unknown, shot: unknown, resBalls: unknown, newly: unknown, scratch: unknown): unknown;
export declare function verifyShotResult(docBalls: unknown, docPotted: unknown, prevPotted: unknown, docScratch: unknown, resBalls: unknown, newlyPotted: unknown, resScratch: unknown): unknown;
export declare function legalMoves(): unknown;
export declare function outcome(): unknown;
