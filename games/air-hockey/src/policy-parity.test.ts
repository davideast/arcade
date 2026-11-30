import { createHash } from 'node:crypto';
import { describe, expect, test } from 'bun:test';
import { mulberry32 } from '@games/harness';
import type { RtdbCase } from 'pyric/rules';
import {
  GOAL_LEFT,
  GOAL_RIGHT,
  MALLET_R,
  MALLET_SPEED,
  MAX_SPEED,
  PUCK_R,
  STEP,
  TABLE,
  WIN_SCORE,
  clamp,
  clampMallet,
  collide,
  goalAt,
  initialWorld,
  malletBox,
  malletHome,
  moveMallet,
  otherSide,
  plausibleGoal,
  plausibleMove,
  round2,
  servedPuck,
  step,
  winner,
  type Puck,
  type Score,
  type Side,
  type Vec,
  type World,
} from './physics.ts';
import { autopilot, type Plan } from './autopilot.ts';
import {
  COLLECTION,
  airHockey,
  finishOps,
  forfeitMetaOp,
  forfeitOps,
  frameOf,
  frameOp,
  livePath,
  malletOp,
  matchPath,
  presenceOp,
  presencePath,
  resignMetaOp,
  resultMatchesLive,
  startLiveOp,
  startMetaOp,
  type AirHockeyDoc,
  type LiveMatch,
} from './logic.ts';
import { airHockeyRtdbRules, compatRtdbExpr } from './rtdb-rules.ts';
import { AIR_HOCKEY_RTDB_LOWERED } from './air-hockey-rtdb-lowered.generated.ts';
import {
  autopilotAim as policyAutopilotAim,
  clampMallet as policyClampMallet,
  otherSide as policyOtherSide,
  step as policyStep,
} from './air-hockey-physics.generated.mjs';
import { matchPath as policyMatchPath, trunc2 as policyTrunc2 } from './air-hockey-logic.generated.mjs';
import { judge as judgeFsCreate } from './air-hockey-create.generated.mjs';
import { judge as judgeFsFinish } from './air-hockey-finish.generated.mjs';
import { judge as judgeFsForfeit } from './air-hockey-forfeit.generated.mjs';
import { judge as judgeRtdbRead } from './air-hockey-rtdb-read.generated.mjs';
import { judge as judgeRtdbMeta } from './air-hockey-rtdb-meta.generated.mjs';
import { judge as judgeRtdbFrame } from './air-hockey-rtdb-frame.generated.mjs';
import { judge as judgeRtdbGuestMallet } from './air-hockey-rtdb-guest-mallet.generated.mjs';
import { judge as judgeRtdbScore } from './air-hockey-rtdb-score.generated.mjs';
import { judge as judgeRtdbPresence } from './air-hockey-rtdb-presence.generated.mjs';

const EXPECTED_BASELINE_SHA = '2089d31dba946ecd87c109709e29609f46f60f369d7ce84429c043b1ac53da5d';

type SpecialTag = '-0' | 'NaN' | 'Infinity' | '-Infinity' | 'undefined';

function isSpecial(v: unknown): v is { $special: SpecialTag } {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) return false;
  const keys = Object.keys(v as Record<string, unknown>);
  return keys.length === 1 && keys[0] === '$special';
}

function decode<T = unknown>(v: unknown): T {
  if (isSpecial(v)) {
    switch (v.$special) {
      case '-0': return -0 as T;
      case 'NaN': return Number.NaN as T;
      case 'Infinity': return Number.POSITIVE_INFINITY as T;
      case '-Infinity': return Number.NEGATIVE_INFINITY as T;
      case 'undefined': return undefined as T;
    }
  }
  if (v === null || typeof v !== 'object') return v as T;
  if (Array.isArray(v)) return v.map((item) => decode(item)) as T;
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(v as Record<string, unknown>)) {
    out[k] = decode((v as Record<string, unknown>)[k]);
  }
  return out as T;
}

function fmtVal(v: unknown): string {
  if (typeof v === 'number' && Object.is(v, -0)) return '-0';
  if (typeof v === 'number' && Number.isNaN(v)) return 'NaN';
  if (typeof v === 'bigint') return `${v}n`;
  return String(v);
}

function assertObjectIsDeep(actual: unknown, expected: unknown, path = 'root'): void {
  if (typeof expected === 'number' || typeof actual === 'number') {
    if (typeof actual !== 'number' || typeof expected !== 'number' || !Object.is(actual, expected)) {
      throw new Error(`Mismatch at ${path}: got ${fmtVal(actual)} (${typeof actual}), expected ${fmtVal(expected)} (${typeof expected})`);
    }
    return;
  }
  if (expected === null || typeof expected !== 'object') {
    if (!Object.is(actual, expected)) {
      throw new Error(`Mismatch at ${path}: got ${fmtVal(actual)}, expected ${fmtVal(expected)}`);
    }
    return;
  }
  if (actual === null || typeof actual !== 'object') {
    throw new Error(`Mismatch at ${path}: got ${fmtVal(actual)}, expected object`);
  }
  if (Array.isArray(expected)) {
    if (!Array.isArray(actual) || actual.length !== expected.length) {
      throw new Error(`Array mismatch at ${path}: len ${Array.isArray(actual) ? actual.length : 'non-array'} vs ${expected.length}`);
    }
    for (let i = 0; i < expected.length; i++) {
      assertObjectIsDeep(actual[i], expected[i], `${path}[${i}]`);
    }
    return;
  }
  if (Array.isArray(actual)) {
    throw new Error(`Mismatch at ${path}: got array, expected record`);
  }
  const aRec = actual as Record<string, unknown>;
  const eRec = expected as Record<string, unknown>;
  const aKeys = Object.keys(aRec);
  const eKeys = Object.keys(eRec);
  if (aKeys.length !== eKeys.length || aKeys.some((k, i) => k !== eKeys[i])) {
    throw new Error(`Key order mismatch at ${path}: got [${aKeys.join(', ')}], expected [${eKeys.join(', ')}]`);
  }
  for (const k of eKeys) {
    assertObjectIsDeep(aRec[k], eRec[k], `${path}.${k}`);
  }
}

