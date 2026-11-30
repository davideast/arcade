import { createHash } from 'node:crypto';
import { describe, expect, test } from 'bun:test';
import { mulberry32 } from '@games/harness';
import { createdMatch, joinedMatch } from '@games/turn-net/transitions';
import type { Seat } from '@games/turn-net/types';
import {
  BALL_COUNT,
  BALL_RADIUS,
  HEAD_SPOT,
  OFF_TABLE,
  POCKET_CENTERS,
  RACK,
  TABLE_HEIGHT,
  TABLE_WIDTH,
  simulate,
  validShot,
  type Shot,
} from './physics.ts';
import {
  COLLECTION,
  SOLIDS,
  STRIPES,
  groupBalls,
  groupOf,
  initialFields,
  pool,
  shotUpdate,
  takeShot,
  verifyShot,
  type Group,
  type PoolDoc,
} from './logic.ts';
import { initSim as policyInitSim, stepChunk as policyStepChunk } from './pool-physics.generated.mjs';
import { judge as judgeCreate } from './pool-create.generated.mjs';
import { judge as judgeShotCore } from './pool-shot-core.generated.mjs';
import { judge as judgeShot } from './pool-shot.generated.mjs';
import { judge as judgeFinish } from './pool-finish.generated.mjs';

type EncodedVal =
  | number
  | string
  | boolean
  | null
  | { $special: '-0' | 'NaN' | 'Infinity' | '-Infinity' | 'undefined' };

interface TapedSimCase {
  id: string;
  balls: EncodedVal[];
  potted: number[];
  shot: { dx: EncodedVal; dy: EncodedVal; power: EncodedVal };
  expected: {
    balls: EncodedVal[];
    newlyPotted: number[];
    scratch: boolean;
    framesCount: number;
    framesSha256: string;
    negZeroCount: number;
    nanCount: number;
    sampleFrames?: Record<string, EncodedVal[]>;
  };
}

interface GoldenTape {
  schemaVersion: number;
  recordedFromCommit: string;
  constants: {
    TABLE_WIDTH: number;
    TABLE_HEIGHT: number;
    BALL_RADIUS: number;
    BALL_COUNT: number;
    OFF_TABLE: number;
    POCKET_CENTERS: number[][];
    HEAD_SPOT: { x: number; y: number };
    RACK: number[];
    COLLECTION: string;
    SOLIDS: number[];
    STRIPES: number[];
    poolId: string;
    poolTitle: string;
    initialFields: Record<string, unknown>;
    initialFieldsKeys: string[];
    initialShotKeys: string[];
    legalMoves: Shot[];
    outcome: { status: string };
  };
  validShotCases: Array<{
    label: string;
    shot: { dx: EncodedVal; dy: EncodedVal; power: EncodedVal };
    expected: boolean;
  }>;
  simCases: TapedSimCase[];
  groupOfCases: Array<{ seat: Seat; hostGroup: Group; expected: Group }>;
  groupBallsCases: Array<{ group: Group; expected: number[] }>;
  shotUpdateCases: Array<{
    id: string;
    seat: Seat;
    hostGroup: Group;
    potted: number[];
    moveCount: number;
    newlyPotted: number[];
    scratch: boolean;
    keys: string[];
    expected: Record<string, unknown>;
  }>;
  seededMatches: Array<{
    seed: number;
    shotCount: number;
    finalStatus: string;
    finalWinner: string;
    shots: Array<{
      shotIndex: number;
      shot: Shot;
      update: Record<string, unknown>;
      newlyPotted: number[];
      framesCount: number;
      framesSha256: string;
      negZeroCount: number;
      verifyOk: boolean;
    }>;
  }>;
}

interface LoweringReport {
  schemaVersion: number;
  game: string;
  sharedRuntimeImport: string;
  outputs: string[];
  totals: {
    entries: number;
    boundedModules: number;
    functions: number;
    policies: number;
    jsModules: number;
    dynamicRecordFallbacks: number;
    requirements: {
      firestore: { total: number; lowered: number; residual: number; incompleteDerive: number };
    };
    functionLowerings: {
      firestore: { total: number; lowered: number; residual: number };
    };
  };
  entries: Array<{
    id: string;
    js?: { output: string; runtimeImport: string; shapes?: { dynamicRecordFallbacks: number } };
    lowerings: Array<{ target: string; total?: number; lowered?: number; residual?: number }>;
  }>;
}

const tape = (await Bun.file(new URL('./pool-golden-tape.json', import.meta.url)).json()) as GoldenTape;
const report = (await Bun.file(new URL('../out/lowering-report.json', import.meta.url)).json()) as LoweringReport;

