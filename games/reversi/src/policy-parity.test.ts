import { describe, expect, test } from 'bun:test';
import type { Outcome, Seat } from '@games/turn-net/types';
import {
  DIRECTIONS,
  applyMove,
  counts,
  fileOf,
  flipsIn,
  initialPosition,
  isLegal,
  legalMoves,
  next,
  other,
  rankOf,
  reach,
  runsOf,
  squareAt,
  squareName,
  squareOfName,
  type Board,
  type Cell,
  type Side,
} from './reversi.ts';
import {
  COLLECTION,
  fromMap,
  initialFields,
  matchPath,
  moveOps,
  moveUpdate,
  mustPass,
  passOps,
  passUpdate,
  positionOf,
  reversi,
  sideOfSeat,
  squareKey,
  squareOfKey,
  toMap,
  verifyMove,
  type BoardMap,
  type ReversiDoc,
  type ReversiFields,
} from './logic.ts';
import { judge as judgeCreate } from './reversi-create.generated.mjs';
import { judge as judgeMove } from './reversi-move.generated.mjs';
import { judge as judgePass } from './reversi-pass.generated.mjs';
import { reversiFlipsAndCounts } from './reversi-flips-and-counts.generated.mjs';
import { reversiPlacementCheck } from './reversi-placement-check.generated.mjs';
import { reversiResult } from './reversi-result.generated.mjs';

interface TransitionRow {
  g: number;
  seed: number;
  ply: number;
  seat: Seat;
  before: string;
  mp: boolean;
  lm: number[];
  mv: number | null;
  after: string;
  at: string;
  runs: number[];
  d: number;
  l: number;
  turn: Seat;
  mc: number;
  st: 'playing' | 'won' | 'draw';
  w: '' | 'host' | 'guest';
  fl: number[];
  vOk: boolean;
  vFp: boolean;
  vFe: boolean | null;
}

interface GoldenTape {
  schemaVersion: number;
  sourceCommit: string;
  sourceFiles: string[];
  seeds: number[];
  moveUpdateKeys: string[];
  passUpdateKeys: string[];
  summary: {
    games: number;
    totalPlies: number;
    movePlies: number;
    passPlies: number;
    hostWins: number;
    guestWins: number;
    draws: number;
    forcedPassGames: number;
    multiPassGames: number;
    fullBoardEnds: number;
    earlyEnds: number;
    directionsFlipped: number[];
    maxDirsInSingleMove: number;
    cornersCaptured: number[];
    xSquaresCaptured: number[];
    edgesCapturedCount: number;
  };
  constants: {
    DIRECTIONS: Array<[number, number]>;
    COLLECTION: string;
    id: string;
    title: string;
    stubLegalMoves: number[];
    stubOutcome: Outcome;
  };
  initial: {
    position: { board: string; turn: Side };
    fields: ReversiFields;
    boardKeyOrder: string[];
  };
  unitCases: {
    squares64: Array<{
      sq: number;
      file: number;
      rank: number;
      name: string;
      key: string;
      roundTripName: number;
      roundTripKey: number;
    }>;
    coordEdgeCases: {
      sqFuncs: Array<{ sq: number; file: number; fileIsNegZero: boolean; rank: number; name: string; key: string }>;
      squareAt: Array<{ file: number; rank: number; expected: number }>;
      squareOfName: Array<{ name: string; expected: number }>;
      squareOfKey: Array<{ key: string; expected: number }>;
      other: Array<{ side: Side; expected: Side }>;
      sideOfSeat: Array<{ seat: Seat; expected: Side }>;
      matchPath: Array<{ id: string; expected: string }>;
    };
    rayAndFlipCases: Array<{
      label: string;
      board: string;
      sq: number;
      side: Side;
      reaches: number[];
      flips: number[];
      runs: number[];
      placed: { board: string; runs: number[]; flipped: number[]; counts: { d: number; l: number } };
    }>;
    applyMoveAndLegalityCases: {
      boardLegalMoves: Array<{ label: string; board: string; turn: Side; expected: number[] }>;
      isLegalChecks: Array<{ label: string; board: string; turn: Side; sq: number; expected: boolean }>;
      nonThrowingApplyMove: Array<{
        label: string;
        board: string;
        turn: Side;
        sq: number;
        expected: { board: string; runs: number[]; flipped: number[] };
      }>;
    };
    nextAndCountsCases: {
      next: Array<{ label: string; board: string; toMove: Side; expected: 'move' | 'pass' | 'over' }>;
      counts: Array<{ label: string; board: string; expected: { d: number; l: number } }>;
    };
    mapAndDocCases: {
      fromMap: Array<{ label: string; input: Record<string, unknown>; expected: string }>;
      toFieldsKeys: string[];
      fromFieldsSameRef: boolean;
      positionOf: Array<{ seat: Seat; map: BoardMap; expectedBoard: string; expectedTurn: Side }>;
      moveUpdates: Array<{
        label: string;
        board: string;
        seat: Seat;
        moveCount: number;
        sq: number;
        updateKeys: string[];
        afterBoard: string;
        lastMove: { at: string; runs: number[] };
        counts: { d: number; l: number };
        currentTurn: Seat;
        nextMoveCount: number;
        status: 'playing' | 'won' | 'draw';
        winner: '' | 'host' | 'guest';
        opPath: string;
        opType: 'set' | 'update';
      }>;
      passUpdates: Array<{
        seat: Seat;
        moveCount: number;
        board: string;
        updateKeys: string[];
        lastMove: { at: string; runs: number[] };
        currentTurn: Seat;
        nextMoveCount: number;
        opPath: string;
        opType: 'set' | 'update';
      }>;
      mustPass: Array<{
        label: string;
        status: ReversiDoc['status'];
        board: string;
        seat: Seat;
        expected: boolean;
      }>;
    };
    verifyMoveCases: Array<{
      label: string;
      moveCount: number;
      currentTurn: Seat;
      status: ReversiDoc['status'];
      winner: ReversiDoc['winner'];
      lastMove: { at: string; runs: number[] };
      counts: { d: number; l: number };
      board: string;
      prevBoard: string;
      boardExtra?: Record<string, string>;
      boardOmit?: string[];
      expected: boolean;
    }>;
  };
  transitions: TransitionRow[];
}

