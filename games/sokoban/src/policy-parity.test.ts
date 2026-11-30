import { describe, expect, test } from 'bun:test';
import tape from './sokoban-golden-tape.json';
import report from '../out/lowering-report.json';
import { LEVELS } from './levels.ts';
import { SOLUTIONS } from './solutions.ts';
import {
  DIRS,
  Play,
  countPushes,
  isSolved,
  letter,
  neighbor,
  parseLevel,
  replay,
  step,
  type Dir,
  type Level,
  type Position,
} from './sokoban.ts';
import {
  COLLECTION,
  CONTENT_TYPE,
  MAX_MOVES,
  improves,
  levelById,
  objectPath,
  rank,
  scorePath,
  scoresPath,
  solveWrites,
  verifyEntry,
  type ScoreDoc,
  type ScoreFields,
} from './logic.ts';
import { judge as judgeScore } from './sokoban-score.generated.mjs';
import { judge as judgeImprove } from './sokoban-improve.generated.mjs';
import { judge as judgeStorage } from './sokoban-storage.generated.mjs';
import {
  evalNode as policyEvalNode,
  evalNode4P as policyEvalNode4P,
  evalNode6PB as policyEvalNode6PB,
  evalNode6PO as policyEvalNode6PO,
} from './sokoban.generated.mjs';

type StrSpec = string | { prefix?: string; unit: string; repeat: number; suffix?: string };

function materialize(spec: StrSpec): string {
  if (typeof spec === 'string') return spec;
  return (spec.prefix ?? '') + spec.unit.repeat(spec.repeat) + (spec.suffix ?? '');
}

function decodeVal(v: unknown): unknown {
  if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
    const rec = v as Record<string, unknown>;
    if (typeof rec.__tag === 'string' && Object.keys(rec).length === 1) {
      if (rec.__tag === 'undefined') return undefined;
      if (rec.__tag === 'NaN') return NaN;
      if (rec.__tag === 'Infinity') return Infinity;
      if (rec.__tag === '-Infinity') return -Infinity;
      if (rec.__tag === '-0') return -0;
    }
    const out: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(rec)) {
      out[k] = decodeVal(val);
    }
    return out;
  }
  if (Array.isArray(v)) return v.map(decodeVal);
  return v;
}

function assertNoBigIntAndPlainProtos(v: unknown, path = 'root'): void {
  expect(typeof v, `${path} must not be bigint`).not.toBe('bigint');
  if (v === null || typeof v !== 'object') return;
  if (Array.isArray(v)) {
    expect(Object.getPrototypeOf(v), `${path} array proto`).toBe(Array.prototype);
    for (let i = 0; i < v.length; i++) {
      assertNoBigIntAndPlainProtos(v[i], `${path}[${i}]`);
    }
    return;
  }
  expect(Object.getPrototypeOf(v), `${path} plain Object.prototype`).toBe(Object.prototype);
  for (const [k, val] of Object.entries(v)) {
    assertNoBigIntAndPlainProtos(val, `${path}.${k}`);
  }
}

function cloneMutableLevel(lv: Level): Level {
  return {
    width: lv.width,
    height: lv.height,
    walls: [...lv.walls],
    goals: [...lv.goals],
    floor: [...lv.floor],
    start: { player: lv.start.player, boxes: [...lv.start.boxes] },
  };
}

describe('sokoban golden-tape parity — constants and levelById', () => {
  test('constants match 66e14d4 golden values and types', () => {
    expect<string[]>([...DIRS]).toEqual(tape.constants.DIRS);
    expect<string>(COLLECTION).toBe(tape.constants.COLLECTION);
    expect<number>(MAX_MOVES).toBe(tape.constants.MAX_MOVES);
    expect(typeof MAX_MOVES).toBe('number');
    expect<string>(CONTENT_TYPE).toBe(tape.constants.CONTENT_TYPE);
  });

  test('levelById hits, misses, reference caching, key order, and prototype', () => {
    for (const c of tape.levelByIdCases) {
      const first = levelById(c.id);
      const second = levelById(c.id);
      expect(first !== undefined, `id=${JSON.stringify(c.id)}`).toBe(c.found);
      expect(first === second, `cache ref id=${JSON.stringify(c.id)}`).toBe(c.sameRef);
      if (c.found) {
        expect(Object.keys(first!)).toEqual(c.keys!);
        expect(Object.keys(first!.start)).toEqual(c.startKeys!);
        assertNoBigIntAndPlainProtos(first, `levelById(${c.id})`);
        expect(first).toEqual(decodeVal(c.value) as Level);
      } else {
        expect(first).toBeUndefined();
      }
    }
  });
});

describe('sokoban golden-tape parity — parseLevel', () => {
  test('valid bundled and synthetic grids (including 17x16 crossing range(256))', () => {
    for (const c of tape.parseLevelValid) {
      const lv = parseLevel(c.rows);
      expect(Object.keys(lv), `${c.name} keys`).toEqual(c.keys);
      expect(Object.keys(lv.start), `${c.name} start keys`).toEqual(c.startKeys);
      assertNoBigIntAndPlainProtos(lv, `parseLevel(${c.name})`);
      expect(lv, c.name).toEqual(c.result);
    }
  });

  test('every error branch and row-major precedence matches Error.name and message', () => {
    for (const c of tape.parseLevelErrors) {
      let caught: unknown;
      try {
        parseLevel(c.rows);
      } catch (err) {
        caught = err;
      }
      expect(caught, `${c.name} must throw`).toBeInstanceOf(Error);
      const err = caught as Error;
      expect(err.name, `${c.name} error.name`).toBe(c.errorName);
      expect(err.message, `${c.name} error.message`).toBe(c.errorMessage);
    }
  });
});