function decodeScalar(v: EncodedVal): unknown {
  if (v !== null && typeof v === 'object' && '$special' in v) {
    switch (v.$special) {
      case '-0':
        return -0;
      case 'NaN':
        return Number.NaN;
      case 'Infinity':
        return Infinity;
      case '-Infinity':
        return -Infinity;
      case 'undefined':
        return undefined;
    }
  }
  return v;
}

function decodeNums(arr: EncodedVal[]): number[] {
  return arr.map((v) => decodeScalar(v) as number);
}

function hashFrames(frames: Float64Array[]): { sha256: string; negZeroCount: number; nanCount: number } {
  const buf = new ArrayBuffer(frames.length * 32 * 8);
  const view = new DataView(buf);
  let off = 0;
  let negZeroCount = 0;
  let nanCount = 0;
  for (const frame of frames) {
    expect(frame).toBeInstanceOf(Float64Array);
    expect(frame.length).toBe(32);
    for (let i = 0; i < 32; i++) {
      const v = frame[i];
      if (Object.is(v, -0)) negZeroCount++;
      if (Number.isNaN(v)) {
        nanCount++;
        view.setUint32(off, 0x00000000, true);
        view.setUint32(off + 4, 0x7ff80000, true);
      } else {
        view.setFloat64(off, v, true);
      }
      off += 8;
    }
  }
  const sha256 = createHash('sha256').update(new Uint8Array(buf)).digest('hex');
  return { sha256, negZeroCount, nanCount };
}

function assertObjectIsArray(actual: ArrayLike<number>, expected: number[], label: string): void {
  expect(actual.length).toBe(expected.length);
  for (let i = 0; i < expected.length; i++) {
    expect(typeof actual[i]).toBe('number');
    if (!Object.is(actual[i], expected[i])) {
      throw new Error(`${label}[${i}]: expected Object.is(${String(expected[i])}), got ${String(actual[i])}`);
    }
  }
}

function assertNoBigInt(value: unknown, path = 'root'): void {
  if (typeof value === 'bigint') throw new Error(`Unexpected bigint at ${path}`);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) assertNoBigInt(value[i], `${path}[${i}]`);
  } else if (value !== null && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) assertNoBigInt(v, `${path}.${k}`);
  }
}

function makeBaseDoc(overrides: Partial<PoolDoc> = {}): PoolDoc {
  const base = joinedMatch(createdMatch(pool, 'host-uid'), 'guest-uid') as PoolDoc;
  return { ...base, ...overrides };
}

function makeCreateDoc(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    host: 'host-uid',
    guest: '',
    currentTurn: 'host',
    status: 'waiting',
    winner: '',
    moveCount: 0,
    ...initialFields(),
    createdAt: 1,
    ...overrides,
  };
}

describe('pool constants, exports & GameDefinition parity', () => {
  test('matches taped constants, RACK half-integer rounding, and GameDefinition metadata', () => {
    const c = tape.constants;
    expect(TABLE_WIDTH).toBe(c.TABLE_WIDTH);
    expect(TABLE_HEIGHT).toBe(c.TABLE_HEIGHT);
    expect(BALL_RADIUS).toBe(c.BALL_RADIUS);
    expect(BALL_COUNT).toBe(c.BALL_COUNT);
    expect(OFF_TABLE).toBe(c.OFF_TABLE);
    expect(POCKET_CENTERS.map(([x, y]) => [x, y])).toEqual(c.POCKET_CENTERS);
    expect(HEAD_SPOT).toEqual(c.HEAD_SPOT);
    expect(Object.getPrototypeOf(HEAD_SPOT)).toBe(Object.prototype);
    assertObjectIsArray(RACK, c.RACK, 'RACK');
    // Explicit negative half-integer tie-breaking (Math.round toward +Infinity) and positive counterparts.
    expect(RACK[19]).toBe(2698); // ball 9: 3000 + Math.round(-302.5)
    expect(RACK[15]).toBe(2698); // ball 7: 3000 + Math.round(-302.5)
    expect(RACK[23]).toBe(2093); // ball 11: 3000 + Math.round(-907.5)
    expect(RACK[5]).toBe(3303);  // ball 2: 3000 + Math.round(+302.5)
    expect(RACK[29]).toBe(3303); // ball 14: 3000 + Math.round(+302.5)
    expect(RACK[9]).toBe(3908);  // ball 4: 3000 + Math.round(+907.5)

    expect(COLLECTION).toBe(c.COLLECTION);
    expect(SOLIDS).toEqual(c.SOLIDS);
    expect(STRIPES).toEqual(c.STRIPES);
    expect(pool.id).toBe(c.poolId);
    expect(pool.title).toBe(c.poolTitle);

    const f1 = initialFields();
    const f2 = initialFields();
    expect(f1).toEqual(c.initialFields as unknown as ReturnType<typeof initialFields>);
    expect(Object.getPrototypeOf(f1)).toBe(Object.prototype);
    expect(Object.keys(f1)).toEqual(c.initialFieldsKeys);
    expect(Object.keys(f1.shot)).toEqual(c.initialShotKeys);
    expect(f1.balls).not.toBe(RACK);
    expect(f1.prevBalls).not.toBe(RACK);
    expect(f1.balls).not.toBe(f1.prevBalls);
    expect(f1.potted).not.toBe(f1.prevPotted);
    expect(f1.balls).not.toBe(f2.balls);
    assertNoBigInt(f1, 'initialFields');

    expect(pool.logic.legalMoves(f1, 'host')).toEqual(c.legalMoves);
    expect(pool.logic.apply(f1, { dx: 1000, dy: 0, power: 50 }, 'host')).toBe(f1);
    expect(pool.logic.outcome(f1)).toEqual(c.outcome as ReturnType<typeof pool.logic.outcome>);
    const copied = pool.toFields(f1, null);
    expect(copied).toEqual(f1 as unknown as Record<string, unknown>);
    expect(copied).not.toBe(f1);
  });
});

