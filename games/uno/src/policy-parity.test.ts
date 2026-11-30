import { describe, expect, test } from 'bun:test';
import { initializeSandbox } from 'pyric/sandbox';
import { FieldValue, getFirestore } from 'pyric-admin/firestore';
import { mulberry32 } from '@games/harness';
import {
  COLORS,
  COLOR_NAMES,
  DECK_SIZE,
  HAND_SIZE,
  MAX_PLAYERS,
  canPlay,
  cardFrames,
  colorOf,
  frameFor,
  fullDeck,
  isWild,
  shuffledDeck,
  valueOf,
} from './cards.ts';
import {
  COLLECTION,
  afterDraw,
  afterPlay,
  createdMatch,
  dealOps,
  deckOps,
  drawOps,
  handIndexes,
  joinOps,
  matchPath,
  playOps,
  startOps,
  type UnoMatch,
  type WriteOp,
} from './logic.ts';

// Server-only compiled `.generated.mjs` modules (imported ONLY in tests so Vite
// tree-shakes them out of `app/dist`, keeping only `uno.generated.mjs` in browser bundles).
import { judge as judgeSignedIn } from './uno-signed-in.generated.mjs';
import { judge as judgeCreate } from './uno-create.generated.mjs';
import { judge as judgeJoin } from './uno-join.generated.mjs';
import { judge as judgeStart } from './uno-start.generated.mjs';
import { judge as judgeDeal } from './uno-deal.generated.mjs';
import { judge as judgePlay } from './uno-play.generated.mjs';
import { judge as judgeDrawerOwns } from './uno-drawer-owns.generated.mjs';
import { judge as judgeDraw } from './uno-draw.generated.mjs';
import { judge as judgeCancel } from './uno-cancel.generated.mjs';
import { judge as judgeDeckCreate } from './uno-deck-create.generated.mjs';
import { judge as judgeDrawsCreateSchema } from './uno-draws-create-schema.generated.mjs';
import { judge as judgePlayedCreateSchema } from './uno-played-create-schema.generated.mjs';
import { unoDealTopMatches } from './uno-deal-top-matches.generated.mjs';
import { unoCountsMovedCheck } from './uno-counts-moved.generated.mjs';
import { unoPlayCardCheck } from './uno-play-card-check.generated.mjs';
import { unoDrawComputed } from './uno-draw-computed.generated.mjs';
import { unoDrawsCreateCheck } from './uno-draws-create-check.generated.mjs';
import { unoPlayedCreateCheck } from './uno-played-create-check.generated.mjs';

import tape from './uno-golden-tape.json';

function expectAllowed(verdict: { ok: boolean }): void {
  expect(verdict.ok).toBe(true);
}

function expectDeniedReq(verdict: { ok: boolean; requirement?: string }, req: string): void {
  expect(verdict.ok).toBe(false);
  expect(verdict.requirement).toBe(req);
}

function assertPlainNoBigInt(value: unknown, path = 'root'): void {
  if (value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return;
  if (typeof value === 'bigint') throw new Error(`BigInt leak at ${path}: ${String(value)}`);
  if (Array.isArray(value)) {
    expect(Object.getPrototypeOf(value)).toBe(Array.prototype);
    for (let i = 0; i < value.length; i++) assertPlainNoBigInt(value[i], `${path}[${i}]`);
    return;
  }
  if (typeof value === 'object') {
    expect(Object.getPrototypeOf(value)).toBe(Object.prototype);
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      assertPlainNoBigInt(v, `${path}.${k}`);
    }
    return;
  }
  throw new Error(`Unexpected type ${typeof value} at ${path}`);
}

function expectExactError(fn: () => unknown, expectedName: string, expectedMessage: string): void {
  let caught: unknown;
  try {
    fn();
  } catch (e) {
    caught = e;
  }
  expect(caught).toBeInstanceOf(Error);
  const err = caught as Error;
  expect(err.name).toBe(expectedName);
  expect(err.message).toBe(expectedMessage);
}

function expectOpsMatch(
  actual: WriteOp[],
  expected: Array<{ type: string; path: string; data: Record<string, unknown>; dataKeys: string[] }>,
): void {
  expect(actual.length).toBe(expected.length);
  for (let i = 0; i < actual.length; i++) {
    expect(actual[i].type as string).toBe(expected[i].type);
    expect(actual[i].path).toBe(expected[i].path);
    expect(Object.keys(actual[i].data)).toEqual(expected[i].dataKeys);
    expect(actual[i].data).toEqual(expected[i].data);
  }
}

describe('Uno policy parity — Block 1: Golden tape (cards.ts)', () => {
  test('exported constants, key order, and fresh mutable prototypes match 66e14d4', () => {
    expect(tape.schemaVersion).toBe(1);
    expect(tape.sourceCommit).toBe('66e14d4');
    expect([...COLORS] as string[]).toEqual(tape.constants.COLORS);
    expect(Object.getPrototypeOf(COLORS)).toBe(Array.prototype);
    expect(Object.isFrozen(COLORS)).toBe(false);
    expect(COLOR_NAMES).toEqual(tape.constants.COLOR_NAMES);
    expect(Object.keys(COLOR_NAMES)).toEqual(tape.constants.colorNamesKeys);
    expect(Object.getPrototypeOf(COLOR_NAMES)).toBe(Object.prototype);
    expect(DECK_SIZE as number).toBe(tape.constants.DECK_SIZE);
    expect(HAND_SIZE as number).toBe(tape.constants.HAND_SIZE);
    expect(MAX_PLAYERS as number).toBe(tape.constants.MAX_PLAYERS);
    expect(COLLECTION as string).toBe(tape.constants.COLLECTION);
    assertPlainNoBigInt({ COLORS, COLOR_NAMES, DECK_SIZE, HAND_SIZE, MAX_PLAYERS, COLLECTION });
  });

  test('fullDeck(), colorOf, valueOf, isWild, and frameFor match across all 108 cards and malformed inputs', () => {
    const d1 = fullDeck();
    const d2 = fullDeck();
    expect(d1).toEqual(tape.fullDeck);
    expect(d1.length).toBe(108);
    expect(d1).not.toBe(d2);
    assertPlainNoBigInt(d1);
    // Confirm outputs are mutable
    d2[0] = 'mutated';
    expect(fullDeck()[0]).toBe('r0');

    for (const row of tape.cardInspection) {
      expect(colorOf(row.card)).toBe(row.color);
      expect(valueOf(row.card)).toBe(row.value);
      expect(isWild(row.card)).toBe(row.wild);
      expect(frameFor(row.card)).toBe(row.frameNone);
      expect(frameFor(row.card, '')).toBe(row.frameEmpty);
      expect(frameFor(row.card, 'r')).toBe(row.frameR);
      expect(frameFor(row.card, 'g')).toBe(row.frameG);
    }

    for (const row of tape.malformedInspection) {
      expect(colorOf(row.card)).toBe(row.color);
      expect(valueOf(row.card)).toBe(row.value);
      expect(isWild(row.card)).toBe(row.wild);
      for (const f of row.frames) {
        const got = f.chosen === null ? frameFor(row.card) : frameFor(row.card, f.chosen);
        expect(got).toBe(f.frame);
      }
    }

    for (const row of tape.wildFrameMatrix) {
      for (const f of row.frames) {
        const got = f.chosen === null ? frameFor(row.card) : frameFor(row.card, f.chosen);
        expect(got).toBe(f.frame);
      }
    }
  });

  test('cardFrames() returns exact 63 keys in insertion order with fresh mutable 4-int tuples', () => {
    const f1 = cardFrames();
    const f2 = cardFrames();
    expect(Object.keys(f1)).toEqual(tape.cardFrames.keys);
    expect(Object.keys(f1).length).toBe(63);
    expect(f1 as Record<string, readonly number[]>).toEqual(tape.cardFrames.frames);
    expect(f1).not.toBe(f2);
    assertPlainNoBigInt(f1);
    // Output must be mutable
    (f2 as Record<string, unknown>)['card-r0'] = [0, 0, 0, 0];
    expect(cardFrames()['card-r0']).toEqual([0, 16, 16, 24]);
  });

  test('canPlay() matches full 1,740-case matrix (all 54 faces x colors x values + malformed)', () => {
    for (const row of tape.canPlayMatrix) {
      expect(canPlay(row.card, row.color, row.value)).toBe(row.expected);
    }
    for (const row of tape.canPlayMalformed) {
      expect(canPlay(row.card, row.color, row.value)).toBe(row.expected);
    }
  });

  test('shuffledDeck() matches mulberry32 seeds (incl. wild-opening retries) and constant 0', () => {
    let sawRetry = false;
    for (const row of tape.shuffledCases) {
      let calls = 0;
      const rng = mulberry32(row.seed);
      const got = shuffledDeck(() => {
        calls++;
        return rng();
      }, row.players);
      expect(calls).toBe(row.calls);
      expect(got).toEqual(row.deck);
      expect(isWild(got[row.players * HAND_SIZE])).toBe(false);
      assertPlainNoBigInt(got);
      if (calls > 107) sawRetry = true;
    }
    expect(sawRetry).toBe(true);

    for (const row of tape.shuffledConstZero) {
      let calls = 0;
      const got = shuffledDeck(() => {
        calls++;
        return 0;
      }, row.players);
      expect(calls).toBe(row.calls);
      expect(got).toEqual(row.deck);
    }
  });
});