describe('sokoban golden-tape parity — neighbor, step, isSolved, letter, countPushes', () => {
  test('neighbor matches all 87 golden cases with Object.is', () => {
    for (const c of tape.neighborCases) {
      const actual = neighbor(c.width, c.height, c.at, c.d as Dir);
      const expected = decodeVal(c.expected) as number;
      expect(typeof actual).toBe('number');
      expect(
        Object.is(actual, expected),
        `neighbor(${c.width}, ${c.height}, ${c.at}, ${JSON.stringify(c.d)}): got ${actual}, expected ${expected}`,
      ).toBe(true);
    }
  });

  test('step matches golden cases on both fast-path frozen and unfrozen inputs without mutation', () => {
    for (const c of tape.stepCases) {
      const lv = parseLevel(c.rows);
      const boxesCopy = [...c.pos.boxes];
      const pos: Position = { player: c.pos.player, boxes: boxesCopy };
      const res = step(lv, pos, c.d as Dir);
      expect(pos.player, `${c.name} player unmutated`).toBe(c.pos.player);
      expect(pos.boxes, `${c.name} boxes unmutated`).toEqual(c.pos.boxes);
      expect(res, c.name).toEqual(c.expected as unknown as typeof res);
      if (res !== null) {
        expect(Object.keys(res), `${c.name} keys`).toEqual(c.keys!);
        expect(Object.keys(res.position), `${c.name} pos keys`).toEqual(c.posKeys!);
        assertNoBigIntAndPlainProtos(res, `step(${c.name})`);
      }

      // Cross-check unfrozen general path against frozen fast path when pos matches start
      if (c.pos.player === lv.start.player && JSON.stringify(c.pos.boxes) === JSON.stringify(lv.start.boxes)) {
        const fastRes = step(lv, lv.start, c.d as Dir);
        const mutableLv = cloneMutableLevel(lv);
        const slowRes = step(mutableLv, mutableLv.start, c.d as Dir);
        expect(fastRes, `${c.name} fastPath`).toEqual(c.expected);
        expect(slowRes, `${c.name} slowPath`).toEqual(c.expected);
      }
    }

    // Exercise fast-path vs slow-path across ALL 6 bundled levels (covers evalNodeGen, evalNode4, evalNode6)
    for (const spec of LEVELS) {
      const fastLv = levelById(spec.id)!;
      const slowLv = cloneMutableLevel(fastLv);
      let fastPos = fastLv.start;
      let slowPos = slowLv.start;
      for (const ch of SOLUTIONS[spec.id]) {
        const d = ch.toLowerCase() as Dir;
        expect(isSolved(fastLv, fastPos), `lv${spec.id} isSolved`).toBe(isSolved(slowLv, slowPos));
        // Also compare all 4 directions at each step on the path
        for (const probeDir of DIRS) {
          expect(step(fastLv, fastPos, probeDir), `lv${spec.id} dir ${probeDir}`).toEqual(step(slowLv, slowPos, probeDir));
        }
        const fs = step(fastLv, fastPos, d);
        const ss = step(slowLv, slowPos, d);
        expect(fs).not.toBeNull();
        expect(ss).not.toBeNull();
        fastPos = fs!.position;
        slowPos = ss!.position;
      }
      expect(isSolved(fastLv, fastPos), `lv${spec.id} solved`).toBe(true);
      expect(isSolved(slowLv, slowPos), `lv${spec.id} slow solved`).toBe(true);
    }
  });

  test('isSolved matches all 19 golden cases', () => {
    for (const c of tape.isSolvedCases) {
      const lv: Level = {
        width: 5,
        height: 5,
        walls: Array(25).fill(false),
        goals: c.goals,
        floor: Array(25).fill(true),
        start: { player: 0, boxes: [] },
      };
      expect(isSolved(lv, { player: 0, boxes: c.boxes }), c.name).toBe(c.expected);
    }
  });

  test('letter matches all 8 pairs and handles non-canonical fallback', () => {
    for (const c of tape.letterCases) {
      expect(letter(c.d as Dir, c.pushed)).toBe(c.expected);
    }
    expect(letter('x' as Dir, false)).toBe('x');
    expect(letter('x' as Dir, true)).toBe('X');
  });

  test('countPushes matches all 13 golden cases (including >256 and >4096)', () => {
    for (const c of tape.countPushesCases) {
      const actual = countPushes(materialize(c.spec as StrSpec));
      expect(typeof actual).toBe('number');
      expect(actual, c.name).toBe(c.expected);
    }
  });
});

describe('sokoban golden-tape parity — replay and Play', () => {
  test('replay matches all 40 golden cases (bundled, detours, >256..4098, failures, precedence)', () => {
    for (const c of tape.replayCases) {
      const lv = 'levelId' in c && c.levelId ? levelById(c.levelId)! : parseLevel((c as { rows: string[] }).rows);
      const res = replay(lv, materialize(c.moves as StrSpec));
      expect(Object.keys(res), `${c.name} keys`).toEqual(c.keys);
      assertNoBigIntAndPlainProtos(res, `replay(${c.name})`);
      expect(res, c.name).toEqual(c.expected as unknown as typeof res);
    }
  });

  test('replay matches directly-constructed 2000-push corridors and unsorted start boxes', () => {
    for (const c of tape.directReplayCases) {
      let lv: Level;
      if (c.kind === 'corridor_1box') {
        const w = c.width!;
        lv = {
          width: w,
          height: 1,
          walls: Array.from({ length: w }, (_, i) => i === 0 || i === w - 1),
          goals: [2002],
          floor: Array.from({ length: w }, (_, i) => i > 0 && i < w - 1),
          start: { player: 1, boxes: [2] },
        };
      } else if (c.kind === 'corridor_6box') {
        const w = c.width!;
        lv = {
          width: w,
          height: 1,
          walls: Array.from({ length: w }, (_, i) => i === 0 || i === w - 1),
          goals: [2002, 2004, 2005, 2006, 2007, 2008],
          floor: Array.from({ length: w }, (_, i) => i > 0 && i < w - 1),
          start: { player: 1, boxes: [2, 2004, 2005, 2006, 2007, 2008] },
        };
      } else {
        const lv1 = levelById('1')!;
        lv = { ...lv1, start: { player: lv1.start.player, boxes: [...lv1.start.boxes].reverse() } };
      }
      const res = replay(lv, materialize(c.moves as StrSpec));
      assertNoBigIntAndPlainProtos(res, `directReplay(${c.name})`);
      expect(res, c.name).toEqual(c.expected as unknown as typeof res);
    }

    // 3-box unsorted start: pushing box 2 sorts all 3 boxes immediately (matches JS Array.sort)
    const threeBox: Level = {
      width: 7,
      height: 1,
      walls: [true, false, false, false, false, false, true],
      goals: [3, 4, 5],
      floor: [false, true, true, true, true, true, false],
      start: { player: 1, boxes: [5, 2, 4] },
    };
    expect(replay(threeBox, 'R')).toEqual({
      ok: true,
      moves: 1,
      pushes: 1,
      position: { player: 2, boxes: [3, 4, 5] },
    });
  });

  test('Play scripted undo/restart/post-solve traces on levels 1 and 2', () => {
    for (const trace of tape.playTraces) {
      const play = new Play(levelById(trace.levelId)!);
      const snap = (ret: boolean | null) => ({
        ret,
        position: { player: play.position.player, boxes: [...play.position.boxes] },
        moves: play.moves,
        moveCount: play.moveCount,
        pushCount: play.pushCount,
        solved: play.solved,
      });
      expect(snap(null), `lv${trace.levelId} init`).toEqual(trace.init);
      for (let i = 0; i < trace.steps.length; i++) {
        const st = trace.steps[i];
        let ret: boolean | null = null;
        if (st.action.op === 'go') ret = play.go((st.action as { op: 'go'; d: Dir }).d);
        else if (st.action.op === 'undo') ret = play.undo();
        else play.restart();
        expect(snap(ret), `lv${trace.levelId} step ${i}`).toEqual(st.state);
      }
    }
  });
});

