import { describe, expect, test } from 'bun:test';
import { mulberry32 } from '@games/harness';
import tapeData from './yacht-golden-tape.json';
import * as scoringMod from './scoring.ts';
import * as logicMod from './logic.ts';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  freshCard,
  points,
  unused,
  type Card,
  type Category,
} from './scoring.ts';
import {
  afterCommit,
  afterJoin,
  afterNonce,
  afterReveal,
  afterScore,
  afterStart,
  bestCategory,
  COLLECTION,
  commitmentOf,
  commitOps,
  createdMatch,
  derivedFaces,
  DICE,
  emptyNonces,
  isHex,
  joinOps,
  matchPath,
  MAX_PLAYERS,
  missingNonces,
  NO_KEEP,
  nonceOps,
  randomHex,
  result,
  revealOps,
  rolledDice,
  rollInput,
  ROLLS_PER_TURN,
  scoreKey,
  scoreOps,
  startOps,
  totalTurns,
  updateOps,
  type WriteOp,
  type YachtMatch,
  type YachtStatus,
} from './logic.ts';
import { derivedFacesFromHash } from './yacht.generated.mjs';
import { yachtStartScores } from './yacht-start-scores.generated.mjs';
import { yachtEmptyNonces } from './yacht-empty-nonces.generated.mjs';
import { yachtPoints } from './yacht-points.generated.mjs';
import { yachtTotalsMoved } from './yacht-totals-moved.generated.mjs';
import { yachtFinal } from './yacht-final.generated.mjs';
import { yachtScoreCell } from './yacht-score-cell.generated.mjs';
import { judge as judgeCreate } from './yacht-create.generated.mjs';
import { judge as judgeJoin } from './yacht-join.generated.mjs';
import { judge as judgeCancel } from './yacht-cancel.generated.mjs';
import { judge as judgeStart } from './yacht-start.generated.mjs';
import { judge as judgeCommit } from './yacht-commit.generated.mjs';
import { judge as judgeNonce } from './yacht-nonce.generated.mjs';
import { judge as judgeReveal } from './yacht-reveal.generated.mjs';
import { judge as judgeScore } from './yacht-score.generated.mjs';

type PerCatSummary = {
  totalSum: number;
  nonZeroCount: number;
  maxScore: number;
  minNonZeroScore: number | null;
};

type GameStep =
  | { kind: 'join'; uid: string; opKeys: string[]; ops: WriteOp[]; afterSha256: string }
  | { kind: 'start'; opKeys: string[]; ops: WriteOp[]; afterSha256: string }
  | { kind: 'commit'; commit: string; keep: boolean[]; missingNonces: number[]; opKeys: string[]; ops: WriteOp[]; afterSha256: string }
  | { kind: 'nonce'; seat: number; nonce: string; missingNonces: number[]; opKeys: string[]; ops: WriteOp[]; afterSha256: string }
  | { kind: 'reveal'; salt: string; missingNonces: number[]; opKeys: string[]; ops: WriteOp[]; afterSha256: string }
  | {
      kind: 'score';
      category: Category;
      bestCategory: Category;
      opKeys: string[];
      ops: WriteOp[];
      totals: number[];
      moveCount: number;
      winner: number;
      status: YachtStatus;
      afterSha256: string;
    };

type GoldenTape = {
  schemaVersion: number;
  sourceCommit: string;
  sourceFiles: string[];
  summary: {
    exhaustivePointsCount: number;
    scoringEdgeCount: number;
    unusedStateCount: number;
    derivationPairCount: number;
    keepMaskCountPerRoll: number;
    resultMatrixCount: number;
    gameCount: number;
    playerCounts: number[];
    totalScoredTurns: number;
    totalSteps: number;
    scoredCategoryCounts: Record<string, number>;
    errorCaseCount: number;
    uniqueErrorMessageCount: number;
  };
  constants: {
    CATEGORIES: Category[];
    CATEGORY_LABELS: Record<Category, string>;
    categoryLabelsKeys: string[];
    COLLECTION: 'yacht';
    MAX_PLAYERS: 4;
    DICE: 5;
    ROLLS_PER_TURN: 3;
    NO_KEEP: boolean[];
    freshCard: Card;
    freshCardKeys: string[];
    createdMatchHostUid: YachtMatch;
    createdMatchKeys: string[];
  };
  exhaustivePoints: {
    count: number;
    sha256: string;
    perCategory: Record<string, PerCatSummary>;
  };
  scoringEdges: Array<{ category: string; dice: number[]; expected: number }>;
  unusedStates: Array<{ label: string; card: Card; expected: Category[] }>;
  helpers: {
    matchPath: Array<{ id: string; expected: string }>;
    scoreKey: Array<{ seat: number; expected: string }>;
    emptyNonces: Array<{ players: number; expected: Record<string, string>; keys: string[] }>;
    totalTurns: Array<{ players: string[]; expected: number }>;
    rollInput: Array<{ salt: string; nonces: Record<string, string | null>; expected: string }>;
    isHex: Array<{ value: string; length: number; expected: boolean }>;
    derivationPairs: Array<{
      label: string;
      salt: string;
      nonces: Record<string, string>;
      commitment: string;
      rollInput: string;
      hashHex: string;
      faces: number[];
    }>;
    randomHexSeed7: Array<{ chars: number; expected: string }>;
  };
  keepMasks: {
    baseRolls0: YachtMatch;
    baseRolls1: YachtMatch;
    baseRolls2: YachtMatch;
    rolls0: Array<{
      mask: number;
      keep: boolean[];
      salt: string;
      commit: string;
      seatNonces?: { '1': string; '2': string };
      derived?: number[];
      rolledDice?: number[];
      resultingDice?: number[];
      errorMessage: string | null;
    }>;
    rolls1: Array<{
      mask: number;
      keep: boolean[];
      salt: string;
      commit: string;
      seatNonces: { '1': string; '2': string };
      derived: number[];
      rolledDice: number[];
      resultingDice: number[];
      rollsAfter: number;
    }>;
    rolls2: Array<{
      mask: number;
      keep: boolean[];
      salt: string;
      commit: string;
      seatNonces: { '1': string; '2': string };
      derived: number[];
      rolledDice: number[];
      resultingDice: number[];
      rollsAfter: number;
    }>;
  };
  resultMatrix: Array<{ totals: number[]; expected: { winner: number; status: 'won' | 'draw' } }>;
  finalEndings: Array<{
    label: string;
    before: YachtMatch;
    category: Category;
    after: YachtMatch;
    ops: WriteOp[];
  }>;
  turnNeg1NoncePass: {
    before: YachtMatch;
    seat: number;
    nonce: string;
    after: YachtMatch;
    ops: WriteOp[];
  };
  games: Array<{
    matchId: string;
    players: number;
    seed: number;
    stepCount: number;
    steps: GameStep[];
    finalMatch: YachtMatch;
    finalKeys: string[];
  }>;
  errorCases: Array<{
    label: string;
    action: string;
    site?: string;
    directPolicyOnly?: boolean;
    match?: YachtMatch;
    args?: unknown[];
    errorName: string;
    errorMessage: string;
  }>;
};