function sha256Str(s: string): string {
  return createHash('sha256').update(s).digest('hex');
}

function pushFloat64(hash: ReturnType<typeof createHash>, vals: number[]): void {
  const buf = new ArrayBuffer(vals.length * 8);
  const dv = new DataView(buf);
  for (let i = 0; i < vals.length; i++) dv.setFloat64(i * 8, vals[i], false);
  hash.update(new Uint8Array(buf));
}

function hashWorldStep(
  hash: ReturnType<typeof createHash>,
  w: World,
  goal: Side | null,
  f: ReturnType<typeof frameOf>,
): void {
  pushFloat64(hash, [
    w.puck.x, w.puck.y, w.puck.vx, w.puck.vy,
    w.host.x, w.host.y,
    w.guest.x, w.guest.y,
    w.score.host, w.score.guest,
    w.tick,
    goal === 'host' ? 1 : goal === 'guest' ? 2 : 0,
    f.puck.x, f.puck.y, f.puck.vx, f.puck.vy, f.puck.t,
    f.host.x, f.host.y,
    f.guest.x, f.guest.y,
  ]);
}

interface GoldenTape {
  schemaVersion: number;
  recordedFromCommit: string;
  constants: {
    TABLE: { width: number; height: number };
    GOAL_LEFT: number;
    GOAL_RIGHT: number;
    PUCK_R: number;
    MALLET_R: number;
    MAX_SPEED: number;
    MALLET_SPEED: number;
    STEP: number;
    WIN_SCORE: number;
    COLLECTION: string;
    airHockeyId: string;
    airHockeyTitle: string;
    initialFields: unknown;
    initialFieldsKeys: string[];
    legalMoves: unknown;
    outcome: unknown;
    toFields: unknown;
    otherSide: { host: Side; guest: Side };
    malletBox: { host: unknown; guest: unknown };
    malletHome: { host: unknown; guest: unknown };
    servedPuck: { host: unknown; guest: unknown };
    initialWorld: unknown;
  };
  seed3Sim: {
    seed: number;
    ticks: number;
    goals: number;
    goalEvents: Array<{ tick: number; goal: Side; score: Score }>;
    finalWorldJsonSha256: string;
    float64StreamSha256: string;
    targetsFloat64Sha256: string;
    finalWorld: unknown;
    samples: Array<{ tick: number; world: unknown; goal: Side | null; frame: unknown }>;
    targets: Array<[unknown, unknown, unknown, unknown]>;
  };
  tick62Witness: { world: unknown; plan: unknown; host: unknown; guest: unknown };
  tick156Witness: { world: unknown; plan: unknown; host: unknown; guest: unknown };
  fullMatches: Array<{
    kind: 'lcg' | 'mulberry32';
    seed: number;
    late: boolean;
    finalTick: number;
    finalScore: Score;
    finalWinner: Side | null;
    finalWorldJsonSha256: string;
    sampledFloat64StreamSha256: string;
    goalEvents: Array<{ tick: number; goal: Side; score: Score }>;
    finalWorld: unknown;
  }>;
  wallCases: Array<{ puck: unknown; expected: unknown }>;
  collideCases: Array<{ label: string; puck: unknown; mallet: unknown; mvx: unknown; mvy: unknown; expected: unknown }>;
  goalAtCases: Array<{ p: unknown; expected: Side | null }>;
  goalStepCases: Array<{ label: string; world: unknown; hostTarget: unknown; guestTarget: unknown; expected: unknown }>;
  winnerCases: Array<{ score: Score; expected: Side | null }>;
  clampCases: Array<{ v: unknown; lo: unknown; hi: unknown; expected: unknown }>;
  clampMalletCases: Array<{ side: Side; p: unknown; expected: unknown }>;
  moveMalletCases: Array<{ label: string; side: Side; from: unknown; target: unknown; dt: unknown; expected: unknown }>;
  round2Cases: Array<{ v: unknown; expected: unknown }>;
  frameOfCases: Array<{ world: unknown; expected: unknown }>;
  plausibleMoveCases: Array<{ from: unknown; to: unknown; ticks: unknown; expected: boolean }>;
  plausibleGoalCases: Array<{ last: unknown; scorer: Side; served: unknown; ticks: unknown; expected: boolean }>;
  autopilotCases: Array<{ label: string; side: Side; world: unknown; plan: unknown; expected: unknown }>;
  logicCases: {
    matchPath: Array<{ id: string; expected: string }>;
    livePath: Array<{ id: string; hostUid: string; expected: string }>;
    presencePath: Array<{ id: string; hostUid: string; side: Side; expected: string }>;
    finishOps: Array<{ id: string; score: Score; expected: unknown }>;
    finishOpsThrowMessage: string;
    forfeitOps: Array<{ id: string; seat: Side; score: Score; expected: unknown }>;
    startMetaOp: { id: string; hostUid: string; guestUid: string; expected: unknown };
    startLiveOp: { id: string; hostUid: string; world: unknown; expected: unknown };
    frameOp: Array<{ label: string; id: string; hostUid: string; world: unknown; scored: boolean; valueKeys: string[]; expected: unknown }>;
    malletOp: Array<{ id: string; hostUid: string; p: unknown; expected: unknown }>;
    presenceOp: Array<{ id: string; hostUid: string; side: Side; present: boolean; expected: unknown }>;
    forfeitMetaOp: Array<{ id: string; hostUid: string; side: Side; expected: unknown }>;
    resignMetaOp: Array<{ id: string; hostUid: string; side: Side; expected: unknown }>;
    resultMatchesLive: Array<{ label: string; doc: { endedBy: '' | 'goals' | 'forfeit'; winner: string; score: Score }; live: unknown; expected: boolean }>;
  };
}

