// GENERATED declarations from games/yacht/policies/yacht.policy by scripts/compile-arcade-policies.mjs. Do not edit.
// Generated TypeScript declarations (.d.mts) for standalone @pyric/rules policy module.

export declare function collection(): unknown;
export declare function maxPlayers(): unknown;
export declare function diceCount(): unknown;
export declare function rollsPerTurn(): unknown;
export declare function noKeep(): unknown;
export declare function categories(): unknown;
export declare function categoryLabels(): unknown;
export declare function freshCard(): unknown;
export declare function points(category: unknown, dice: unknown): unknown;
export declare function unused(card: unknown): unknown;
export declare function matchPath(id: unknown): unknown;
export declare function createdMatch(host: unknown): unknown;
export declare function scoreKey(seat: unknown): unknown;
export declare function emptyNonces(players: unknown): unknown;
export declare function missingNonces(commit: unknown, playerCount: unknown, turn: unknown, nonces: unknown): unknown;
export declare function totalTurns(playerCount: unknown): unknown;
export declare function rollInput(salt: unknown, nonces: unknown): unknown;
export declare function derivedFacesFromHash(hashHex: unknown): unknown;
export declare function rolledDiceFromHash(dice: unknown, keep: unknown, hashHex: unknown): unknown;
export declare function isHex(value: unknown, length: unknown): unknown;
export declare function afterJoin(m: unknown, uid: unknown): unknown;
export declare function afterStart(m: unknown): unknown;
export declare function afterCommit(m: unknown, commit: unknown, keep: unknown): unknown;
export declare function afterNonce(m: unknown, seat: unknown, nonce: unknown): unknown;
export declare function afterReveal(m: unknown, salt: unknown, saltCommit: unknown, rollHash: unknown): unknown;
export declare function result(totals: unknown): unknown;
export declare function afterScore(m: unknown, category: unknown): unknown;
export declare function updateOps(id: unknown, next: unknown): unknown;
export declare function joinOps(id: unknown, m: unknown, uid: unknown): unknown;
export declare function startOps(id: unknown, m: unknown): unknown;
export declare function commitOps(id: unknown, m: unknown, commit: unknown, keep: unknown): unknown;
export declare function nonceOps(id: unknown, m: unknown, seat: unknown, nonce: unknown): unknown;
export declare function revealOps(id: unknown, m: unknown, salt: unknown, saltCommit: unknown, rollHash: unknown): unknown;
export declare function scoreOps(id: unknown, m: unknown, category: unknown): unknown;
export declare function bestCategory(card: unknown, dice: unknown): unknown;