describe('Uno policy parity — Block 2: Golden tape (logic.ts + 13 seeded games)', () => {
  test('matchPath, createdMatch, joinOps, startOps, deckOps, and dealOps match verbatim', () => {
    for (const row of tape.matchPathCases) {
      expect(matchPath(row.id)).toBe(row.expected);
    }
    for (const row of tape.createdMatchCases) {
      const m = createdMatch(row.host);
      expect(Object.keys(m)).toEqual(row.keys);
      expect(Object.keys(m).length).toBe(14);
      expect(m).toEqual(row.expected as UnoMatch);
      expect('rematchOf' in m).toBe(false);
      assertPlainNoBigInt(m);
    }
    for (const row of tape.joinValidCases) {
      const input = structuredClone(row.match) as UnoMatch;
      const snap = JSON.stringify(input);
      const ops = joinOps(row.id, input, row.uid);
      expect(JSON.stringify(input)).toBe(snap);
      expectOpsMatch(ops, row.ops);
      assertPlainNoBigInt(ops);
    }
    for (const row of tape.joinErrorCases) {
      expectExactError(
        () => joinOps(row.id, row.match as UnoMatch, row.uid),
        row.error.errorName,
        row.error.errorMessage,
      );
    }
    for (const row of tape.startValidCases) {
      const ops = startOps(row.id, row.match as UnoMatch);
      expectOpsMatch(ops, row.ops);
      assertPlainNoBigInt(ops);
    }
    for (const row of tape.startErrorCases) {
      expectExactError(
        () => startOps(row.id, row.match as UnoMatch),
        row.error.errorName,
        row.error.errorMessage,
      );
    }
    for (const row of tape.deckOpsCases) {
      const ops = deckOps(row.id, row.deck);
      expectOpsMatch(ops, row.ops);
      assertPlainNoBigInt(ops);
    }
    for (const row of tape.dealOpsCases) {
      const input = structuredClone(row.match) as UnoMatch;
      const snap = JSON.stringify(input);
      const ops = dealOps(row.id, input, row.deck);
      expect(JSON.stringify(input)).toBe(snap);
      expectOpsMatch(ops, row.ops);
      assertPlainNoBigInt(ops);
      // Confirm rules.test.ts:99 mutation pattern stays valid (unfrozen)
      ops[ops.length - 1].data.counts = [6, 6];
      expect(ops[ops.length - 1].data.counts).toEqual([6, 6]);
    }
  });

  test('afterPlay, playOps, afterDraw, drawOps, and handIndexes targeted matrices match verbatim', () => {
    for (const row of tape.playValidCases) {
      const input = structuredClone(row.match) as UnoMatch;
      const snap = JSON.stringify(input);
      const isNegZero = Boolean((row as { indexIsNegZero?: boolean }).indexIsNegZero);
      const idx = isNegZero ? -0 : row.index;
      const chosen = row.chosen === null ? undefined : row.chosen;
      const next = afterPlay(input, idx, row.card, chosen);
      expect(JSON.stringify(input)).toBe(snap);
      expect(Object.keys(next)).toEqual(row.nextKeys);
      const expectedNext = isNegZero ? { ...(row.next as UnoMatch), lastCard: -0 } : (row.next as UnoMatch);
      expect(next).toEqual(expectedNext);
      if (isNegZero) {
        expect(Object.is(next.lastCard, -0)).toBe(true);
      }
      assertPlainNoBigInt(next);

      const ops = playOps(row.id, input, idx, row.card, chosen);
      expect(JSON.stringify(input)).toBe(snap);
      const expectedOps = isNegZero
        ? row.ops.map((op, oi) =>
            oi === 1 && Object.hasOwn(op.data, 'lastCard')
              ? { ...op, data: { ...op.data, lastCard: -0 } }
              : op,
          )
        : row.ops;
      expectOpsMatch(ops, expectedOps);
      assertPlainNoBigInt(ops);
    }

    for (const row of tape.playErrorCases) {
      const chosen = row.chosen === null ? undefined : row.chosen;
      expectExactError(
        () => afterPlay(row.match as UnoMatch, row.index, row.card, chosen),
        row.afterPlayError.errorName,
        row.afterPlayError.errorMessage,
      );
      expectExactError(
        () => playOps(row.id, row.match as UnoMatch, row.index, row.card, chosen),
        row.playOpsError.errorName,
        row.playOpsError.errorMessage,
      );
    }

    for (const row of tape.drawCases) {
      const input = structuredClone(row.match) as UnoMatch;
      const snap = JSON.stringify(input);
      const next = afterDraw(input);
      expect(JSON.stringify(input)).toBe(snap);
      expect(Object.keys(next)).toEqual(row.nextKeys);
      expect(next).toEqual(row.next as UnoMatch);
      assertPlainNoBigInt(next);

      const ops = drawOps(row.id, input);
      expect(JSON.stringify(input)).toBe(snap);
      expectOpsMatch(ops, row.ops);
      assertPlainNoBigInt(ops);
    }

    for (const row of tape.handIndexesCases) {
      const draws = new Map<number, string>(row.draws as Array<[number, string]>);
      const played = new Set<number>(row.played);
      const got = handIndexes(draws, played, row.uid);
      expect(got).toEqual(row.expected);
      expect(draws.size).toBe(row.draws.length);
      expect(played.size).toBe(row.played.length);
      assertPlainNoBigInt(got);
    }
  });

  test('replays all 13 seeded multi-player games (2p/3p/4p, 874 plies, incl. 6 exhaustion passes) with 0 diffs', () => {
    expect(tape.seededGames.length).toBeGreaterThanOrEqual(12);
    let totalPlies = 0;
    let totalPasses = 0;
    const wonPlayerCounts = new Set<number>();

    for (const g of tape.seededGames) {
      const rng = mulberry32(g.seed);
      const uids = Array.from({ length: g.playerCount }, (_, i) => `player-${i}`);
      let m = createdMatch(uids[0]);
      expect(m).toEqual(g.setup.created as UnoMatch);

      for (const j of g.setup.joins) {
        const ops = joinOps(g.id, m, j.uid);
        expectOpsMatch(ops, j.ops);
        m = { ...m, players: [...m.players, j.uid], counts: [...m.counts, 0], lastAction: 'join' };
      }
      expectOpsMatch(startOps(g.id, m), g.setup.start);
      m = { ...m, status: 'dealing', lastAction: 'start' };

      const deck = shuffledDeck(rng, g.playerCount);
      expect(deck).toEqual(g.setup.deck);
      expect(deckOps(g.id, deck).length).toBe(g.setup.deckHashCount);
      expectOpsMatch(dealOps(g.id, m, deck), g.setup.deal);

      const draws = new Map<number, string>();
      const k = g.playerCount * HAND_SIZE;
      for (let i = 0; i < k; i++) draws.set(i, uids[i % g.playerCount]);
      const played = new Set<number>([k]);
      const top = deck[k];
      m = {
        ...m,
        status: 'playing',
        counts: uids.map(() => HAND_SIZE),
        turn: 0,
        direction: 1,
        color: colorOf(top),
        value: valueOf(top),
        pending: 0,
        drawIndex: k + 1,
        lastCard: k,
        lastAction: 'deal',
      };

      for (const step of g.steps) {
        const uid = m.players[m.turn];
        expect(uid).toBe(step.uid);
        const hand = handIndexes(draws, played, uid);
        expect(hand).toEqual(step.hand);

        if (step.kind === 'play') {
          const ch = step.chosen === null ? undefined : step.chosen;
          const ops = playOps(g.id, m, step.index!, step.card!, ch);
          const next = afterPlay(m, step.index!, step.card!, ch);
          expectOpsMatch(ops, step.ops);
          expect(next).toEqual(step.next as UnoMatch);
          played.add(step.index!);
          m = next;
        } else {
          const ops = drawOps(g.id, m);
          const next = afterDraw(m);
          expectOpsMatch(ops, step.ops);
          expect(next).toEqual(step.next as UnoMatch);
          for (let i = m.drawIndex; i < next.drawIndex; i++) draws.set(i, uid);
          if (next.lastAction === 'pass') totalPasses++;
          m = next;
        }
        totalPlies++;
      }

      expect(m.status as string).toBe(g.outcome);
      expect(m.winner).toBe(g.winner);
      if (m.status === 'won') wonPlayerCounts.add(g.playerCount);
    }

    expect(totalPlies).toBe(874);
    expect(totalPasses).toBe(6);
    expect([...wonPlayerCounts].sort()).toEqual([2, 3, 4]);
  });
});

