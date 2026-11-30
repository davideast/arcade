/**
 * Deterministic pool physics — thin wrapper over `policies/pool-physics.policy`
 * (`src/pool-physics.generated.mjs`). Zero physics arithmetic lives here; all
 * rack geometry, shot validation, integration, pocket/cushion reflection,
 * collisions, rolling drag, rounding, and scratch placement run inside the
 * compiled bounded policy module via chunked stepping (`CHUNK_SIZE = 32`).
 */
import {
  buildRack as policyBuildRack,
  finalizeSim as policyFinalizeSim,
  headSpot as policyHeadSpot,
  initSim as policyInitSim,
  pocketCenters as policyPocketCenters,
  stepChunk as policyStepChunk,
  validShot as policyValidShot,
} from './pool-physics.generated.mjs';

export const TABLE_WIDTH = 112;
export const TABLE_HEIGHT = 60;
export const BALL_RADIUS = 3;
export const BALL_COUNT = 16;
/** Stored coordinate of a ball that is off the table. */
export const OFF_TABLE = -1;

const MAX_STEPS = 3000;
const CHUNK_SIZE = 32;

export const POCKET_CENTERS: (readonly [number, number])[] = (
  policyPocketCenters() as number[][]
).map(([x, y]) => [x, y] as const);

/** Where the cue ball starts, and returns to after a scratch. */
export const HEAD_SPOT: { x: number; y: number } = policyHeadSpot() as { x: number; y: number };

/** The opening table as stored: ball n's x and y at indexes 2n and 2n + 1. */
export const RACK: readonly number[] = policyBuildRack() as number[];

export interface Shot {
  /** Aim direction; any nonzero integer vector with components in [-1000, 1000]. */
  dx: number;
  dy: number;
  /** 1 to 100. */
  power: number;
}

export interface ShotResult {
  balls: number[];
  /** Object balls on the table before the shot that finished in a pocket. */
  newlyPotted: number[];
  scratch: boolean;
  /** Ball positions in pixels after each step, for animation. */
  frames: Float64Array[];
}

interface SimInit {
  balls: unknown[];
  initOn: boolean[];
}

interface ChunkOut {
  balls: unknown[];
  frames: number[][];
  moving: boolean;
}

interface FinalOut {
  balls: number[];
  newlyPotted: number[];
  scratch: boolean;
  scratchFrame: number[] | null;
}

export function validShot(shot: Shot): boolean {
  return policyValidShot(
    shot.dx === undefined ? null : shot.dx,
    shot.dy === undefined ? null : shot.dy,
    shot.power === undefined ? null : shot.power,
  ) as boolean;
}

/**
 * Play `shot` on the stored table. `potted` lists object balls already off the
 * table; the cue ball is always on it.
 */
export function simulate(balls: readonly number[], potted: readonly number[], shot: Shot): ShotResult {
  const plainBalls = Array.isArray(balls) ? balls : Array.from(balls);
  const plainPotted = Array.isArray(potted) ? potted : Array.from(potted);
  const init = policyInitSim(plainBalls, plainPotted, {
    dx: shot.dx,
    dy: shot.dy,
    power: shot.power,
  }) as SimInit;

  let curBalls = init.balls;
  const frames: Float64Array[] = [];
  let stepsRun = 0;

  while (stepsRun < MAX_STEPS) {
    const count = Math.min(CHUNK_SIZE, MAX_STEPS - stepsRun);
    const chunk = policyStepChunk(curBalls, count) as ChunkOut;
    curBalls = chunk.balls;
    for (let i = 0; i < chunk.frames.length; i++) {
      frames.push(new Float64Array(chunk.frames[i]));
    }
    if (!chunk.moving) break;
    stepsRun += count;
  }

  const fin = policyFinalizeSim(curBalls, init.initOn) as FinalOut;
  if (fin.scratchFrame !== null) {
    frames.push(new Float64Array(fin.scratchFrame));
  }
  return {
    balls: fin.balls,
    newlyPotted: fin.newlyPotted,
    scratch: fin.scratch,
    frames,
  };
}
