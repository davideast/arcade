import { describe, expect, test } from 'bun:test';
import type { Outcome, Seat } from '@games/turn-net/types';
import {
  applyMove,
  hasLost,
  initialPosition,
  isLegal,
  isPlayable,
  legalMoves,
  sideOf,
  squareName,
  squareOf,
  type Board,
  type Move,
  type Piece,
  type Position,
  type Side,
} from './checkers.ts';
import {
  COLLECTION,
  checkers,
  fromMap,
  initialFields,
  moveUpdate,
  positionOf,
  sideOfSeat,
  toMap,
  verifyMove,
  type BoardMap,
  type CheckersDoc,
  type CheckersFields,
} from './logic.ts';
import { judge as judgeCreate } from './checkers-create.generated.mjs';
import { judge as judgeMove } from './checkers-move.generated.mjs';
import { checkersPieceMove } from './checkers-piece-move.generated.mjs';
import { checkersSingleHop } from './checkers-single-hop.generated.mjs';

interface RecordedPosition {
  label: string;
  pos: Position;
  legalMoves: Move[];
  hasLost: boolean;
  appliedMoves: Array<{ move: Move; after: Position }>;
}

interface RecordedOutcome {
  label: string;
  seat: Seat;
  moveCount: number;
  boardMap: BoardMap;
  move: Move;
  afterPos: Position;
  hasLostAfter: boolean;
  update: ReturnType<typeof moveUpdate>;
  verifyReal: boolean;
}

interface GoldenTransition {
  game: number;
  seed: number;
  mode: string;
  ply: number;
  seat: Seat;
  beforeBoardMap: BoardMap;
  legalMoves: Move[];
  move: Move;
  afterPos: Position;
  hasLostAfter: boolean;
  update: ReturnType<typeof moveUpdate>;
  boardKeyOrder: string[];
  roundTripBoard: Board;
  verifyReal: boolean;
}

interface GoldenTape {
  schemaVersion: number;
  sourceCommit: string;
  constants: {
    COLLECTION: string;
    id: string;
    title: string;
    stubLegalMoves: Move[];
    stubApplySameRef: boolean;
    stubOutcome: Outcome;
    toFieldsEqual: Record<string, unknown>;
    toFieldsNotSameRef: boolean;
    fromFieldsSameRef: boolean;
  };
  helpers: {
    all64: Array<{ sq: number; name: string; playable: boolean; roundTrip: number }>;
    playableCount: number;
    outOfDomainSquareName: Array<{ sq: number; expected: string }>;
    outOfDomainIsPlayable: Array<{ sq: number; expected: boolean }>;
    outOfDomainSquareOf: Array<{ name: string; isNaN: boolean; value: number | null }>;
    sideOfChecks: Array<{ p: Piece | ''; expected: Side | '' }>;
    sideOfSeatChecks: Array<{ seat: Seat; expected: Side }>;
  };
  initial: {
    position: Position;
    fields: CheckersFields;
    fieldsBoardEqPrevBoardRef: boolean;
    boardKeyOrder: string[];
    roundTripBoard: Board;
    sparseMaps: Array<{
      label: string;
      input: Record<string, unknown>;
      expectedBoard: Board;
      expectedPosHost: Position;
      expectedPosGuest: Position;
    }>;
  };
  summary: {
    games: number;
    totalTransitions: number;
    hostWins: number;
    guestWins: number;
    unfinishedAtCap: number;
    multiJumpTransitions: number;
    promotionTransitions: number;
    note: string;
  };
  transitions: GoldenTransition[];
  targeted: {
    quietSteps: RecordedPosition[];
    forcedCaptures: {
      darkOverridesQuiet: RecordedPosition;
      lightOverridesQuiet: RecordedPosition;
      multiPieceAscendingOrder: RecordedPosition;
      americanNonLongest: RecordedPosition;
      truncatedJumpRejected: { pos: Position; truncatedMove: Move; expectedIsLegal: boolean };
    };
    multiJumps: {
      darkMan2Jump: RecordedPosition;
      lightMan2Jump: RecordedPosition;
      darkMan3Jump: RecordedPosition;
      king3Jump: RecordedPosition;
      unequalDepthDfs: RecordedPosition;
      kingDiamondLoop: RecordedPosition;
      midChainNonRemoval: RecordedPosition;
      euler9Trail: { label: string; pos: Position; legalMoves: Move[]; maxCaptures: number };
      branch16King: { label: string; pos: Position; legalMoves: Move[]; maxCaptures: number };
    };
    promotions: {
      darkSingleStep: RecordedPosition;
      lightSingleStep: RecordedPosition;
      darkJumpCrownStops: RecordedPosition;
      lightJumpCrownStops: RecordedPosition;
      darkKingContinuesOnBackRank: RecordedPosition;
      lightKingContinuesOnBackRank: RecordedPosition;
      syntheticLightSquareStep: RecordedPosition;
      syntheticLightSquareJump: RecordedPosition;
    };
    outcomes: Record<string, RecordedOutcome>;
    isLegalFalseCases: Array<{
      label: string;
      pos: Position;
      move: { path: Array<number | 'NaN'>; captures: number[] };
      expected: boolean;
    }>;
    applyEdgeCases: Array<{ label: string; pos: Position; move: Move; expected: Position }>;
    verifyMoveCases: Array<{ label: string; doc: CheckersDoc; expected: boolean }>;
  };
}

