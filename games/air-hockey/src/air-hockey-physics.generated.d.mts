// GENERATED declarations from games/air-hockey/policies/air-hockey-physics.policy by scripts/compile-arcade-policies.mjs. Do not edit.
// Generated TypeScript declarations (.d.mts) for standalone @pyric/rules policy module.

export declare function otherSide(side: unknown): unknown;
export declare function malletBox(side: unknown): unknown;
export declare function clamp(v: unknown, lo: unknown, hi: unknown): unknown;
export declare function clampMallet(side: unknown, p: unknown): unknown;
export declare function malletHome(side: unknown): unknown;
export declare function servedPuck(side: unknown): unknown;
export declare function initialWorld(): unknown;
export declare function moveMallet(side: unknown, from: unknown, target: unknown, dt: unknown): unknown;
export declare function collide(puck: unknown, mallet: unknown, mvx: unknown, mvy: unknown): unknown;
export declare function goalAt(p: unknown): unknown;
export declare function winner(score: unknown): unknown;
export declare function step(world: unknown, hostTarget: unknown, guestTarget: unknown): unknown;
export declare function round2(v: unknown): unknown;
export declare function plausibleMove(from: unknown, to: unknown, ticks: unknown): unknown;
export declare function plausibleGoal(last: unknown, scorer: unknown, served: unknown, ticks: unknown): unknown;
export declare function autopilotPrep(side: unknown, world: unknown, plan: unknown): unknown;
export declare function autopilotAim(side: unknown, puck: unknown, mallet: unknown, dx: unknown, dy: unknown, goalDist: unknown, puckSpeed: unknown): unknown;
