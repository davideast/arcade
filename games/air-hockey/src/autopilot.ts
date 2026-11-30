/**
 * A simple player for tests and browser checks: delegates all half-selection,
 * goal-aim geometry, intercept/strike-through branching, and clamping to
 * `policies/air-hockey-physics.policy`, keeping only the two `Math.hypot` calls
 * on a thin host seam because `@pyric/rules` lacks `math.hypot` and
 * `math.sqrt(dx * dx + dy * dy)` diverges by 1 ULP from platform libm `hypot`
 * (and overflows large inputs / loses `hypot(Infinity, NaN) === Infinity`).
 */
import { autopilotAim as policyAutopilotAim, autopilotPrep as policyAutopilotPrep } from './air-hockey-physics.generated.mjs';
import type { Side, Vec, World } from './physics.ts';

export interface Plan {
  /** Where in the goal mouth to aim, from -1 (left post) to 1 (right post). */
  aim: number;
  /** The x the mallet waits at while the puck is in the other half. */
  guard: number;
}

type AutopilotPrepResult =
  | { mine: false; target: Vec; dx: number; dy: number }
  | { mine: true; target: null; dx: number; dy: number };

export function autopilot(side: Side, world: World, plan: Plan): Vec {
  const prep = policyAutopilotPrep(side, world, plan) as AutopilotPrepResult;
  if (!prep.mine) return prep.target;
  const mallet = side === 'host' ? world.host : world.guest;
  return policyAutopilotAim(
    side,
    world.puck,
    mallet,
    prep.dx,
    prep.dy,
    Math.hypot(prep.dx, prep.dy),
    Math.hypot(world.puck.vx, world.puck.vy),
  ) as Vec;
}