describe('pool validShot parity matrix', () => {
  test('matches all 38 taped cases including signed -0, NaN, infinities, 2^53, and undefined', () => {
    expect(tape.validShotCases.length).toBeGreaterThanOrEqual(35);
    for (const tc of tape.validShotCases) {
      const shot = {
        dx: decodeScalar(tc.shot.dx),
        dy: decodeScalar(tc.shot.dy),
        power: decodeScalar(tc.shot.power),
      } as Shot;
      expect(validShot(shot)).toBe(tc.expected);
    }
    // Extra non-plain properties on a shot object must not trip policy data() validation.
    expect(validShot({ dx: 1000, dy: -0, power: 50, extra: new Date() } as unknown as Shot)).toBe(true);
  });
});

describe('pool physics simulation golden-tape parity', () => {
  test('matches pinned baseline break shot and all 46 taped physics probes bit-for-bit', () => {
    const pinnedBreak = [
      2671, 2961, 3171, 2380, 6355, 3097, 8874, 4128,
      8621, 4807, 3939, 4196, 10492, 3550, 9680, 2770,
      9068, 3031, 5915, 2446, 9031, 2295, 9405, 1348,
      7668, 5060, 10853, 499, 10267, 4660, 10290, 2758,
    ];
    for (const tc of tape.simCases) {
      const balls = decodeNums(tc.balls);
      const shot = {
        dx: decodeScalar(tc.shot.dx),
        dy: decodeScalar(tc.shot.dy),
        power: decodeScalar(tc.shot.power),
      } as Shot;
      const res = simulate(balls, tc.potted, shot);
      assertNoBigInt(res.balls, `${tc.id}.balls`);
      assertNoBigInt(res.newlyPotted, `${tc.id}.newlyPotted`);
      assertObjectIsArray(res.balls, decodeNums(tc.expected.balls), `${tc.id}.balls`);
      expect(res.newlyPotted).toEqual(tc.expected.newlyPotted);
      expect(res.scratch).toBe(tc.expected.scratch);
      expect(res.frames.length).toBe(tc.expected.framesCount);

      const digest = hashFrames(res.frames);
      expect(digest.negZeroCount).toBe(tc.expected.negZeroCount);
      expect(digest.nanCount).toBe(tc.expected.nanCount);
      expect(digest.sha256).toBe(tc.expected.framesSha256);

      if (tc.expected.sampleFrames) {
        for (const [idxStr, expectedFrame] of Object.entries(tc.expected.sampleFrames)) {
          const idx = Number(idxStr);
          assertObjectIsArray(res.frames[idx], decodeNums(expectedFrame), `${tc.id}.frames[${idx}]`);
        }
      }

      if (tc.id === 'baseline_break') {
        expect(res.frames.length).toBe(249);
        assertObjectIsArray(res.balls, pinnedBreak, 'baseline_break.pinned');
      }
      if (tc.id === 'scratch_clear_unrounded_pair') {
        const prev = res.frames[res.frames.length - 2];
        const last = res.frames[res.frames.length - 1];
        // Penultimate frame has cue ball off-table (-1, -1); extra frame restores cue to (28, 30)
        // while preserving exact unrounded object-ball floats.
        expect(prev[0]).toBe(-1);
        expect(prev[1]).toBe(-1);
        expect(last[0]).toBe(28);
        expect(last[1]).toBe(30);
        expect(Object.is(last[2], prev[2])).toBe(true);
        expect(Object.is(last[3], prev[3])).toBe(true);
        expect(last[2]).not.toBe(res.balls[2] / 100);
      }
    }
  });

  test('preserves signed -0 velocity across wall bounce and stepChunk boundary re-ingestion (SV-EB-03)', () => {
    const balls = Array<number>(32).fill(OFF_TABLE);
    balls[0] = 4500;
    balls[1] = 3000;
    balls[2] = 250; // stationary ball 1 past left rail (x = 2.5 < 3)
    balls[3] = 3000;
    const potted = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
    const init = policyInitSim(balls, potted, { dx: 0, dy: 1000, power: 25 }) as {
      balls: Array<{ on: boolean; x: number; y: number; vx: number; vy: number }>;
    };
    const chunk1 = policyStepChunk(init.balls, 1) as {
      balls: Array<{ on: boolean; x: number; y: number; vx: number; vy: number }>;
    };
    // JS cushion reflects x=2.5 -> 3.5 and executes -(+0) * 0.8 = -0.
    expect(chunk1.balls[1].x).toBe(3.5);
    expect(Object.is(chunk1.balls[1].vx, -0)).toBe(true);
    // Re-entering stepChunk for a second chunk must keep ball 1's -0 velocity intact.
    const chunk2 = policyStepChunk(chunk1.balls, 32) as {
      balls: Array<{ on: boolean; x: number; y: number; vx: number; vy: number }>;
    };
    expect(Object.is(chunk2.balls[1].vx, -0)).toBe(true);
  });

  test('completes a full 32-step chunk with all 120 NaN pair collisions on full RACK within expressionLimit', () => {
    const init = policyInitSim([...RACK], [], { dx: 0, dy: 0, power: 50 }) as {
      balls: Array<{ on: boolean; x: number; y: number; vx: number; vy: number }>;
    };
    const chunk = policyStepChunk(init.balls, 32) as {
      balls: Array<{ on: boolean; x: number; y: number; vx: number; vy: number }>;
      frames: number[][];
      moving: boolean;
    };
    expect(chunk.moving).toBe(true);
    expect(chunk.frames.length).toBe(32);
    expect(chunk.balls.every((b) => Number.isNaN(b.x) && Number.isNaN(b.y))).toBe(true);
  });
});