const tape = tapeData as unknown as GoldenTape;

function jsonSha256(value: unknown): string {
  return new Bun.CryptoHasher('sha256').update(JSON.stringify(value)).digest('hex');
}

function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function assertNoBigInt(value: unknown): void {
  if (typeof value === 'bigint') {
    throw new Error(`Unexpected bigint leak: ${value.toString()}`);
  }
  if (Array.isArray(value)) {
    for (const item of value) assertNoBigInt(item);
    return;
  }
  if (value !== null && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      assertNoBigInt((value as Record<string, unknown>)[key]);
    }
  }
}

function computeExhaustivePoints(fn: (cat: Category, dice: number[]) => number): {
  count: number;
  sha256: string;
  perCategory: Record<string, PerCatSummary>;
} {
  const hasher = new Bun.CryptoHasher('sha256');
  const perCategory: Record<string, PerCatSummary> = {};
  for (const cat of CATEGORIES) {
    perCategory[cat] = { totalSum: 0, nonZeroCount: 0, maxScore: 0, minNonZeroScore: null };
  }
  let count = 0;
  for (let d0 = 1; d0 <= 6; d0++) {
    for (let d1 = 1; d1 <= 6; d1++) {
      for (let d2 = 1; d2 <= 6; d2++) {
        for (let d3 = 1; d3 <= 6; d3++) {
          for (let d4 = 1; d4 <= 6; d4++) {
            const dice = [d0, d1, d2, d3, d4];
            for (const cat of CATEGORIES) {
              const p = fn(cat, dice);
              if (typeof p !== 'number') {
                throw new Error(`Expected number from points(${cat}, ${dice.join(',')}), got ${typeof p}`);
              }
              hasher.update(`${cat}:${d0}${d1}${d2}${d3}${d4}=${p}\n`);
              const s = perCategory[cat];
              s.totalSum += p;
              if (p > 0) {
                s.nonZeroCount += 1;
                if (p > s.maxScore) s.maxScore = p;
                if (s.minNonZeroScore === null || p < s.minNonZeroScore) s.minNonZeroScore = p;
              }
              count += 1;
            }
          }
        }
      }
    }
  }
  return { count, sha256: hasher.digest('hex'), perCategory };
}