describe('sokoban golden-tape parity — logic.ts helpers', () => {
  test('scoresPath, scorePath, and objectPath (including -0, floats, NaN, Infinity)', () => {
    for (const c of tape.pathCases.scoresPath) {
      expect(scoresPath(c.level)).toBe(c.expected);
    }
    for (const c of tape.pathCases.scorePath) {
      expect(scorePath(c.level, c.uid)).toBe(c.expected);
    }
    for (const c of tape.pathCases.objectPath) {
      const moves = decodeVal(c.moves) as number;
      const pushes = decodeVal(c.pushes) as number;
      expect(objectPath(c.uid, c.level, c.solve, moves, pushes)).toBe(c.expected);
    }
  });

  test('solveWrites matches all 9 golden cases (bundled, empty, 2000, 5000) with exact key order', () => {
    for (const c of tape.solveWritesCases) {
      const m = materialize(c.moves as StrSpec);
      const w = solveWrites(c.uid, c.level, c.solve, m);
      assertNoBigIntAndPlainProtos(w, `solveWrites(${c.name})`);
      expect(Object.keys(w)).toEqual(c.topKeys);
      expect(Object.keys(w.score)).toEqual(c.scoreKeys);
      expect(Object.keys(w.score.data)).toEqual(c.scoreDataKeys);
      expect(Object.keys(w.upload)).toEqual(c.uploadKeys);
      expect(Object.keys(w.upload.customMetadata)).toEqual(c.metaKeys);
      expect(w.score, `${c.name} score`).toEqual(c.expectedScore);
      expect(w.upload.path).toBe(c.expectedUploadMeta.path);
      expect(w.upload.text.length).toBe(c.expectedUploadMeta.textLength);
      expect(w.upload.text === m).toBe(c.expectedUploadMeta.textMatchesInput);
      expect(w.upload.contentType).toBe(c.expectedUploadMeta.contentType);
      expect(w.upload.customMetadata).toEqual(c.expectedUploadMeta.customMetadata);
    }
  });

  test('improves matches all 14 golden cases including ScoreDoc createdAt and NaN/Infinity', () => {
    for (const c of tape.improvesCases) {
      const rawBest = decodeVal(c.best) as
        | { moves: number; pushes: number; createdAtKind?: 'date' | 'ts' | 'null' }
        | undefined;
      const next = decodeVal(c.next) as { moves: number; pushes: number };
      const bestArg = rawBest
        ? rawBest.createdAtKind
          ? ({
              uid: 'u1',
              level: '1',
              moves: rawBest.moves,
              pushes: rawBest.pushes,
              solve: 'AbCdEfGhIjKlMnOpQrSt',
              object: '',
              createdAt:
                rawBest.createdAtKind === 'date'
                  ? new Date(1000)
                  : rawBest.createdAtKind === 'ts'
                    ? { toMillis: () => 1000 }
                    : null,
            } satisfies ScoreDoc)
          : { moves: rawBest.moves, pushes: rawBest.pushes }
        : undefined;
      expect(improves(bestArg, next), c.name).toBe(c.expected);
    }
  });

  test('rank preserves order, stability, object identity, generic props, and non-mutation', () => {
    for (const c of tape.rankCases) {
      const entries = c.entries.map((raw) => {
        const e = decodeVal(raw) as {
          uid: string;
          moves: number;
          pushes: number;
          timeKind: 'date' | 'ts' | 'null' | 'date_nan';
          ms?: number;
          extra?: string;
        };
        const createdAt =
          e.timeKind === 'null'
            ? null
            : e.timeKind === 'date'
              ? new Date(e.ms!)
              : e.timeKind === 'date_nan'
                ? new Date(NaN)
                : { toMillis: () => e.ms! };
        return {
          uid: e.uid,
          level: '1',
          moves: e.moves,
          pushes: e.pushes,
          solve: 'AbCdEfGhIjKlMnOpQrSt',
          object: '',
          createdAt,
          ...(e.extra !== undefined ? { extra: e.extra } : {}),
        } as ScoreDoc & { extra?: string };
      });
      const snapshot = [...entries];
      const sorted = rank(entries);
      expect(sorted.map((x) => x.uid), c.name).toEqual(c.expectedOrder);
      expect(entries, `${c.name} input unmutated`).toEqual(snapshot);
      expect(sorted).not.toBe(entries);
      for (const item of sorted) {
        const orig = entries.find((x) => x.uid === item.uid)!;
        expect(item, `${c.name} ref identity ${item.uid}`).toBe(orig);
      }
    }

    // Specifically test null before Date(NaN): Infinity - NaN is NaN -> 0 (preserve input order)
    const nullFirst: ScoreDoc = {
      uid: 'null_first',
      level: '1',
      moves: 33,
      pushes: 8,
      solve: 'AbCdEfGhIjKlMnOpQrSt',
      object: '',
      createdAt: null,
    };
    const nanSecond: ScoreDoc = {
      uid: 'nan_second',
      level: '1',
      moves: 33,
      pushes: 8,
      solve: 'AbCdEfGhIjKlMnOpQrSt',
      object: '',
      createdAt: new Date(NaN),
    };
    expect(rank([nullFirst, nanSecond]).map((x) => x.uid)).toEqual(['null_first', 'nan_second']);
    expect(rank([nanSecond, nullFirst]).map((x) => x.uid)).toEqual(['nan_second', 'null_first']);
  });

  test('verifyEntry matches all 37 golden cases including ScoreDoc, metadata traps, and key shapes', () => {
    for (const c of tape.verifyEntryCases) {
      const entryArg: ScoreFields = c.entryCreatedAt
        ? ({
            ...c.entry,
            createdAt:
              c.entryCreatedAt === 'date'
                ? new Date(1234)
                : c.entryCreatedAt === 'ts'
                  ? { toMillis: () => 42 }
                  : null,
          } as ScoreDoc)
        : c.entry;
      let metaArg: Record<string, string> | undefined;
      if (c.metadataMode === 'object') metaArg = c.metadata as Record<string, string>;
      else if (c.metadataMode === 'undef_prop') {
        metaArg = { ...(c.metadata as Record<string, string>), pushes: undefined as unknown as string };
      } else if (c.metadataMode === 'constructor_key') {
        metaArg = Object.assign({}, c.metadata as Record<string, string>, { constructor: 'evil' });
      }
      const textArg = c.text === null ? null : materialize(c.text as StrSpec);
      const verdict = verifyEntry(entryArg, textArg, metaArg);
      assertNoBigIntAndPlainProtos(verdict, `verifyEntry(${c.name})`);
      expect(Object.keys(verdict), `${c.name} keys`).toEqual(c.keys);
      if (verdict.ok) {
        expect('reason' in verdict, `${c.name} ok:true must omit reason`).toBe(false);
      }
      expect(verdict, c.name).toEqual(c.expected as unknown as typeof verdict);
    }
  });
});