describe('pool logic.ts transition & boundary parity', () => {
  test('groupOf, groupBalls, and all 29 shotUpdate cases match golden tape and key order', () => {
    for (const tc of tape.groupOfCases) {
      expect(groupOf(tc.seat, tc.hostGroup)).toBe(tc.expected);
    }
    for (const tc of tape.groupBallsCases) {
      expect(groupBalls(tc.group)).toEqual(tc.expected);
    }

    const dummyShot: Shot = { dx: 1000, dy: 0, power: 50 };
    for (const tc of tape.shotUpdateCases) {
      const beforeBalls = RACK.slice();
      for (const n of tc.potted) {
        beforeBalls[n * 2] = OFF_TABLE;
        beforeBalls[n * 2 + 1] = OFF_TABLE;
      }
      const afterBalls = beforeBalls.slice();
      for (const n of tc.newlyPotted) {
        afterBalls[n * 2] = OFF_TABLE;
        afterBalls[n * 2 + 1] = OFF_TABLE;
      }
      const doc = makeBaseDoc({
        currentTurn: tc.seat,
        hostGroup: tc.hostGroup,
        balls: beforeBalls,
        potted: [...tc.potted],
        prevBalls: beforeBalls,
        prevPotted: [...tc.potted],
        moveCount: tc.moveCount,
      });
      const actual = shotUpdate(doc, dummyShot, {
        balls: afterBalls,
        newlyPotted: tc.newlyPotted,
        scratch: tc.scratch,
      });
      expect(Object.getPrototypeOf(actual)).toBe(Object.prototype);
      expect(Object.keys(actual)).toEqual(tc.keys);
      expect(actual).toEqual(tc.expected as unknown as typeof actual);
      assertNoBigInt(actual, tc.id);
    }
  });

  test('verifyShot short-circuits moveCount === 0 and catches every forgery class', () => {
    const freshDoc = makeBaseDoc({ moveCount: 0, shot: { dx: 0, dy: 0, power: 0 } });
    expect(verifyShot(freshDoc)).toEqual({ ok: true, result: null });

    const shot: Shot = { dx: 1000, dy: -41, power: 100 }; // pots ball 5
    const { update } = takeShot(freshDoc, shot);
    const realDoc = { ...freshDoc, ...update } as PoolDoc;
    const verified = verifyShot(realDoc);
    expect(verified.ok).toBe(true);
    expect(verified.result).not.toBeNull();
    expect(verified.result?.newlyPotted).toEqual([5]);

    // Forged ball value
    const forgedBall = realDoc.balls.slice();
    forgedBall[0] += 1;
    expect(verifyShot({ ...realDoc, balls: forgedBall }).ok).toBe(false);
    // Forged ball length
    expect(verifyShot({ ...realDoc, balls: realDoc.balls.slice(0, 30) }).ok).toBe(false);
    // Forged potted add / drop / reorder
    expect(verifyShot({ ...realDoc, potted: [...realDoc.potted, 1] }).ok).toBe(false);
    expect(verifyShot({ ...realDoc, potted: [] }).ok).toBe(false);
    // Reorder test with a multi-ball pot ([2, 14] vs forged [14, 2])
    const multiBalls = Array<number>(32).fill(OFF_TABLE);
    multiBalls[0] = 2800;
    multiBalls[1] = 3000;
    multiBalls[4] = 1000;
    multiBalls[5] = 1000;
    multiBalls[28] = 5600;
    multiBalls[29] = 340;
    const prePotted = [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15];
    const multiDoc = makeBaseDoc({ prevPotted: prePotted, potted: prePotted, balls: multiBalls });
    const multiShot = takeShot(multiDoc, { dx: -900, dy: -1000, power: 65 });
    expect(multiShot.result.newlyPotted).toEqual([2, 14]);
    const multiAfter = { ...multiDoc, ...multiShot.update } as PoolDoc;
    expect(verifyShot(multiAfter).ok).toBe(true);
    expect(verifyShot({ ...multiAfter, potted: [...prePotted, 14, 2] }).ok).toBe(false);
    // Forged scratch flag
    expect(verifyShot({ ...realDoc, scratch: !realDoc.scratch }).ok).toBe(false);
  });

  test('projects plain fields cleanly when PoolDoc carries non-plain createdAt and undefined rematchOf', () => {
    class MockTimestamp {
      readonly seconds: number;
      constructor(seconds: number) {
        this.seconds = seconds;
      }
    }
    const base = makeBaseDoc();
    const withDate = { ...base, createdAt: new Date(1700000000000), rematchOf: undefined } as PoolDoc;
    const withTs = { ...base, createdAt: new MockTimestamp(1700000000), rematchOf: undefined } as PoolDoc;
    const shot: Shot = { dx: 1000, dy: 25, power: 100 };

    const rDate = takeShot(withDate, shot);
    const rTs = takeShot(withTs, shot);
    expect(rDate.update).toEqual(rTs.update);
    expect(shotUpdate(withTs, shot, rTs.result)).toEqual(rTs.update);
    expect(verifyShot({ ...withTs, ...rTs.update } as PoolDoc).ok).toBe(true);
    expect(pool.fromFields(withTs as unknown as Record<string, unknown>)).toBe(withTs);
  });
});