describe('Uno policy parity — Block 3: Runtime boundary safety', () => {
  class FakeTimestamp {
    readonly seconds: number;
    constructor(seconds: number) {
      this.seconds = seconds;
    }
    toMillis(): number {
      return this.seconds * 1000;
    }
  }

  function withFirestoreExtras(base: UnoMatch, createdAt: unknown): UnoMatch & Record<string, unknown> {
    const sym = Symbol('internal');
    const obj: Record<string, unknown> = {
      ...base,
      createdAt,
      extraUndef: undefined,
      constructor: 'poison',
      prototype: 'poison',
    };
    Object.defineProperty(obj, '__proto__', { value: 'poison', enumerable: true, configurable: true, writable: true });
    Object.defineProperty(obj, 'computedGetter', { get: () => 'ok', enumerable: true, configurable: true });
    (obj as Record<symbol, unknown>)[sym] = 'hidden';
    return obj as UnoMatch & Record<string, unknown>;
  }

  test('live Firestore Timestamp, Date, FakeTimestamp, undefined, symbols, getters & forbidden keys never throw', () => {
    const extras = [
      new Date(1000),
      { toMillis: () => 1000 },
      new FakeTimestamp(42),
    ];
    for (const ts of extras) {
      const waiting = withFirestoreExtras(createdMatch('p0'), ts);
      const joined = joinOps('m1', waiting, 'p1');
      expect(joined[0].data.players).toEqual(['p0', 'p1']);

      const twoP = withFirestoreExtras({ ...createdMatch('p0'), players: ['p0', 'p1'], counts: [0, 0] }, ts);
      expect(startOps('m1', twoP)[0].data).toEqual({ status: 'dealing', lastAction: 'start' });

      const dealing = withFirestoreExtras({ ...createdMatch('p0'), players: ['p0', 'p1'], counts: [0, 0], status: 'dealing' }, ts);
      const deck = fullDeck();
      const dealt = dealOps('m1', dealing, deck);
      expect(dealt.length).toBe(16);

      const playing = withFirestoreExtras(
        {
          host: 'p0',
          players: ['p0', 'p1'],
          counts: [7, 7],
          status: 'playing',
          turn: 0,
          direction: 1,
          color: 'r',
          value: '5',
          pending: 0,
          drawIndex: 15,
          lastCard: 14,
          lastAction: 'deal',
          moveCount: 0,
          winner: '',
        },
        ts,
      );

      const played = afterPlay(playing, 0, 'r7') as UnoMatch & { createdAt?: unknown };
      expect(played.createdAt).toBe(ts);
      expect(played.counts).toEqual([6, 7]);
      const pOps = playOps('m1', playing, 0, 'r7');
      expect(Object.hasOwn(pOps[1].data, 'createdAt')).toBe(false);
      expect(Object.hasOwn(pOps[1].data, 'constructor')).toBe(false);
      expect(Object.hasOwn(pOps[1].data, 'prototype')).toBe(false);
      expect(Object.hasOwn(pOps[1].data, '__proto__')).toBe(false);
      expect(Object.hasOwn(pOps[1].data, 'extraUndef')).toBe(false);
      expect(Object.hasOwn(pOps[1].data, 'computedGetter')).toBe(false);

      const drawn = afterDraw(playing) as UnoMatch & { createdAt?: unknown };
      expect(drawn.createdAt).toBe(ts);
      expect(drawn.counts).toEqual([8, 7]);
      const dOps = drawOps('m1', playing);
      expect(Object.hasOwn(dOps[1].data, 'createdAt')).toBe(false);
      expect(Object.hasOwn(dOps[1].data, 'constructor')).toBe(false);
    }
  });

  test('4096-char string limits and exact fAdd concatenation output edges (4090/4091/4092/4093)', () => {
    const s4090 = 'a'.repeat(4090);
    const s4091 = 'a'.repeat(4091);
    const s4092 = 'a'.repeat(4092);
    const s4093 = 'a'.repeat(4093);
    const s5000 = 'x' + 'b'.repeat(4999);

    expect(colorOf(s5000)).toBe('x');
    expect(valueOf(s5000)).toBe('b'.repeat(4999));
    expect(isWild(s5000)).toBe(true);
    expect(canPlay('r' + s5000, 'r', '0')).toBe(true);
    expect(canPlay('g1', s5000, '1')).toBe(true);
    expect(canPlay('g1', 'r', s5000)).toBe(false);

    // Exact frameFor fAdd edges: 'card-' (5), 'wild-' (5), 'wild4-' (6)
    expect(frameFor(s4091)).toBe(`card-${s4091}`);
    expect(frameFor(s4092)).toBe(`card-${s4092}`);
    expect(frameFor('xw', s4091)).toBe(`wild-${s4091}`);
    expect(frameFor('xw', s4092)).toBe(`wild-${s4092}`);
    expect(frameFor('x+', s4090)).toBe(`wild4-${s4090}`);
    expect(frameFor('x+', s4091)).toBe(`wild4-${s4091}`);

    // Exact matchPath edge: 'uno/' (4)
    expect(matchPath(s4092)).toBe(`uno/${s4092}`);
    expect(matchPath(s4093)).toBe(`uno/${s4093}`);

    const bigHost = createdMatch(s5000);
    expect(bigHost.host).toBe(s5000);
    expect(bigHost.players).toEqual([s5000]);
    expect(joinOps(s4093, createdMatch('p0'), s5000)[0].path).toBe(`uno/${s4093}`);
    expect(startOps(s4093, { ...createdMatch('p0'), players: ['p0', 'p1'], counts: [0, 0] })[0].path).toBe(`uno/${s4093}`);

    const playingBig: UnoMatch = {
      host: s5000,
      players: ['p0', 'p1'],
      counts: [3, 3],
      status: 'playing',
      turn: 0,
      direction: 1,
      color: 'r',
      value: '5',
      pending: 0,
      drawIndex: 15,
      lastCard: 14,
      lastAction: 'deal',
      moveCount: 1,
      winner: '',
    };
    const apBig = afterPlay(playingBig, 1, 'xw', s5000);
    expect(apBig.host).toBe(s5000);
    expect(apBig.color).toBe(s5000);
    const poBig = playOps(s4093, playingBig, 1, 'r8');
    expect(poBig[0].path).toBe(`uno/${s4093}/played/1`);
    expect(poBig[1].path).toBe(`uno/${s4093}`);
    const adBig = afterDraw(playingBig);
    expect(adBig.host).toBe(s5000);
    const doBig = drawOps(s4093, playingBig);
    expect(doBig[0].path).toBe(`uno/${s4093}/draws/15`);
    expect(doBig[1].path).toBe(`uno/${s4093}`);
  });

  test('oversized lists (>256 and >4096), NaN handIndexes, -0 values, and adversarial shuffledDeck', () => {
    const deck4097 = Array.from({ length: 4097 }, (_, i) => (i % 2 === 0 ? 'r0' : 'g1'));
    const dOps = deckOps('m1', deck4097);
    expect(dOps.length).toBe(4097);
    expect(dOps[0].path).toBe('uno/m1/deck/0');
    expect(dOps[256].path).toBe('uno/m1/deck/256');
    expect(dOps[4096].path).toBe('uno/m1/deck/4096');

    const players4097 = Array.from({ length: 4097 }, (_, i) => `u${i}`);
    const counts4097 = Array.from({ length: 4097 }, () => 0);
    const bigLobby: UnoMatch = { ...createdMatch('u0'), players: players4097, counts: counts4097 };
    expectExactError(() => joinOps('m1', bigLobby, 'extra'), 'Error', 'That table is full or already started.');
    expect(startOps('m1', bigLobby)[0].data).toEqual({ status: 'dealing', lastAction: 'start' });

    // handIndexes at exact 256 (policy path, incl. worst-case all-256 reversed!), 260, 4097, and NaN keys
    const draws256 = new Map<number, string>();
    for (let i = 255; i >= 0; i--) draws256.set(i, 'u0');
    const h256 = handIndexes(draws256, new Set([0, 2]), 'u0');
    expect(h256.length).toBe(254);
    expect(h256[0]).toBe(1);
    expect(h256[1]).toBe(3);
    expect(h256[h256.length - 1]).toBe(255);

    const draws260 = new Map<number, string>();
    for (let i = 259; i >= 0; i--) draws260.set(i, 'u0');
    expect(handIndexes(draws260, new Set([10]), 'u0').length).toBe(259);

    const draws4097 = new Map<number, string>();
    for (let i = 0; i < 4097; i++) draws4097.set(i, i === 4096 ? 'target' : 'other');
    expect(handIndexes(draws4097, new Set(), 'target')).toEqual([4096]);

    const nanDraws = new Map<number, string>([[NaN, 'u0'], [5, 'u0'], [1, 'u0']]);
    expect(handIndexes(nanDraws, new Set([NaN]), 'u0')).toEqual([1, 5]);
    const keptNan = handIndexes(nanDraws, new Set(), 'u0');
    expect(keptNan.length).toBe(3);
    expect(keptNan.some((x) => Number.isNaN(x))).toBe(true);

    // -0 turn, index, and direction
    const negZeroMatch: UnoMatch = {
      host: 'p0',
      players: ['p0', 'p1'],
      counts: [3, 3],
      status: 'playing',
      turn: -0,
      direction: -0 as unknown as 1 | -1,
      color: 'r',
      value: '5',
      pending: 0,
      drawIndex: 15,
      lastCard: 14,
      lastAction: 'deal',
      moveCount: 0,
      winner: '',
    };
    const pNeg = playOps('m1', negZeroMatch, -0, 'r7');
    expect(pNeg[0].path).toBe('uno/m1/played/0');
    expect(afterPlay(negZeroMatch, -0, 'rr').direction as number).toBe(0);
    expect(Object.is(afterPlay(negZeroMatch, -0, 'rr').direction, 0)).toBe(true);
    expect(afterDraw(negZeroMatch).turn).toBe(0);
    expect(afterPlay({ ...negZeroMatch, turn: 1 }, 2, 'r7').turn).toBe(1);

    // shuffledDeck with -0 roll and out-of-range roll
    const negDeck = shuffledDeck(() => -0, 2);
    expect(negDeck.length).toBe(108);
    expect(isWild(negDeck[14])).toBe(false);
    // -0.0 roll stays on policy path; genuine out-of-range rolls (1.0, -0.5, NaN) hit JS fallback cleanly
    let once = true;
    const negZeroFirst = shuffledDeck(() => {
      if (once) {
        once = false;
        return -0.0;
      }
      return 0.5;
    }, 2);
    expect(negZeroFirst.length).toBe(108);

    for (const badRoll of [1.0, -0.5, NaN]) {
      let first = true;
      const d = shuffledDeck(() => {
        if (first) {
          first = false;
          return badRoll;
        }
        return 0;
      }, 2);
      expect(d.length).toBe(badRoll === 1.0 ? 109 : 108);
      expect(d[107]).toBeUndefined();
      if (badRoll === 1.0) expect(d[108]).toBe('x+');
      expect(isWild(d[14])).toBe(false);
    }
  });

  test('safe-int boundaries (zero bigint leaks), float paths, drawIndex -0, non-finite diffs, sparse dealOps, and untyped callers', () => {
    const base: UnoMatch = {
      host: 'p0',
      players: ['p0', 'p1', 'p2'],
      counts: [7, 6, 7],
      status: 'playing',
      turn: 0,
      direction: 1,
      color: 'r',
      value: '5',
      pending: 0,
      drawIndex: 22,
      lastCard: 21,
      lastAction: 'deal',
      moveCount: 0,
      winner: '',
    };

    // Challenge 1: ±Number.MAX_SAFE_INTEGER never leaks raw bigint or breaks JSON.stringify / chained calls
    const apMax = afterPlay({ ...base, moveCount: Number.MAX_SAFE_INTEGER }, 5, 'r7');
    expect(typeof apMax.moveCount).toBe('number');
    expect(apMax.moveCount).toBe(9007199254740992);
    expect(() => JSON.stringify(apMax)).not.toThrow();
    const apChained = afterPlay(apMax, 6, 'r8');
    expect(typeof apChained.moveCount).toBe('number');
    expect(apChained.moveCount).toBe(9007199254740992);

    const apMinCnt = afterPlay({ ...base, counts: [Number.MIN_SAFE_INTEGER, 6, 7] }, 5, 'r7');
    expect(typeof apMinCnt.counts[0]).toBe('number');
    expect(apMinCnt.counts[0]).toBe(-9007199254740992);
    expect(() => JSON.stringify(apMinCnt)).not.toThrow();

    const poMax = playOps('m1', { ...base, moveCount: Number.MAX_SAFE_INTEGER }, 5, 'r7');
    expect(typeof poMax[1].data.moveCount).toBe('number');
    expect(poMax[1].data.moveCount).toBe(9007199254740992);
    expect(() => JSON.stringify(poMax)).not.toThrow();

    const poMinCnt = playOps('m1', { ...base, counts: [Number.MIN_SAFE_INTEGER, 6, 7] }, 5, 'r7');
    expect(typeof (poMinCnt[1].data.counts as number[])[0]).toBe('number');
    expect(() => JSON.stringify(poMinCnt)).not.toThrow();

    const adMaxMove = afterDraw({ ...base, moveCount: Number.MAX_SAFE_INTEGER });
    expect(typeof adMaxMove.moveCount).toBe('number');
    expect(adMaxMove.moveCount).toBe(9007199254740992);

    const adMaxCnt = afterDraw({ ...base, counts: [Number.MAX_SAFE_INTEGER, 6, 7], pending: 2 });
    expect(typeof adMaxCnt.counts[0]).toBe('number');
    expect(adMaxCnt.counts[0]).toBe(9007199254740992);

    const adMaxIdx = afterDraw({ ...base, drawIndex: Number.MAX_SAFE_INTEGER, counts: [-1000, 6, 7] });
    expect(typeof adMaxIdx.counts[0]).toBe('number');
    expect(adMaxIdx.counts[0]).toBe(-1000 + (DECK_SIZE - Number.MAX_SAFE_INTEGER));

    const adMinInf = afterDraw({ ...base, drawIndex: Number.MIN_SAFE_INTEGER, pending: Infinity });
    expect(typeof adMinInf.counts[0]).toBe('number');
    expect(typeof adMinInf.drawIndex).toBe('number');

    const adBigPend = afterDraw({ ...base, drawIndex: -Number.MAX_SAFE_INTEGER, pending: Number.MAX_SAFE_INTEGER });
    expect(typeof adBigPend.counts[0]).toBe('number');
    expect(typeof adBigPend.drawIndex).toBe('number');
    expect(() => JSON.stringify([adMaxMove, adMaxCnt, adMaxIdx, adMinInf, adBigPend])).not.toThrow();

    const doMaxMove = drawOps('m1', { ...base, moveCount: Number.MAX_SAFE_INTEGER });
    expect(typeof doMaxMove[doMaxMove.length - 1].data.moveCount).toBe('number');
    const doMaxCnt = drawOps('m1', { ...base, counts: [Number.MAX_SAFE_INTEGER, 6, 7], pending: 2 });
    expect((doMaxCnt[doMaxCnt.length - 1].data.counts as number[])[0]).toBe(9007199254740992);
    expect(typeof (doMaxCnt[doMaxCnt.length - 1].data.counts as number[])[0]).toBe('number');
    expect(() => JSON.stringify([doMaxMove, doMaxCnt])).not.toThrow();

    // Challenge 2 + drawIndex -0: JS String(n) float paths & no '1.0' formatting
    expect(playOps('m1', base, -0, 'r7')[0].path).toBe('uno/m1/played/0');
    for (const idx of [0.0001, 10000000.5, 9007199254740992, 1e21, 5e-324, 1.7976931348623157e308, 1.5, NaN, Infinity]) {
      expect(playOps('m1', base, idx, 'r7')[0].path).toBe(`uno/m1/played/${idx}`);
    }
    const doUnsafe = drawOps('m1', { ...base, drawIndex: -9007199254740994, pending: 4 });
    expect(doUnsafe.slice(0, -1).map((op) => op.path)).toEqual([
      'uno/m1/draws/-9007199254740994',
      'uno/m1/draws/-9007199254740992',
      'uno/m1/draws/-9007199254740991',
    ]);
    const doNegZero = drawOps('m1', { ...base, drawIndex: -0, pending: 2 });
    expect(doNegZero.slice(0, -1).map((op) => op.path)).toEqual(['uno/m1/draws/0', 'uno/m1/draws/1']);
    expect(Object.is(doNegZero[2].data.drawIndex, 2)).toBe(true);

    // Challenge 3: non-finite lastCard transitions omit lastCard (JSON.stringify maps NaN/±Infinity to 'null')
    const poNanInf = playOps('m1', { ...base, lastCard: NaN }, Infinity, 'r7');
    expect(Object.hasOwn(poNanInf[1].data, 'lastCard')).toBe(false);
    const poInfNeg = playOps('m1', { ...base, lastCard: Infinity }, -Infinity, 'r7');
    expect(Object.hasOwn(poInfNeg[1].data, 'lastCard')).toBe(false);

    // Challenge 4: dealOps sparse players array preserves sparse hole in counts
    // eslint-disable-next-line no-sparse-arrays
    const sparsePlayers = [, 'bob'] as unknown as string[];
    const sparseDeal = dealOps('m1', { ...base, players: sparsePlayers }, fullDeck());
    const sparseCounts = sparseDeal[sparseDeal.length - 1].data.counts as number[];
    expect(sparseCounts.length).toBe(2);
    expect(0 in sparseCounts).toBe(false);
    expect(sparseCounts[1]).toBe(HAND_SIZE);

    // Challenge 5: untyped JS callers on frameFor(chosen) and afterPlay(direction)
    expect(frameFor('xw', 0 as unknown as string)).toBe('card-xw');
    expect(frameFor('xw', 123 as unknown as string)).toBe('wild-123');
    expect(frameFor('x+', 123 as unknown as string)).toBe('wild4-123');
    expect(frameFor('xw', false as unknown as string)).toBe('card-xw');
    expect(Object.is(afterPlay({ ...base, direction: 0 as unknown as 1 | -1 }, 5, 'rr').direction, -0)).toBe(true);
    expect(afterPlay({ ...base, turn: 1, direction: Number.MAX_SAFE_INTEGER as unknown as 1 | -1 }, 5, 'rs').turn).toBe(1);
    expect(afterPlay({ ...base, turn: 1, direction: -Number.MAX_SAFE_INTEGER as unknown as 1 | -1 }, 5, 'rs').turn).toBe(0);
  });
});