describe('yacht golden-tape metadata, constants & exports', () => {
  test('tape metadata and coverage invariants match 66e14d4 baseline', () => {
    expect(tape.schemaVersion).toBe(1);
    expect(tape.sourceCommit).toBe('66e14d4');
    expect(tape.sourceFiles).toStrictEqual([
      'games/yacht/src/scoring.ts',
      'games/yacht/src/logic.ts',
      'games/yacht/src/sha256.ts',
    ]);
    expect(tape.summary.exhaustivePointsCount).toBe(93_312);
    expect(tape.summary.gameCount).toBe(9);
    expect(tape.summary.playerCounts).toStrictEqual([2, 3, 4]);
    expect(tape.summary.totalScoredTurns).toBe(324);
    expect(tape.summary.uniqueErrorMessageCount).toBe(16);
    for (const cat of CATEGORIES) {
      expect(tape.summary.scoredCategoryCounts[cat]).toBeGreaterThan(0);
    }
  });

  test('constants, prototype, key orders, and exact runtime export surfaces match', () => {
    expect([...CATEGORIES]).toStrictEqual(tape.constants.CATEGORIES);
    expect(CATEGORY_LABELS).toStrictEqual(tape.constants.CATEGORY_LABELS);
    expect(Object.getPrototypeOf(CATEGORY_LABELS)).toBe(Object.prototype);
    expect(Object.keys(CATEGORY_LABELS)).toStrictEqual(tape.constants.categoryLabelsKeys);

    expect(COLLECTION).toBe(tape.constants.COLLECTION);
    expect(MAX_PLAYERS).toBe(tape.constants.MAX_PLAYERS);
    expect(DICE).toBe(tape.constants.DICE);
    expect(ROLLS_PER_TURN).toBe(tape.constants.ROLLS_PER_TURN);
    expect(NO_KEEP).toStrictEqual(tape.constants.NO_KEEP);
    expect(Array.isArray(NO_KEEP)).toBe(true);

    const cardA = freshCard();
    const cardB = freshCard();
    expect(cardA).toStrictEqual(tape.constants.freshCard);
    expect(Object.getPrototypeOf(cardA)).toBe(Object.prototype);
    expect(Object.keys(cardA)).toStrictEqual(tape.constants.freshCardKeys);
    expect(cardA).not.toBe(cardB);
    cardA.ones = 5;
    expect(cardB.ones).toBe(-1);

    const created = createdMatch('host-uid');
    expect(created).toStrictEqual(tape.constants.createdMatchHostUid);
    expect(Object.getPrototypeOf(created)).toBe(Object.prototype);
    expect(Object.keys(created)).toStrictEqual(tape.constants.createdMatchKeys);
    assertNoBigInt(created);

    const started = afterStart(afterJoin(createdMatch('p0'), 'p1'));
    expect(started.scores.s0).not.toBe(started.scores.s1);
    expect(Object.getPrototypeOf(started.scores)).toBe(Object.prototype);
    expect(Object.getPrototypeOf(started.scores.s0)).toBe(Object.prototype);
    expect(Object.keys(started.scores)).toStrictEqual(['s0', 's1']);
    started.scores.s0.yacht = 50;
    expect(started.scores.s1.yacht).toBe(-1);

    const keepInput = [false, false, false, false, false];
    const committed = afterCommit(started, commitmentOf('A'.repeat(32)), keepInput);
    keepInput[0] = true;
    expect(committed.keep[0]).toBe(false);

    // Exact public runtime export surfaces (5 in scoring.ts + 3 types = 8; 32 in logic.ts + 4 types = 36)
    expect(Object.keys(scoringMod).sort()).toStrictEqual([
      'CATEGORIES',
      'CATEGORY_LABELS',
      'freshCard',
      'points',
      'unused',
    ]);
    expect(Object.keys(logicMod).sort()).toStrictEqual([
      'COLLECTION',
      'DICE',
      'MAX_PLAYERS',
      'NO_KEEP',
      'ROLLS_PER_TURN',
      'afterCommit',
      'afterJoin',
      'afterNonce',
      'afterReveal',
      'afterScore',
      'afterStart',
      'bestCategory',
      'commitOps',
      'commitmentOf',
      'createdMatch',
      'derivedFaces',
      'emptyNonces',
      'isHex',
      'joinOps',
      'matchPath',
      'missingNonces',
      'nonceOps',
      'randomHex',
      'result',
      'revealOps',
      'rollInput',
      'rolledDice',
      'scoreKey',
      'scoreOps',
      'startOps',
      'totalTurns',
      'updateOps',
    ]);
  });
});

describe('yacht scoring parity (exhaustive 93,312 + targeted edges)', () => {
  test('client scoring.ts points() matches exhaustive 6^5 x 12 SHA-256 digest and summaries', () => {
    const actual = computeExhaustivePoints((cat, dice) => points(cat, dice));
    expect(actual.count).toBe(93_312);
    expect(actual.sha256).toBe(tape.exhaustivePoints.sha256);
    expect(actual.perCategory).toStrictEqual(tape.exhaustivePoints.perCategory);
  });

  test('server yacht-points.generated.mjs matches exhaustive 6^5 x 12 SHA-256 digest and summaries', () => {
    const actual = computeExhaustivePoints((cat, dice) => yachtPoints(cat, dice) as number);
    expect(actual.count).toBe(93_312);
    expect(actual.sha256).toBe(tape.exhaustivePoints.sha256);
    expect(actual.perCategory).toStrictEqual(tape.exhaustivePoints.perCategory);
    expect(yachtPoints('bonus', [1, 2, 3, 4, 5])).toBe(0);
  });

  test('all targeted scoring edge vectors and unused() states match tape', () => {
    expect(tape.scoringEdges.length).toBeGreaterThanOrEqual(50);
    for (const edge of tape.scoringEdges) {
      const diceBefore = [...edge.dice];
      const got = points(edge.category as Category, edge.dice);
      expect(typeof got).toBe('number');
      expect(Object.is(got, edge.expected)).toBe(true);
      expect(edge.dice).toStrictEqual(diceBefore);
    }
    for (const state of tape.unusedStates) {
      expect(unused(state.card)).toStrictEqual(state.expected);
    }
  });
});

