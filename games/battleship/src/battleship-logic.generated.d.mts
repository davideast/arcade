// GENERATED declarations from games/battleship/policies/battleship-logic.policy by scripts/compile-arcade-policies.mjs. Do not edit.
// Generated TypeScript declarations (.d.mts) for standalone @pyric/rules policy module.

export declare function collection(): unknown;
export declare function boardSize(): unknown;
export declare function fleet(): unknown;
export declare function fleetCells(): unknown;
export declare function shipNames(): unknown;
export declare function matchPath(id: unknown): unknown;
export declare function shipCells(length: unknown, start: unknown, dir: unknown): unknown;
export declare function inBounds(length: unknown, start: unknown, dir: unknown): unknown;
export declare function canPlace(placed: unknown, index: unknown, start: unknown, dir: unknown): unknown;
export declare function boardDoc(placements: unknown): unknown;
export declare function validFleet(placements: unknown): unknown;
export declare function createdMatch(host: unknown): unknown;
export declare function joinOps(id: unknown, uid: unknown): unknown;
export declare function readyOps(id: unknown, ownerUid: unknown, otherReady: unknown, seat: unknown, placements: unknown): unknown;
export declare function shotId(seat: unknown, cell: unknown): unknown;
export declare function shotUpdate(seat: unknown, prevHits: unknown, moveCount: unknown, cell: unknown, hit: unknown): unknown;
export declare function shotOps(id: unknown, seat: unknown, shooterUid: unknown, prevHits: unknown, moveCount: unknown, cell: unknown, hit: unknown): unknown;
export declare function shipAt(cells: unknown, cell: unknown): unknown;