describe('sokoban compiled transition policies — .judge() parity', () => {
  const validSolve = 'AbCdEfGhIjKlMnOpQrSt';
  const baseScore = (level = '1', moves = 33, pushes = 8, uid = 'alice') => ({
    uid,
    level,
    moves,
    pushes,
    solve: validSolve,
    object: `sokoban/${uid}/${level}/${validSolve}-${moves}-${pushes}.txt`,
    createdAt: 'server-time',
  });
  const scoreInput = (level = '1', uid = 'alice', auth: { uid: string } | null = { uid }) => ({
    auth,
    uid,
    level,
  });

  test('sokoban-score.policy judge() allows valid scores across all 6 levels and rejects every cheat', () => {
    for (const spec of LEVELS) {
      expect(
        judgeScore({
          before: null,
          after: baseScore(spec.id, spec.minMoves, spec.minPushes),
          input: scoreInput(spec.id),
        }).ok,
        `level ${spec.id} exact min`,
      ).toBe(true);
      expect(
        judgeScore({
          before: null,
          after: baseScore(spec.id, 2000, 2000),
          input: scoreInput(spec.id),
        }).ok,
        `level ${spec.id} max 2000`,
      ).toBe(true);
    }

    expect(judgeScore({ before: null, after: baseScore(), input: scoreInput('1', 'alice', null) }).ok).toBe(false);
    expect(judgeScore({ before: null, after: baseScore(), input: scoreInput('1', 'alice', { uid: 'bob' }) }).ok).toBe(false);
    expect(judgeScore({ before: null, after: baseScore('6', 50, 10), input: scoreInput('6') }).ok).toBe(false);
    expect(judgeScore({ before: null, after: baseScore('99', 50, 10), input: scoreInput('99') }).ok).toBe(false);
    expect(judgeScore({ before: null, after: { ...baseScore(), verified: true }, input: scoreInput() }).ok).toBe(false);
    expect(judgeScore({ before: null, after: { ...baseScore(), uid: 'bob' }, input: scoreInput() }).ok).toBe(false);
    expect(judgeScore({ before: null, after: { ...baseScore(), level: '2' }, input: scoreInput() }).ok).toBe(false);
    expect(judgeScore({ before: null, after: { ...baseScore(), moves: 33.5 }, input: scoreInput() }).ok).toBe(false);
    expect(judgeScore({ before: null, after: { ...baseScore(), pushes: 8.5 }, input: scoreInput() }).ok).toBe(false);
    expect(judgeScore({ before: null, after: { ...baseScore(), moves: '33' }, input: scoreInput() }).ok).toBe(false);
    expect(judgeScore({ before: null, after: { ...baseScore(), pushes: '8' }, input: scoreInput() }).ok).toBe(false);
    expect(judgeScore({ before: null, after: baseScore('1', 32, 8), input: scoreInput() }).ok).toBe(false);
    expect(judgeScore({ before: null, after: baseScore('1', 33, 7), input: scoreInput() }).ok).toBe(false);
    expect(judgeScore({ before: null, after: baseScore('1', 2001, 8), input: scoreInput() }).ok).toBe(false);
    expect(judgeScore({ before: null, after: baseScore('1', 2000, 2001), input: scoreInput() }).ok).toBe(false);
    expect(judgeScore({ before: null, after: { ...baseScore(), solve: 'abc' }, input: scoreInput() }).ok).toBe(false);
    expect(judgeScore({ before: null, after: { ...baseScore(), solve: 'AbCdEfGhIj/lMnOpQrSt' }, input: scoreInput() }).ok).toBe(false);
    const numSolve = judgeScore({ before: null, after: { ...baseScore(), solve: 1234567890123456 }, input: scoreInput() });
    expect(numSolve.ok).toBe(false);
    if (!numSolve.ok) {
      expect(numSolve.fatal).not.toBe(true);
    }
  });

  test('sokoban-improve.policy judge() enforces lexicographic (moves, pushes) improvement', () => {
    const prev = baseScore('1', 40, 9);
    expect(judgeImprove({ before: prev, after: baseScore('1', 39, 12) }).ok).toBe(true);
    expect(judgeImprove({ before: prev, after: baseScore('1', 40, 8) }).ok).toBe(true); // push-tiebreak
    expect(judgeImprove({ before: prev, after: baseScore('1', 40, 9) }).ok).toBe(false);
    expect(judgeImprove({ before: prev, after: baseScore('1', 40, 10) }).ok).toBe(false);
    expect(judgeImprove({ before: baseScore('2', 20, 5), after: baseScore('2', 30, 4) }).ok).toBe(false);
    expect(judgeImprove({ before: { ...prev, legacy: 1 }, after: baseScore('1', 33, 8) }).ok).toBe(false);
    expect(judgeImprove({ before: prev, after: baseScore('1', 33, 8, 'bob') }).ok).toBe(false);
    // Short-circuit parity: after.moves < before.moves ignores corrupt before.pushes
    expect(judgeImprove({ before: { ...prev, pushes: 'bad' }, after: baseScore('1', 33, 8) }).ok).toBe(true);
    expect(judgeImprove({ before: { ...prev, moves: 'bad' }, after: baseScore('1', 33, 8) }).ok).toBe(false);
  });

  test('sokoban-storage.policy judge() enforces upload auth, contentType, size, metadata, and score.moves', () => {
    const validUpload = (level = '2', moves = 16, pushes = 3) => ({
      contentType: 'text/plain',
      size: moves,
      metadata: { level, moves: String(moves), pushes: String(pushes) },
    });
    const stInput = (level = '2', moves = 16, uid = 'alice', auth: { uid: string } | null = { uid }) => ({
      auth,
      uid,
      level,
      score: { moves },
    });

    for (const spec of LEVELS) {
      expect(
        judgeStorage({
          before: null,
          after: validUpload(spec.id, spec.minMoves, spec.minPushes),
          input: stInput(spec.id, spec.minMoves),
        }).ok,
        `storage level ${spec.id}`,
      ).toBe(true);
    }

    expect(judgeStorage({ before: null, after: validUpload(), input: stInput('2', 16, 'alice', null) }).ok).toBe(false);
    expect(judgeStorage({ before: null, after: validUpload(), input: stInput('2', 16, 'alice', { uid: 'bob' }) }).ok).toBe(false);
    expect(
      judgeStorage({
        before: null,
        after: { ...validUpload(), contentType: 'application/octet-stream' },
        input: stInput(),
      }).ok,
    ).toBe(false);
    expect(
      judgeStorage({
        before: null,
        after: { ...validUpload(), contentType: 'text/html' },
        input: stInput(),
      }).ok,
    ).toBe(false);
    expect(
      judgeStorage({
        before: null,
        after: { ...validUpload('2', 2001, 3), size: 2001 },
        input: stInput('2', 2001),
      }).ok,
    ).toBe(false);
    expect(
      judgeStorage({
        before: null,
        after: { ...validUpload(), metadata: { level: '2', moves: '16', pushes: '3', verified: 'yes' } },
        input: stInput(),
      }).ok,
    ).toBe(false);
    expect(
      judgeStorage({
        before: null,
        after: { ...validUpload(), metadata: { level: '1', moves: '16', pushes: '3' } },
        input: stInput(),
      }).ok,
    ).toBe(false);
    expect(
      judgeStorage({
        before: null,
        after: { ...validUpload(), metadata: { moves: '16', pushes: '3' } },
        input: stInput(),
      }).ok,
    ).toBe(false);
    expect(judgeStorage({ before: null, after: { ...validUpload(), size: 15 }, input: stInput() }).ok).toBe(false);
    expect(judgeStorage({ before: null, after: { ...validUpload(), size: 17 }, input: stInput() }).ok).toBe(false);
  });
});