describe('yacht helpers, keep masks, result matrix & 9 full seeded games', () => {
  test('helper edge cases match golden tape', () => {
    for (const c of tape.helpers.matchPath) {
      expect(matchPath(c.id)).toBe(c.expected);
    }
    for (const c of tape.helpers.scoreKey) {
      expect(scoreKey(c.seat)).toBe(c.expected);
    }
    for (const c of tape.helpers.emptyNonces) {
      const out = emptyNonces(c.players);
      expect(out).toStrictEqual(c.expected);
      expect(Object.getPrototypeOf(out)).toBe(Object.prototype);
      expect(Object.keys(out)).toStrictEqual(c.keys);
    }
    for (const c of tape.helpers.totalTurns) {
      const out = totalTurns({ players: c.players });
      expect(typeof out).toBe('number');
      expect(out).toBe(c.expected);
    }
    for (const c of tape.helpers.rollInput) {
      expect(rollInput(c.salt, c.nonces as unknown as Record<string, string>)).toBe(c.expected);
    }
    for (const c of tape.helpers.isHex) {
      expect(isHex(c.value, c.length)).toBe(c.expected);
    }
    expect(tape.helpers.derivationPairs.length).toBe(20);
    for (const pair of tape.helpers.derivationPairs) {
      expect(commitmentOf(pair.salt)).toBe(pair.commitment);
      expect(rollInput(pair.salt, pair.nonces)).toBe(pair.rollInput);
      const faces = derivedFaces(pair.salt, pair.nonces);
      assertNoBigInt(faces);
      expect(faces).toStrictEqual(pair.faces);
    }
    const rng = mulberry32(7);
    for (const c of tape.helpers.randomHexSeed7) {
      expect(randomHex(c.chars, rng)).toBe(c.expected);
    }
  });

  test('exhaustive 32 keep masks on rolls = 0, 1, 2 match golden tape', () => {
    const base0 = cloneJson(tape.keepMasks.baseRolls0);
    const base0Snap = JSON.stringify(base0);
    for (const entry of tape.keepMasks.rolls0) {
      if (entry.mask === 0) {
        const committed = afterCommit(base0, entry.commit, entry.keep);
        const withNonces = afterNonce(
          afterNonce(committed, 1, entry.seatNonces!['1']),
          2,
          entry.seatNonces!['2'],
        );
        expect(derivedFaces(entry.salt, withNonces.nonces)).toStrictEqual(entry.derived!);
        expect(rolledDice(withNonces, entry.salt)).toStrictEqual(entry.rolledDice!);
        const revealed = afterReveal(withNonces, entry.salt);
        assertNoBigInt(revealed);
        expect(revealed.dice).toStrictEqual(entry.resultingDice!);
      } else {
        expect(() => afterCommit(base0, entry.commit, entry.keep)).toThrow(entry.errorMessage!);
      }
    }
    expect(JSON.stringify(base0)).toBe(base0Snap);

    for (const [base, list] of [
      [tape.keepMasks.baseRolls1, tape.keepMasks.rolls1],
      [tape.keepMasks.baseRolls2, tape.keepMasks.rolls2],
    ] as const) {
      const mBase = cloneJson(base);
      const mBaseSnap = JSON.stringify(mBase);
      for (const entry of list) {
        const committed = afterCommit(mBase, entry.commit, entry.keep);
        const withNonces = afterNonce(
          afterNonce(committed, 1, entry.seatNonces['1']),
          2,
          entry.seatNonces['2'],
        );
        const derived = derivedFaces(entry.salt, withNonces.nonces);
        const rolled = rolledDice(withNonces, entry.salt);
        const revealed = afterReveal(withNonces, entry.salt);
        assertNoBigInt(revealed);
        expect(derived).toStrictEqual(entry.derived);
        expect(rolled).toStrictEqual(entry.rolledDice);
        expect(revealed.dice).toStrictEqual(entry.resultingDice);
        expect(revealed.rolls).toBe(entry.rollsAfter);
        for (let i = 0; i < 5; i++) {
          expect(revealed.dice[i]).toBe(entry.keep[i] ? mBase.dice[i] : derived[i]);
        }
      }
      expect(JSON.stringify(mBase)).toBe(mBaseSnap);
    }
  });

  test('winner/tie result() matrix, final-turn afterScore endings, and turn=-1 afterNonce match', () => {
    for (const row of tape.resultMatrix) {
      const out = result(row.totals);
      assertNoBigInt(out);
      expect(Object.getPrototypeOf(out)).toBe(Object.prototype);
      expect(Object.keys(out)).toStrictEqual(['winner', 'status']);
      expect(out).toStrictEqual(row.expected);
    }
    for (const ending of tape.finalEndings) {
      const before = cloneJson(ending.before);
      const snap = JSON.stringify(before);
      const after = afterScore(before, ending.category);
      const ops = scoreOps(ending.label === 'final_won_turn_stays' ? 'end-won' : 'end-draw', before, ending.category);
      assertNoBigInt(after);
      assertNoBigInt(ops);
      expect(after).toStrictEqual(ending.after);
      expect(after.turn).toBe(before.turn);
      expect(ops).toStrictEqual(ending.ops);
      expect(JSON.stringify(before)).toBe(snap);
    }
    const neg1Before = cloneJson(tape.turnNeg1NoncePass.before);
    const neg1After = afterNonce(neg1Before, tape.turnNeg1NoncePass.seat, tape.turnNeg1NoncePass.nonce);
    const neg1Ops = nonceOps('neg1', neg1Before, tape.turnNeg1NoncePass.seat, tape.turnNeg1NoncePass.nonce);
    expect(neg1After).toStrictEqual(tape.turnNeg1NoncePass.after);
    expect(neg1Ops).toStrictEqual(tape.turnNeg1NoncePass.ops);
  });

  test('all 9 full seeded games (324 scored turns, 3,135 steps) replay with exact parity', () => {
    let replayedTurns = 0;
    let replayedSteps = 0;
    for (const game of tape.games) {
      let m = createdMatch('p0');
      for (const step of game.steps) {
        const beforeSnap = JSON.stringify(m);
        let next: YachtMatch;
        let ops: WriteOp[];
        if (step.kind === 'join') {
          next = afterJoin(m, step.uid);
          ops = joinOps(game.matchId, m, step.uid);
        } else if (step.kind === 'start') {
          next = afterStart(m);
          ops = startOps(game.matchId, m);
        } else if (step.kind === 'commit') {
          next = afterCommit(m, step.commit, step.keep);
          ops = commitOps(game.matchId, m, step.commit, step.keep);
          expect(missingNonces(next)).toStrictEqual(step.missingNonces);
        } else if (step.kind === 'nonce') {
          next = afterNonce(m, step.seat, step.nonce);
          ops = nonceOps(game.matchId, m, step.seat, step.nonce);
          expect(missingNonces(next)).toStrictEqual(step.missingNonces);
        } else if (step.kind === 'reveal') {
          next = afterReveal(m, step.salt);
          ops = revealOps(game.matchId, m, step.salt);
          expect(missingNonces(next)).toStrictEqual(step.missingNonces);
        } else {
          expect(bestCategory(m)).toBe(step.bestCategory);
          next = afterScore(m, step.category);
          ops = scoreOps(game.matchId, m, step.category);
          expect(next.totals).toStrictEqual(step.totals);
          expect(next.moveCount).toBe(step.moveCount);
          expect(next.winner).toBe(step.winner);
          expect(next.status).toBe(step.status);
          replayedTurns += 1;
        }
        expect(JSON.stringify(m)).toBe(beforeSnap);
        assertNoBigInt(next);
        assertNoBigInt(ops);
        expect(Object.keys(next)).toStrictEqual(tape.constants.createdMatchKeys);
        expect(jsonSha256(next)).toBe(step.afterSha256);
        expect(Object.keys(ops[0].data)).toStrictEqual(step.opKeys);
        expect(ops).toStrictEqual(step.ops);
        expect(updateOps(game.matchId, next)).toStrictEqual(step.ops);
        m = next;
        replayedSteps += 1;
      }
      expect(m).toStrictEqual(game.finalMatch);
      expect(Object.keys(m)).toStrictEqual(game.finalKeys);
    }
    expect(replayedTurns).toBe(324);
    expect(replayedSteps).toBe(tape.summary.totalSteps);
  });
});

