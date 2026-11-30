// GENERATED declarations from games/uno/policies/uno.policy by scripts/compile-arcade-policies.mjs. Do not edit.
// Generated TypeScript declarations (.d.mts) for standalone @pyric/rules policy module.

export declare function colors(): unknown;
export declare function colorNames(): unknown;
export declare function deckSize(): unknown;
export declare function handSize(): unknown;
export declare function maxPlayers(): unknown;
export declare function collection(): unknown;
export declare function colorOf(card: unknown): unknown;
export declare function valueOf(card: unknown): unknown;
export declare function isWild(card: unknown): unknown;
export declare function fullDeck(): unknown;
export declare function shuffleDeck(rolls: unknown): unknown;
export declare function canPlay(card: unknown, color: unknown, value: unknown): unknown;
export declare function frameFor(card: unknown, chosen: unknown): unknown;
export declare function cardFrames(): unknown;
export declare function matchPath(id: unknown): unknown;
export declare function createdMatch(host: unknown): unknown;
export declare function joinOps(id: unknown, status: unknown, players: unknown, counts: unknown, uid: unknown): unknown;
export declare function startOps(id: unknown, playerCount: unknown): unknown;
export declare function deckOpsChunk(id: unknown, cards: unknown, offset: unknown): unknown;
export declare function dealOps(id: unknown, host: unknown, players: unknown, deck: unknown): unknown;
export declare function afterPlay(m: unknown, index: unknown, card: unknown, chosen: unknown): unknown;
export declare function playOpsPlan(id: unknown, m: unknown, index: unknown, card: unknown, chosen: unknown): unknown;
export declare function afterDraw(m: unknown): unknown;
export declare function drawOpsPlan(id: unknown, m: unknown): unknown;
export declare function handIndexes(drawEntries: unknown, playedList: unknown, uid: unknown): unknown;