describe('sokoban packed evaluator regression parity (C1 / C3 / b5 >= 32)', () => {
  const decodePacked = (res: unknown, boxCount: 4 | 6): unknown => {
    const unpack = (v: number): number[] => {
      if (boxCount === 4) {
        const lo = v % 4096;
        const hi = Math.floor(v / 4096);
        return [lo & 63, lo >> 6, hi & 63, hi >> 6];
      }
      const lo = v % 4096;
      const mid = Math.floor(v / 4096) % 4096;
      const hi = Math.floor(v / 16777216);
      return [lo & 63, lo >> 6, mid & 63, mid >> 6, hi & 63, hi >> 6];
    };
    if (typeof res === 'number') {
      expect(Number.isSafeInteger(res)).toBe(true);
      if (res < 32) return res;
      const meta = res % 256;
      const pushSlot = meta >> 5;
      expect(pushSlot).toBeGreaterThanOrEqual(1);
      expect(pushSlot).toBeLessThanOrEqual(4);
      const out: unknown[] = [(meta & 1) !== 0, meta & 2, meta & 4, meta & 8, meta & 16];
      out[pushSlot] = unpack(Math.floor(res / 256));
      return out;
    }
    const [solved, l, u, r, d] = res as [boolean, number, number, number, number];
    return [solved, ...[l, u, r, d].map((slot) => (slot >= 64 ? unpack(slot - 64) : slot))];
  };

  const pack3 = (a: number, b: number, c: number) => a + b * 64 + c * 4096;
  const pack4 = (xs: readonly number[]) => xs[0] + xs[1] * 64 + xs[2] * 4096 + xs[3] * 262144;

  test('C1: width * height > 64 6-box and 4-box grids fall back without 6-bit truncation', () => {
    // 9x9 = 81 > 64 bordered open room with 6 boxes spanning cell indices > 63 (65, 67, 69, 70)
    const lv9x9Six = parseLevel([
      '#########',
      '#.     .#',
      '#       #',
      '#       #',
      '#       #',
      '# .   . #',
      '# $ $ $ #',
      '#.$.@$ $#',
      '#########',
    ]);
    // Verify 6 boxes with max box index >= 64
    expect(lv9x9Six.width * lv9x9Six.height).toBe(81);
    expect(lv9x9Six.start.boxes.length).toBe(6);
    expect(lv9x9Six.start.boxes[5]).toBeGreaterThanOrEqual(64);

    const slowSix = cloneMutableLevel(lv9x9Six);
    const probePositions: Position[] = [
      lv9x9Six.start,
      { player: 67, boxes: [10, 20, 58, 65, 66, 70] }, // horizontal push > 64 + vertical push
      { player: 60, boxes: [10, 20, 51, 59, 61, 69] }, // 4-way simultaneous push straddling 64
      { player: 40, boxes: [...lv9x9Six.goals] }, // solved state with goals > 64
    ];
    for (const pos of probePositions) {
      expect(isSolved(lv9x9Six, pos)).toBe(isSolved(slowSix, pos));
      for (const d of DIRS) {
        const fast = step(lv9x9Six, pos, d);
        const slow = step(slowSix, pos, d);
        expect(fast).toEqual(slow);
        if (fast !== null) {
          assertNoBigIntAndPlainProtos(fast, `9x9_6box_${pos.player}_${d}`);
          expect(Object.keys(fast)).toEqual(['position', 'pushed']);
          expect(Object.keys(fast.position)).toEqual(['player', 'boxes']);
        }
      }
    }

    // 9x9 = 81 > 64 4-box grid with box indices > 63
    const lv9x9Four = parseLevel([
      '#########',
      '# .   . #',
      '#       #',
      '#       #',
      '#       #',
      '#       #',
      '#  $    #',
      '#.$@$.$ #',
      '#########',
    ]);
    expect(lv9x9Four.width * lv9x9Four.height).toBe(81);
    expect(lv9x9Four.start.boxes.length).toBe(4);
    expect(lv9x9Four.start.boxes[3]).toBeGreaterThanOrEqual(64);
    const slowFour = cloneMutableLevel(lv9x9Four);
    for (const pos of [lv9x9Four.start, { player: 66, boxes: [...lv9x9Four.goals] }]) {
      expect(isSolved(lv9x9Four, pos)).toBe(isSolved(slowFour, pos));
      for (const d of DIRS) {
        const fast = step(lv9x9Four, pos, d);
        expect(fast).toEqual(step(slowFour, pos, d));
        if (fast !== null) assertNoBigIntAndPlainProtos(fast, `9x9_4box_${d}`);
      }
    }
  });

  test('C1: exact 8x8=64 6-box and 64x1=64 4-box boundaries with b5 >= 32 (no 32-bit shift truncation)', () => {
    // 8x8 = 64 bordered open room with boxes in rows 4..6 (indices 34..54, well above 32 -> > 2^32 when packed)
    const lv8x8 = parseLevel([
      '########',
      '# .... #',
      '#  ..  #',
      '#      #',
      '#  $   #',
      '# $@$  #',
      '# $ $$ #',
      '########',
    ]);
    expect(lv8x8.width * lv8x8.height).toBe(64);
    expect(lv8x8.start.boxes.length).toBe(6);
    expect(lv8x8.start.boxes[5]).toBeGreaterThanOrEqual(50);

    const slow8x8 = cloneMutableLevel(lv8x8);
    // Test pushing highest box from 53 -> 54 (single-push scalar > 2^40) and multi-push (2/3/4 dirs)
    const positions8x8: Position[] = [
      lv8x8.start,
      { player: 52, boxes: [9, 10, 34, 42, 43, 53] }, // single-push right 53->54 (b5 >= 32)
      { player: 45, boxes: [9, 10, 37, 44, 46, 53] }, // 3-dir push (l, u, r) + d blocked by wall
      { player: 36, boxes: [9, 10, 28, 35, 37, 44] }, // 4-dir simultaneous push (l, u, r, d)
      { player: 20, boxes: [...lv8x8.goals] }, // solved + push test
      { player: 19, boxes: [10, 11, 12, 13, 18, 20] }, // solved with boxes on goals, push left/right
    ];
    for (const pos of positions8x8) {
      expect(isSolved(lv8x8, pos)).toBe(isSolved(slow8x8, pos));
      for (const d of DIRS) {
        const fast = step(lv8x8, pos, d);
        const slow = step(slow8x8, pos, d);
        expect(fast, `8x8 p=${pos.player} d=${d}`).toEqual(slow);
        if (fast !== null) assertNoBigIntAndPlainProtos(fast, `8x8_${pos.player}_${d}`);
      }
      // Direct packed output equality vs policyEvalNode (both evalNode6PO and evalNode6PB)
      const gLo = pack3(lv8x8.goals[0], lv8x8.goals[1], lv8x8.goals[2]);
      const gHi = pack3(lv8x8.goals[3], lv8x8.goals[4], lv8x8.goals[5]);
      const bLo = pack3(pos.boxes[0], pos.boxes[1], pos.boxes[2]);
      const bHi = pack3(pos.boxes[3], pos.boxes[4], pos.boxes[5]);
      const expected = policyEvalNode(8, 8, lv8x8.walls, lv8x8.goals, pos.player, pos.boxes);
      const rawPO = policyEvalNode6PO(pos.player + 8 * 64 + 8 * 4096, gLo, gHi, bLo, bHi);
      const rawPB = policyEvalNode6PB(8, lv8x8.walls, gLo, gHi, pos.player, bLo, bHi);
      assertNoBigIntAndPlainProtos(rawPO, 'rawPO');
      assertNoBigIntAndPlainProtos(rawPB, 'rawPB');
      expect(decodePacked(rawPO, 6)).toEqual(expected);
      expect(decodePacked(rawPB, 6)).toEqual(expected);
    }

    // Direct max cell index 63 verification for b5 === 63 (packed > 2^32, single-push scalar > 2^40)
    const open64 = Array<boolean>(64).fill(false);
    const raw63 = policyEvalNode6PB(
      8,
      open64,
      pack3(0, 1, 2),
      pack3(3, 4, 63),
      47,
      pack3(0, 1, 2),
      pack3(3, 4, 55),
    );
    expect(typeof raw63).toBe('number');
    expect(raw63 as number).toBeGreaterThan(2 ** 40);
    expect(Number.isSafeInteger(raw63)).toBe(true);
    expect(decodePacked(raw63, 6)).toEqual([false, 2, 4, 8, [0, 1, 2, 3, 4, 63]]);

    // Max packed value near 2^36 - 1 ([57, 58, 59, 60, 61, 63]) pushed vertically into cell 63
    const rawNearMax = policyEvalNode6PB(
      8,
      open64,
      pack3(57, 58, 59),
      pack3(60, 61, 63),
      47,
      pack3(55, 57, 58),
      pack3(59, 60, 61),
    );
    expect(typeof rawNearMax).toBe('number');
    expect(Number.isSafeInteger(rawNearMax)).toBe(true);
    expect(decodePacked(rawNearMax, 6)).toEqual([false, 2, 4, 8, [57, 58, 59, 60, 61, 63]]);

    // 64x1 = 64 4-box corridor (width === 64; pushes box 61 -> 62, corner cell 63 is wall)
    const row64 = '#' + '... ' + ' '.repeat(51) + '$$$@$ .#';
    expect(row64.length).toBe(64);
    const lv64x1 = parseLevel([row64]);
    expect(lv64x1.width).toBe(64);
    expect(lv64x1.height).toBe(1);
    const slow64 = cloneMutableLevel(lv64x1);
    for (const d of DIRS) {
      expect(step(lv64x1, lv64x1.start, d)).toEqual(step(slow64, slow64.start, d));
    }
    const pushed64 = step(lv64x1, lv64x1.start, 'r')!;
    expect(pushed64.pushed).toBe(true);
    expect(pushed64.position.boxes[3]).toBe(61);
    expect(step(lv64x1, pushed64.position, 'r')).toEqual(step(slow64, pushed64.position, 'r'));
  });

  test('C3: non-bordered levels (Microban 1/3/4/5 + synthetic 6-box) and outer-wall player cells never OOB', () => {
    // Bordered 6-box WITH interior walls (roomKind === 1 -> evalNode6PB)
    const lvPillar6 = parseLevel([
      '########',
      '#....  #',
      '#.. #  #',
      '#  $@$ #',
      '# #$#$ #',
      '#  $$  #',
      '########',
    ]);
    // Non-bordered 6-box (w*h = 49 <= 64, outer cells false on top, bottom, left, right)
    const lvOpenEdge6 = parseLevel([
      '  #####',
      '  #.. #',
      '###..##',
      '# $..$ ',
      '#$@$ $ ',
      '# $   #',
      '####   ',
    ]);

    const targets: Level[] = [
      levelById('1')!,
      levelById('2')!,
      levelById('3')!,
      levelById('4')!,
      levelById('5')!,
      levelById('7')!,
      lvPillar6,
      lvOpenEdge6,
    ];

    for (const lv of targets) {
      const slow = cloneMutableLevel(lv);
      const { width: w, height: h } = lv;
      // Check EVERY outer perimeter cell (x==0, x==w-1, y==0, y==h-1) as synthetic player position
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (x !== 0 && x !== w - 1 && y !== 0 && y !== h - 1) continue;
          const pos: Position = { player: y * w + x, boxes: lv.start.boxes };
          expect(isSolved(lv, pos)).toBe(isSolved(slow, pos));
          for (const d of DIRS) {
            expect(step(lv, pos, d), `${w}x${h} perim (${x},${y}) ${d}`).toEqual(step(slow, pos, d));
          }
        }
      }
    }

    // Swapped dimensions reusing frozen walls must not trigger bordered fast path with stale geometry
    const lv7 = levelById('7')!;
    const swapped: Level = { ...lv7, width: 8, height: 7 };
    const swappedSlow = cloneMutableLevel(swapped);
    for (const p of [0, 7, 8, 15, 27, 48, 55]) {
      const pos: Position = { player: p, boxes: lv7.start.boxes };
      for (const d of DIRS) {
        expect(step(swapped, pos, d)).toEqual(step(swappedSlow, pos, d));
      }
    }

    // Unsorted, duplicate, -0, float, and OOB boxes cleanly fall back to general policyStep/policyIsSolved
    const slow7 = cloneMutableLevel(lv7);
    const weirdBoxes: number[][] = [
      [...lv7.start.boxes].reverse(),
      [17, 17, 23, 25, 31, 37],
      [-0, 17, 23, 25, 31, 37],
      [17, 23, 25, 31, 37, 99],
    ];
    for (const boxes of weirdBoxes) {
      const pos: Position = { player: lv7.start.player, boxes };
      expect(isSolved(lv7, pos)).toBe(isSolved(slow7, pos));
      for (const d of DIRS) {
        expect(step(lv7, pos, d)).toEqual(step(slow7, pos, d));
      }
    }
  });

  test('direct evalNode4P, evalNode6PB, and evalNode6PO match evalNode across 300 seeded random states', () => {
    let seed = 0x517cc1b7;
    const nextInt = (max: number) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed % max;
    };
    const pickDistinctSorted = (pool: number[], k: number): number[] => {
      const copy = [...pool];
      const out: number[] = [];
      for (let i = 0; i < k; i++) {
        const j = nextInt(copy.length);
        out.push(copy.splice(j, 1)[0]);
      }
      return out.sort((a, b) => a - b);
    };

    const lv5 = levelById('5')!;
    const lv7 = levelById('7')!;
    const lvPillar6 = parseLevel([
      '#######',
      '#.... #',
      '#.. # #',
      '# #   #',
      '# $$$ #',
      '# $$$ #',
      '#  @  #',
      '#######',
    ]);

    const open5 = lv5.walls.flatMap((wl, i) => (wl ? [] : [i]));
    const open7 = lv7.walls.flatMap((wl, i) => (wl ? [] : [i]));
    const openP = lvPillar6.walls.flatMap((wl, i) => (wl ? [] : [i]));
    const slow5 = cloneMutableLevel(lv5);
    const slow7 = cloneMutableLevel(lv7);
    const slowP = cloneMutableLevel(lvPillar6);

    const g4 = pack4(lv5.goals);
    const g7Lo = pack3(lv7.goals[0], lv7.goals[1], lv7.goals[2]);
    const g7Hi = pack3(lv7.goals[3], lv7.goals[4], lv7.goals[5]);
    const gPLo = pack3(lvPillar6.goals[0], lvPillar6.goals[1], lvPillar6.goals[2]);
    const gPHi = pack3(lvPillar6.goals[3], lvPillar6.goals[4], lvPillar6.goals[5]);

    for (let i = 0; i < 100; i++) {
      // 4-box non-bordered Microban 5 (evalNode4P)
      const b5 = i === 0 ? lv5.goals : pickDistinctSorted(open5, 4);
      const p5 = open5[nextInt(open5.length)];
      const raw4 = policyEvalNode4P(lv5.width, lv5.height, lv5.walls, g4, p5, pack4(b5));
      expect(decodePacked(raw4, 4)).toEqual(policyEvalNode(lv5.width, lv5.height, lv5.walls, lv5.goals, p5, b5));
      expect(isSolved(lv5, { player: p5, boxes: b5 })).toBe(isSolved(slow5, { player: p5, boxes: b5 }));
      for (const d of DIRS) {
        expect(step(lv5, { player: p5, boxes: b5 }, d)).toEqual(step(slow5, { player: p5, boxes: b5 }, d));
      }

      // 6-box open-room Microban 7 (evalNode6PO)
      const b7 = i === 0 ? lv7.goals : pickDistinctSorted(open7, 6);
      const p7 = open7[nextInt(open7.length)];
      const raw6O = policyEvalNode6PO(
        p7 + lv7.width * 64 + lv7.height * 4096,
        g7Lo,
        g7Hi,
        pack3(b7[0], b7[1], b7[2]),
        pack3(b7[3], b7[4], b7[5]),
      );
      expect(decodePacked(raw6O, 6)).toEqual(policyEvalNode(lv7.width, lv7.height, lv7.walls, lv7.goals, p7, b7));
      expect(isSolved(lv7, { player: p7, boxes: b7 })).toBe(isSolved(slow7, { player: p7, boxes: b7 }));
      for (const d of DIRS) {
        expect(step(lv7, { player: p7, boxes: b7 }, d)).toEqual(step(slow7, { player: p7, boxes: b7 }, d));
      }

      // 6-box bordered with interior pillars (evalNode6PB)
      const bP = i === 0 ? lvPillar6.goals : pickDistinctSorted(openP, 6);
      const pP = openP[nextInt(openP.length)];
      const raw6B = policyEvalNode6PB(
        lvPillar6.width,
        lvPillar6.walls,
        gPLo,
        gPHi,
        pP,
        pack3(bP[0], bP[1], bP[2]),
        pack3(bP[3], bP[4], bP[5]),
      );
      expect(decodePacked(raw6B, 6)).toEqual(
        policyEvalNode(lvPillar6.width, lvPillar6.height, lvPillar6.walls, lvPillar6.goals, pP, bP),
      );
      expect(isSolved(lvPillar6, { player: pP, boxes: bP })).toBe(isSolved(slowP, { player: pP, boxes: bP }));
      for (const d of DIRS) {
        expect(step(lvPillar6, { player: pP, boxes: bP }, d)).toEqual(step(slowP, { player: pP, boxes: bP }, d));
      }
    }
  });
});