describe('yacht verbatim errors & guard precedence', () => {
  test('all 17 error sites (16 unique messages) and guard precedence match verbatim', () => {
    const seenMessages = new Set<string>();
    for (const c of tape.errorCases) {
      if (c.directPolicyOnly) {
        let caught: unknown;
        try {
          derivedFacesFromHash('C'.repeat(60) + '0123');
        } catch (err) {
          caught = err;
        }
        expect(caught).toBeInstanceOf(Error);
        expect((caught as Error).name).toBe(c.errorName);
        expect((caught as Error).message).toBe(c.errorMessage);
        seenMessages.add((caught as Error).message);
        continue;
      }
      const match = cloneJson(c.match!);
      const beforeSnap = JSON.stringify(match);
      const args = c.args ?? [];
      let caught: unknown;
      try {
        if (c.action === 'afterJoin') afterJoin(match, args[0] as string);
        else if (c.action === 'afterStart') afterStart(match);
        else if (c.action === 'afterCommit') afterCommit(match, args[0] as string, args[1] as boolean[]);
        else if (c.action === 'afterNonce') afterNonce(match, args[0] as number, args[1] as string);
        else if (c.action === 'afterReveal') afterReveal(match, args[0] as string);
        else if (c.action === 'afterScore') afterScore(match, args[0] as Category);
        else throw new Error(`Unknown action ${c.action}`);
      } catch (err) {
        caught = err;
      }
      expect(caught).toBeInstanceOf(Error);
      expect((caught as Error).name).toBe(c.errorName);
      expect((caught as Error).message).toBe(c.errorMessage);
      expect(JSON.stringify(match)).toBe(beforeSnap);
      seenMessages.add((caught as Error).message);
    }
    expect(seenMessages.size).toBe(16);

    const directFaces = derivedFacesFromHash('CDEF0123456789AB');
    assertNoBigInt(directFaces);
    expect(directFaces).toStrictEqual([1, 2, 3, 4, 5]);

    expect(() => updateOps('m1', createdMatch('p0'))).toThrow(TypeError);
  });
});