const tape = (await Bun.file(new URL('./air-hockey-golden-tape.json', import.meta.url)).json()) as GoldenTape;

describe('air-hockey policy parity: physics, autopilot & logic', () => {
  test('constants, metadata & static constructors match golden tape with exact key order', () => {
    const c = tape.constants;
    expect(tape.schemaVersion).toBe(1);
    expect(tape.recordedFromCommit).toBe('66e14d4');
    assertObjectIsDeep(TABLE, c.TABLE, 'TABLE');
    expect(Object.is(GOAL_LEFT, c.GOAL_LEFT)).toBe(true);
    expect(Object.is(GOAL_RIGHT, c.GOAL_RIGHT)).toBe(true);
    expect(Object.is(PUCK_R, c.PUCK_R)).toBe(true);
    expect(Object.is(MALLET_R, c.MALLET_R)).toBe(true);
    expect(Object.is(MAX_SPEED, c.MAX_SPEED)).toBe(true);
    expect(Object.is(MALLET_SPEED, c.MALLET_SPEED)).toBe(true);
    expect(Object.is(STEP, c.STEP)).toBe(true);
    expect(Object.is(WIN_SCORE, c.WIN_SCORE)).toBe(true);
    expect(COLLECTION).toBe(c.COLLECTION);
    expect(airHockey.id).toBe(c.airHockeyId);
    expect(airHockey.title).toBe(c.airHockeyTitle);

    const init = airHockey.logic.initial();
    expect(Object.keys(init)).toEqual(c.initialFieldsKeys);
    assertObjectIsDeep(init, decode(c.initialFields), 'initialFields');
    assertObjectIsDeep(airHockey.logic.legalMoves(init, 'host'), decode(c.legalMoves), 'legalMoves');
    assertObjectIsDeep(airHockey.logic.outcome(init), decode(c.outcome), 'outcome');
    expect(airHockey.logic.apply(init, null, 'host')).toBe(init);
    assertObjectIsDeep(airHockey.toFields(init, null), decode(c.toFields), 'toFields');

    class MockTimestamp {
      constructor(readonly seconds: number) {}
    }
    const rawDoc = { score: { host: 1, guest: 2 }, endedBy: '', createdAt: new MockTimestamp(10) };
    expect(airHockey.fromFields(rawDoc)).toBe(rawDoc as unknown as typeof init);

    expect(otherSide('host')).toBe(c.otherSide.host);
    expect(otherSide('guest')).toBe(c.otherSide.guest);
    assertObjectIsDeep(malletBox('host'), decode(c.malletBox.host), 'malletBox.host');
    assertObjectIsDeep(malletBox('guest'), decode(c.malletBox.guest), 'malletBox.guest');
    assertObjectIsDeep(malletHome('host'), decode(c.malletHome.host), 'malletHome.host');
    assertObjectIsDeep(malletHome('guest'), decode(c.malletHome.guest), 'malletHome.guest');
    assertObjectIsDeep(servedPuck('host'), decode(c.servedPuck.host), 'servedPuck.host');
    assertObjectIsDeep(servedPuck('guest'), decode(c.servedPuck.guest), 'servedPuck.guest');
    assertObjectIsDeep(initialWorld(), decode(c.initialWorld), 'initialWorld');
  });

  test('1,000-tick seed 3 stepAndAutopilot matches exact baseline SHA-256 and float64 stream (0 ULP)', () => {
    let r = tape.seed3Sim.seed;
    const random = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    let w = initialWorld();
    let plan: Record<Side, Plan> = { host: { aim: 0, guard: 48 }, guest: { aim: 0, guard: 48 } };
    let goals = 0;
    const goalEvents: Array<{ tick: number; goal: Side; score: Score }> = [];
    const stream = createHash('sha256');
    const targetStream = createHash('sha256');
    const samplesByTick = new Map(tape.seed3Sim.samples.map((s) => [s.tick, s]));

    assertObjectIsDeep(w, decode(samplesByTick.get(0)!.world), 'seed3.tick0.world');
    assertObjectIsDeep(frameOf(w), decode(samplesByTick.get(0)!.frame), 'seed3.tick0.frame');

    for (let i = 0; i < tape.seed3Sim.ticks; i++) {
      if (w.tick % 60 === 0) {
        plan = {
          host: { aim: random() * 2 - 1, guard: random() < 0.5 ? 8 : 88 },
          guest: { aim: random() * 2 - 1, guard: random() < 0.5 ? 8 : 88 },
        };
      }
      const ht = autopilot('host', w, plan.host);
      const gt = autopilot('guest', w, plan.guest);
      pushFloat64(targetStream, [ht.x, ht.y, gt.x, gt.y]);
      const s = step(w, ht, gt);
      w = s.world;
      const f = frameOf(w);
      hashWorldStep(stream, w, s.goal, f);
      if (s.goal) {
        goals++;
        goalEvents.push({ tick: w.tick, goal: s.goal, score: { host: w.score.host, guest: w.score.guest } });
      }
      const sample = samplesByTick.get(w.tick);
      if (sample) {
        assertObjectIsDeep(s.goal, sample.goal, `seed3.tick${w.tick}.goal`);
        assertObjectIsDeep(w, decode(sample.world), `seed3.tick${w.tick}.world`);
        assertObjectIsDeep(f, decode(sample.frame), `seed3.tick${w.tick}.frame`);
      }
    }

    expect(goals).toBe(1);
    expect(goalEvents).toEqual(tape.seed3Sim.goalEvents);
    expect(sha256Str(JSON.stringify(w))).toBe(EXPECTED_BASELINE_SHA);
    expect(sha256Str(JSON.stringify(w))).toBe(tape.seed3Sim.finalWorldJsonSha256);
    expect(targetStream.digest('hex')).toBe(tape.seed3Sim.targetsFloat64Sha256);
    expect(stream.digest('hex')).toBe(tape.seed3Sim.float64StreamSha256);
    assertObjectIsDeep(w, decode(tape.seed3Sim.finalWorld), 'seed3.finalWorld');
  });

  test('1,000-tick seed 3 stepOnly (pre-recorded targets, independent of autopilot) is 0-ULP identical', () => {
    let w = initialWorld();
    const stream = createHash('sha256');
    for (let i = 0; i < tape.seed3Sim.targets.length; i++) {
      const [hx, hy, gx, gy] = decode<[number, number, number, number]>(tape.seed3Sim.targets[i]);
      const s = step(w, { x: hx, y: hy }, { x: gx, y: gy });
      w = s.world;
      hashWorldStep(stream, w, s.goal, frameOf(w));
    }
    expect(sha256Str(JSON.stringify(w))).toBe(EXPECTED_BASELINE_SHA);
    expect(stream.digest('hex')).toBe(tape.seed3Sim.float64StreamSha256);
    assertObjectIsDeep(w, decode(tape.seed3Sim.finalWorld), 'seed3.stepOnly.finalWorld');
  });

  test('full-match replay checkpoints (LCG 3 & 36, mulberry32 1 late & 36 full) match bit-for-bit', () => {
    for (const m of tape.fullMatches) {
      const goals: Array<{ tick: number; goal: Side; score: Score }> = [];
      const stream = createHash('sha256');
      let w: World;
      if (m.kind === 'lcg') {
        let r = m.seed;
        const random = () => ((r = (r * 16807) % 2147483647) / 2147483647);
        w = initialWorld();
        let plan: Record<Side, Plan> = { host: { aim: 0, guard: 48 }, guest: { aim: 0, guard: 48 } };
        while (!winner(w.score) && w.tick < 36000) {
          if (w.tick % 60 === 0) {
            plan = {
              host: { aim: random() * 2 - 1, guard: random() < 0.5 ? 8 : 88 },
              guest: { aim: random() * 2 - 1, guard: random() < 0.5 ? 8 : 88 },
            };
          }
          const s = step(w, autopilot('host', w, plan.host), autopilot('guest', w, plan.guest));
          w = s.world;
          if (s.goal) goals.push({ tick: w.tick, goal: s.goal, score: { host: w.score.host, guest: w.score.guest } });
          if (w.tick % 3 === 0 || s.goal) hashWorldStep(stream, w, s.goal, frameOf(w));
        }
      } else {
        const random = mulberry32(m.seed);
        w = m.late
          ? { ...initialWorld(), puck: servedPuck('host'), guest: { x: 8, y: 16 }, score: { host: 6, guest: 6 }, tick: 3000 }
          : initialWorld();
        const guestAt: Vec | undefined = m.late ? { x: 8, y: 16 } : undefined;
        let plan: Record<Side, Plan> = { host: { aim: 0, guard: 48 }, guest: { aim: 0, guard: 48 } };
        let guestTarget = w.guest;
        while (!winner(w.score) && w.tick < 60 * 60 * 10) {
          if (w.tick % 60 === 0) {
            plan = {
              host: { aim: random() * 2 - 1, guard: random() < 0.5 ? 8 : 88 },
              guest: { aim: random() * 2 - 1, guard: random() < 0.5 ? 8 : 88 },
            };
          }
          if (w.tick % 3 === 0) {
            guestTarget = clampMallet('guest', guestAt ?? autopilot('guest', w, plan.guest));
          }
          const s = step(w, autopilot('host', w, plan.host), guestTarget);
          w = s.world;
          if (s.goal) goals.push({ tick: w.tick, goal: s.goal, score: { host: w.score.host, guest: w.score.guest } });
          if (w.tick % 3 === 0 || s.goal) hashWorldStep(stream, w, s.goal, frameOf(w));
        }
      }
      expect(w.tick).toBe(m.finalTick);
      expect({ host: w.score.host, guest: w.score.guest }).toEqual(m.finalScore);
      expect(winner(w.score)).toBe(m.finalWinner);
      expect(goals).toEqual(m.goalEvents);
      expect(sha256Str(JSON.stringify(w))).toBe(m.finalWorldJsonSha256);
      expect(stream.digest('hex')).toBe(m.sampledFloat64StreamSha256);
      assertObjectIsDeep(w, decode(m.finalWorld), `match.${m.kind}.${m.seed}`);
    }
  });

  test('wall bounces, corners, mouth edges, collide, goals, frozen identity & clamp/move match Object.is', () => {
    const parkHost: Vec = { x: 80, y: 100 };
    const parkGuest: Vec = { x: 80, y: 28 };
    for (let i = 0; i < tape.wallCases.length; i++) {
      const c = tape.wallCases[i];
      const puck = decode<Puck>(c.puck);
      const res = step({ puck, host: parkHost, guest: parkGuest, score: { host: 0, guest: 0 }, tick: 5 }, parkHost, parkGuest);
      assertObjectIsDeep(res, decode(c.expected), `wall[${i}]`);
    }

    for (const c of tape.collideCases) {
      const res = collide(decode<Puck>(c.puck), decode<Vec>(c.mallet), decode<number>(c.mvx), decode<number>(c.mvy));
      assertObjectIsDeep(res, decode(c.expected), `collide.${c.label}`);
    }

    for (let i = 0; i < tape.goalAtCases.length; i++) {
      const c = tape.goalAtCases[i];
      expect(goalAt(decode<Vec>(c.p))).toBe(c.expected);
    }

    for (const c of tape.goalStepCases) {
      const w = decode<World>(c.world);
      const ht = decode<Vec>(c.hostTarget);
      const gt = decode<Vec>(c.guestTarget);
      const res = step(w, ht, gt);
      assertObjectIsDeep(res, decode(c.expected), `goalStep.${c.label}`);
      if (c.label.startsWith('frozen-')) {
        expect(res.world).toBe(w);
        assertObjectIsDeep(policyStep(w, ht, gt), decode(c.expected), `policyStep.${c.label}`);
      }
    }

    for (const c of tape.winnerCases) {
      expect(winner(c.score)).toBe(c.expected);
    }
    for (let i = 0; i < tape.clampCases.length; i++) {
      const c = tape.clampCases[i];
      assertObjectIsDeep(clamp(decode<number>(c.v), decode<number>(c.lo), decode<number>(c.hi)), decode(c.expected), `clamp[${i}]`);
    }
    for (let i = 0; i < tape.clampMalletCases.length; i++) {
      const c = tape.clampMalletCases[i];
      assertObjectIsDeep(clampMallet(c.side, decode<Vec>(c.p)), decode(c.expected), `clampMallet[${i}]`);
    }
    for (const c of tape.moveMalletCases) {
      assertObjectIsDeep(
        moveMallet(c.side, decode<Vec>(c.from), decode<Vec>(c.target), decode<number>(c.dt)),
        decode(c.expected),
        `moveMallet.${c.label}`,
      );
    }
  });

  test('round2, trunc2 & frameOf preserve -0, NaN, ±Infinity and avoid BigInt leakage across all 34 values', () => {
    expect(tape.round2Cases.length).toBe(34);
    for (let i = 0; i < tape.round2Cases.length; i++) {
      const v = decode<number>(tape.round2Cases[i].v);
      const got = round2(v);
      expect(typeof got).toBe('number');
      assertObjectIsDeep(got, decode(tape.round2Cases[i].expected), `round2[${i}]`);

      const gotTrunc = policyTrunc2(v);
      expect(typeof gotTrunc).toBe('number');
      assertObjectIsDeep(gotTrunc, Math.trunc(v * 100) / 100, `trunc2[${i}]`);
    }
    for (let i = 0; i < tape.frameOfCases.length; i++) {
      const c = tape.frameOfCases[i];
      assertObjectIsDeep(frameOf(decode<World>(c.world)), decode(c.expected), `frameOf[${i}]`);
    }
    expect(Object.is(round2(-0), -0)).toBe(true);
    expect(Object.is(round2(-0.004), -0)).toBe(true);
    expect(Object.is(round2(-0.005), -0)).toBe(true);
    expect(Object.is(policyTrunc2(-0), -0)).toBe(true);
    expect(Object.is(policyTrunc2(-0.009), -0)).toBe(true);
  });

  test('plausibleMove & plausibleGoal match golden tape including NaN, -0, negative & fractional ticks', () => {
    for (let i = 0; i < tape.plausibleMoveCases.length; i++) {
      const c = tape.plausibleMoveCases[i];
      expect(plausibleMove(decode<Vec>(c.from), decode<Vec>(c.to), decode<number>(c.ticks))).toBe(c.expected);
    }
    for (let i = 0; i < tape.plausibleGoalCases.length; i++) {
      const c = tape.plausibleGoalCases[i];
      expect(plausibleGoal(decode<Vec>(c.last), c.scorer, decode<Puck>(c.served), decode<number>(c.ticks))).toBe(c.expected);
    }
  });

  test('autopilot matches golden tape including Math.hypot 1-ULP, overflow & (Infinity, NaN) witnesses', () => {
    for (const c of tape.autopilotCases) {
      const got = autopilot(c.side, decode<World>(c.world), decode<Plan>(c.plan));
      assertObjectIsDeep(got, decode(c.expected), `autopilot.${c.label}`);
    }
    // Verify seed-3 tick 62 and tick 156 witnesses explicitly.
    for (const [label, wit] of [['tick62', tape.tick62Witness], ['tick156', tape.tick156Witness]] as const) {
      const w = decode<World>(wit.world);
      const p = decode<Record<Side, Plan>>(wit.plan);
      assertObjectIsDeep(autopilot('host', w, p.host), decode(wit.host), `${label}.host`);
      assertObjectIsDeep(autopilot('guest', w, p.guest), decode(wit.guest), `${label}.guest`);
    }
    // Verify autopilotAim `|| 1` fallback for goalDist in {0, -0, NaN}.
    for (const badDist of [0, -0, Number.NaN]) {
      const got = policyAutopilotAim('host', { x: 48, y: 80, vx: 0, vy: 0 }, { x: 48, y: 112 }, 0, 0, badDist, 0);
      assertObjectIsDeep(got, { x: 48, y: 80 }, `autopilotAim.badDist.${fmtVal(badDist)}`);
    }
  });

  test('logic.ts paths, write builders, exact key order, finishOps error & resultMatchesLive boundary', () => {
    const lc = tape.logicCases;
    for (const c of lc.matchPath) expect(matchPath(c.id)).toBe(c.expected);
    for (const c of lc.livePath) expect(livePath(c.id, c.hostUid)).toBe(c.expected);
    for (const c of lc.presencePath) expect(presencePath(c.id, c.hostUid, c.side)).toBe(c.expected);
    for (const c of lc.finishOps) assertObjectIsDeep(finishOps(c.id, c.score), decode(c.expected), `finishOps.${c.id}`);
    expect(() => finishOps('m1', { host: 6, guest: 6 })).toThrow(new Error(lc.finishOpsThrowMessage));
    for (const c of lc.forfeitOps) assertObjectIsDeep(forfeitOps(c.id, c.seat, c.score), decode(c.expected), `forfeitOps.${c.seat}`);

    assertObjectIsDeep(
      startMetaOp(lc.startMetaOp.id, lc.startMetaOp.hostUid, lc.startMetaOp.guestUid),
      decode(lc.startMetaOp.expected),
      'startMetaOp',
    );
    assertObjectIsDeep(
      startLiveOp(lc.startLiveOp.id, lc.startLiveOp.hostUid, decode<World>(lc.startLiveOp.world)),
      decode(lc.startLiveOp.expected),
      'startLiveOp',
    );
    for (const c of lc.frameOp) {
      const got = frameOp(c.id, c.hostUid, decode<World>(c.world), c.scored);
      expect(Object.keys(got.value as Record<string, unknown>)).toEqual(c.valueKeys);
      assertObjectIsDeep(got, decode(c.expected), `frameOp.${c.label}`);
    }
    for (let i = 0; i < lc.malletOp.length; i++) {
      const c = lc.malletOp[i];
      assertObjectIsDeep(malletOp(c.id, c.hostUid, decode<Vec>(c.p)), decode(c.expected), `malletOp[${i}]`);
    }
    for (let i = 0; i < lc.presenceOp.length; i++) {
      const c = lc.presenceOp[i];
      assertObjectIsDeep(presenceOp(c.id, c.hostUid, c.side, c.present), decode(c.expected), `presenceOp[${i}]`);
    }
    for (const c of lc.forfeitMetaOp) {
      assertObjectIsDeep(forfeitMetaOp(c.id, c.hostUid, c.side), decode(c.expected), `forfeitMetaOp.${c.side}`);
    }
    for (const c of lc.resignMetaOp) {
      assertObjectIsDeep(resignMetaOp(c.id, c.hostUid, c.side), decode(c.expected), `resignMetaOp.${c.side}`);
    }
    for (const c of lc.resultMatchesLive) {
      expect(resultMatchesLive(c.doc as unknown as AirHockeyDoc, decode<LiveMatch | null>(c.live))).toBe(c.expected);
    }

    // Firestore Timestamp, Date & explicit undefined properties must not fail data() boundary.
    class FakeTimestamp {
      constructor(readonly seconds: number, readonly nanoseconds: number) {}
    }
    const withDate = {
      status: 'won',
      winner: 'host',
      score: { host: 7, guest: 2 },
      endedBy: 'goals',
      createdAt: new Date(0),
      rematchOf: undefined,
    } as unknown as AirHockeyDoc;
    const withTs = { ...withDate, createdAt: new FakeTimestamp(100, 0) } as unknown as AirHockeyDoc;
    const liveOk: LiveMatch = {
      meta: { guest: 'g', status: 'over', winner: 'host' },
      score: { host: 7, guest: 2 },
      frame: undefined,
      guestMallet: undefined,
    };
    expect(resultMatchesLive(withDate, liveOk)).toBe(true);
    expect(resultMatchesLive(withTs, liveOk)).toBe(true);
    expect(resultMatchesLive(withTs, { meta: undefined, score: undefined })).toBe(false);
  });

  test('direct generated-module data() boundary defends against malformed inputs', () => {
    expect(() => policyClampMallet('host', { x: 10, y: undefined })).toThrow();
    expect(() => policyClampMallet('host', new Date(0))).toThrow();
    expect(() => policyClampMallet('host', { x: 10, y: 80, constructor: 'bad' })).toThrow();
    expect(() => policyClampMallet('host', { x: 10, y: 80, prototype: 'bad' })).toThrow();
    const withOwnProto = Object.defineProperty({ x: 10, y: 80 }, '__proto__', {
      value: 'bad',
      enumerable: true,
      configurable: true,
    });
    expect(() => policyClampMallet('host', withOwnProto)).toThrow();
    expect(() => policyMatchPath('a'.repeat(4097))).toThrow();
    expect(() => policyClampMallet('host', new Array(4097).fill(0))).toThrow();

    // Legal boundary values succeed (`data()` allows 4096-char strings; `matchPath` adds 10-char prefix).
    expect(policyOtherSide('a'.repeat(4096))).toBe('host');
    expect(() => policyOtherSide('a'.repeat(4097))).toThrow(/String bound exceeded/);
    expect(policyMatchPath('a'.repeat(4086))).toBe(`airhockey/${'a'.repeat(4086)}`);
    const nullProto = Object.assign(Object.create(null) as Record<string, number>, { x: 48, y: 80 });
    assertObjectIsDeep(policyClampMallet('host', nullProto), { x: 48, y: 80 }, 'nullProto');
  });
});