interface LoweringReport {
  schemaVersion: number;
  game: string;
  sharedRuntimeImport: string;
  totals: {
    entries: number;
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
    js: {
      runtimeImport: string | null;
      exports: string[];
      shapes: {
        shapeConstructors: number;
        staticShapeAllocs: number;
        fastRecordAllocs: number;
        dynamicRecordFallbacks: number;
        fallibleRecordWraps: number;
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

class FakeTimestamp {
  readonly seconds = 1700000000;
  readonly nanoseconds = 0;
  toMillis() {
    return this.seconds * 1000;
  }
}

const tape = (await Bun.file(new URL('./checkers-golden-tape.json', import.meta.url)).json()) as GoldenTape;
const report = (await Bun.file(new URL('../out/lowering-report.json', import.meta.url)).json()) as LoweringReport;

function makeDoc(fields: {
  board: BoardMap;
  prevBoard?: BoardMap;
  lastMove?: { path: string[]; captures: string[] };
  currentTurn: Seat;
  moveCount: number;
  status?: 'waiting' | 'playing' | 'won' | 'resigned';
  winner?: '' | Seat;
  createdAt?: unknown;
  rematchOf?: string;
}): CheckersDoc {
  const base: Record<string, unknown> = {
    host: 'host-uid',
    guest: 'guest-uid',
    currentTurn: fields.currentTurn,
    status: fields.status ?? 'playing',
    winner: fields.winner ?? '',
    moveCount: fields.moveCount,
    createdAt: fields.createdAt ?? '2026-09-25T12:00:00.000Z',
    board: fields.board,
    prevBoard: fields.prevBoard ?? fields.board,
    lastMove: fields.lastMove ?? { path: [], captures: [] },
  };
  if (fields.rematchOf !== undefined) base.rematchOf = fields.rematchOf;
  return base as unknown as CheckersDoc;
}

function assertNoBigIntMoves(moves: Move[]) {
  for (const m of moves) {
    expect(Object.getPrototypeOf(m)).toBe(Object.prototype);
    for (const sq of m.path) expect(typeof sq).toBe('number');
    for (const sq of m.captures) expect(typeof sq).toBe('number');
  }
}

function assertRecordedPosition(rec: RecordedPosition) {
  const boardCopy = rec.pos.board.slice();
  const pos: Position = { board: boardCopy, turn: rec.pos.turn };
  const moves = legalMoves(pos);
  expect(moves).toEqual(rec.legalMoves);
  assertNoBigIntMoves(moves);
  expect(boardCopy).toEqual(rec.pos.board);
  expect(hasLost(pos)).toBe(rec.hasLost);
  for (const am of rec.appliedMoves) {
    expect(isLegal(pos, am.move)).toBe(true);
    const pathCopy = am.move.path.slice();
    const capsCopy = am.move.captures.slice();
    const after = applyMove(pos, { path: pathCopy, captures: capsCopy });
    expect(after).toStrictEqual(am.after);
    expect(Object.getPrototypeOf(after)).toBe(Object.prototype);
    expect(boardCopy).toEqual(rec.pos.board);
    expect(pathCopy).toEqual(am.move.path);
    expect(capsCopy).toEqual(am.move.captures);
  }
}

function emptyBoardMap(): BoardMap {
  return Object.fromEntries(tape.initial.boardKeyOrder.map((k) => [k, '']));
}

function makeBaseCreateDoc(extra: Record<string, unknown> = {}): Record<string, unknown> {
  const fields = initialFields();
  return {
    host: 'host-uid',
    guest: '',
    currentTurn: 'host',
    status: 'waiting',
    winner: '',
    moveCount: 0,
    createdAt: '2026-09-25T12:00:00.000Z',
    board: { ...fields.board },
    prevBoard: { ...fields.prevBoard },
    lastMove: { path: [], captures: [] },
    ...extra,
  };
}

describe('checkers policy parity against pre-rewrite golden tape', () => {
  test('matches constants, GameDefinition metadata/stubs, and coordinate/piece helpers', () => {
    expect(COLLECTION).toBe(tape.constants.COLLECTION);
    expect(checkers.id).toBe(tape.constants.id);
    expect(checkers.title).toBe(tape.constants.title);

    const init = initialFields();
    expect(checkers.logic.legalMoves(init, 'host')).toEqual(tape.constants.stubLegalMoves);
    const applied = checkers.logic.apply(init, { path: [40, 33], captures: [] }, 'host');
    expect(applied === init).toBe(tape.constants.stubApplySameRef);
    expect(checkers.logic.outcome(init)).toStrictEqual(tape.constants.stubOutcome);

    const fieldsClone = checkers.toFields(init, null);
    expect(fieldsClone).toStrictEqual(tape.constants.toFieldsEqual);
    expect((fieldsClone as unknown) !== (init as unknown)).toBe(tape.constants.toFieldsNotSameRef);

    const sample = { ...init, extra: 'ok' };
    expect(checkers.fromFields(sample) === (sample as unknown)).toBe(tape.constants.fromFieldsSameRef);

    expect(tape.helpers.playableCount).toBe(32);
    let playable = 0;
    for (const c of tape.helpers.all64) {
      const name = squareName(c.sq);
      const isP = isPlayable(c.sq);
      const rt = squareOf(name);
      expect(name).toBe(c.name);
      expect(isP).toBe(c.playable);
      expect(rt).toBe(c.roundTrip);
      expect(typeof rt).toBe('number');
      if (isP) playable++;
    }
    expect(playable).toBe(32);

    for (const c of tape.helpers.outOfDomainSquareName) {
      expect(squareName(c.sq)).toBe(c.expected);
    }
    for (const c of tape.helpers.outOfDomainIsPlayable) {
      expect(isPlayable(c.sq)).toBe(c.expected);
    }
    for (const c of tape.helpers.outOfDomainSquareOf) {
      const got = squareOf(c.name);
      if (c.isNaN) expect(Number.isNaN(got)).toBe(true);
      else {
        expect(got).toBe(c.value as number);
        expect(typeof got).toBe('number');
      }
    }
    for (const c of tape.helpers.sideOfChecks) {
      expect(sideOf(c.p)).toBe(c.expected);
    }
    for (const c of tape.helpers.sideOfSeatChecks) {
      expect(sideOfSeat(c.seat)).toBe(c.expected);
    }
  });

  test('matches initial position, initialFields key order/prototypes, serialization, and boundary sanitization', () => {
    const pos = initialPosition();
    expect(pos).toStrictEqual(tape.initial.position);
    expect(Object.getPrototypeOf(pos)).toBe(Object.prototype);

    const fields = initialFields();
    expect(fields).toStrictEqual(tape.initial.fields);
    expect(fields.board === fields.prevBoard).toBe(tape.initial.fieldsBoardEqPrevBoardRef);
    expect(Object.getPrototypeOf(fields)).toBe(Object.prototype);
    expect(Object.getPrototypeOf(fields.board)).toBe(Object.prototype);
    expect(Object.getPrototypeOf(fields.lastMove)).toBe(Object.prototype);
    expect(Object.keys(fields.board)).toEqual(tape.initial.boardKeyOrder);
    expect(toMap(pos.board)).toStrictEqual(fields.board);
    expect(Object.keys(toMap(pos.board))).toEqual(tape.initial.boardKeyOrder);
    expect(fromMap(fields.board)).toEqual(tape.initial.roundTripBoard);

    for (const sm of tape.initial.sparseMaps) {
      const m = sm.input as BoardMap;
      expect(fromMap(m)).toEqual(sm.expectedBoard);
      expect(positionOf(m, 'host')).toStrictEqual(sm.expectedPosHost);
      expect(positionOf(m, 'guest')).toStrictEqual(sm.expectedPosGuest);
    }

    // Boundary sanitization: undefined, null, and forbidden own keys in fromMap / positionOf.
    const dirtyMap = { b8: 'l', d8: null, f8: undefined, constructor: 'x', prototype: 'y' } as unknown as BoardMap;
    Object.defineProperty(dirtyMap, '__proto__', { value: 'z', enumerable: true, configurable: true });
    const parsed = fromMap(dirtyMap);
    expect(parsed[1]).toBe('l');
    expect(parsed[3]).toBe('');
    expect(parsed[5]).toBe('');
    expect(parsed.length).toBe(64);

    // Non-plain createdAt (Firestore Timestamp-like class instance) + optional rematchOf.
    const liveDoc = makeDoc({
      board: fields.board,
      prevBoard: fields.prevBoard,
      currentTurn: 'host',
      moveCount: 0,
      createdAt: new FakeTimestamp(),
      rematchOf: 'prev-match-42',
    });
    const firstMove = legalMoves(positionOf(liveDoc.board, 'host'))[0];
    const up = moveUpdate(liveDoc, firstMove);
    expect(up.prevBoard === liveDoc.board).toBe(true);
    expect(Object.getPrototypeOf(up.board)).toBe(Object.prototype);
    expect(Object.keys(up.board)).toEqual(tape.initial.boardKeyOrder);
    expect(typeof up.moveCount).toBe('number');
    const afterLive = makeDoc({
      ...up,
      createdAt: new FakeTimestamp(),
      rematchOf: 'prev-match-42',
    });
    expect(verifyMove(afterLive)).toBe(true);
  });

  test('replays all seeded golden games (422 transitions) with 100% parity and no bigint leaks', () => {
    expect(tape.summary.games).toBe(7);
    expect(tape.summary.totalTransitions).toBe(422);
    expect(tape.summary.hostWins).toBeGreaterThan(0);
    expect(tape.summary.guestWins).toBeGreaterThan(0);
    expect(tape.summary.multiJumpTransitions).toBeGreaterThan(0);
    expect(tape.summary.promotionTransitions).toBeGreaterThan(0);
    expect(tape.transitions.length).toBe(tape.summary.totalTransitions);

    for (const tr of tape.transitions) {
      const beforeMapSnapshot = { ...tr.beforeBoardMap };
      const pos = positionOf(beforeMapSnapshot, tr.seat);
      const boardSnapshot = pos.board.slice();

      const moves = legalMoves(pos);
      expect(moves).toEqual(tr.legalMoves);
      assertNoBigIntMoves(moves);
      expect(pos.board).toEqual(boardSnapshot);

      expect(isLegal(pos, tr.move)).toBe(true);
      const after = applyMove(pos, tr.move);
      expect(pos.board).toEqual(boardSnapshot);
      expect(after).toStrictEqual(tr.afterPos);
      expect(hasLost(after)).toBe(tr.hasLostAfter);

      const doc = makeDoc({
        board: beforeMapSnapshot,
        prevBoard: beforeMapSnapshot,
        currentTurn: tr.seat,
        moveCount: tr.ply,
        createdAt: new FakeTimestamp(),
      });
      const up = moveUpdate(doc, tr.move);
      expect(up).toStrictEqual(tr.update);
      expect(up.prevBoard === beforeMapSnapshot).toBe(true);
      expect(typeof up.moveCount).toBe('number');
      expect(Object.getPrototypeOf(up.board)).toBe(Object.prototype);
      expect(Object.keys(up.board)).toEqual(tr.boardKeyOrder);
      expect(fromMap(up.board)).toEqual(tr.roundTripBoard);

      const afterDoc = makeDoc({
        board: up.board,
        prevBoard: up.prevBoard,
        lastMove: up.lastMove,
        currentTurn: up.currentTurn,
        moveCount: up.moveCount,
        status: up.status,
        winner: up.winner,
        createdAt: new FakeTimestamp(),
      });
      expect(verifyMove(afterDoc)).toBe(tr.verifyReal);
    }
  });

  test('matches quiet moves, forced captures, and American non-longest capture rules', () => {
    for (const qs of tape.targeted.quietSteps) {
      assertRecordedPosition(qs);
    }
    assertRecordedPosition(tape.targeted.forcedCaptures.darkOverridesQuiet);
    assertRecordedPosition(tape.targeted.forcedCaptures.lightOverridesQuiet);
    assertRecordedPosition(tape.targeted.forcedCaptures.multiPieceAscendingOrder);
    assertRecordedPosition(tape.targeted.forcedCaptures.americanNonLongest);

    const tj = tape.targeted.forcedCaptures.truncatedJumpRejected;
    expect(isLegal(tj.pos, tj.truncatedMove)).toBe(tj.expectedIsLegal);
    expect(tj.expectedIsLegal).toBe(false);
  });

  test('matches multi-jump chains, DFS order, diamond from===to loop, 9-capture Eulerian & 16-path branching', () => {
    const mj = tape.targeted.multiJumps;
    assertRecordedPosition(mj.darkMan2Jump);
    assertRecordedPosition(mj.lightMan2Jump);
    assertRecordedPosition(mj.darkMan3Jump);
    assertRecordedPosition(mj.king3Jump);
    assertRecordedPosition(mj.unequalDepthDfs);
    expect(legalMoves(mj.unequalDepthDfs.pos).map((m) => m.captures.length)).toEqual([2, 1]);

    assertRecordedPosition(mj.kingDiamondLoop);
    expect(mj.kingDiamondLoop.appliedMoves[0].after.board[19]).toBe('D');

    assertRecordedPosition(mj.midChainNonRemoval);

    const eulerMoves = legalMoves(mj.euler9Trail.pos);
    expect(eulerMoves).toEqual(mj.euler9Trail.legalMoves);
    expect(eulerMoves.length).toBe(9);
    expect(Math.max(...eulerMoves.map((m) => m.captures.length))).toBe(9);
    assertNoBigIntMoves(eulerMoves);

    const branchMoves = legalMoves(mj.branch16King.pos);
    expect(branchMoves).toEqual(mj.branch16King.legalMoves);
    expect(branchMoves.length).toBe(16);
    expect(Math.max(...branchMoves.map((m) => m.captures.length))).toBe(8);
    assertNoBigIntMoves(branchMoves);
  });

  test('matches king promotions (stop-on-crown vs king-continues) and synthetic light-square parity', () => {
    const pr = tape.targeted.promotions;
    assertRecordedPosition(pr.darkSingleStep);
    assertRecordedPosition(pr.lightSingleStep);
    assertRecordedPosition(pr.darkJumpCrownStops);
    assertRecordedPosition(pr.lightJumpCrownStops);
    assertRecordedPosition(pr.darkKingContinuesOnBackRank);
    assertRecordedPosition(pr.lightKingContinuesOnBackRank);
    assertRecordedPosition(pr.syntheticLightSquareStep);
    assertRecordedPosition(pr.syntheticLightSquareJump);
  });

  test('matches all-captured and all-blocked wins for both seats plus ongoing midgame', () => {
    for (const oc of Object.values(tape.targeted.outcomes)) {
      const pos = positionOf(oc.boardMap, oc.seat);
      const after = applyMove(pos, oc.move);
      expect(after).toStrictEqual(oc.afterPos);
      expect(hasLost(after)).toBe(oc.hasLostAfter);

      const doc = makeDoc({
        board: oc.boardMap,
        prevBoard: oc.boardMap,
        currentTurn: oc.seat,
        moveCount: oc.moveCount,
        createdAt: new FakeTimestamp(),
      });
      const up = moveUpdate(doc, oc.move);
      expect(up).toStrictEqual(oc.update);
      const afterDoc = makeDoc({ ...up, createdAt: new FakeTimestamp() });
      expect(verifyMove(afterDoc)).toBe(oc.verifyReal);
    }
  });

  test('matches isLegal false cases (incl. 42.5, NaN, -0), applyMove edges, and verifyMove replay checks', () => {
    for (const c of tape.targeted.isLegalFalseCases) {
      const move: Move = {
        path: c.move.path.map((x) => (x === 'NaN' ? Number.NaN : x)),
        captures: c.move.captures,
      };
      expect(isLegal(c.pos, move)).toBe(c.expected);
    }
    // Non-finite Infinity and negative zero (-0 vs 0n scalar equality parity).
    const lightSqPos = tape.targeted.promotions.syntheticLightSquareStep.pos;
    expect(isLegal(lightSqPos, { path: [-0, 9], captures: [] })).toBe(true);
    expect(isLegal(lightSqPos, { path: [Number.POSITIVE_INFINITY, 9], captures: [] })).toBe(false);

    for (const ae of tape.targeted.applyEdgeCases) {
      const boardCopy = ae.pos.board.slice();
      const got = applyMove({ board: boardCopy, turn: ae.pos.turn }, ae.move);
      expect(got).toStrictEqual(ae.expected);
      expect(boardCopy).toEqual(ae.pos.board);
    }

    for (const vc of tape.targeted.verifyMoveCases) {
      expect(verifyMove(vc.doc)).toBe(vc.expected);
    }

    // Forbidden key 'constructor' in doc.board -> false; in doc.prevBoard -> stripped cleanly;
    // explicit undefined key in doc.board -> dropped like JSON.stringify.
    const validCase = tape.targeted.verifyMoveCases.find((c) => c.label === 'valid opening step')!;
    expect(
      verifyMove({
        ...validCase.doc,
        board: { ...validCase.doc.board, constructor: 'x' },
      } as unknown as CheckersDoc),
    ).toBe(false);
    expect(
      verifyMove({
        ...validCase.doc,
        prevBoard: { ...validCase.doc.prevBoard, constructor: 'x' },
      } as unknown as CheckersDoc),
    ).toBe(true);
    expect(
      verifyMove({
        ...validCase.doc,
        board: { ...validCase.doc.board, extra: undefined },
      } as unknown as CheckersDoc),
    ).toBe(true);
  });

  test('guards poisoned lastMove/prevBoard values, sparse arrays, partial fields, and unsafe integers', () => {
    const start = initialFields().board;
    const validCase = tape.targeted.verifyMoveCases.find((c) => c.label === 'valid opening step')!;
    const playingBase = makeDoc({
      board: { ...start, a3: '', b4: 'd' },
      prevBoard: start,
      currentTurn: 'guest',
      moveCount: 1,
      status: 'playing',
      winner: '',
      createdAt: new FakeTimestamp(),
    });
    const forgedWinBase = makeDoc({
      board: { ...start, a3: '', b4: 'd' },
      prevBoard: start,
      currentTurn: 'guest',
      moveCount: 1,
      status: 'won',
      winner: 'host',
      createdAt: new FakeTimestamp(),
    });

    const poisoned: unknown[] = [
      new Date(0),
      new FakeTimestamp(),
      { constructor: 'x' },
      { prototype: 'x' },
      { a: { constructor: 'x' } },
      123,
      true,
      {},
    ];
    for (const bad of poisoned) {
      expect(Number.isNaN(squareOf(bad as unknown as string))).toBe(true);
      for (const base of [playingBase, forgedWinBase]) {
        expect(
          verifyMove({
            ...base,
            lastMove: { path: ['a3', bad, 'b4'], captures: ['b8', 'd8'] },
          } as unknown as CheckersDoc),
        ).toBe(false);
        expect(
          verifyMove({
            ...base,
            lastMove: { path: ['a3', 'c5', 'b4'], captures: [bad, 'b8'] },
          } as unknown as CheckersDoc),
        ).toBe(false);
      }
    }
    expect(squareOf(['a', '3'] as unknown as string)).toBe(40);
    expect(() => squareOf(null as unknown as string)).toThrow(TypeError);
    expect(() => squareOf(undefined as unknown as string)).toThrow(TypeError);

    // Sparse arrays and non-array maps in lastMove return false cleanly.
    const sparsePath: string[] = [];
    sparsePath[1] = 'b4';
    const sparseCaptures: string[] = [];
    sparseCaptures[1] = 'b8';
    expect(
      verifyMove({ ...forgedWinBase, lastMove: { path: sparsePath, captures: [] } } as unknown as CheckersDoc),
    ).toBe(false);
    expect(
      verifyMove({
        ...forgedWinBase,
        lastMove: { path: ['a3', 'c5', 'b4'], captures: sparseCaptures },
      } as unknown as CheckersDoc),
    ).toBe(false);
    expect(
      verifyMove({
        ...forgedWinBase,
        lastMove: { path: { '0': 'a3', '1': 'b4' }, captures: [] },
      } as unknown as CheckersDoc),
    ).toBe(false);
    expect(verifyMove({ ...forgedWinBase, lastMove: null } as unknown as CheckersDoc)).toBe(false);

    // cleanPlayableMap ignores non-playable extra keys (incl. non-plain values) and reads inherited keys.
    const withExtraTs = { ...start, extraTs: new FakeTimestamp() } as unknown as BoardMap;
    expect(fromMap(withExtraTs)).toStrictEqual(fromMap(start));
    expect(positionOf(withExtraTs, 'host')).toStrictEqual(positionOf(start, 'host'));
    const openingMove = legalMoves(positionOf(start, 'host'))[0];
    const upClean = moveUpdate(makeDoc({ board: start, currentTurn: 'host', moveCount: 0 }), openingMove);
    const upExtra = moveUpdate(makeDoc({ board: withExtraTs, currentTurn: 'host', moveCount: 0 }), openingMove);
    expect(upExtra.board).toStrictEqual(upClean.board);
    expect(upExtra.prevBoard).toBe(withExtraTs);
    expect(
      verifyMove({
        ...validCase.doc,
        prevBoard: { ...validCase.doc.prevBoard, extraTs: new FakeTimestamp() },
      } as unknown as CheckersDoc),
    ).toBe(true);

    const inheritedMap = Object.create({ b8: 'l' }) as BoardMap;
    const inheritedBoard = fromMap(inheritedMap);
    expect(inheritedBoard[1]).toBe('l');
    expect(inheritedBoard.filter((cell) => cell !== '').length).toBe(1);
    expect(
      verifyMove({
        ...validCase.doc,
        prevBoard: Object.create(validCase.doc.prevBoard) as BoardMap,
      }),
    ).toBe(true);

    // 2-turn poisoned playable square and missing/non-object prevBoard return false cleanly.
    for (const badCell of [new Date(0), new FakeTimestamp(), { constructor: 'x' }, { prototype: 'x' }, 123]) {
      expect(
        verifyMove({
          ...validCase.doc,
          prevBoard: { ...validCase.doc.prevBoard, f4: badCell },
        } as unknown as CheckersDoc),
      ).toBe(false);
    }
    for (const badPrev of [null, undefined, 'not-a-map']) {
      expect(verifyMove({ ...validCase.doc, prevBoard: badPrev } as unknown as CheckersDoc)).toBe(false);
    }

    // Undefined status / winner / currentTurn match 66e14d4 without crashing data().
    expect(verifyMove({ ...validCase.doc, status: undefined } as unknown as CheckersDoc)).toBe(false);
    expect(verifyMove({ ...validCase.doc, winner: undefined } as unknown as CheckersDoc)).toBe(false);
    expect(
      verifyMove({ ...validCase.doc, status: 'resigned', winner: undefined } as unknown as CheckersDoc),
    ).toBe(true);
    expect(
      verifyMove({ ...validCase.doc, currentTurn: undefined } as unknown as CheckersDoc),
    ).toBe(true);
    const trGuest = tape.transitions.find((t) => t.seat === 'guest')!;
    const guestDoc = makeDoc({ ...trGuest.update, prevBoard: trGuest.beforeBoardMap });
    expect(verifyMove(guestDoc)).toBe(true);
    expect(verifyMove({ ...guestDoc, currentTurn: undefined } as unknown as CheckersDoc)).toBe(false);

    // Safe-integer boundary (> int64) and sparse-array holes in isLegal.
    expect(squareName(1e20)).toBe(`${'abcdefgh'[1e20 % 8]}${8 - Math.floor(1e20 / 8)}`);
    expect(isPlayable(1e20)).toBe(false);
    const initPos = initialPosition();
    const sparseNumPath: number[] = [];
    sparseNumPath[1] = 33;
    expect(isLegal(initPos, { path: sparseNumPath, captures: [] })).toBe(false);
    const jumpPos = tape.targeted.forcedCaptures.darkOverridesQuiet.pos;
    const legalJump = tape.targeted.forcedCaptures.darkOverridesQuiet.legalMoves[0];
    const sparseNumCaps: number[] = [];
    sparseNumCaps.length = legalJump.captures.length;
    expect(isLegal(jumpPos, { path: legalJump.path, captures: sparseNumCaps })).toBe(false);
  });

  test('guards 4097-unit string/list runtime bounds, non-number moveCount, and MAX_SAFE_INTEGER BigInt', () => {
    const start = initialFields().board;
    const moved = { ...start, a3: '', b4: 'd' };
    const validCase = tape.targeted.verifyMoveCases.find((c) => c.label === 'valid opening step')!;
    const s4097a = 'a3' + 'x'.repeat(4095);
    const s4097x = 'x'.repeat(4097);
    const s4097y = 'x'.repeat(4096) + 'y';
    const s4097Upper = 'X'.repeat(4097);
    const s4097c5 = 'c5' + 'x'.repeat(4095);

    expect(squareOf(s4097a)).toBe(40);
    expect(Number.isNaN(squareOf(s4097x))).toBe(true);
    expect(sideOf(s4097Upper as unknown as Piece)).toBe(s4097x as unknown as Side);
    expect(sideOfSeat(s4097x as unknown as Seat)).toBe('l');

    const base = makeDoc({
      board: moved,
      prevBoard: start,
      currentTurn: 'guest',
      moveCount: 1,
      status: 'playing',
      winner: '',
      createdAt: new Date(0),
    });

    const overlongMoves = [
      { path: ['a3', s4097a, 'b4'], captures: ['b8', 'd8'] },
      { path: ['a3', s4097x, 'b4'], captures: ['b8', 'd8'] },
      { path: ['a3', 'c5', 'b4'], captures: [s4097a, 'b8'] },
      { path: ['a3', 'c5', 'b4'], captures: [s4097x, 'b8'] },
      { path: ['a3', ...Array<string>(4095).fill('c5'), 'b4'], captures: Array<string>(4096).fill('b8') },
      { path: ['a3', ...Array<string>(4096).fill('c5'), 'b4'], captures: Array<string>(4097).fill('b8') },
    ];
    for (const lm of overlongMoves) {
      expect(verifyMove({ ...base, lastMove: lm } as CheckersDoc)).toBe(false);
      expect(verifyMove({ ...base, status: 'won', winner: 'host', lastMove: lm } as CheckersDoc)).toBe(false);
    }
    // Post-resign after poisoned 4097-char path[1] remains false without throwing.
    expect(
      verifyMove({
        ...base,
        status: 'resigned',
        winner: 'host',
        lastMove: { path: ['a3', s4097a, 'b4'], captures: ['b8', 'd8'] },
      } as CheckersDoc),
    ).toBe(false);

    // Legal 2-jump with an overlong intermediate token matches 66e14d4 squareOf parity (true).
    const twoJumpPrev = { ...emptyBoardMap(), a3: 'd', b4: 'l', d6: 'l', h8: 'l' };
    const twoJumpBoard = { ...emptyBoardMap(), e7: 'd', h8: 'l' };
    expect(
      verifyMove(
        makeDoc({
          board: twoJumpBoard,
          prevBoard: twoJumpPrev,
          lastMove: { path: ['a3', s4097c5, 'e7'], captures: ['b4', 'd6'] },
          currentTurn: 'guest',
          moveCount: 1,
          status: 'playing',
          winner: '',
        }),
      ),
    ).toBe(true);

    // Single-jump & multi-jump poisoned board.f4 = s4097x preserve exact 66e14d4 values & order.
    const sjBoard: BoardMap = { ...start, g3: '', e5: 'd', f4: s4097x };
    const sjDoc = { ...base, board: sjBoard, lastMove: { path: ['g3', 'e5'], captures: ['f4'] } } as CheckersDoc;
    expect(verifyMove(sjDoc)).toBe(false);
    const mjBoard: BoardMap = { ...moved, f4: s4097x };
    const mjDoc = { ...base, board: mjBoard, lastMove: { path: ['a3', 'c5', 'b4'], captures: ['f4', 'h4'] } } as CheckersDoc;
    expect(verifyMove(mjDoc)).toBe(false);
    expect(verifyMove({ ...mjDoc, status: 'won', winner: 'host' } as CheckersDoc)).toBe(false);

    const sjArr = fromMap(sjBoard);
    expect(sjArr.length).toBe(64);
    expect(sjArr[squareOf('f4')]).toBe(s4097x as unknown as Piece);
    const roundTripped = toMap(sjArr);
    expect(roundTripped.f4).toBe(s4097x);
    expect(Object.keys(roundTripped)).toEqual(tape.initial.boardKeyOrder);

    const sjPos = positionOf(sjBoard, 'guest');
    expect(sjPos.board[squareOf('f4')]).toBe(s4097x as unknown as Piece);
    expect(hasLost(sjPos)).toBe(false);
    const gMoves = legalMoves(sjPos);
    expect(gMoves.length).toBe(1);
    const appliedSj = applyMove(sjPos, gMoves[0]);
    expect(appliedSj.board[squareOf('f4')]).toBe(s4097x as unknown as Piece);
    const up = moveUpdate(sjDoc, gMoves[0]);
    expect(up.board.f4).toBe(s4097x);
    expect(Object.keys(up.board)).toEqual(tape.initial.boardKeyOrder);
    expect(up.prevBoard).toBe(sjBoard);

    // Clearing or moving an oversized cell in applyMove / moveUpdate, plus >4096 board & turn sentinel isolation.
    const clearedSj = applyMove(sjPos, { path: [17, 24], captures: [squareOf('f4')] });
    expect(clearedSj.board[squareOf('f4')]).toBe('');
    const clearedUp = moveUpdate(sjDoc, { path: [17, 24], captures: [squareOf('f4')] });
    expect(clearedUp.board.f4).toBe('');
    const crownBoard = sjArr.slice();
    crownBoard[squareOf('a7')] = s4097x as unknown as Piece;
    const crownedLong = applyMove({ board: crownBoard, turn: 'd' }, { path: [squareOf('a7'), squareOf('b8')], captures: [] });
    expect(crownedLong.board[squareOf('b8')]).toBe(s4097Upper as unknown as Piece);
    expect(legalMoves({ board: sjArr, turn: s4097y as unknown as Side })).toEqual([]);
    const hugeBoard = [...sjArr, ...Array<''>(4033).fill('')];
    expect(legalMoves({ board: hugeBoard, turn: 'l' })).toEqual(gMoves);
    expect(toMap(hugeBoard).f4).toBe(s4097x);

    // 2-turn prevBoard.f4 = s4097x: preserved => true, cleared/mutated/'?'-swapped => false.
    const t2Prev = { ...moved, f4: s4097x };
    const t2Kept = { ...t2Prev, b6: '', a5: 'l' };
    expect(
      verifyMove(
        makeDoc({
          board: t2Kept,
          prevBoard: t2Prev,
          lastMove: { path: ['b6', 'a5'], captures: [] },
          currentTurn: 'host',
          moveCount: 2,
        }),
      ),
    ).toBe(true);
    expect(
      verifyMove({
        ...base,
        board: { ...moved, b6: '', a5: 'l' },
        prevBoard: t2Prev,
        moveCount: 2,
        currentTurn: 'host',
        lastMove: { path: ['b6', 'd4', 'a5'], captures: ['f4', 'h4'] },
      } as CheckersDoc),
    ).toBe(false);
    expect(
      verifyMove(
        makeDoc({
          board: { ...t2Kept, f4: '' },
          prevBoard: t2Prev,
          lastMove: { path: ['b6', 'a5'], captures: [] },
          currentTurn: 'host',
          moveCount: 2,
        }),
      ),
    ).toBe(false);
    expect(
      verifyMove(
        makeDoc({
          board: { ...t2Kept, f4: s4097y },
          prevBoard: t2Prev,
          lastMove: { path: ['b6', 'a5'], captures: [] },
          currentTurn: 'host',
          moveCount: 2,
        }),
      ),
    ).toBe(false);
    expect(
      verifyMove(
        makeDoc({
          board: { ...t2Kept, f4: '?' },
          prevBoard: t2Prev,
          lastMove: { path: ['b6', 'a5'], captures: [] },
          currentTurn: 'host',
          moveCount: 2,
        }),
      ),
    ).toBe(false);
    expect(
      verifyMove(
        makeDoc({
          board: t2Kept,
          prevBoard: { ...moved, f4: '?' },
          lastMove: { path: ['b6', 'a5'], captures: [] },
          currentTurn: 'host',
          moveCount: 2,
        }),
      ),
    ).toBe(false);

    // Challenge 2.2: non-number moveCount, 4097-char status/winner, oversized/typed isLegal, and MAX_SAFE_INTEGER moveUpdate.
    for (const badCount of [undefined, null, '1', new Date(0), { constructor: 'x' }, Symbol('mc'), 1e20]) {
      expect(verifyMove({ ...validCase.doc, moveCount: badCount } as unknown as CheckersDoc)).toBe(true);
    }
    expect(verifyMove({ ...validCase.doc, status: s4097x } as unknown as CheckersDoc)).toBe(false);
    expect(verifyMove({ ...validCase.doc, winner: s4097x } as unknown as CheckersDoc)).toBe(false);
    expect(
      verifyMove({ ...validCase.doc, status: 'resigned', winner: s4097x } as unknown as CheckersDoc),
    ).toBe(true);

    const initPos = initialPosition();
    expect(isLegal(initPos, { path: Array<number>(4097).fill(40), captures: [] })).toBe(false);
    expect(isLegal(initPos, { path: [40, 33], captures: Array<number>(4096).fill(26) })).toBe(false);
    expect(
      isLegal(initPos, { path: Float64Array.from([40, 33]) as unknown as number[], captures: [] }),
    ).toBe(false);

    const maxCountMove = legalMoves(initPos)[0];
    const maxUpdate = moveUpdate(
      makeDoc({ board: start, currentTurn: 'host', moveCount: Number.MAX_SAFE_INTEGER }),
      maxCountMove,
    );
    expect(typeof maxUpdate.moveCount).toBe('number');
    expect(maxUpdate.moveCount).toBe(9007199254740992);
  });
});

describe('checkers compiled rules .generated.mjs checks', () => {
  test('checkersSingleHop validates diagonal steps, jump-midpoint, light squares, and rejects 3-char names', () => {
    // Valid 4-direction diagonal steps from d4.
    expect(checkersSingleHop('d4', 'c5', [])).toBe(true);
    expect(checkersSingleHop('d4', 'e5', [])).toBe(true);
    expect(checkersSingleHop('d4', 'c3', [])).toBe(true);
    expect(checkersSingleHop('d4', 'e3', [])).toBe(true);
    // Reject non-diagonal, wrap-around, and far steps.
    expect(checkersSingleHop('d4', 'f6', [])).toBe(false);
    expect(checkersSingleHop('d4', 'd6', [])).toBe(false);
    expect(checkersSingleHop('h2', 'a3', [])).toBe(false);
    expect(checkersSingleHop('a3', 'h2', [])).toBe(false);
    // policy-oracle jump-midpoint claim: g3 -> e5 allows f4, denies d4.
    expect(checkersSingleHop('g3', 'e5', ['f4'])).toBe(true);
    expect(checkersSingleHop('g3', 'e5', ['d4'])).toBe(false);
    // rules.test.ts wrong-capture and wrong-distance cases (incl. light squares d5, e4).
    expect(checkersSingleHop('c3', 'e5', ['d4'])).toBe(true);
    expect(checkersSingleHop('c3', 'e5', ['f4'])).toBe(false);
    expect(checkersSingleHop('c3', 'e5', ['d2'])).toBe(false);
    expect(checkersSingleHop('c3', 'b4', ['d4'])).toBe(false);
    expect(checkersSingleHop('c3', 'f6', ['d4'])).toBe(false);
    expect(checkersSingleHop('c3', 'e7', ['d5'])).toBe(false);
    expect(checkersSingleHop('c3', 'g5', ['e4'])).toBe(false);
    // Light-square endpoints, 3-char malformed square name, and 2 captures on 1 hop.
    expect(checkersSingleHop('d5', 'e4', [])).toBe(false);
    expect(checkersSingleHop('c3', 'e5', ['d44'])).toBe(false);
    expect(checkersSingleHop('c3', 'e5', ['d4', 'f4'])).toBe(false);
  });

  test('checkersPieceMove validates piece ownership, dark rank-8 & light rank-1 promotions, and rejects cheats', () => {
    const blank = emptyBoardMap();
    // Dark promotions on all 4 rank-8 squares: b8, d8, f8, h8.
    for (const [from, to] of [
      ['a7', 'b8'],
      ['c7', 'd8'],
      ['e7', 'f8'],
      ['g7', 'h8'],
    ] as const) {
      const before = { ...blank, [from]: 'd' };
      const afterCrown = { ...blank, [to]: 'D' };
      const afterNoCrown = { ...blank, [to]: 'd' };
      expect(checkersPieceMove(before, afterCrown, from, to, 'host')).toBe(true);
      expect(checkersPieceMove(before, afterNoCrown, from, to, 'host')).toBe(true);
      expect(checkersPieceMove(before, { ...afterCrown, [from]: 'd' }, from, to, 'host')).toBe(false);
    }
    // Light promotions on all 4 rank-1 squares: a1, c1, e1, g1.
    for (const [from, to] of [
      ['b2', 'a1'],
      ['d2', 'c1'],
      ['f2', 'e1'],
      ['h2', 'g1'],
    ] as const) {
      const before = { ...blank, [from]: 'l' };
      const afterCrown = { ...blank, [to]: 'L' };
      expect(checkersPieceMove(before, afterCrown, from, to, 'guest')).toBe(true);
      // Reject dark attempting to move light piece.
      expect(checkersPieceMove(before, afterCrown, from, to, 'host')).toBe(false);
    }
    // Reject premature crowning (dark on rank 7, light on rank 2), occupied landing, and side-flip.
    expect(checkersPieceMove({ ...blank, b6: 'd' }, { ...blank, a7: 'D' }, 'b6', 'a7', 'host')).toBe(false);
    expect(checkersPieceMove({ ...blank, c3: 'l' }, { ...blank, b2: 'L' }, 'c3', 'b2', 'guest')).toBe(false);
    expect(checkersPieceMove({ ...blank, c3: 'd', d4: 'l' }, { ...blank, d4: 'd' }, 'c3', 'd4', 'host')).toBe(false);
    expect(checkersPieceMove({ ...blank, c3: 'd' }, { ...blank, d4: 'l' }, 'c3', 'd4', 'host')).toBe(false);
  });

  test('checkersCreateState accepts create with and without optional rematchOf and rejects cheats', () => {
    expect(judgeCreate({ before: null, after: makeBaseCreateDoc() })).toEqual({ ok: true });
    expect(
      judgeCreate({ before: null, after: makeBaseCreateDoc({ rematchOf: 'prev-match-1' }) }),
    ).toEqual({ ok: true });

    const baseBoard = initialFields().board;
    expect(judgeCreate({ before: null, after: makeBaseCreateDoc({ timer: 60 }) }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeBaseCreateDoc({ currentTurn: 'guest' }) }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeBaseCreateDoc({ winner: 'host' }) }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeBaseCreateDoc({ moveCount: 1 }) }).ok).toBe(false);
    expect(
      judgeCreate({
        before: null,
        after: makeBaseCreateDoc({ board: { ...baseBoard, a1: 'D' }, prevBoard: { ...baseBoard, a1: 'D' } }),
      }).ok,
    ).toBe(false);
    expect(
      judgeCreate({
        before: null,
        after: makeBaseCreateDoc({ board: { ...baseBoard, b8: '' } }),
      }).ok,
    ).toBe(false);
    expect(
      judgeCreate({
        before: null,
        after: makeBaseCreateDoc({ prevBoard: { ...baseBoard, c3: '', d4: 'd' } }),
      }).ok,
    ).toBe(false);
    expect(
      judgeCreate({
        before: null,
        after: makeBaseCreateDoc({ lastMove: { path: ['c3', 'd4'], captures: [] } }),
      }).ok,
    ).toBe(false);
  });

  test('checkersMoveCore matches all 422 tape transitions and rejects forged core writes', () => {
    const uidOf = (seat: Seat) => (seat === 'host' ? 'host-uid' : 'guest-uid');
    for (const tr of tape.transitions) {
      const beforeDoc = {
        host: 'host-uid',
        guest: 'guest-uid',
        currentTurn: tr.seat,
        status: 'playing',
        winner: '',
        moveCount: tr.ply,
        board: tr.beforeBoardMap,
        prevBoard: tr.beforeBoardMap,
        lastMove: { path: [], captures: [] },
      };
      const afterDoc = {
        ...beforeDoc,
        ...tr.update,
      };
      const auth = { uid: uidOf(tr.seat) };
      expect(judgeMove({ before: beforeDoc, after: afterDoc, input: { auth, uid: auth.uid } })).toEqual({
        ok: true,
      });

      const p = tr.update.lastMove.path;
      const from = p[0];
      const to = p[p.length - 1];
      if (p.length === 2) {
        expect(checkersSingleHop(from, to, tr.update.lastMove.captures)).toBe(true);
      }
      if (from !== to) {
        expect(checkersPieceMove(tr.beforeBoardMap, tr.update.board, from, to, tr.seat)).toBe(true);
      }
    }

    const tr0 = tape.transitions[0];
    const beforeDoc = {
      host: 'host-uid',
      guest: 'guest-uid',
      currentTurn: tr0.seat,
      status: 'playing',
      winner: '',
      moveCount: tr0.ply,
      board: tr0.beforeBoardMap,
      prevBoard: tr0.beforeBoardMap,
      lastMove: { path: [], captures: [] },
    };
    const goodAfter = { ...beforeDoc, ...tr0.update };
    const hostInput = { auth: { uid: 'host-uid' }, uid: 'host-uid' };

    expect(judgeMove({ before: beforeDoc, after: goodAfter, input: hostInput })).toEqual({ ok: true });
    expect(judgeMove({ before: beforeDoc, after: goodAfter, input: { auth: null, uid: null } }).ok).toBe(false);
    expect(judgeMove({ before: { ...beforeDoc, status: 'waiting' }, after: goodAfter, input: hostInput }).ok).toBe(false);
    expect(judgeMove({ before: beforeDoc, after: goodAfter, input: { auth: { uid: 'guest-uid' }, uid: 'guest-uid' } }).ok).toBe(false);
    expect(judgeMove({ before: beforeDoc, after: { ...goodAfter, currentTurn: 'host' }, input: hostInput }).ok).toBe(false);
    expect(judgeMove({ before: beforeDoc, after: { ...goodAfter, moveCount: 2 }, input: hostInput }).ok).toBe(false);
    expect(
      judgeMove({
        before: beforeDoc,
        after: { ...goodAfter, lastMove: { ...goodAfter.lastMove, note: 'x' } },
        input: hostInput,
      }).ok,
    ).toBe(false);
    expect(
      judgeMove({
        before: beforeDoc,
        after: { ...goodAfter, lastMove: { path: ['a3'], captures: [] } },
        input: hostInput,
      }).ok,
    ).toBe(false);
    expect(
      judgeMove({
        before: beforeDoc,
        after: { ...goodAfter, lastMove: { path: ['a3', 'b4'], captures: ['c5', 'd6'] } },
        input: hostInput,
      }).ok,
    ).toBe(false);
    expect(
      judgeMove({
        before: beforeDoc,
        after: { ...goodAfter, board: { ...goodAfter.board, a2: 'd' } },
        input: hostInput,
      }).ok,
    ).toBe(false);
    expect(
      judgeMove({ before: beforeDoc, after: { ...goodAfter, prevBoard: goodAfter.board }, input: hostInput }).ok,
    ).toBe(false);
    expect(
      judgeMove({ before: beforeDoc, after: { ...goodAfter, winner: 'host' }, input: hostInput }).ok,
    ).toBe(false);
    expect(
      judgeMove({ before: beforeDoc, after: { ...goodAfter, status: 'won', winner: 'guest' }, input: hostInput }).ok,
    ).toBe(false);
    // Rules intentionally allow a false win claim for the mover (caught by verifyMove).
    expect(
      judgeMove({ before: beforeDoc, after: { ...goodAfter, status: 'won', winner: 'host' }, input: hostInput }),
    ).toEqual({ ok: true });
  });
});

describe('checkers lowering-report.json telemetry', () => {
  test('confirms fs=18/18, fn=2/2, zero residuals, _S0(32) static shape, and shared runtime import', () => {
    expect(report.schemaVersion).toBe(1);
    expect(report.game).toBe('checkers');
    expect(report.sharedRuntimeImport).toBe('@games/turn-net/policy-runtime');
    expect(report.totals.entries).toBe(5);
    expect(report.totals.jsModules).toBe(5);
    expect(report.totals.dynamicRecordFallbacks).toBe(0);
    expect(report.totals.shapeConstructors).toBe(3);
    expect(report.totals.staticShapeAllocs).toBe(3);
    expect(report.totals.requirements.firestore).toEqual({
      total: 18,
      lowered: 18,
      residual: 0,
      incompleteDerive: 0,
    });
    expect(report.totals.functionLowerings.firestore).toEqual({
      total: 2,
      lowered: 2,
      residual: 0,
    });

    for (const entry of report.entries) {
      if (entry.js !== null) {
        expect(entry.js.runtimeImport).toBe('@games/turn-net/policy-runtime');
        expect(entry.js.shapes.dynamicRecordFallbacks).toBe(0);
      }
    }

    const byId = Object.fromEntries(report.entries.map((e) => [e.id, e]));
    expect(byId['checkers-logic']?.js?.exports.length).toBe(16);
    expect(byId['checkers-logic']?.js?.shapes.shapeConstructors).toBe(1);
    expect(byId['checkers-logic']?.js?.shapes.staticShapeAllocs).toBeGreaterThanOrEqual(1);
    expect(byId['checkers-logic']?.js?.shapes.dynamicRecordFallbacks).toBe(0);

    expect(byId['checkers-single-hop']?.lowerings[0]?.lowerable).toBe(true);
    expect(byId['checkers-single-hop']?.lowerings[0]?.emitted).toBe(true);
    expect(byId['checkers-piece-move']?.lowerings[0]?.lowerable).toBe(true);
    expect(byId['checkers-piece-move']?.lowerings[0]?.emitted).toBe(true);
    expect(byId['checkers-create']?.lowerings[0]?.lowered).toBe(7);
    expect(byId['checkers-create']?.lowerings[0]?.residual).toBe(0);
    expect(byId['checkers-move']?.lowerings[0]?.lowered).toBe(11);
    expect(byId['checkers-move']?.lowerings[0]?.residual).toBe(0);
  });
});