describe('yacht @pyric/rules data() wrapper boundary safety', () => {
  class FakeTimestamp {
    readonly seconds: number;
    constructor(seconds: number) {
      this.seconds = seconds;
    }
    toMillis(): number {
      return this.seconds * 1000;
    }
  }

  class FakeFieldValue {
    readonly kind = 'serverTimestamp';
    isEqual(other: unknown): boolean {
      return other instanceof FakeFieldValue;
    }
  }

  test('strips non-plain createdAt (Date, FakeTimestamp, FakeFieldValue) across all match entry points', () => {
    const salt = 'A'.repeat(32);
    const commit = commitmentOf(salt);
    const nonce = 'B'.repeat(32);

    for (const stamp of [new Date(0), new FakeTimestamp(1_700_000_000), new FakeFieldValue()]) {
      const m0 = { ...createdMatch('p0'), createdAt: stamp } as unknown as YachtMatch & { createdAt: unknown };
      const jOps = joinOps('m1', m0, 'p1');
      expect('createdAt' in jOps[0].data).toBe(false);
      const m1 = afterJoin(m0, 'p1') as YachtMatch & { createdAt: unknown };
      expect(m1.createdAt).toBe(stamp);

      const sOps = startOps('m1', m1);
      expect('createdAt' in sOps[0].data).toBe(false);
      const m2 = afterStart(m1) as YachtMatch & { createdAt: unknown };
      expect(m2.createdAt).toBe(stamp);

      const cOps = commitOps('m1', m2, commit, [false, false, false, false, false]);
      expect('createdAt' in cOps[0].data).toBe(false);
      const m3 = afterCommit(m2, commit, [false, false, false, false, false]) as YachtMatch & { createdAt: unknown };
      expect(m3.createdAt).toBe(stamp);
      expect(missingNonces(m3)).toStrictEqual([1]);

      const nOps = nonceOps('m1', m3, 1, nonce);
      expect('createdAt' in nOps[0].data).toBe(false);
      const m4 = afterNonce(m3, 1, nonce) as YachtMatch & { createdAt: unknown };
      expect(m4.createdAt).toBe(stamp);
      expect(missingNonces(m4)).toStrictEqual([]);
      expect(rolledDice(m4, salt)).toStrictEqual(derivedFaces(salt, m4.nonces));

      const rOps = revealOps('m1', m4, salt);
      expect('createdAt' in rOps[0].data).toBe(false);
      const m5 = afterReveal(m4, salt) as YachtMatch & { createdAt: unknown };
      expect(m5.createdAt).toBe(stamp);
      const best = bestCategory(m5);
      expect(CATEGORIES.includes(best)).toBe(true);

      const scOps = scoreOps('m1', m5, best);
      expect('createdAt' in scOps[0].data).toBe(false);
      expect(updateOps('m1', m5)).toStrictEqual(rOps);
      const m6 = afterScore(m5, best) as YachtMatch & { createdAt: unknown };
      expect(m6.createdAt).toBe(stamp);
      expect(m6.moveCount).toBe(1);
    }
  });

  test('handles explicit undefined, null, forbidden keys, and symbols safely', () => {
    const sym = Symbol('meta');
    const badNonces = Object.defineProperty(
      {
        '0': 'A',
        '1': undefined,
        '2': null,
        constructor: 'bad',
        prototype: 'bad',
        [sym]: 'ignored',
      } as Record<string, unknown>,
      '__proto__',
      { value: 'bad', enumerable: true, configurable: true },
    ) as unknown as Record<string, string>;
    expect(rollInput('S', badNonces)).toBe('SA');

    const badCard = Object.defineProperty(
      {
        ...freshCard(),
        ones: undefined,
        twos: null,
        constructor: 'bad',
        prototype: 'bad',
        [sym]: 99,
      } as Record<string, unknown>,
      '__proto__',
      { value: 'bad', enumerable: true, configurable: true },
    ) as unknown as Card;
    expect(unused(badCard)).toStrictEqual(CATEGORIES.slice(2));

    const started = afterStart(afterJoin(createdMatch('p0'), 'p1'));
    const pollutedScores = Object.defineProperty(
      {
        s0: badCard,
        s1: freshCard(),
        s2: undefined,
        constructor: 'bad',
        prototype: 'bad',
        [sym]: 'ignored',
      } as Record<string, unknown>,
      '__proto__',
      { value: 'bad', enumerable: true, configurable: true },
    ) as unknown as Record<string, Card>;
    const pollutedMatch = Object.defineProperty(
      {
        ...started,
        commit: commitmentOf('A'.repeat(32)),
        nonces: Object.defineProperty(
          { '0': '', '1': '', extra: undefined, constructor: 'bad', prototype: 'bad', [sym]: 'x' } as Record<string, unknown>,
          '__proto__',
          { value: 'bad', enumerable: true, configurable: true },
        ),
        scores: pollutedScores,
        constructor: 'bad',
        prototype: 'bad',
        [sym]: 'ignored',
      } as Record<string, unknown>,
      '__proto__',
      { value: 'bad', enumerable: true, configurable: true },
    ) as unknown as YachtMatch;
    expect(missingNonces(pollutedMatch)).toStrictEqual([1]);
    const afterN = afterNonce(pollutedMatch, 1, 'B'.repeat(32));
    expect(afterN.nonces['1']).toBe('B'.repeat(32));
    expect(bestCategory({ ...started, scores: pollutedScores, rolls: 1, dice: [3, 3, 3, 3, 3] })).toBe('yacht');
  });

  test('handles special numbers (-0, NaN, 1e21) and full-card bestCategory -> undefined', () => {
    expect(scoreKey(-0)).toBe('s0');
    expect(scoreKey(NaN)).toBe('sNaN');
    expect(scoreKey(1e21)).toBe('s1e+21');
    expect(isHex('', -0)).toBe(true);

    expect(result([-0, 0])).toStrictEqual({ winner: 0, status: 'draw' });
    expect(result([10, NaN, 20])).toStrictEqual({ winner: -1, status: 'won' });
    expect(result([])).toStrictEqual({ winner: -1, status: 'won' });

    const started = afterStart(afterJoin(createdMatch('p0'), 'p1'));
    const committedTurn1 = afterCommit({ ...started, turn: 1 }, commitmentOf('A'.repeat(32)), [false, false, false, false, false]);
    const negZeroNonce = afterNonce(committedTurn1, -0, 'C'.repeat(32));
    expect(negZeroNonce.nonces['0']).toBe('C'.repeat(32));
    expect(Object.is(negZeroNonce.lastSeat, -0)).toBe(true);

    const fullCard = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Card;
    const fullMatch: YachtMatch = {
      ...started,
      rolls: 1,
      dice: [1, 2, 3, 4, 5],
      scores: { s0: fullCard, s1: fullCard },
    };
    expect(bestCategory(fullMatch)).toBeUndefined();
  });

  test('handles > 4096 string/array boundaries and fails closed on sparse or non-plain arrays', () => {
    const id5000 = 'x'.repeat(5000);
    expect(matchPath(id5000)).toBe(`yacht/${id5000}`);
    const longHost = 'h'.repeat(4500);
    expect(createdMatch(longHost).host).toBe(longHost);
    expect(isHex('A'.repeat(5000), 5000)).toBe(true);
    expect(isHex('A'.repeat(1001), 1001)).toBe(true);
    expect(isHex('A'.repeat(1000) + 'g', 1001)).toBe(false);
    expect(rollInput('S'.repeat(4500), { '0': 'A'.repeat(100) })).toBe('S'.repeat(4500) + 'A'.repeat(100));
    expect(derivedFaces('S'.repeat(4500), {})).toHaveLength(5);
    expect(commitmentOf('S'.repeat(5000))).toMatch(/^[0-9A-F]{64}$/);
    expect(points('x'.repeat(5000) as Category, [1, 2, 3, 4, 5])).toBe(0);
    expect(Object.keys(emptyNonces(6))).toStrictEqual(['0', '1', '2', '3', '4', '5']);

    const started = afterStart(afterJoin(createdMatch('p0'), 'p1'));
    const longOps = commitOps(id5000, started, commitmentOf('A'.repeat(32)), [false, false, false, false, false]);
    expect(longOps[0].path).toBe(`yacht/${id5000}`);

    const committedLong: YachtMatch = {
      ...started,
      commit: 'A'.repeat(5000),
      nonces: { '0': '', '1': 'B'.repeat(5000) },
    };
    expect(missingNonces(committedLong)).toStrictEqual([]);

    const bigPlayers = Array.from({ length: 260 }, (_, i) => `u${i}`);
    const bigNonces = emptyNonces(260);
    bigNonces['1'] = 'DONE';
    const bigMissing = missingNonces({ ...started, players: bigPlayers, commit: 'X', nonces: bigNonces });
    expect(bigMissing).toHaveLength(258);
    expect(bigMissing[0]).toBe(2);

    // Non-canonical nonce keys (seat 4)
    const extraNonceMatch: YachtMatch = {
      ...started,
      commit: commitmentOf('A'.repeat(32)),
      nonces: { '0': '', '1': '', '4': '' },
    };
    const extraAfter = afterNonce(extraNonceMatch, 4, 'E'.repeat(32));
    expect(extraAfter.nonces['4']).toBe('E'.repeat(32));
    expect(nonceOps('m1', extraNonceMatch, 4, 'E'.repeat(32))[0].data.nonces).toStrictEqual({
      '0': '',
      '1': '',
      '4': 'E'.repeat(32),
    });

    // Fail closed on sparse and non-plain nested arrays
    const sparse = new Array<number>(5);
    sparse[0] = 1;
    expect(() => points('choice', sparse)).toThrow(Error);
    expect(() => points('choice', [new Date() as unknown as number, 2, 3, 4, 5])).toThrow(Error);
    expect(() => rolledDice({ ...started, dice: sparse }, 'A'.repeat(32))).toThrow(Error);
    expect(() => rolledDice({ ...started, keep: [new Date() as unknown as boolean, false, false, false, false] }, 'A'.repeat(32))).toThrow(Error);
  });
});