describe('pool full seeded match parity (mulberry32)', () => {
  test('replays seeds [1, 3, 9, 17, 42] with identical ShotUpdate and raw IEEE-754 frame SHA-256', () => {
    let totalShots = 0;
    for (const match of tape.seededMatches) {
      const random = mulberry32(match.seed);
      let doc = makeBaseDoc();
      for (const expectedShot of match.shots) {
        const angle = random() * Math.PI * 2;
        const scale = 1000 / Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle)));
        const shot: Shot = {
          dx: Math.round(Math.cos(angle) * scale),
          dy: Math.round(Math.sin(angle) * scale),
          power: 20 + Math.floor(random() * 81),
        };
        const { update, result } = takeShot(doc, shot);
        expect(update).toEqual(expectedShot.update as unknown as typeof update);
        expect(result.newlyPotted).toEqual(expectedShot.newlyPotted);
        expect(result.frames.length).toBe(expectedShot.framesCount);
        const digest = hashFrames(result.frames);
        expect(digest.negZeroCount).toBe(expectedShot.negZeroCount);
        expect(digest.sha256).toBe(expectedShot.framesSha256);

        const nextDoc = { ...doc, ...update } as PoolDoc;
        expect(verifyShot(nextDoc).ok).toBe(expectedShot.verifyOk);
        doc = nextDoc;
        totalShots++;
      }
      expect(doc.status).toBe(match.finalStatus as PoolDoc['status']);
      expect(doc.winner).toBe(match.finalWinner as PoolDoc['winner']);
    }
    expect(totalShots).toBe(105);
  });
});

