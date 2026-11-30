/**
 * Air hockey's documents and write lists, shared by the client and the
 * rules tests. Thin typed wrapper delegating pure state transitions, path
 * formatting, write builders, and `resultMatchesLive` to
 * `policies/air-hockey-logic.policy` (`air-hockey-logic.generated.mjs`).
 */
import type { GameDefinition, Outcome, Seat } from '@games/turn-net/types';
import type { MatchDoc } from '@games/turn-net/transitions';
import type { Puck, Score, Side, Vec, World } from './physics.ts';
import {
  finishOps as policyFinishOps,
  forfeitMetaOp as policyForfeitMetaOp,
  forfeitOps as policyForfeitOps,
  frameOf as policyFrameOf,
  frameOp as policyFrameOp,
  initialFields as policyInitialFields,
  legalMoves as policyLegalMoves,
  livePath as policyLivePath,
  malletOp as policyMalletOp,
  matchPath as policyMatchPath,
  outcome as policyOutcome,
  presenceOp as policyPresenceOp,
  presencePath as policyPresencePath,
  resignMetaOp as policyResignMetaOp,
  resultMatchesLive as policyResultMatchesLive,
  startLiveOp as policyStartLiveOp,
  startMetaOp as policyStartMetaOp,
} from './air-hockey-logic.generated.mjs';

export const COLLECTION = 'airhockey';

export type EndedBy = '' | 'goals' | 'forfeit';

export interface AirHockeyFields {
  score: Score;
  endedBy: EndedBy;
}

export type AirHockeyDoc = MatchDoc & AirHockeyFields;

export type WriteOp =
  | { type: 'set'; path: string; data: Record<string, unknown> }
  | { type: 'update'; path: string; data: Record<string, unknown> };

export const matchPath = (id: string): string => policyMatchPath(id) as string;

export const airHockey: GameDefinition<AirHockeyFields, null> = {
  id: COLLECTION,
  title: 'Air Hockey',
  logic: {
    initial: () => policyInitialFields() as AirHockeyFields,
    legalMoves: () => policyLegalMoves() as null[],
    apply: (state) => state,
    outcome: () => policyOutcome() as Outcome,
  },
  toFields: (state) => ({ ...state }),
  fromFields: (data) => data as unknown as AirHockeyFields,
};

/** The host records a match won on goals, with the final score. */
export function finishOps(id: string, score: Score): WriteOp[] {
  return policyFinishOps(id, score) as WriteOp[];
}

/** `seat` records that the other player left, with the score when they did. */
export function forfeitOps(id: string, seat: Seat, score: Score): WriteOp[] {
  return policyForfeitOps(id, seat, score) as WriteOp[];
}

// ─── Realtime Database ──────────────────────────────────────────────

export type LiveStatus = 'playing' | 'over' | 'forfeit' | 'resigned';

export interface LiveMeta {
  guest: string;
  status: LiveStatus;
  winner: '' | Side;
}

export interface LiveFrame {
  puck: Puck & { t: number };
  host: Vec;
  guest: Vec;
}

/** The live match as stored; any part may be missing before the host starts it. */
export interface LiveMatch {
  frame?: LiveFrame;
  meta?: LiveMeta;
  guestMallet?: Vec;
  score?: Score;
  presence?: Partial<Record<Side, boolean>>;
}

/** A Realtime Database write: `set` replaces the value at `path`; `update` writes each relative path in `data` atomically. */
export type LiveOp =
  | { type: 'set'; path: string; value: unknown }
  | { type: 'update'; path: string; value: Record<string, unknown> };

export const livePath = (id: string, hostUid: string): string =>
  policyLivePath(id, hostUid) as string;

/** The frame the host writes for `world`. */
export function frameOf(world: World): LiveFrame {
  return policyFrameOf(world) as LiveFrame;
}

/** The host opens the live match for `guestUid`. */
export function startMetaOp(id: string, hostUid: string, guestUid: string): LiveOp {
  return policyStartMetaOp(id, hostUid, guestUid) as LiveOp;
}

/** The host's first frame, with the score at 0 to 0. */
export function startLiveOp(id: string, hostUid: string, world: World): LiveOp {
  return policyStartLiveOp(id, hostUid, world) as LiveOp;
}

/**
 * A frame from the host, one node. A frame after a goal also carries the
 * new score; a frame that ends the match also closes it, naming the winner.
 */
export function frameOp(id: string, hostUid: string, world: World, scored: boolean): LiveOp {
  return policyFrameOp(id, hostUid, world, scored) as LiveOp;
}

/** The guest's own mallet. */
export function malletOp(id: string, hostUid: string, p: Vec): LiveOp {
  return policyMalletOp(id, hostUid, p) as LiveOp;
}

export function presencePath(id: string, hostUid: string, side: Side): string {
  return policyPresencePath(id, hostUid, side) as string;
}

export function presenceOp(id: string, hostUid: string, side: Side, present: boolean): LiveOp {
  return policyPresenceOp(id, hostUid, side, present) as LiveOp;
}

/** `side` claims the match because the other player's presence is gone. */
export function forfeitMetaOp(id: string, hostUid: string, side: Side): LiveOp {
  return policyForfeitMetaOp(id, hostUid, side) as LiveOp;
}

/** `side` resigns the live match. */
export function resignMetaOp(id: string, hostUid: string, side: Side): LiveOp {
  return policyResignMetaOp(id, hostUid, side) as LiveOp;
}

/**
 * Whether the Firestore result agrees with the live match, which the
 * Realtime Database rules checked. Projects only plain scalar fields so
 * Firestore `Timestamp`/`Date` values and optional `undefined` keys never
 * cross the `@pyric/rules` plain-data boundary.
 */
export function resultMatchesLive(doc: AirHockeyDoc, live: LiveMatch | null): boolean {
  const meta = live?.meta;
  const liveScore = live?.score;
  return policyResultMatchesLive(
    doc.endedBy ?? null,
    doc.winner ?? null,
    doc.score?.host ?? null,
    doc.score?.guest ?? null,
    Boolean(meta),
    meta?.status ?? null,
    meta?.winner ?? null,
    Boolean(liveScore),
    liveScore?.host ?? null,
    liveScore?.guest ?? null,
  ) as boolean;
}