describe('yacht compiled server helper & transition JS parity', () => {
  test('pure server function sidecars match client semantics', () => {
    for (const n of [2, 3, 4]) {
      const scores = yachtStartScores(n) as Record<string, Card>;
      expect(Object.keys(scores)).toStrictEqual(Array.from({ length: n }, (_, i) => `s${i}`));
      for (const k of Object.keys(scores)) {
        expect(scores[k]).toStrictEqual(freshCard());
      }
      expect(yachtEmptyNonces(n)).toStrictEqual(emptyNonces(n));
    }

    expect(yachtTotalsMoved([10, 20], [10, 35], 1, 15)).toBe(true);
    expect(yachtTotalsMoved([10, 20], [11, 35], 1, 15)).toBe(false);
    expect(yachtTotalsMoved([10, 20, 30, 40], [10, 20, 30, 90], 3, 50)).toBe(true);
    expect(yachtTotalsMoved([10, 20, 30], [10, 20, 30, 0], 0, 0)).toBe(false);

    expect(yachtFinal([100, 80], 0, 2, 'won')).toBe(true);
    expect(yachtFinal([100, 100], 0, 2, 'draw')).toBe(true);
    expect(yachtFinal([100, 100], 1, 2, 'draw')).toBe(false);
    expect(yachtFinal([100, 100], 0, 2, 'won')).toBe(false);
    expect(yachtFinal([50, 90, 90, 40], 1, 4, 'draw')).toBe(true);
    expect(yachtFinal([50, 90, 80, 95], 3, 4, 'won')).toBe(true);

    const sBefore = { s0: freshCard() };
    const sAfter = { s0: { ...freshCard(), yacht: 50 } };
    expect(yachtScoreCell(sBefore, sAfter, 's0', 'yacht', 50)).toBe(true);
    expect(yachtScoreCell(sBefore, sAfter, 's0', 'yacht', 40)).toBe(false);
    expect(yachtScoreCell(sAfter, sAfter, 's0', 'yacht', 50)).toBe(false);
  });

  test('all 8 server transition judge() modules allow valid writes and deny invalid ones', () => {
    const auth0 = { auth: { uid: 'p0' }, uid: 'p0' };
    const auth1 = { auth: { uid: 'p1' }, uid: 'p1' };
    const authNone = { auth: null, uid: null };

    // 1. create
    const createdDoc = { ...createdMatch('p0'), createdAt: 123 };
    expect(judgeCreate({ before: null, after: createdDoc, input: auth0 })).toStrictEqual({ ok: true });
    const createBadKey = judgeCreate({ before: null, after: { ...createdDoc, bogus: 1 }, input: auth0 });
    expect(createBadKey.ok).toBe(false);
    if (!createBadKey.ok) expect(createBadKey.requirement).toBe('allowed_keys');
    const createNoAuth = judgeCreate({ before: null, after: createdDoc, input: authNone });
    expect(createNoAuth.ok).toBe(false);

    // 2. join
    const m0 = createdMatch('p0');
    const m1 = afterJoin(m0, 'p1');
    expect(judgeJoin({ before: m0, after: m1, input: auth1 })).toStrictEqual({ ok: true });
    const joinDup = judgeJoin({ before: m1, after: { ...m1, players: ['p0', 'p1', 'p1'] }, input: auth1 });
    expect(joinDup.ok).toBe(false);
    if (!joinDup.ok) expect(joinDup.requirement).toBe('not_already_seated');

    // 3. cancel
    expect(judgeCancel({ before: m0, after: null, input: auth0 })).toStrictEqual({ ok: true });
    const cancelNotHost = judgeCancel({ before: m0, after: null, input: auth1 });
    expect(cancelNotHost.ok).toBe(false);
    if (!cancelNotHost.ok) expect(cancelNotHost.requirement).toBe('caller_is_host');

    // 4. start
    const mStart = afterStart(m1);
    expect(judgeStart({ before: m1, after: mStart, input: auth0 })).toStrictEqual({ ok: true });
    const startSolo = judgeStart({ before: m0, after: mStart, input: auth0 });
    expect(startSolo.ok).toBe(false);
    if (!startSolo.ok) expect(startSolo.requirement).toBe('at_least_two_players');

    // 5. commit
    const salt = '0123456789ABCDEF0123456789ABCDEF';
    const commit = commitmentOf(salt);
    const mCommit = afterCommit(mStart, commit, [false, false, false, false, false]);
    expect(judgeCommit({ before: mStart, after: mCommit, input: auth0 })).toStrictEqual({ ok: true });
    const commitLower = judgeCommit({ before: mStart, after: { ...mCommit, commit: commit.toLowerCase() }, input: auth0 });
    expect(commitLower.ok).toBe(false);
    if (!commitLower.ok) expect(commitLower.requirement).toBe('commit_hex_format');
    const commitKeepFirst = judgeCommit({
      before: mStart,
      after: { ...mCommit, keep: [true, false, false, false, false] },
      input: auth0,
    });
    expect(commitKeepFirst.ok).toBe(false);
    if (!commitKeepFirst.ok) expect(commitKeepFirst.requirement).toBe('no_keep_on_first_roll');

    // 6. nonce
    const mNonce = afterNonce(mCommit, 1, 'F'.repeat(32));
    expect(judgeNonce({ before: mCommit, after: mNonce, input: auth1 })).toStrictEqual({ ok: true });
    const nonceSelf = judgeNonce({ before: mCommit, after: { ...mNonce, lastSeat: 0 }, input: auth0 });
    expect(nonceSelf.ok).toBe(false);
    if (!nonceSelf.ok) expect(nonceSelf.requirement).toBe('seat_not_on_turn');

    // 7. reveal
    const mReveal = afterReveal(mNonce, salt);
    expect(judgeReveal({ before: mNonce, after: mReveal, input: auth0 })).toStrictEqual({ ok: true });
    const revealEarly = judgeReveal({ before: mCommit, after: mReveal, input: auth0 });
    expect(revealEarly.ok).toBe(false);
    if (!revealEarly.ok) expect(revealEarly.requirement).toBe('all_nonces_present');
    const revealBadSalt = judgeReveal({ before: mNonce, after: { ...mReveal, salt: 'a'.repeat(32) }, input: auth0 });
    expect(revealBadSalt.ok).toBe(false);
    if (!revealBadSalt.ok) expect(revealBadSalt.requirement).toBe('salt_hex_format');

    // 8. score (mid-game + final-turn)
    const mScore = afterScore(mReveal, 'choice');
    expect(judgeScore({ before: mReveal, after: mScore, input: auth0 })).toStrictEqual({ ok: true });
    const scoreSkipMove = judgeScore({ before: mReveal, after: { ...mScore, moveCount: 2 }, input: auth0 });
    expect(scoreSkipMove.ok).toBe(false);
    if (!scoreSkipMove.ok) expect(scoreSkipMove.requirement).toBe('move_incremented');
    const finalCase = tape.finalEndings[0];
    expect(judgeScore({ before: finalCase.before, after: finalCase.after, input: auth1 })).toStrictEqual({ ok: true });
    const midGameWinCheat = judgeScore({ before: mReveal, after: { ...mScore, status: 'won', winner: 0 }, input: auth0 });
    expect(midGameWinCheat.ok).toBe(false);
    if (!midGameWinCheat.ok) expect(midGameWinCheat.requirement).toBe('non_final_stays_playing');
  });
});