describe('pool compiled transition .judge() checks', () => {
  test('poolCreateState accepts valid creates with and without rematchOf and rejects invalid creates', () => {
    expect(judgeCreate({ before: null, after: makeCreateDoc() })).toEqual({ ok: true });
    expect(judgeCreate({ before: null, after: makeCreateDoc({ rematchOf: 'prev-match-1' }) })).toEqual({ ok: true });

    expect(judgeCreate({ before: null, after: makeCreateDoc({ extra: 1 }) }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeCreateDoc({ currentTurn: 'guest' }) }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeCreateDoc({ winner: 'host' }) }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeCreateDoc({ moveCount: 1 }) }).ok).toBe(false);
    expect(
      judgeCreate({ before: null, after: makeCreateDoc({ balls: RACK.map((v, i) => (i === 0 ? v + 1 : v)) }) }).ok,
    ).toBe(false);
    expect(
      judgeCreate({ before: null, after: makeCreateDoc({ prevBalls: RACK.map((v, i) => (i === 16 ? v - 1 : v)) }) }).ok,
    ).toBe(false);
    expect(judgeCreate({ before: null, after: makeCreateDoc({ potted: [1] }) }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeCreateDoc({ prevPotted: [1] }) }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeCreateDoc({ shot: { dx: 1000, dy: 0, power: 50 } }) }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeCreateDoc({ scratch: true }) }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeCreateDoc({ hostGroup: 'solids' }) }).ok).toBe(false);
  });

  test('poolShotCore, poolShotCheck, and poolFinishCheck accept all taped transitions and reject cheats', () => {
    const uidOf = (seat: Seat) => (seat === 'host' ? 'host-uid' : 'guest-uid');

    // Replay every taped shotUpdate case through judgeShotCore + judgeShot/judgeFinish.
    for (const tc of tape.shotUpdateCases) {
      const beforeBalls = RACK.slice();
      for (const n of tc.potted) {
        beforeBalls[n * 2] = OFF_TABLE;
        beforeBalls[n * 2 + 1] = OFF_TABLE;
      }
      const beforeDoc = {
        host: 'host-uid',
        guest: 'guest-uid',
        currentTurn: tc.seat,
        status: 'playing',
        winner: '',
        moveCount: tc.moveCount,
        balls: beforeBalls,
        potted: [...tc.potted],
        prevBalls: beforeBalls,
        prevPotted: [...tc.potted],
        shot: { dx: 0, dy: 0, power: 0 },
        scratch: false,
        hostGroup: tc.hostGroup,
      };
      const afterDoc = { ...beforeDoc, ...tc.expected };
      const uid = uidOf(tc.seat);
      expect(judgeShotCore({ before: beforeDoc, after: afterDoc, input: { auth: { uid }, uid } })).toEqual({ ok: true });
      if (tc.newlyPotted.includes(8)) {
        expect(judgeFinish({ before: beforeDoc, after: afterDoc })).toEqual({ ok: true });
        expect(judgeShot({ before: beforeDoc, after: afterDoc }).ok).toBe(false);
      } else {
        expect(judgeShot({ before: beforeDoc, after: afterDoc })).toEqual({ ok: true });
        expect(judgeFinish({ before: beforeDoc, after: afterDoc }).ok).toBe(false);
      }
    }

    // Targeted negative & ||-precedence probes on mid-game state.
    const beforeDoc = {
      host: 'host-uid',
      guest: 'guest-uid',
      currentTurn: 'host' as const,
      status: 'playing',
      winner: '',
      moveCount: 3,
      balls: [...RACK],
      potted: [1, 9],
      prevBalls: [...RACK],
      prevPotted: [1],
      shot: { dx: 1000, dy: 0, power: 50 },
      scratch: false,
      hostGroup: 'solids',
    };
    const goodAfter = {
      ...beforeDoc,
      prevBalls: beforeDoc.balls,
      prevPotted: beforeDoc.potted,
      potted: [1, 9, 2],
      shot: { dx: -500, dy: 500, power: 75 },
      scratch: false,
      hostGroup: 'solids',
      currentTurn: 'host',
      moveCount: 4,
      status: 'playing',
      winner: '',
    };
    const hostInput = { auth: { uid: 'host-uid' }, uid: 'host-uid' };
    const guestInput = { auth: { uid: 'guest-uid' }, uid: 'guest-uid' };

    expect(judgeShotCore({ before: beforeDoc, after: goodAfter, input: hostInput })).toEqual({ ok: true });
    // Auth & || precedence on is_my_turn + moveCount tampering
    expect(judgeShotCore({ before: beforeDoc, after: goodAfter, input: { auth: null, uid: null } }).ok).toBe(false);
    expect(judgeShotCore({ before: beforeDoc, after: goodAfter, input: guestInput }).ok).toBe(false);
    expect(judgeShotCore({ before: beforeDoc, after: { ...goodAfter, moveCount: 99 }, input: hostInput }).ok).toBe(false);
    expect(judgeShotCore({ before: { ...beforeDoc, status: 'won' }, after: goodAfter, input: hostInput }).ok).toBe(false);
    // prevBalls / prevPotted tamper rejects
    expect(
      judgeShotCore({
        before: beforeDoc,
        after: { ...goodAfter, prevBalls: RACK.map((v, i) => (i === 0 ? v + 1 : v)) },
        input: hostInput,
      }).ok,
    ).toBe(false);
    expect(judgeShotCore({ before: beforeDoc, after: { ...goodAfter, prevPotted: [1] }, input: hostInput }).ok).toBe(false);
    // Open-table guest claim rejects wrong hostGroup and wrong turn
    const openGuestBefore = { ...beforeDoc, currentTurn: 'guest' as const, hostGroup: '', potted: [] as number[], prevPotted: [] as number[] };
    const openGuestAfter = { ...goodAfter, prevPotted: [] as number[], potted: [2], hostGroup: 'stripes', currentTurn: 'guest' };
    expect(judgeShotCore({ before: openGuestBefore, after: openGuestAfter, input: guestInput })).toEqual({ ok: true });
    expect(judgeShotCore({ before: openGuestBefore, after: { ...openGuestAfter, hostGroup: 'solids' }, input: guestInput }).ok).toBe(false);
    expect(judgeShotCore({ before: openGuestBefore, after: { ...openGuestAfter, currentTurn: 'host' }, input: guestInput }).ok).toBe(false);
    expect(judgeShotCore({ before: openGuestBefore, after: { ...openGuestAfter, scratch: true, hostGroup: 'stripes', currentTurn: 'host' }, input: guestInput }).ok).toBe(false);
    expect(judgeShotCore({ before: openGuestBefore, after: { ...openGuestAfter, potted: [2, 10], hostGroup: 'stripes', currentTurn: 'host' }, input: guestInput }).ok).toBe(false);
    // Open-table 8-ball win claim rejected
    expect(judgeFinish({ before: openGuestBefore, after: { ...openGuestAfter, potted: [8], hostGroup: '', status: 'won', winner: 'guest' } }).ok).toBe(false);
    expect(judgeFinish({ before: openGuestBefore, after: { ...openGuestAfter, potted: [8], hostGroup: '', status: 'won', winner: 'host' } })).toEqual({ ok: true });
    // Potted monotonicity, uniqueness, and valid ball set
    expect(judgeShotCore({ before: beforeDoc, after: { ...goodAfter, potted: [1, 2] }, input: hostInput }).ok).toBe(false);
    expect(judgeShotCore({ before: beforeDoc, after: { ...goodAfter, potted: [1, 9, 9] }, input: hostInput }).ok).toBe(false);
    expect(judgeShotCore({ before: beforeDoc, after: { ...goodAfter, potted: [1, 9, 0] }, input: hostInput }).ok).toBe(false);
    expect(judgeShotCore({ before: beforeDoc, after: { ...goodAfter, potted: [1, 9, 16] }, input: hostInput }).ok).toBe(false);
    // Type & shape checks
    expect(judgeShotCore({ before: beforeDoc, after: { ...goodAfter, balls: 'x'.repeat(32) }, input: hostInput }).ok).toBe(false);
    expect(judgeShotCore({ before: beforeDoc, after: { ...goodAfter, balls: RACK.slice(0, 30) }, input: hostInput }).ok).toBe(false);
    expect(judgeShotCore({ before: beforeDoc, after: { ...goodAfter, scratch: 'no' }, input: hostInput }).ok).toBe(false);
    // Shot validation including || precedence on shot_nonzero_dir
    expect(
      judgeShotCore({ before: beforeDoc, after: { ...goodAfter, shot: { dx: 100, dy: 0, power: 50, spin: 1 } }, input: hostInput }).ok,
    ).toBe(false);
    expect(
      judgeShotCore({ before: beforeDoc, after: { ...goodAfter, shot: { dx: 0, dy: 0, power: 50 } }, input: hostInput }).ok,
    ).toBe(false);
    expect(
      judgeShotCore({ before: beforeDoc, after: { ...goodAfter, shot: { dx: 100.5, dy: 0, power: 50 } }, input: hostInput }).ok,
    ).toBe(false);
    expect(
      judgeShotCore({ before: beforeDoc, after: { ...goodAfter, shot: { dx: 1001, dy: 0, power: 50 } }, input: hostInput }).ok,
    ).toBe(false);
    expect(
      judgeShotCore({ before: beforeDoc, after: { ...goodAfter, shot: { dx: 100, dy: -1001, power: 50 } }, input: hostInput }).ok,
    ).toBe(false);
    expect(
      judgeShotCore({ before: beforeDoc, after: { ...goodAfter, shot: { dx: 100, dy: 0, power: 0 } }, input: hostInput }).ok,
    ).toBe(false);
    expect(
      judgeShotCore({ before: beforeDoc, after: { ...goodAfter, shot: { dx: 100, dy: 0, power: 101 } }, input: hostInput }).ok,
    ).toBe(false);
    // Group & turn assignment rejects
    expect(judgeShotCore({ before: beforeDoc, after: { ...goodAfter, hostGroup: 'stripes' }, input: hostInput }).ok).toBe(false);
    expect(judgeShotCore({ before: beforeDoc, after: { ...goodAfter, hostGroup: '' }, input: hostInput }).ok).toBe(false);
    expect(judgeShotCore({ before: beforeDoc, after: { ...goodAfter, currentTurn: 'guest' }, input: hostInput }).ok).toBe(false);
    // Pocketing last own ball + 8 together must NOT win and must pass turn
    const preLast = { ...beforeDoc, potted: [2, 3, 4, 5, 6, 7] };
    const afterLastWin = {
      ...goodAfter,
      prevPotted: preLast.potted,
      potted: [2, 3, 4, 5, 6, 7, 1, 8],
      currentTurn: 'guest',
      status: 'won',
      winner: 'host',
    };
    expect(judgeShotCore({ before: preLast, after: { ...afterLastWin, currentTurn: 'host' }, input: hostInput }).ok).toBe(false);
    expect(judgeShotCore({ before: preLast, after: afterLastWin, input: hostInput })).toEqual({ ok: true });
    expect(judgeFinish({ before: preLast, after: afterLastWin }).ok).toBe(false);
    expect(judgeFinish({ before: preLast, after: { ...afterLastWin, winner: 'guest' } })).toEqual({ ok: true });
    // poolShotCheck rejects non-empty winner or status != playing
    expect(judgeShot({ before: beforeDoc, after: { ...goodAfter, winner: 'host' } }).ok).toBe(false);
    expect(judgeShot({ before: beforeDoc, after: { ...goodAfter, status: 'won' } }).ok).toBe(false);
    // poolFinishCheck rejects wrong winner on cleared solids
    const clearedBefore = { ...beforeDoc, potted: [...SOLIDS] };
    const clearedAfter = { ...goodAfter, prevPotted: [...SOLIDS], potted: [...SOLIDS, 8], currentTurn: 'guest', status: 'won' };
    expect(judgeFinish({ before: clearedBefore, after: { ...clearedAfter, winner: 'host' } })).toEqual({ ok: true });
    expect(judgeFinish({ before: clearedBefore, after: { ...clearedAfter, winner: 'guest' } }).ok).toBe(false);
    expect(judgeFinish({ before: clearedBefore, after: { ...clearedAfter, scratch: true, winner: 'host' } }).ok).toBe(false);
    expect(judgeFinish({ before: clearedBefore, after: { ...clearedAfter, scratch: true, winner: 'guest' } })).toEqual({ ok: true });
  });
});