interface LoweringReport {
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
    fastRecordAllocs: number;
    dynamicRecordFallbacks: number;
    fallibleRecordWraps: number;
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
    sourceChars: { significant: number; limit: number; utilizationPct: number };
    js: {
      runtimeImport: string | null;
      shapes: {
        shapeConstructors: number;
        staticShapeAllocs: number;
        dynamicRecordFallbacks: number;
      };
    } | null;
    lowerings: Array<{
      target: string;
      kind: string;
      exportName: string;
      emitted: boolean;
      lowerable?: boolean;
      total?: number;
      lowered?: number;
      residual?: number;
    }>;
  }>;
}

const tape = (await Bun.file(new URL('./reversi-golden-tape.json', import.meta.url)).json()) as GoldenTape;
const report = (await Bun.file(new URL('../out/lowering-report.json', import.meta.url)).json()) as LoweringReport;

const dec = (s: string): Board => s.split('').map((ch) => (ch === '.' ? '' : ch) as Cell);
const enc = (b: Board): string => b.map((c) => (c === '' ? '.' : c)).join('');

const BASE_FULL = initialFields().full;

function makeDoc(overrides: Partial<ReversiDoc> & { board: BoardMap; currentTurn: Seat; moveCount: number }): ReversiDoc {
  return {
    host: 'host-uid',
    guest: 'guest-uid',
    status: 'playing',
    winner: '',
    createdAt: '2026-09-25T12:00:00.000Z',
    prevBoard: overrides.board,
    lastMove: { at: '', runs: [] },
    counts: counts(fromMap(overrides.board)),
    full: BASE_FULL,
    ...overrides,
  } as ReversiDoc;
}

function makeCreateDoc(extra: Record<string, unknown> = {}): Record<string, unknown> {
  const fields = initialFields();
  return {
    host: 'host-uid',
    guest: '',
    currentTurn: 'host',
    status: 'waiting',
    winner: '',
    moveCount: 0,
    createdAt: '2026-09-25T12:00:00.000Z',
    ...fields,
    ...extra,
  };
}