describe('yacht lowering-report.json telemetry & bundle isolation', () => {
  test('lowering-report.json matches Variant A telemetry with 0 residuals', async () => {
    const report = (await Bun.file(new URL('../out/lowering-report.json', import.meta.url)).json()) as {
      schemaVersion: number;
      game: string;
      sharedRuntimeImport: string;
      totals: {
        entries: number;
        boundedModules: number;
        functions: number;
        policies: number;
        jsModules: number;
        shapeConstructors: number;
        staticShapeAllocs: number;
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
        kind: string;
        sourceChars: { utilizationPct: number };
        js: {
          runtimeImport: string;
          shapes: {
            shapeConstructors: number;
            staticShapeAllocs: number;
            dynamicRecordFallbacks: number;
          };
        };
      }>;
    };

    expect(report.schemaVersion).toBe(1);
    expect(report.game).toBe('yacht');
    expect(report.sharedRuntimeImport).toBe('@games/turn-net/policy-runtime');
    expect(report.totals.entries).toBe(15);
    expect(report.totals.boundedModules).toBe(1);
    expect(report.totals.functions).toBe(6);
    expect(report.totals.policies).toBe(8);
    expect(report.totals.jsModules).toBe(15);
    expect(report.totals.requirements.firestore).toStrictEqual({
      total: 66,
      lowered: 66,
      residual: 0,
      incompleteDerive: 0,
    });
    expect(report.totals.functionLowerings.firestore).toStrictEqual({
      total: 6,
      lowered: 6,
      residual: 0,
    });
    expect(report.totals.shapeConstructors).toBe(0);
    expect(report.totals.staticShapeAllocs).toBe(0);
    expect(report.totals.dynamicRecordFallbacks).toBe(7);

    for (const entry of report.entries) {
      expect(entry.js.runtimeImport).toBe('@games/turn-net/policy-runtime');
      expect(entry.js.shapes.shapeConstructors).toBe(0);
      expect(entry.js.shapes.staticShapeAllocs).toBe(0);
      if (entry.id === 'yacht') {
        expect(entry.js.shapes.dynamicRecordFallbacks).toBe(4);
        expect(entry.sourceChars.utilizationPct).toBeLessThan(10);
      } else if (entry.id === 'yacht-empty-nonces') {
        expect(entry.js.shapes.dynamicRecordFallbacks).toBe(3);
      } else {
        expect(entry.js.shapes.dynamicRecordFallbacks).toBe(0);
      }
    }
  });

  test('production TS modules never import server-only generated sidecars', async () => {
    for (const file of ['index.ts', 'scoring.ts', 'logic.ts', 'net.ts', 'scene.ts', 'sha256.ts']) {
      const text = await Bun.file(new URL(`./${file}`, import.meta.url)).text();
      expect(text).not.toMatch(/yacht-[a-z-]+\.generated\.mjs/);
    }
  });
});
