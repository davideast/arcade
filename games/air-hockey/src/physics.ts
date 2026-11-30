/**
 * Air hockey physics, pure and deterministic. Thin typed wrapper delegating all
 * simulation, collision, wall bounce, rounding, and plausibility logic to
 * `policies/air-hockey-physics.policy` (compiled to `air-hockey-physics.generated.mjs`).
 */
import {
  clamp as policyClamp,
  clampMallet as policyClampMallet,
  collide as policyCollide,
  goalAt as policyGoalAt,
  initialWorld as policyInitialWorld,
  malletBox as policyMalletBox,
  malletHome as policyMalletHome,
  moveMallet as policyMoveMallet,
  otherSide as policyOtherSide,
  plausibleGoal as policyPlausibleGoal,
  plausibleMove as policyPlausibleMove,
  round2 as policyRound2,
  servedPuck as policyServedPuck,
  step as policyStep,
  winner as policyWinner,
} from './air-hockey-physics.generated.mjs';

export type Side = 'host' | 'guest';

export interface Vec {
  x: number;
  y: number;
}

export interface Puck extends Vec {
  vx: number;
  vy: number;
}

export interface Score {
  host: number;
  guest: number;
}

export interface World {
  puck: Puck;
  host: Vec;
  guest: Vec;
  score: Score;
  /** Simulation steps since the match started. */
  tick: number;
}

export interface StepResult {
  world: World;
  /** The side that scored in this step, or null. */
  goal: Side | null;
}

export const TABLE = { width: 96, height: 128 } as const;
export const GOAL_LEFT = 32;
export const GOAL_RIGHT = 64;
export const PUCK_R = 3.5;
export const MALLET_R = 4.5;
/** The puck's top speed, in pixels per second, along each axis and overall. */
export const MAX_SPEED = 180;
/** How far a mallet moves toward its target in one second. */
export const MALLET_SPEED = 240;
/** Fixed simulation step, in seconds. */
export const STEP = 1 / 60;
export const WIN_SCORE = 7;

export function otherSide(side: Side): Side {
  return policyOtherSide(side) as Side;
}

/** The box a side's mallet center stays in: x across the table, y in its own half. */
export function malletBox(side: Side): { minX: number; maxX: number; minY: number; maxY: number } {
  return policyMalletBox(side) as { minX: number; maxX: number; minY: number; maxY: number };
}

export function clampMallet(side: Side, p: Vec): Vec {
  return policyClampMallet(side, p) as Vec;
}

export function malletHome(side: Side): Vec {
  return policyMalletHome(side) as Vec;
}

/** The puck at rest in the middle of `side`'s half, served to the side that conceded. */
export function servedPuck(side: Side): Puck {
  return policyServedPuck(side) as Puck;
}

export function initialWorld(): World {
  return policyInitialWorld() as World;
}

export function clamp(v: number, lo: number, hi: number): number {
  return policyClamp(v, lo, hi) as number;
}

/** Move a mallet toward its target, at most MALLET_SPEED * dt, inside its box. */
export function moveMallet(side: Side, from: Vec, target: Vec, dt: number): Vec {
  return policyMoveMallet(side, from, target, dt) as Vec;
}

/** Bounce the puck off a mallet moving with velocity (mvx, mvy). */
export function collide(puck: Puck, mallet: Vec, mvx: number, mvy: number): Puck {
  return policyCollide(puck, mallet, mvx, mvy) as Puck;
}

/** The side that scores when the puck is at `p`, or null. */
export function goalAt(p: Vec): Side | null {
  return policyGoalAt(p) as Side | null;
}

/**
 * Advance one STEP: mallets move toward their targets, the puck moves,
 * bounces off the walls and both mallets, and slows by friction. Once a side
 * has WIN_SCORE the same `world` reference is returned unchanged.
 */
export function step(world: World, hostTarget: Vec, guestTarget: Vec): StepResult {
  // Preserve reference identity (`step(w, ...).world === w`) when the match is already won.
  if (winner(world.score)) return { world, goal: null };
  return policyStep(world, hostTarget, guestTarget) as StepResult;
}

export function winner(score: Score): Side | null {
  return policyWinner(score) as Side | null;
}

/** Round to hundredths, the precision the host writes. */
export function round2(v: number): number {
  return policyRound2(v) as number;
}

/** Whether the puck at `to`, `ticks` steps after `from`, could have got there. */
export function plausibleMove(from: Vec, to: Vec, ticks: number): boolean {
  return policyPlausibleMove(from, to, ticks) as boolean;
}

/** Whether a goal for `scorer` could follow the puck frame `last`, `ticks` steps earlier. */
export function plausibleGoal(last: Vec, scorer: Side, served: Puck, ticks: number): boolean {
  return policyPlausibleGoal(last, scorer, served, ticks) as boolean;
}