describe('reversi client policy parity against pre-rewrite golden tape', () => {
  test('golden tape meets all required coverage invariants', () => {
    expect(tape.schemaVersion).toBe(1);
    expect(tape.sourceCommit).toBe('66e14d4');
    expect(tape.summary.games).toBeGreaterThanOrEqual(13);
    expect(tape.summary.totalPlies).toBe(tape.transitions.length);
    expect(tape.summary.movePlies).toBeGreaterThan(0);
    expect(tape.summary.passPlies).toBeGreaterThan(0);
    expect(tape.summary.hostWins).toBeGreaterThan(0);
    expect(tape.summary.guestWins).toBeGreaterThan(0);
    expect(tape.summary.draws).toBeGreaterThan(0);
    expect(tape.summary.forcedPassGames).toBeGreaterThan(0);
    expect(tape.summary.multiPassGames).toBeGreaterThan(0);
    expect(tape.summary.fullBoardEnds).toBeGreaterThan(0);
    expect(tape.summary.earlyEnds).toBeGreaterThan(0);
    expect(tape.summary.directionsFlipped).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(tape.summary.maxDirsInSingleMove).toBeGreaterThanOrEqual(4);
    expect(tape.summary.cornersCaptured).toEqual([0, 7, 56, 63]);
    expect(tape.summary.xSquaresCaptured).toEqual([9, 14, 49, 54]);
    expect(tape.summary.edgesCapturedCount).toBeGreaterThan(0);
  });

  test('matches constants, GameDefinition metadata/stubs, initial fields, prototype, and key order', () => {
    expect(COLLECTION).toBe(tape.constants.COLLECTION);
    expect(DIRECTIONS).toEqual(tape.constants.DIRECTIONS);
    for (const [df, dr] of DIRECTIONS) {
      expect(typeof df).toBe('number');
      expect(typeof dr).toBe('number');
    }
    expect(reversi.id).toBe(tape.constants.id);
    expect(reversi.title).toBe(tape.constants.title);

    const initPos = initialPosition();
    expect(enc(initPos.board)).toBe(tape.initial.position.board);
    expect(initPos.turn).toBe(tape.initial.position.turn);
    expect(Object.getPrototypeOf(initPos)).toBe(Object.prototype);

    const fields = initialFields();
    expect(fields).toStrictEqual(tape.initial.fields);
    expect(fields.prevBoard).toBe(fields.board);
    expect(Object.getPrototypeOf(fields)).toBe(Object.prototype);
    expect(Object.getPrototypeOf(fields.board)).toBe(Object.prototype);
    expect(Object.getPrototypeOf(fields.full.d)).toBe(Object.prototype);
    expect(Object.getPrototypeOf(fields.full.l)).toBe(Object.prototype);
    expect(Object.keys(fields.board)).toEqual(tape.initial.boardKeyOrder);
    expect(Object.keys(fields.full.d)).toEqual(tape.initial.boardKeyOrder);
    expect(Object.keys(fields.full.l)).toEqual(tape.initial.boardKeyOrder);
    expect(typeof fields.counts.d).toBe('number');
    expect(typeof fields.counts.l).toBe('number');

    expect(reversi.logic.initial()).toStrictEqual(tape.initial.fields);
    expect(reversi.logic.legalMoves(fields, 'host')).toEqual(tape.constants.stubLegalMoves);
    expect(reversi.logic.apply(fields, 0, 'host')).toBe(fields);
    expect(reversi.logic.outcome(fields)).toEqual(tape.constants.stubOutcome);

    const tf = reversi.toFields(fields, 0);
    expect(tf).not.toBe(fields);
    expect(tf).toStrictEqual(fields as unknown as Record<string, unknown>);
    expect(Object.keys(tf)).toEqual(tape.unitCases.mapAndDocCases.toFieldsKeys);
    expect(reversi.fromFields(fields as unknown as Record<string, unknown>) === fields).toBe(
      tape.unitCases.mapAndDocCases.fromFieldsSameRef,
    );
  });

  test('matches all 64 squares and coordinate edge cases with zero BigInt leaks', () => {
    for (const c of tape.unitCases.squares64) {
      const f = fileOf(c.sq);
      const r = rankOf(c.sq);
      const name = squareName(c.sq);
      const key = squareKey(c.sq);
      const rtName = squareOfName(name);
      const rtKey = squareOfKey(key);
      expect(typeof f).toBe('number');
      expect(typeof r).toBe('number');
      expect(typeof rtName).toBe('number');
      expect(typeof rtKey).toBe('number');
      expect(f).toBe(c.file);
      expect(r).toBe(c.rank);
      expect(name).toBe(c.name);
      expect(key).toBe(c.key);
      expect(rtName).toBe(c.roundTripName);
      expect(rtKey).toBe(c.roundTripKey);
    }

    for (const c of tape.unitCases.coordEdgeCases.sqFuncs) {
      const f = fileOf(c.sq);
      expect(Object.is(f, c.fileIsNegZero ? -0 : c.file)).toBe(true);
      expect(rankOf(c.sq)).toBe(c.rank);
      expect(squareName(c.sq)).toBe(c.name);
      expect(squareKey(c.sq)).toBe(c.key);
    }
    for (const c of tape.unitCases.coordEdgeCases.squareAt) {
      const res = squareAt(c.file, c.rank);
      expect(typeof res).toBe('number');
      expect(res).toBe(c.expected);
    }
    for (const c of tape.unitCases.coordEdgeCases.squareOfName) {
      expect(squareOfName(c.name)).toBe(c.expected);
    }
    for (const c of tape.unitCases.coordEdgeCases.squareOfKey) {
      expect(squareOfKey(c.key)).toBe(c.expected);
    }
    for (const c of tape.unitCases.coordEdgeCases.other) {
      expect(other(c.side)).toBe(c.expected);
    }
    for (const c of tape.unitCases.coordEdgeCases.sideOfSeat) {
      expect(sideOfSeat(c.seat)).toBe(c.expected);
    }
    for (const c of tape.unitCases.coordEdgeCases.matchPath) {
      expect(matchPath(c.id)).toBe(c.expected);
    }
  });

  test('matches ray, flip, legality, non-throwing applyMove, immutability, next, and counts cases', () => {
    for (const c of tape.unitCases.rayAndFlipCases) {
      const b = dec(c.board);
      const snapshot = b.slice();
      for (let dir = 0; dir < 8; dir++) {
        const rv = reach(b, c.sq, c.side, dir);
        const fv = flipsIn(b, c.sq, c.side, dir);
        expect(typeof rv).toBe('number');
        expect(typeof fv).toBe('number');
        expect(rv).toBe(c.reaches[dir]);
        expect(fv).toBe(c.flips[dir]);
      }
      const runs = runsOf(b, c.sq, c.side);
      expect(runs).toEqual(c.runs);
      for (const n of runs) expect(typeof n).toBe('number');

      const placed = applyMove({ board: b, turn: c.side }, c.sq);
      expect(enc(placed.board)).toBe(c.placed.board);
      expect(placed.runs).toEqual(c.placed.runs);
      expect(placed.flipped).toEqual(c.placed.flipped);
      expect(counts(placed.board)).toEqual(c.placed.counts);
      for (const sq of placed.flipped) expect(typeof sq).toBe('number');
      expect(b).toEqual(snapshot);
    }

    for (const c of tape.unitCases.applyMoveAndLegalityCases.boardLegalMoves) {
      const b = dec(c.board);
      const lm = legalMoves({ board: b, turn: c.turn });
      expect(lm).toEqual(c.expected);
      for (const sq of lm) expect(typeof sq).toBe('number');
    }
    for (const c of tape.unitCases.applyMoveAndLegalityCases.isLegalChecks) {
      expect(isLegal({ board: dec(c.board), turn: c.turn }, c.sq)).toBe(c.expected);
    }
    for (const c of tape.unitCases.applyMoveAndLegalityCases.nonThrowingApplyMove) {
      const b = dec(c.board);
      const snapshot = b.slice();
      const placed = applyMove({ board: b, turn: c.turn }, c.sq);
      expect(enc(placed.board)).toBe(c.expected.board);
      expect(placed.runs).toEqual(c.expected.runs);
      expect(placed.flipped).toEqual(c.expected.flipped);
      expect(b).toEqual(snapshot);
    }

    for (const c of tape.unitCases.nextAndCountsCases.next) {
      expect(next(dec(c.board), c.toMove)).toBe(c.expected);
    }
    for (const c of tape.unitCases.nextAndCountsCases.counts) {
      const res = counts(dec(c.board));
      expect(res).toEqual(c.expected);
      expect(typeof res.d).toBe('number');
      expect(typeof res.l).toBe('number');
    }
  });

  test('matches map, doc updates, ops, mustPass, and all 37 verifyMove unit cases', () => {
    for (const c of tape.unitCases.mapAndDocCases.fromMap) {
      expect(enc(fromMap(c.input as BoardMap))).toBe(c.expected);
    }
    for (const c of tape.unitCases.mapAndDocCases.positionOf) {
      const pos = positionOf(c.map, c.seat);
      expect(enc(pos.board)).toBe(c.expectedBoard);
      expect(pos.turn).toBe(c.expectedTurn);
    }
    for (const c of tape.unitCases.mapAndDocCases.moveUpdates) {
      const boardMap = toMap(dec(c.board));
      const boardSnapshot = { ...boardMap };
      const doc = makeDoc({ board: boardMap, currentTurn: c.seat, moveCount: c.moveCount });
      const up = moveUpdate(doc, c.sq);
      expect(Object.keys(up)).toEqual(c.updateKeys);
      expect(Object.getPrototypeOf(up.board)).toBe(Object.prototype);
      expect(Object.keys(up.board)).toEqual(tape.initial.boardKeyOrder);
      expect(enc(fromMap(up.board))).toBe(c.afterBoard);
      expect(up.prevBoard).toBe(boardMap);
      expect(up.lastMove).toEqual(c.lastMove);
      expect(up.counts).toEqual(c.counts);
      expect(up.currentTurn).toBe(c.currentTurn);
      expect(up.moveCount).toBe(c.nextMoveCount);
      expect(typeof up.moveCount).toBe('number');
      expect(up.status).toBe(c.status);
      expect(up.winner).toBe(c.winner);
      expect(boardMap).toStrictEqual(boardSnapshot);

      const ops = moveOps(`m-${c.label}`, doc, c.sq);
      expect(ops).toHaveLength(1);
      expect(ops[0].type).toBe(c.opType);
      expect(ops[0].path).toBe(c.opPath);
      expect(ops[0].data).toStrictEqual(up);
    }
    for (const c of tape.unitCases.mapAndDocCases.passUpdates) {
      const boardMap = toMap(dec(c.board));
      const doc = makeDoc({ board: boardMap, currentTurn: c.seat, moveCount: c.moveCount });
      const up = passUpdate(doc);
      expect(Object.keys(up)).toEqual(c.updateKeys);
      expect(up.prevBoard).toBe(boardMap);
      expect(up.lastMove).toEqual(c.lastMove);
      expect(up.currentTurn).toBe(c.currentTurn);
      expect(up.moveCount).toBe(c.nextMoveCount);

      const ops = passOps(`pass-${c.seat}`, doc);
      expect(ops).toHaveLength(1);
      expect(ops[0].type).toBe(c.opType);
      expect(ops[0].path).toBe(c.opPath);
      expect(ops[0].data).toStrictEqual(up);
    }
    for (const c of tape.unitCases.mapAndDocCases.mustPass) {
      const doc = makeDoc({
        board: toMap(dec(c.board)),
        currentTurn: c.seat,
        moveCount: 5,
        status: c.status,
      });
      expect(mustPass(doc)).toBe(c.expected);
    }
    for (const c of tape.unitCases.verifyMoveCases) {
      const board = { ...toMap(dec(c.board)), ...(c.boardExtra ?? {}) } as BoardMap;
      for (const k of c.boardOmit ?? []) delete board[k];
      const doc = makeDoc({
        board,
        prevBoard: toMap(dec(c.prevBoard)),
        currentTurn: c.currentTurn,
        moveCount: c.moveCount,
        status: c.status,
        winner: c.winner,
        lastMove: c.lastMove,
        counts: c.counts,
      });
      expect(verifyMove(doc)).toBe(c.expected);
    }
  });

  test('replays all 15 seeded full games (903 transitions) with zero divergence', () => {
    for (const tr of tape.transitions) {
      const beforeBoard = dec(tr.before);
      const beforeMap = toMap(beforeBoard);
      expect(Object.keys(beforeMap)).toEqual(tape.initial.boardKeyOrder);
      expect(fromMap(beforeMap)).toEqual(beforeBoard);

      const doc = makeDoc({
        board: beforeMap,
        currentTurn: tr.seat,
        moveCount: tr.mc - 1,
      });
      expect(mustPass(doc)).toBe(tr.mp);
      expect(legalMoves(positionOf(beforeMap, tr.seat))).toEqual(tr.lm);

      if (tr.mv === null) {
        const up = passUpdate(doc);
        expect(Object.keys(up)).toEqual(tape.passUpdateKeys);
        expect(up.lastMove).toEqual({ at: tr.at, runs: tr.runs });
        expect(up.currentTurn).toBe(tr.turn);
        expect(up.moveCount).toBe(tr.mc);
        const afterDoc = { ...doc, ...up } as ReversiDoc;
        expect(enc(fromMap(afterDoc.board))).toBe(tr.after);
        expect(verifyMove(afterDoc)).toBe(tr.vOk);
      } else {
        const placed = applyMove({ board: beforeBoard, turn: sideOfSeat(tr.seat) }, tr.mv);
        expect(placed.flipped).toEqual(tr.fl);
        expect(placed.runs).toEqual(tr.runs);
        expect(enc(placed.board)).toBe(tr.after);

        const up = moveUpdate(doc, tr.mv);
        expect(Object.keys(up)).toEqual(tape.moveUpdateKeys);
        expect(enc(fromMap(up.board))).toBe(tr.after);
        expect(up.lastMove).toEqual({ at: tr.at, runs: tr.runs });
        expect(up.counts).toEqual({ d: tr.d, l: tr.l });
        expect(up.currentTurn).toBe(tr.turn);
        expect(up.moveCount).toBe(tr.mc);
        expect(up.status).toBe(tr.st);
        expect(up.winner).toBe(tr.w);

        const afterDoc = { ...doc, ...up } as ReversiDoc;
        expect(verifyMove(afterDoc)).toBe(tr.vOk);
        expect(verifyMove({ ...doc, ...passUpdate(doc) } as ReversiDoc)).toBe(tr.vFp);
        if (tr.vFe !== null) {
          const forgedEnd = {
            ...afterDoc,
            status: tr.d === tr.l ? 'draw' : 'won',
            winner: tr.d === tr.l ? '' : tr.d > tr.l ? 'host' : 'guest',
          } as ReversiDoc;
          expect(verifyMove(forgedEnd)).toBe(tr.vFe);
        }
      }
    }
  });

  test('handles JS-only non-JSON boundary inputs (NaN, Infinity, -0, undefined, non-plain createdAt)', () => {
    expect(Number.isNaN(fileOf(NaN))).toBe(true);
    expect(Number.isNaN(fileOf(Infinity))).toBe(true);
    expect(Object.is(fileOf(-0), -0)).toBe(true);
    expect(Object.is(fileOf(-8), -0)).toBe(true);
    expect(Number.isNaN(rankOf(NaN))).toBe(true);
    expect(rankOf(Infinity)).toBe(-Infinity);
    expect(rankOf(-Infinity)).toBe(Infinity);
    expect(squareAt(-1, NaN)).toBe(-1);
    expect(Number.isNaN(squareAt(0, NaN))).toBe(true);
    expect(Number.isNaN(squareAt(NaN, 1))).toBe(true);
    expect(squareName(NaN)).toBe('undefinedNaN');
    expect(squareKey(NaN)).toBe('NaNNaN');

    expect(Number.isNaN(squareOfName('a'))).toBe(true);
    expect(Number.isNaN(squareOfName('ax'))).toBe(true);
    expect(squareOfName('zx')).toBe(-1);

    for (const k of ['', '1', '1x', 'x1', 'xx']) {
      expect(Number.isNaN(squareOfKey(k))).toBe(true);
    }
    expect(squareOfKey('0')).toBe(-1);
    expect(squareOfKey('x0')).toBe(-1);

    const start = initialPosition();
    expect(isLegal(start, NaN)).toBe(false);
    expect(isLegal(start, Infinity)).toBe(false);
    expect(isLegal(start, -Infinity)).toBe(false);

    // Out-of-range / fractional dir throws Error; short board stops without throwing.
    expect(() => reach(start.board, 27, 'd', -1)).toThrow();
    expect(() => reach(start.board, 27, 'd', 8)).toThrow();
    expect(() => reach(start.board, 27, 'd', 1.5)).toThrow();
    expect(() => flipsIn(start.board, 27, 'd', 8)).toThrow();
    expect(reach(['', 'l', 'd'] as Board, 0, 'd', 0)).toBe(1);
    expect(flipsIn(['', 'l', 'd'] as Board, 0, 'd', 0)).toBe(1);
    expect(reach(['', 'l'] as Board, 0, 'd', 0)).toBe(1);
    expect(flipsIn(['', 'l'] as Board, 0, 'd', 0)).toBe(0);

    // Explicit undefined and null values in BoardMap.
    const dirtyMap = { '44': 'l', '45': undefined, '54': null } as unknown as BoardMap;
    const cleaned = fromMap(dirtyMap);
    expect(cleaned[squareOfKey('44')]).toBe('l');
    expect(cleaned[squareOfKey('45')]).toBe('');
    expect(cleaned[squareOfKey('54')]).toBe('');
    expect(positionOf(dirtyMap, 'guest')).toEqual({ board: cleaned, turn: 'l' });

    // Non-plain createdAt objects (Date + custom class Timestamp-like + FieldValue-like).
    class FakeTimestamp {
      constructor(readonly seconds: number, readonly nanoseconds: number) {}
    }
    class FakeFieldValue {
      readonly _methodName = 'serverTimestamp';
    }
    for (const stamp of [new Date(0), new FakeTimestamp(1700000000, 0), new FakeFieldValue()]) {
      const doc = makeDoc({
        board: initialFields().board,
        currentTurn: 'host',
        moveCount: 0,
        createdAt: stamp as unknown as ReversiDoc['createdAt'],
      });
      expect(mustPass(doc)).toBe(false);
      const up = moveUpdate(doc, squareOfName('d3'));
      expect(up.counts).toEqual({ d: 4, l: 1 });
      const mOps = moveOps('m-stamp', doc, squareOfName('d3'));
      expect(mOps[0].path).toBe('reversi/m-stamp');
      const pUp = passUpdate(doc);
      expect(Object.keys(pUp)).toEqual(['prevBoard', 'lastMove', 'currentTurn', 'moveCount']);
      const pOps = passOps('m-stamp', doc);
      expect(pOps[0].path).toBe('reversi/m-stamp');
      expect(verifyMove({ ...doc, ...up } as ReversiDoc)).toBe(true);
    }

    // moveCount === 0 short-circuits without touching lastMove.
    const mc0 = makeDoc({
      board: initialFields().board,
      currentTurn: 'host',
      moveCount: 0,
      lastMove: undefined as unknown as ReversiDoc['lastMove'],
    });
    expect(verifyMove(mc0)).toBe(true);

    // runs: undefined, runs containing undefined, extra undefined board property, winner: undefined.
    const startDoc = makeDoc({ board: initialFields().board, currentTurn: 'host', moveCount: 0 });
    const afterD3 = { ...startDoc, ...moveUpdate(startDoc, squareOfName('d3')) } as ReversiDoc;
    expect(verifyMove({ ...afterD3, lastMove: { at: '34', runs: undefined as unknown as number[] } })).toBe(false);
    expect(
      verifyMove({
        ...afterD3,
        lastMove: { at: '34', runs: [0, undefined, 1, 0, 0, 0, 0, 0] as unknown as number[] },
      }),
    ).toBe(false);
    expect(
      verifyMove({ ...afterD3, board: { ...afterD3.board, '99': undefined as unknown as Cell } }),
    ).toBe(false);
    expect(verifyMove({ ...afterD3, winner: undefined as unknown as ReversiDoc['winner'] })).toBe(false);

    // Pass with extra `{ '99': undefined }` own property on board only (false) vs both boards (true).
    const passBoard = Array(64).fill('') as Board;
    passBoard[squareOfName('a1')] = 'd';
    passBoard[squareOfName('b1')] = 'l';
    const passMap = toMap(passBoard);
    const passDoc = makeDoc({ board: passMap, currentTurn: 'guest', moveCount: 5 });
    const afterPass = { ...passDoc, ...passUpdate(passDoc) } as ReversiDoc;
    expect(verifyMove(afterPass)).toBe(true);
    expect(
      verifyMove({ ...afterPass, board: { ...afterPass.board, '99': undefined as unknown as Cell } }),
    ).toBe(false);
    const bothUndef = { ...passMap, '99': undefined as unknown as Cell };
    expect(verifyMove({ ...afterPass, board: bothUndef, prevBoard: bothUndef })).toBe(true);
  });
});