describe('sokoban lowering-report.json telemetry', () => {
  test('confirms 16/16 Firestore + 7/7 Storage lowering, 2 rules outputs, shared runtime, and 0 browser dynamic fallbacks', () => {
    expect(report.schemaVersion).toBe(1);
    expect(report.game).toBe('sokoban');
    expect(report.sharedRuntimeImport).toBe('@games/turn-net/policy-runtime');
    expect(report.totals.entries).toBe(4);
    expect(report.totals.boundedModules).toBe(1);
    expect(report.totals.functions).toBe(0);
    expect(report.totals.policies).toBe(3);
    expect(report.totals.jsModules).toBe(4);
    expect(report.totals.rulesOutputs).toBe(2);
    expect(report.totals.rtdbOutputs).toBe(0);
    expect(report.totals.requirements.firestore).toEqual({
      total: 16,
      lowered: 16,
      residual: 0,
      incompleteDerive: 0,
    });
    expect(report.totals.requirements.storage).toEqual({
      total: 7,
      lowered: 7,
      residual: 0,
      incompleteDerive: 0,
    });
    expect(report.totals.requirements.rtdb).toEqual({
      total: 0,
      lowered: 0,
      residual: 0,
      incompleteDerive: 0,
    });
    expect(report.totals.functionLowerings.firestore).toEqual({
      total: 0,
      lowered: 0,
      residual: 0,
    });

    for (const entry of report.entries) {
      if (entry.js) {
        expect(entry.js.runtimeImport).toBe('@games/turn-net/policy-runtime');
      }
    }

    const byId = Object.fromEntries(report.entries.map((e) => [e.id, e]));
    // Browser boundedModule strictly zero dynamic makeRecord fallbacks;
    // sokoban-score (test-only transition judge) emits 2 static string-keyed map literals via makeRecord.
    expect(byId['sokoban']?.js?.shapes.dynamicRecordFallbacks).toBe(0);
    expect(byId['sokoban-improve']?.js?.shapes.dynamicRecordFallbacks).toBe(0);
    expect(byId['sokoban-storage']?.js?.shapes.dynamicRecordFallbacks).toBe(0);
    expect(byId['sokoban-score']?.js?.shapes.dynamicRecordFallbacks).toBe(2);
    expect(report.totals.dynamicRecordFallbacks).toBe(2);

    expect(byId['sokoban-score']?.lowerings[0]).toMatchObject({
      target: 'firestore',
      exportName: 'sokobanScoreCore',
      params: ['level', 'uid'],
      emitted: true,
      total: 13,
      lowered: 13,
      residual: 0,
    });
    expect(byId['sokoban-improve']?.lowerings[0]).toMatchObject({
      target: 'firestore',
      exportName: 'sokobanScoreImproveCore',
      params: [],
      emitted: true,
      total: 3,
      lowered: 3,
      residual: 0,
    });
    expect(byId['sokoban-storage']?.lowerings[0]).toMatchObject({
      target: 'storage',
      exportName: 'sokobanStoragePolicy',
      params: ['uid', 'level'],
      emitted: true,
      total: 7,
      lowered: 7,
      residual: 0,
    });
  });
});