describe('Uno policy parity — Block 4: Compiled server .judge() & pure functions', () => {
  const samplePlaying = {
    host: 'p0',
    players: ['p0', 'p1', 'p2'],
    counts: [7, 7, 7],
    status: 'playing',
    turn: 0,
    direction: 1,
    color: 'r',
    value: '5',
    pending: 0,
    drawIndex: 22,
    lastCard: 21,
    lastAction: 'deal',
    moveCount: 0,
    winner: '',
  };

  test('all 12 server transition .judge() functions allow valid writes and deny cheats (incl. rules.test.ts gaps)', () => {
    // 1. unoSignedInCore
    expectAllowed(judgeSignedIn({ before: {}, after: {}, input: { auth: { uid: 'p0' } } }));
    expectDeniedReq(judgeSignedIn({ before: {}, after: {}, input: { auth: null } }), 'authenticated');

    // 2. unoCreateCore (positive + negative cases incl. forbidden rematchOf)
    const validCreate = { ...createdMatch('p0'), createdAt: 100 };
    expectAllowed(judgeCreate({ before: null, after: validCreate, input: { uid: 'p0' } }));
    expectDeniedReq(judgeCreate({ before: null, after: { ...validCreate, rematchOf: 'old' }, input: { uid: 'p0' } }), 'allowed_keys');
    expectDeniedReq(judgeCreate({ before: null, after: { ...validCreate, host: 'other' }, input: { uid: 'p0' } }), 'host_is_caller');
    expectDeniedReq(judgeCreate({ before: null, after: { ...validCreate, status: 'playing' }, input: { uid: 'p0' } }), 'initial_status');
    expectDeniedReq(judgeCreate({ before: null, after: { ...validCreate, lastCard: 0 }, input: { uid: 'p0' } }), 'initial_last_card');

    // 3. unoJoinCore (incl. 5th player size < 4)
    const w1 = createdMatch('p0');
    const w2 = { ...w1, players: ['p0', 'p1'], counts: [0, 0], lastAction: 'join' };
    expectAllowed(judgeJoin({ before: w1, after: w2, input: { uid: 'p1' } }));
    const w4 = { ...w1, players: ['p0', 'p1', 'p2', 'p3'], counts: [0, 0, 0, 0] };
    const w5 = { ...w4, players: ['p0', 'p1', 'p2', 'p3', 'p4'], counts: [0, 0, 0, 0, 0], lastAction: 'join' };
    expectDeniedReq(judgeJoin({ before: w4, after: w5, input: { uid: 'p4' } }), 'room_for_player');
    expectDeniedReq(judgeJoin({ before: w2, after: { ...w2, players: ['p0', 'p1', 'p1'], counts: [0, 0, 0] }, input: { uid: 'p1' } }), 'not_already_seated');

    // 4. unoStartCore (incl. 1 player size >= 2)
    expectAllowed(judgeStart({ before: w2, after: { ...w2, status: 'dealing', lastAction: 'start' }, input: { uid: 'p0' } }));
    expectDeniedReq(judgeStart({ before: w1, after: { ...w1, status: 'dealing', lastAction: 'start' }, input: { uid: 'p0' } }), 'enough_players');
    expectDeniedReq(judgeStart({ before: w2, after: { ...w2, status: 'dealing', lastAction: 'start' }, input: { uid: 'p1' } }), 'caller_is_host');

    // 5. unoDealCore
    const dealing3 = { ...w1, players: ['p0', 'p1', 'p2'], counts: [0, 0, 0], status: 'dealing' };
    expectAllowed(judgeDeal({ before: dealing3, after: samplePlaying, input: { uid: 'p0' } }));
    expectDeniedReq(judgeDeal({ before: dealing3, after: { ...samplePlaying, counts: [6, 7, 7] }, input: { uid: 'p0' } }), 'every_seat_dealt_seven');

    // 6. unoPlayCore
    const afterPlayDoc = { ...samplePlaying, counts: [6, 7, 7], turn: 1, color: 'r', value: '8', lastCard: 0, lastAction: 'play', moveCount: 1 };
    expectAllowed(judgePlay({ before: samplePlaying, after: afterPlayDoc, input: {} }));
    expectDeniedReq(judgePlay({ before: { ...samplePlaying, pending: 2 }, after: afterPlayDoc, input: {} }), 'no_pending_penalty');
    expectDeniedReq(judgePlay({ before: samplePlaying, after: { ...afterPlayDoc, color: 'x' }, input: {} }), 'valid_color');

    // 7. unoDrawerOwns
    expectAllowed(judgeDrawerOwns({ before: { drawerUid: 'p0' }, after: {}, input: { uid: 'p0' } }));
    expectDeniedReq(judgeDrawerOwns({ before: { drawerUid: 'p0' }, after: {}, input: { uid: 'p1' } }), 'caller_drew_card');

    // 8. unoDrawCore
    const afterDrawDoc = { ...samplePlaying, counts: [8, 7, 7], turn: 1, drawIndex: 23, lastAction: 'draw', moveCount: 1 };
    expectAllowed(judgeDraw({ before: samplePlaying, after: afterDrawDoc, input: {} }));
    expectDeniedReq(judgeDraw({ before: samplePlaying, after: { ...afterDrawDoc, pending: 2 }, input: {} }), 'pending_cleared');

    // 9. unoCancelCore (untested in rules.test.ts)
    expectAllowed(judgeCancel({ before: { host: 'p0', status: 'waiting' }, after: null, input: { uid: 'p0' } }));
    expectDeniedReq(judgeCancel({ before: { host: 'p0', status: 'waiting' }, after: null, input: { uid: 'p1' } }), 'caller_is_host');
    expectDeniedReq(judgeCancel({ before: { host: 'p0', status: 'playing' }, after: null, input: { uid: 'p0' } }), 'status_waiting');

    // 10. unoDeckCreateCore
    expectAllowed(judgeDeckCreate({ before: { matchHost: 'p0', matchStatus: 'dealing' }, after: { card: 'r5' }, input: { uid: 'p0', index: 0 } }));
    expectDeniedReq(judgeDeckCreate({ before: { matchHost: 'p0', matchStatus: 'dealing' }, after: { card: 'r5' }, input: { uid: 'p0', index: 108 } }), 'card_index_in_range');
    expectDeniedReq(judgeDeckCreate({ before: { matchHost: 'p0', matchStatus: 'dealing' }, after: { card: 'r5' }, input: { uid: 'p0', index: -1 } }), 'card_index_in_range');
    expectDeniedReq(judgeDeckCreate({ before: { matchHost: 'p0', matchStatus: 'dealing' }, after: { card: 'r5', extra: 1 }, input: { uid: 'p0', index: 5 } }), 'card_field_only');

    // 11. unoDrawsCreateSchema
    expectAllowed(judgeDrawsCreateSchema({ before: null, after: { uid: 'p0' }, input: {} }));
    expectDeniedReq(judgeDrawsCreateSchema({ before: null, after: { uid: 'p0', extra: 1 }, input: {} }), 'uid_field_only');

    // 12. unoPlayedCreateSchema
    expectAllowed(judgePlayedCreateSchema({ before: null, after: { by: 'p0' }, input: { uid: 'p0' } }));
    expectDeniedReq(judgePlayedCreateSchema({ before: null, after: { by: 'p1' }, input: { uid: 'p0' } }), 'by_is_caller');
    expectDeniedReq(judgePlayedCreateSchema({ before: null, after: { by: 'p0', extra: 1 }, input: { uid: 'p0' } }), 'by_field_only');
  });

  test('all 6 pure server functions handle valid, malformed, 1-char, and negative-index edge cases', () => {
    // 1. unoDealTopMatches (incl. malformed / 1-char / non-string / list aliasing)
    expect(unoDealTopMatches('r5', 'r', '5')).toBe(true);
    expect(unoDealTopMatches('r5', 'o', '5')).toBe(false);
    expect(unoDealTopMatches('', '', '')).toBe(false);
    expect(unoDealTopMatches('r', 'r', '')).toBe(false);
    expect(unoDealTopMatches(42, '4', '2')).toBe(false);
    expect(unoDealTopMatches(['r', '5'], 'r', '5')).toBe(false);

    // 2. unoCountsMovedCheck
    expect(unoCountsMovedCheck([7, 7, 7], [6, 7, 7], 0, -1)).toBe(true);
    expect(unoCountsMovedCheck([7, 7, 7], [7, 7, 7], 0, -1)).toBe(false);
    expect(unoCountsMovedCheck([7, 7, 7, 7], [7, 7, 7, 11], 3, 4)).toBe(true);
    expect(unoCountsMovedCheck([7, 7, 7, 7], [6, 7, 7, 11], 3, 4)).toBe(false);

    // 3. unoPlayCardCheck (incl. malformed/1-char card, reverse 2p vs 3p, win)
    const afterNum = { ...samplePlaying, counts: [6, 7, 7], turn: 1, color: 'r', value: '8', lastCard: 0, lastAction: 'play', moveCount: 1 };
    expect(unoPlayCardCheck('r8', samplePlaying, afterNum, 'p0')).toBe(true);
    expect(unoPlayCardCheck('', samplePlaying, afterNum, 'p0')).toBe(false);
    expect(unoPlayCardCheck('r', samplePlaying, afterNum, 'p0')).toBe(false);
    expect(unoPlayCardCheck(['r', '8'], samplePlaying, afterNum, 'p0')).toBe(false);

    const twoP = { ...samplePlaying, players: ['p0', 'p1'], counts: [2, 2] };
    const twoPRev = { ...twoP, counts: [1, 2], direction: -1, turn: 0, color: 'r', value: 'r', moveCount: 1 };
    expect(unoPlayCardCheck('rr', twoP, twoPRev, 'p0')).toBe(true);

    const winBefore = { ...samplePlaying, counts: [1, 3, 2] };
    const winAfter = { ...winBefore, counts: [0, 3, 2], direction: -1, turn: 0, color: 'r', value: 'r', status: 'won', winner: 'p0', moveCount: 1 };
    expect(unoPlayCardCheck('rr', winBefore, winAfter, 'p0')).toBe(true);

    // 4. unoDrawComputed (normal, partial penalty, exhaustion pass)
    const drawAfter = { ...samplePlaying, counts: [8, 7, 7], drawIndex: 23, turn: 1, lastAction: 'draw', pending: 0, moveCount: 1 };
    expect(unoDrawComputed(samplePlaying, drawAfter)).toBe(true);
    const passBefore = { ...samplePlaying, drawIndex: 108, pending: 4, direction: -1 };
    const passAfter = { ...passBefore, pending: 0, turn: 2, lastAction: 'pass', moveCount: 1 };
    expect(unoDrawComputed(passBefore, passAfter)).toBe(true);
    expect(unoDrawComputed(passBefore, { ...passAfter, lastAction: 'draw' })).toBe(false);

    // 5. unoDrawsCreateCheck (incl. negative n = -1 with null cardUid!)
    const dealing = { ...samplePlaying, status: 'dealing', counts: [0, 0, 0] };
    expect(unoDrawsCreateCheck(dealing, samplePlaying, 0, 'p0', 'p0')).toBe(true);
    expect(unoDrawsCreateCheck(dealing, samplePlaying, 1, 'p0', 'p1')).toBe(true);
    expect(unoDrawsCreateCheck(dealing, samplePlaying, -1, 'p0', null)).toBe(false);
    expect(unoDrawsCreateCheck(dealing, samplePlaying, -1, 'p0', 'p0')).toBe(false);
    expect(unoDrawsCreateCheck(dealing, samplePlaying, 21, 'p0', 'p0')).toBe(false);
    expect(unoDrawsCreateCheck(samplePlaying, drawAfter, 22, 'p0', 'p0')).toBe(true);
    expect(unoDrawsCreateCheck(samplePlaying, drawAfter, 23, 'p0', 'p0')).toBe(false);

    // 6. unoPlayedCreateCheck
    expect(unoPlayedCreateCheck(dealing, samplePlaying, 21, 'p0')).toBe(true);
    expect(unoPlayedCreateCheck(dealing, samplePlaying, 1, 'p0')).toBe(false);
    expect(unoPlayedCreateCheck(samplePlaying, afterNum, 0, 'p0')).toBe(true);
    expect(unoPlayedCreateCheck(samplePlaying, afterNum, 0, 'p1')).toBe(false);
  });

  test('live Firestore sandbox: opening-card read short-circuit, unoCancel, negative draws/-1, and rematchCreate', async () => {
    const rulesSrc = await Bun.file(
      process.env.ARCADE_FIRESTORE_RULES ?? new URL('../../../app/firestore.rules', import.meta.url),
    ).text();
    const sandbox = initializeSandbox();
    const admin = getFirestore(sandbox.withAuth({ uid: 'admin', token: { admin: true } }));
    admin.setRules(rulesSrc);
    const p0 = getFirestore(sandbox.withAuth({ uid: 'p0' }));
    const p1 = getFirestore(sandbox.withAuth({ uid: 'p1' }));
    const stranger = getFirestore(sandbox.withAuth({ uid: 'stranger' }));
    const anon = getFirestore(sandbox.withAuth(null));

    const expectPermDenied = async (fn: () => Promise<unknown>) => {
      try {
        await fn();
        throw new Error('Expected permission-denied');
      } catch (e) {
        expect((e as { code?: string }).code).toBe('permission-denied');
      }
    };

    // Unauthenticated create & extra rematchOf rejected
    await expectPermDenied(() =>
      anon.doc('uno/bad1').set({ ...createdMatch('p0'), createdAt: FieldValue.serverTimestamp() }),
    );
    await expectPermDenied(() =>
      p0.doc('uno/bad2').set({ ...createdMatch('p0'), rematchOf: 'prev', createdAt: FieldValue.serverTimestamp() }),
    );

    // Create + unoCancel: non-host denied, host allowed while waiting
    await p0.doc('uno/c1').set({ ...createdMatch('p0'), createdAt: FieldValue.serverTimestamp() });
    await expectPermDenied(() => p1.doc('uno/c1').delete());
    await p0.doc('uno/c1').delete();

    // 1-player start denied; 5th player join denied; host cancel while dealing denied
    await p0.doc('uno/g1').set({ ...createdMatch('p0'), createdAt: FieldValue.serverTimestamp() });
    await expectPermDenied(() => p0.doc('uno/g1').update({ status: 'dealing', lastAction: 'start' }));
    let m = createdMatch('p0');
    for (const uid of ['p1', 'p2', 'p3']) {
      const db = getFirestore(sandbox.withAuth({ uid }));
      await db.doc('uno/g1').update(joinOps('g1', m, uid)[0].data);
      m = { ...m, players: [...m.players, uid], counts: [...m.counts, 0], lastAction: 'join' };
    }
    await expectPermDenied(() =>
      stranger.doc('uno/g1').update({
        players: [...m.players, 'stranger'],
        counts: [...m.counts, 0],
        lastAction: 'join',
      }),
    );

    // Start, write deck, verify cancel denied once dealing, verify negative draws/-1 denied, then deal
    await p0.doc('uno/g1').update(startOps('g1', m)[0].data);
    m = { ...m, status: 'dealing', lastAction: 'start' };
    await expectPermDenied(() => p0.doc('uno/g1').delete());

    const deck = shuffledDeck(mulberry32(14), 4);
    {
      const batch = p0.batch();
      for (const op of deckOps('g1', deck)) batch.set(p0.doc(op.path), op.data);
      await batch.commit();
    }
    const dealt = dealOps('g1', m, deck);
    await expectPermDenied(async () => {
      const batch = p0.batch();
      batch.set(p0.doc('uno/g1/draws/-1'), { uid: null });
      for (const op of dealt) {
        if (op.type === 'set') batch.set(p0.doc(op.path), op.data);
        else batch.update(p0.doc(op.path), op.data);
      }
      await batch.commit();
    });
    {
      const batch = p0.batch();
      for (const op of dealt) {
        if (op.type === 'set') batch.set(p0.doc(op.path), op.data);
        else batch.update(p0.doc(op.path), op.data);
      }
      await batch.commit();
    }

    // CRITICAL short-circuit test: opening card deck/28 has played/28 but NO draws/28 doc!
    const openSnap0 = await p0.doc('uno/g1/deck/28').get();
    const openSnap1 = await p1.doc('uno/g1/deck/28').get();
    const openSnapS = await stranger.doc('uno/g1/deck/28').get();
    expect(openSnap0.data()?.card).toBe(deck[28]);
    expect(openSnap1.data()?.card).toBe(deck[28]);
    expect(openSnapS.data()?.card).toBe(deck[28]);
    // Undrawn, unplayed deck/29 must still be denied!
    await expectPermDenied(() => p0.doc('uno/g1/deck/29').get());

    // Rematch compatibility: seated player proposes rematch on a won Uno table
    sandbox.admin.setDocument('uno/won1', {
      ...createdMatch('p0'),
      players: ['p0', 'p1', 'p2'],
      counts: [2, 1, 0],
      status: 'won',
      winner: 'p2',
    });
    const p2 = getFirestore(sandbox.withAuth({ uid: 'p2' }));
    await expectPermDenied(async () => {
      const badBatch = stranger.batch();
      badBatch.set(stranger.doc('uno/nextBad'), { ...createdMatch('stranger'), createdAt: FieldValue.serverTimestamp() });
      badBatch.set(stranger.doc('rematches/uno/matches/won1'), { game: 'uno', match: 'nextBad', by: 'stranger' });
      await badBatch.commit();
    });
    const rBatch = p2.batch();
    rBatch.set(p2.doc('uno/next1'), { ...createdMatch('p2'), createdAt: FieldValue.serverTimestamp() });
    rBatch.set(p2.doc('rematches/uno/matches/won1'), { game: 'uno', match: 'next1', by: 'p2' });
    await rBatch.commit();
  }, 60_000);
});