describe('reversi compiled server policy JS parity', () => {
  test('reversiCreateState judge accepts valid creates (with/without rematchOf) and rejects forgeries', () => {
    const valid = makeCreateDoc();
    expect(judgeCreate({ before: null, after: valid, input: {} })).toEqual({ ok: true });
    expect(judgeCreate({ before: null, after: makeCreateDoc({ rematchOf: 'prev-id' }), input: {} })).toEqual({
      ok: true,
    });

    expect(judgeCreate({ before: null, after: makeCreateDoc({ extra: 1 }), input: {} }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeCreateDoc({ currentTurn: 'guest' }), input: {} }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeCreateDoc({ winner: 'host' }), input: {} }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeCreateDoc({ moveCount: 1 }), input: {} }).ok).toBe(false);

    const badBoard = { ...(valid.board as BoardMap), '11': 'd' };
    expect(judgeCreate({ before: null, after: makeCreateDoc({ board: badBoard, prevBoard: badBoard }), input: {} }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeCreateDoc({ prevBoard: badBoard }), input: {} }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeCreateDoc({ lastMove: { at: '34', runs: [] } }), input: {} }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeCreateDoc({ counts: { d: 3, l: 2 } }), input: {} }).ok).toBe(false);

    const baseFull = initialFields().full;
    expect(judgeCreate({ before: null, after: makeCreateDoc({ full: { ...baseFull, x: {} } }), input: {} }).ok).toBe(false);
    const shortD = { ...baseFull.d };
    delete shortD['11'];
    expect(judgeCreate({ before: null, after: makeCreateDoc({ full: { d: shortD, l: baseFull.l } }), input: {} }).ok).toBe(false);
    expect(
      judgeCreate({ before: null, after: makeCreateDoc({ full: { d: { ...baseFull.d, '11': 'l' }, l: baseFull.l } }), input: {} }).ok,
    ).toBe(false);
    expect(
      judgeCreate({ before: null, after: makeCreateDoc({ full: { d: { ...shortD, '99': 'd' }, l: baseFull.l } }), input: {} }).ok,
    ).toBe(false);
    expect(
      judgeCreate({ before: null, after: makeCreateDoc({ full: { d: baseFull.d, l: { ...baseFull.l, '88': 'd' } } }), input: {} }).ok,
    ).toBe(false);
  });

  test('reversiMoveCore, reversiPassCore, and pure server functions accept all 903 golden transitions', () => {
    for (const tr of tape.transitions) {
      const beforeBoard = toMap(dec(tr.before));
      const afterBoard = toMap(dec(tr.after));
      const beforeCounts = counts(dec(tr.before));
      const uid = tr.seat === 'host' ? 'host-uid' : 'guest-uid';
      const input = { auth: { uid }, uid };
      const beforeDoc = {
        host: 'host-uid',
        guest: 'guest-uid',
        currentTurn: tr.seat,
        status: 'playing',
        winner: '',
        moveCount: tr.mc - 1,
        board: beforeBoard,
        prevBoard: beforeBoard,
        lastMove: { at: '', runs: [] },
        counts: beforeCounts,
        full: BASE_FULL,
        createdAt: '2026-09-25T12:00:00.000Z',
      };

      if (tr.mv === null) {
        const afterDoc = {
          ...beforeDoc,
          prevBoard: beforeBoard,
          lastMove: { at: '', runs: [] },
          currentTurn: tr.turn,
          moveCount: tr.mc,
        };
        expect(judgePass({ before: beforeDoc, after: afterDoc, input })).toEqual({ ok: true });
      } else {
        const me = sideOfSeat(tr.seat);
        const op = other(me);
        const afterCounts = { d: tr.d, l: tr.l };
        const afterDoc = {
          ...beforeDoc,
          board: afterBoard,
          prevBoard: beforeBoard,
          lastMove: { at: tr.at, runs: tr.runs },
          counts: afterCounts,
          currentTurn: tr.turn,
          moveCount: tr.mc,
          status: tr.st,
          winner: tr.w,
        };
        expect(judgeMove({ before: beforeDoc, after: afterDoc, input })).toEqual({ ok: true });
        expect(reversiPlacementCheck(beforeBoard, afterBoard, tr.at, me, tr.runs, beforeBoard)).toBe(true);
        const changed = tr.fl.length + 1;
        expect(reversiFlipsAndCounts(changed, tr.fl.length, afterCounts, beforeCounts, me, op)).toBe(true);
        expect(reversiResult(afterDoc)).toBe(true);
      }
    }
  });

  test('server judges and pure functions reject targeted forged/invalid inputs', () => {
    const startBoard = initialFields().board;
    const beforeDoc = makeDoc({ board: startBoard, currentTurn: 'host', moveCount: 0 });
    const up = moveUpdate(beforeDoc, squareOfName('d3'));
    const goodAfter = { ...beforeDoc, ...up };
    const hostInput = { auth: { uid: 'host-uid' }, uid: 'host-uid' };

    expect(judgeMove({ before: beforeDoc, after: goodAfter, input: hostInput })).toEqual({ ok: true });
    expect(judgeMove({ before: beforeDoc, after: goodAfter, input: { auth: null, uid: null } }).ok).toBe(false);
    expect(judgeMove({ before: { ...beforeDoc, status: 'won' }, after: goodAfter, input: hostInput }).ok).toBe(false);
    expect(judgeMove({ before: beforeDoc, after: goodAfter, input: { auth: { uid: 'guest-uid' }, uid: 'guest-uid' } }).ok).toBe(false);
    expect(judgeMove({ before: beforeDoc, after: { ...goodAfter, currentTurn: 'host' }, input: hostInput }).ok).toBe(false);
    expect(judgeMove({ before: beforeDoc, after: { ...goodAfter, moveCount: 2 }, input: hostInput }).ok).toBe(false);
    expect(
      judgeMove({ before: beforeDoc, after: { ...goodAfter, lastMove: { ...up.lastMove, extra: 1 } }, input: hostInput }).ok,
    ).toBe(false);
    expect(
      judgeMove({ before: beforeDoc, after: { ...goodAfter, lastMove: { at: '34', runs: [8, 0, 1, 0, 0, 0, 0, 0] } }, input: hostInput }).ok,
    ).toBe(false);
    expect(
      judgeMove({ before: beforeDoc, after: { ...goodAfter, lastMove: { at: '34', runs: [0, 0, 1.5, 0, 0, 0, 0, 0] } }, input: hostInput }).ok,
    ).toBe(false);
    expect(
      judgeMove({ before: beforeDoc, after: { ...goodAfter, host: 'evil-uid' }, input: hostInput }).ok,
    ).toBe(false);

    // reversiPassCore rejections
    const passAfter = { ...beforeDoc, ...passUpdate(beforeDoc) };
    expect(judgePass({ before: beforeDoc, after: passAfter, input: hostInput })).toEqual({ ok: true });
    expect(judgePass({ before: beforeDoc, after: passAfter, input: { auth: null, uid: null } }).ok).toBe(false);
    expect(judgePass({ before: { ...beforeDoc, status: 'waiting' }, after: passAfter, input: hostInput }).ok).toBe(false);
    expect(judgePass({ before: beforeDoc, after: passAfter, input: { auth: { uid: 'guest-uid' }, uid: 'guest-uid' } }).ok).toBe(false);
    expect(judgePass({ before: beforeDoc, after: { ...passAfter, currentTurn: 'host' }, input: hostInput }).ok).toBe(false);
    expect(judgePass({ before: beforeDoc, after: { ...passAfter, moveCount: 5 }, input: hostInput }).ok).toBe(false);
    expect(judgePass({ before: beforeDoc, after: { ...passAfter, lastMove: { at: '34', runs: [] } }, input: hostInput }).ok).toBe(false);
    expect(
      judgePass({ before: beforeDoc, after: { ...passAfter, prevBoard: up.board }, input: hostInput }).ok,
    ).toBe(false);
    expect(
      judgePass({ before: beforeDoc, after: { ...passAfter, board: up.board }, input: hostInput }).ok,
    ).toBe(false);

    // reversiPlacementCheck rejections
    expect(reversiPlacementCheck(startBoard, up.board, '34', 'd', [0, 0, 1], startBoard)).toBe(false);
    expect(reversiPlacementCheck(startBoard, up.board, '44', 'd', up.lastMove.runs, startBoard)).toBe(false);
    expect(reversiPlacementCheck(startBoard, up.board, '34', 'l', up.lastMove.runs, startBoard)).toBe(false);
    expect(reversiPlacementCheck(startBoard, up.board, '34', 'd', up.lastMove.runs, up.board)).toBe(false);

    // reversiFlipsAndCounts rejections
    expect(reversiFlipsAndCounts(1, 0, { d: 3, l: 2 }, { d: 2, l: 2 }, 'd', 'l')).toBe(false);
    expect(reversiFlipsAndCounts(3, 1, { d: 5, l: 0 }, { d: 2, l: 2 }, 'd', 'l')).toBe(false);
    expect(reversiFlipsAndCounts(2, 1, { d: 4, l: 1, x: 0 }, { d: 2, l: 2 }, 'd', 'l')).toBe(false);
    expect(reversiFlipsAndCounts(2, 1, { d: 3, l: 1 }, { d: 2, l: 2 }, 'd', 'l')).toBe(false);
    expect(reversiFlipsAndCounts(2, 1, { d: 4, l: 2 }, { d: 2, l: 2 }, 'd', 'l')).toBe(false);

    // reversiResult accept & deny cases
    expect(reversiResult({ status: 'playing', winner: '', counts: { d: 31, l: 32 } })).toBe(true);
    expect(reversiResult({ status: 'playing', winner: 'host', counts: { d: 31, l: 32 } })).toBe(false);
    expect(reversiResult({ status: 'playing', winner: '', counts: { d: 32, l: 32 } })).toBe(false);
    expect(reversiResult({ status: 'draw', winner: '', counts: { d: 32, l: 32 } })).toBe(true);
    expect(reversiResult({ status: 'draw', winner: 'host', counts: { d: 32, l: 32 } })).toBe(false);
    expect(reversiResult({ status: 'draw', winner: '', counts: { d: 33, l: 31 } })).toBe(false);
    expect(reversiResult({ status: 'won', winner: 'host', counts: { d: 40, l: 24 } })).toBe(true);
    expect(reversiResult({ status: 'won', winner: 'guest', counts: { d: 20, l: 44 } })).toBe(true);
    expect(reversiResult({ status: 'won', winner: 'guest', counts: { d: 40, l: 24 } })).toBe(false);
    expect(reversiResult({ status: 'won', winner: 'host', counts: { d: 32, l: 32 } })).toBe(false);
  });
});