describe('air-hockey policy lowering telemetry, standalone judge(), RTDB compat & probe uniqueness', () => {
  test('lowering-report.json matches exact expected counts, 0 dynamic fallbacks & shared runtime', async () => {
    const report = (await Bun.file(new URL('../out/lowering-report.json', import.meta.url)).json()) as {
      sharedRuntimeImport: string;
      totals: {
        entries: number;
        jsModules: number;
        dynamicRecordFallbacks: number;
        requirements: {
          firestore: { total: number; lowered: number; residual: number; incompleteDerive: number };
          rtdb: { total: number; lowered: number; residual: number; incompleteDerive: number };
        };
      };
      entries: Array<{
        id: string;
        js?: {
          runtimeImport: string;
          declarationOutput: string;
          shapes: { dynamicRecordFallbacks: number };
        };
      }>;
    };

    expect(report.sharedRuntimeImport).toBe('@games/turn-net/policy-runtime');
    expect(report.totals.entries).toBe(11);
    expect(report.totals.jsModules).toBe(11);
    expect(report.totals.dynamicRecordFallbacks).toBe(0);
    expect(report.totals.requirements.firestore).toEqual({ total: 22, lowered: 22, residual: 0, incompleteDerive: 0 });
    expect(report.totals.requirements.rtdb).toEqual({ total: 50, lowered: 43, residual: 7, incompleteDerive: 0 });

    for (const entry of report.entries) {
      expect(entry.js?.runtimeImport).toBe('@games/turn-net/policy-runtime');
      expect(entry.js?.declarationOutput.endsWith('.generated.d.mts')).toBe(true);
      expect(entry.js?.shapes.dynamicRecordFallbacks).toBe(0);
    }
  });

  test('standalone Firestore & RTDB judge() verifies initial null writes and closed schemas', () => {
    // Firestore policies
    expect(judgeFsCreate({
      before: null,
      after: {
        host: 'h', guest: '', currentTurn: 'host', status: 'waiting',
        winner: '', moveCount: 0, score: { host: 0, guest: 0 }, endedBy: '', createdAt: 1,
      },
    }).ok).toBe(true);
    expect(judgeFsFinish({
      before: { status: 'playing', host: 'h' },
      after: { status: 'won', winner: 'host', score: { host: 7, guest: 5 } },
      input: { auth: { uid: 'h' }, uid: 'h' },
    }).ok).toBe(true);
    expect(judgeFsFinish({
      before: { status: 'playing', host: 'h' },
      after: { status: 'won', winner: 'host', score: { host: 7, guest: 7 } },
      input: { auth: { uid: 'h' }, uid: 'h' },
    }).ok).toBe(false);
    expect(judgeFsForfeit({
      before: { status: 'playing', host: 'h', guest: 'g' },
      after: { status: 'won', winner: 'guest', score: { host: 2, guest: 4 } },
      input: { auth: { uid: 'g' }, uid: 'g' },
    }).ok).toBe(true);

    // RTDB read
    expect(judgeRtdbRead({ before: {}, after: null, input: { auth: { uid: 'h' }, uid: 'h', host: 'h' } }).ok).toBe(true);
    expect(judgeRtdbRead({ before: { meta: { guest: 'g' } }, after: null, input: { auth: { uid: 's' }, uid: 's', host: 'h' } }).ok).toBe(false);

    // RTDB initial empty-node writes (`before: null`) must return ok: true!
    expect(judgeRtdbMeta({
      before: null,
      after: { guest: 'g', status: 'playing', winner: '' },
      input: { auth: { uid: 'h' }, uid: 'h', host: 'h', afterScore: {}, presence: {} },
    }).ok).toBe(true);
    const metaExtra = judgeRtdbMeta({
      before: null,
      after: { guest: 'g', status: 'playing', winner: '', extra: 1 },
      input: { auth: { uid: 'h' }, uid: 'h', host: 'h', afterScore: {}, presence: {} },
    });
    expect(metaExtra.ok).toBe(false);

    const f0 = frameOf(initialWorld());
    expect(judgeRtdbFrame({
      before: null,
      after: f0,
      input: { auth: { uid: 'h' }, uid: 'h', host: 'h', metaStatus: 'playing' },
    }).ok).toBe(true);
    expect(judgeRtdbFrame({
      before: null,
      after: { ...f0, extra: 1 },
      input: { auth: { uid: 'h' }, uid: 'h', host: 'h', metaStatus: 'playing' },
    }).ok).toBe(false);
    expect(judgeRtdbFrame({
      before: null,
      after: { ...f0, puck: { ...f0.puck, extra: 1 } },
      input: { auth: { uid: 'h' }, uid: 'h', host: 'h', metaStatus: 'playing' },
    }).ok).toBe(false);
    expect(judgeRtdbFrame({
      before: null,
      after: { ...f0, host: { ...f0.host, extra: 1 } },
      input: { auth: { uid: 'h' }, uid: 'h', host: 'h', metaStatus: 'playing' },
    }).ok).toBe(false);
    expect(judgeRtdbFrame({
      before: null,
      after: { ...f0, guest: { ...f0.guest, extra: 1 } },
      input: { auth: { uid: 'h' }, uid: 'h', host: 'h', metaStatus: 'playing' },
    }).ok).toBe(false);

    expect(judgeRtdbScore({
      before: null,
      after: { host: 0, guest: 0 },
      input: { auth: { uid: 'h' }, uid: 'h', host: 'h', metaStatus: 'playing', afterMetaStatus: 'playing' },
    }).ok).toBe(true);
    expect(judgeRtdbScore({
      before: null,
      after: { host: 0, guest: 0, extra: 1 },
      input: { auth: { uid: 'h' }, uid: 'h', host: 'h', metaStatus: 'playing', afterMetaStatus: 'playing' },
    }).ok).toBe(false);

    expect(judgeRtdbGuestMallet({
      before: null,
      after: { x: 20, y: 30 },
      input: { auth: { uid: 'g' }, uid: 'g', metaGuest: 'g', metaStatus: 'playing' },
    }).ok).toBe(true);
    expect(judgeRtdbGuestMallet({
      before: null,
      after: { x: 20, y: 30, extra: 1 },
      input: { auth: { uid: 'g' }, uid: 'g', metaGuest: 'g', metaStatus: 'playing' },
    }).ok).toBe(false);

    expect(judgeRtdbPresence({
      before: null,
      after: true,
      input: { auth: { uid: 'g' }, uid: 'g', host: 'h', side: 'guest', metaStatus: 'playing', metaGuest: 'g' },
    }).ok).toBe(true);
    expect(judgeRtdbPresence({
      before: null,
      after: false,
      input: { auth: { uid: 'g' }, uid: 'g', host: 'h', side: 'host', metaStatus: 'playing', metaGuest: 'g' },
    }).ok).toBe(false);
  });

  test('AIR_HOCKEY_RTDB_LOWERED constants match physics.ts and initial empty-node simulate() writes succeed', () => {
    const nodes = Object.values(AIR_HOCKEY_RTDB_LOWERED);
    const total = nodes.reduce((acc, n) => acc + n.total, 0);
    const lowered = nodes.reduce((acc, n) => acc + n.lowered, 0);
    const residual = nodes.reduce((acc, n) => acc + n.residual, 0);
    expect({ total, lowered, residual }).toEqual({ total: 50, lowered: 43, residual: 7 });

    const hb = malletBox('host');
    const gb = malletBox('guest');
    expect(AIR_HOCKEY_RTDB_LOWERED.frame.predicates.puck_x_bounds).toContain(`<= ${TABLE.width}`);
    expect(AIR_HOCKEY_RTDB_LOWERED.frame.predicates.puck_y_bounds).toContain(`<= ${TABLE.height}`);
    expect(AIR_HOCKEY_RTDB_LOWERED.frame.predicates.puck_vx_bounds).toContain(`>= ${-MAX_SPEED}`);
    expect(AIR_HOCKEY_RTDB_LOWERED.frame.predicates.puck_vx_bounds).toContain(`<= ${MAX_SPEED}`);
    expect(AIR_HOCKEY_RTDB_LOWERED.frame.predicates.puck_speed_cap).toContain(`<= ${MAX_SPEED * MAX_SPEED}`);
    expect(AIR_HOCKEY_RTDB_LOWERED.frame.predicates.host_mallet_bounds).toContain(`>= ${hb.minX}`);
    expect(AIR_HOCKEY_RTDB_LOWERED.frame.predicates.host_mallet_bounds).toContain(`<= ${hb.maxX}`);
    expect(AIR_HOCKEY_RTDB_LOWERED.frame.predicates.host_mallet_bounds).toContain(`>= ${hb.minY}`);
    expect(AIR_HOCKEY_RTDB_LOWERED.frame.predicates.host_mallet_bounds).toContain(`<= ${hb.maxY}`);
    expect(AIR_HOCKEY_RTDB_LOWERED.frame.predicates.guest_mallet_bounds).toContain(`>= ${gb.minY}`);
    expect(AIR_HOCKEY_RTDB_LOWERED.frame.predicates.guest_mallet_bounds).toContain(`<= ${gb.maxY}`);
    expect(AIR_HOCKEY_RTDB_LOWERED.guestMallet.predicates.mallet_bounds).toContain(`<= ${gb.maxY}`);
    expect(AIR_HOCKEY_RTDB_LOWERED.score.predicates.score_bounds).toContain(`<= ${WIN_SCORE}`);
    expect(AIR_HOCKEY_RTDB_LOWERED.meta.predicates.valid_transition).toContain(`== ${WIN_SCORE}`);

    const metaOnly = {
      airhockey: { m1: { 'host-uid': { meta: { guest: 'guest-uid', status: 'playing', winner: '' } } } },
    };
    const initCases: RtdbCase[] = [
      { description: 'host reads before meta exists', expectation: 'ALLOW', operation: 'read', path: '/airhockey/m1/host-uid', auth: 'host-uid', data: {} },
      { description: 'host initial frame write (empty frame)', expectation: 'ALLOW', operation: 'write', path: '/airhockey/m1/host-uid/frame', auth: 'host-uid', data: metaOnly, newData: frameOf(initialWorld()) },
      { description: 'host initial score 0-0 write', expectation: 'ALLOW', operation: 'write', path: '/airhockey/m1/host-uid/score', auth: 'host-uid', data: metaOnly, newData: { host: 0, guest: 0 } },
      { description: 'host initial score 1-0 denied', expectation: 'DENY', operation: 'write', path: '/airhockey/m1/host-uid/score', auth: 'host-uid', data: metaOnly, newData: { host: 1, guest: 0 } },
      { description: 'guest initial mallet write', expectation: 'ALLOW', operation: 'write', path: '/airhockey/m1/host-uid/guestMallet', auth: 'guest-uid', data: metaOnly, newData: { x: 48, y: 16 } },
    ];
    const summary = airHockeyRtdbRules.simulate(initCases);
    expect(summary.cases.filter((c) => !c.passed).map((c) => `${c.description}: ${c.decision}`)).toEqual([]);
  });

  test('compatRtdbExpr parenthesizes && directly inside || while preserving regexes, strings & grouping', () => {
    expect(compatRtdbExpr('A || B && C')).toBe('A || (B && C)');
    expect(compatRtdbExpr('A && B || C && D')).toBe('(A && B) || (C && D)');
    expect(compatRtdbExpr('(A && B) || (C && D)')).toBe('(A && B) || (C && D)');
    expect(compatRtdbExpr('x.matches(/^(a||b&&c)$/) || B && C')).toBe('x.matches(/^(a||b&&c)$/) || (B && C)');
    expect(compatRtdbExpr('x.matches(/[a/b]||c/) && y')).toBe('x.matches(/[a/b]||c/) && y');
    expect(compatRtdbExpr("'a || b && c' || \"d\\' && e\" && f")).toBe("'a || b && c' || (\"d\\' && e\" && f)");
    expect(compatRtdbExpr('a || b && c ? d || e && f : g || h && i')).toBe('a || (b && c) ? d || (e && f) : g || (h && i)');
    expect(compatRtdbExpr('fn(a || b && c, d && e || f)')).toBe('fn(a || (b && c), (d && e) || f)');
    expect(compatRtdbExpr(AIR_HOCKEY_RTDB_LOWERED.meta.predicates.status_enum)).toBe(
      AIR_HOCKEY_RTDB_LOWERED.meta.predicates.status_enum,
    );
    expect(compatRtdbExpr(AIR_HOCKEY_RTDB_LOWERED.frame.predicates.puck_tick_monotonic)).toBe(
      "(!data.exists() || (data.child('puck/t').isNumber() && newData.child('puck/t').isNumber() && newData.child('puck/t').val() > data.child('puck/t').val()))",
    );
  });

  test('all 12 Wave 4B RTDB removal-probe substrings are strictly unique in air-hockey-rtdb-lowered.generated.ts', async () => {
    const src = await Bun.file(new URL('./air-hockey-rtdb-lowered.generated.ts', import.meta.url)).text();
    const snippets = [
      " && newData.child('puck/x').val() <= 96",
      " && newData.child('puck/t').val() > data.child('puck/t').val()",
      " && newData.child('host/y').val() >= 68.5",
      " && newData.child('y').val() <= 59.5",
      "newData.child('guest').val() == data.child('guest').val() + 1",
      " && newData.child('host').val() < 7",
      " && newData.parent().child('score/host').val() == 7",
      " && data.parent().child('presence/host').val() == false",
      " && data.parent().child('meta/guest').val() == auth.uid",
      " && auth.uid == $host || $side == 'guest'",
      "data.child('meta/guest').val() == auth.uid",
      " && newData.child('puck/vx').val() * newData.child('puck/vx').val() + newData.child('puck/vy').val() * newData.child('puck/vy').val() <= 32400",
    ];
    for (const s of snippets) {
      const first = src.indexOf(s);
      expect(first).toBeGreaterThanOrEqual(0);
      expect(src.indexOf(s, first + 1)).toBe(-1);
    }
  });
});