describe('pool lowering-report.json & shared runtime telemetry', () => {
  test('confirms 39/39 Firestore requirements lowered, 0 residuals, 0 fallbacks, and shared runtime imports', async () => {
    expect(report.schemaVersion).toBe(1);
    expect(report.game).toBe('pool');
    expect(report.sharedRuntimeImport).toBe('@games/turn-net/policy-runtime');
    expect(report.totals.entries).toBe(6);
    expect(report.totals.boundedModules).toBe(2);
    expect(report.totals.functions).toBe(0);
    expect(report.totals.policies).toBe(4);
    expect(report.totals.jsModules).toBe(6);
    expect(report.totals.dynamicRecordFallbacks).toBe(0);
    expect(report.totals.requirements.firestore).toEqual({
      total: 39,
      lowered: 39,
      residual: 0,
      incompleteDerive: 0,
    });
    expect(report.totals.functionLowerings.firestore).toEqual({
      total: 0,
      lowered: 0,
      residual: 0,
    });

    for (const entry of report.entries) {
      expect(entry.js?.runtimeImport).toBe('@games/turn-net/policy-runtime');
      expect(entry.js?.shapes?.dynamicRecordFallbacks).toBe(0);
      const jsName = entry.js!.output.replace(/^games\/pool\/src\//, './');
      const jsSrc = await Bun.file(new URL(jsName, import.meta.url)).text();
      expect(jsSrc).toMatch(/from ['"]@games\/turn-net\/policy-runtime['"];/);
    }

    const byId = Object.fromEntries(report.entries.map((e) => [e.id, e]));
    expect(byId['pool-create']?.lowerings[0]).toMatchObject({ total: 11, lowered: 11, residual: 0 });
    expect(byId['pool-shot-core']?.lowerings[0]).toMatchObject({ total: 22, lowered: 22, residual: 0 });
    expect(byId['pool-shot']?.lowerings[0]).toMatchObject({ total: 3, lowered: 3, residual: 0 });
    expect(byId['pool-finish']?.lowerings[0]).toMatchObject({ total: 3, lowered: 3, residual: 0 });
  });
});