describe('reversi lowering-report.json telemetry', () => {
  test('confirms 31/31 Firestore transition reqs + 3/3 functions lowered, shared runtime, and exact shape fallbacks', () => {
    expect(report.schemaVersion).toBe(1);
    expect(report.game).toBe('reversi');
    expect(report.sharedRuntimeImport).toBe('@games/turn-net/policy-runtime');
    expect(report.totals.entries).toBe(7);
    expect(report.totals.boundedModules).toBe(1);
    expect(report.totals.functions).toBe(3);
    expect(report.totals.policies).toBe(3);
    expect(report.totals.jsModules).toBe(7);
    expect(report.totals.shapeConstructors).toBe(0);
    expect(report.totals.staticShapeAllocs).toBe(0);
    expect(report.totals.dynamicRecordFallbacks).toBe(2);
    expect(report.totals.requirements.firestore).toEqual({
      total: 31,
      lowered: 31,
      residual: 0,
      incompleteDerive: 0,
    });
    expect(report.totals.functionLowerings.firestore).toEqual({
      total: 3,
      lowered: 3,
      residual: 0,
    });

    for (const entry of report.entries) {
      expect(entry.js?.runtimeImport).toBe('@games/turn-net/policy-runtime');
      expect(entry.js?.shapes.shapeConstructors).toBe(0);
      expect(entry.sourceChars.utilizationPct).toBeLessThan(10);
    }

    const byId = Object.fromEntries(report.entries.map((e) => [e.id, e]));
    expect(byId['reversi-logic']?.js?.shapes.dynamicRecordFallbacks).toBe(1);
    expect(byId['reversi-create']?.js?.shapes.dynamicRecordFallbacks).toBe(1);
    for (const id of ['reversi-placement-check', 'reversi-flips-and-counts', 'reversi-result', 'reversi-move', 'reversi-pass']) {
      expect(byId[id]?.js?.shapes.dynamicRecordFallbacks).toBe(0);
    }

    for (const id of ['reversi-placement-check', 'reversi-flips-and-counts', 'reversi-result']) {
      expect(byId[id]?.lowerings[0]?.lowerable).toBe(true);
      expect(byId[id]?.lowerings[0]?.emitted).toBe(true);
    }
    expect(byId['reversi-create']?.lowerings[0]?.lowered).toBe(15);
    expect(byId['reversi-create']?.lowerings[0]?.residual).toBe(0);
    expect(byId['reversi-move']?.lowerings[0]?.lowered).toBe(8);
    expect(byId['reversi-move']?.lowerings[0]?.residual).toBe(0);
    expect(byId['reversi-pass']?.lowerings[0]?.lowered).toBe(8);
    expect(byId['reversi-pass']?.lowerings[0]?.residual).toBe(0);
  });
});