describe('Uno policy parity — Block 5: Lowering report telemetry & browser bundle hygiene', () => {
  test('games/uno/out/lowering-report.json matches verified lowering & static shape counts', async () => {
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
        maxTargetUnits: number;
        requirements: { firestore: { total: number; lowered: number; residual: number; incompleteDerive: number } };
        functionLowerings: { firestore: { total: number; lowered: number; residual: number } };
      };
      entries: Array<{
        id: string;
        kind: string;
        js?: { runtimeImport: string; shapes?: { shapeConstructors: number; staticShapeAllocs: number; dynamicRecordFallbacks: number } };
      }>;
    };

    expect(report.schemaVersion).toBe(1);
    expect(report.game).toBe('uno');
    expect(report.sharedRuntimeImport).toBe('@games/turn-net/policy-runtime');
    expect(report.totals.entries).toBe(19);
    expect(report.totals.boundedModules).toBe(1);
    expect(report.totals.functions).toBe(6);
    expect(report.totals.policies).toBe(12);
    expect(report.totals.jsModules).toBe(19);
    expect(report.totals.requirements.firestore).toEqual({
      total: 57,
      lowered: 57,
      residual: 0,
      incompleteDerive: 0,
    });
    expect(report.totals.functionLowerings.firestore).toEqual({
      total: 6,
      lowered: 6,
      residual: 0,
    });
    expect(report.totals.shapeConstructors).toBe(1);
    expect(report.totals.staticShapeAllocs).toBe(1);
    expect(report.totals.dynamicRecordFallbacks).toBe(0);

    for (const entry of report.entries) {
      expect(entry.js?.runtimeImport).toBe('@games/turn-net/policy-runtime');
    }
    const client = report.entries.find((e) => e.id === 'uno');
    expect(client?.kind).toBe('boundedModule');
    expect(client?.js?.shapes?.shapeConstructors).toBe(1);
    expect(client?.js?.shapes?.staticShapeAllocs).toBe(1);
    expect(client?.js?.shapes?.dynamicRecordFallbacks).toBe(0);

    // Ensure production TS files import ONLY `uno.generated.mjs` (never server transitions)
    for (const file of ['cards.ts', 'logic.ts', 'net.ts', 'scene.ts', 'index.ts']) {
      const src = await Bun.file(new URL(`./${file}`, import.meta.url)).text();
      const imports = [...src.matchAll(/\.\/([a-z0-9-]+)\.generated\.mjs/g)].map((m) => m[1]);
      for (const mod of imports) {
        expect(mod).toBe('uno');
      }
    }
  });
});
