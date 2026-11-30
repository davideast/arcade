import type { GameDefinition, Outcome, Seat } from '@games/turn-net/types';
import type { MatchDoc } from '@games/turn-net/transitions';
import { RACK, simulate, type Shot, type ShotResult } from './physics.ts';
import {
  groupBalls as policyGroupBalls,
  groupOf as policyGroupOf,
  initialFields as policyInitialFields,
  legalMoves as policyLegalMoves,
  outcome as policyOutcome,
  shotUpdate as policyShotUpdate,
  solids as policySolids,
  stripes as policyStripes,
  verifyShotResult as policyVerifyShotResult,
} from './pool-logic.generated.mjs';

/**
 * Eight-ball match rules — thin wrapper over `policies/pool-logic.policy`
 * (`src/pool-logic.generated.mjs`). Projects only plain fields from `PoolDoc`,
 * `Shot`, and `ShotResult` before crossing the policy `data()` boundary so
 * Firestore `Timestamp`/`Date`, optional `undefined` keys, and `Float64Array`
 * animation frames never fail plain-data validation.
 */

export const COLLECTION = 'pool';

export type Group = '' | 'solids' | 'stripes';

export const SOLIDS: number[] = policySolids() as number[];
export const STRIPES: number[] = policyStripes() as number[];

export interface PoolFields {
  /** Ball n's x and y, in hundredths of a pixel, at indexes 2n and 2n + 1; -1 when pocketed. */
  balls: number[];
  /** Object balls pocketed, in the order they went down. */
  potted: number[];
  prevBalls: number[];
  prevPotted: number[];
  shot: Shot;
  scratch: boolean;
  /** The host's group; the guest has the other one. */
  hostGroup: Group;
}

export type PoolDoc = MatchDoc & PoolFields;

export function initialFields(): PoolFields {
  return policyInitialFields(RACK) as PoolFields;
}

export function groupOf(seat: Seat, hostGroup: Group): Group {
  return policyGroupOf(seat, hostGroup) as Group;
}

export function groupBalls(group: Group): number[] {
  return policyGroupBalls(group) as number[];
}

/** Fields a shot's update writes. */
export type ShotUpdate = Pick<PoolDoc, 'balls' | 'potted' | 'prevBalls' | 'prevPotted' | 'shot' | 'scratch' | 'hostGroup'
  | 'currentTurn' | 'moveCount' | 'status' | 'winner'>;

/** The update for a shot with the given physical result. */
export function shotUpdate(doc: PoolDoc, shot: Shot, result: Pick<ShotResult, 'balls' | 'newlyPotted' | 'scratch'>): ShotUpdate {
  return policyShotUpdate(
    doc.currentTurn,
    doc.hostGroup,
    doc.balls,
    doc.potted,
    doc.moveCount,
    { dx: shot.dx, dy: shot.dy, power: shot.power },
    result.balls,
    result.newlyPotted,
    result.scratch,
  ) as ShotUpdate;
}

/** Play `shot` from the stored table. */
export function takeShot(doc: PoolDoc, shot: Shot): { update: ShotUpdate; result: ShotResult } {
  const result = simulate(doc.balls, doc.potted, shot);
  return { update: shotUpdate(doc, shot, result), result };
}

/**
 * Whether the stored result is what the stored shot produces. The rules can't
 * check physics, so a forged table passes them; this replay catches it.
 */
export function verifyShot(doc: PoolDoc): { ok: boolean; result: ShotResult | null } {
  if (doc.moveCount === 0) return { ok: true, result: null };
  const result = simulate(doc.prevBalls, doc.prevPotted, doc.shot);
  const ok = policyVerifyShotResult(
    doc.balls,
    doc.potted,
    doc.prevPotted,
    doc.scratch,
    result.balls,
    result.newlyPotted,
    result.scratch,
  ) as boolean;
  return { ok, result };
}

/** Lobby definition for the shared turn-net create and join. */
export const pool: GameDefinition<PoolFields, Shot> = {
  id: COLLECTION,
  title: 'Pool',
  logic: {
    initial: initialFields,
    legalMoves: () => policyLegalMoves() as Shot[],
    apply: (state) => state,
    outcome: () => policyOutcome() as Outcome,
  },
  toFields: (state) => ({ ...state }),
  fromFields: (data) => data as unknown as PoolFields,
};
