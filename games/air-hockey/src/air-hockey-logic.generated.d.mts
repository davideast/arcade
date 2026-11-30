// GENERATED declarations from games/air-hockey/policies/air-hockey-logic.policy by scripts/compile-arcade-policies.mjs. Do not edit.
// Generated TypeScript declarations (.d.mts) for standalone @pyric/rules policy module.

export declare function trunc2(v: unknown): unknown;
export declare function matchPath(id: unknown): unknown;
export declare function initialFields(): unknown;
export declare function legalMoves(): unknown;
export declare function outcome(): unknown;
export declare function finishOps(id: unknown, score: unknown): unknown;
export declare function forfeitOps(id: unknown, seat: unknown, score: unknown): unknown;
export declare function livePath(id: unknown, hostUid: unknown): unknown;
export declare function frameOf(world: unknown): unknown;
export declare function startMetaOp(id: unknown, hostUid: unknown, guestUid: unknown): unknown;
export declare function startLiveOp(id: unknown, hostUid: unknown, world: unknown): unknown;
export declare function frameOp(id: unknown, hostUid: unknown, world: unknown, scored: unknown): unknown;
export declare function malletOp(id: unknown, hostUid: unknown, p: unknown): unknown;
export declare function presencePath(id: unknown, hostUid: unknown, side: unknown): unknown;
export declare function presenceOp(id: unknown, hostUid: unknown, side: unknown, present: unknown): unknown;
export declare function forfeitMetaOp(id: unknown, hostUid: unknown, side: unknown): unknown;
export declare function resignMetaOp(id: unknown, hostUid: unknown, side: unknown): unknown;
export declare function resultMatchesLive(endedBy: unknown, docWinner: unknown, docHostScore: unknown, docGuestScore: unknown, hasMeta: unknown, metaStatus: unknown, metaWinner: unknown, hasLiveScore: unknown, liveHostScore: unknown, liveGuestScore: unknown): unknown;
