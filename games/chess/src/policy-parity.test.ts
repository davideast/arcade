import { createHash } from 'node:crypto';
import { describe, expect, test } from 'bun:test';
import type { Seat } from '@games/turn-net/types';
import {
  FILES,
  applyMove,
  attacked,
  inCheck,
  initialPosition,
  isLegal,
  legalMoves,
  outcome,
  squareName,
  squareOf,
  type Board,
  type Color,
  type Move,
  type Outcome,
  type Position,
} from './chess.ts';
import {
  COLLECTION,
  chess,
  colorOf,
  fromMap,
  initialFields,
  moveUpdate,
  positionOf,
  toMap,
  verifyMove,
  type BoardMap,
  type ChessDoc,
  type ChessFields,
  type StoredMove,
} from './logic.ts';
import { chessCastleSquares } from './chess-castle-squares.generated.mjs';
import { judge as judgeCreate } from './chess-create.generated.mjs';
import { chessEnPassantSquares } from './chess-en-passant-squares.generated.mjs';
import { chessMovePieceValid } from './chess-move-piece-valid.generated.mjs';
import { judge as judgeMove } from './chess-move.generated.mjs';

interface RecordedPos {
  label: string;
  pos: Position;
  legalMoves: Move[];
  inCheckDefault: boolean;
  inCheckW: boolean;
  inCheckB: boolean;
  outcome: Outcome;
}

interface RecordedUpdate {
  board: BoardMap;
  castling: string;
  enPassant: string;
  prevBoard: BoardMap;
  prevCastling: string;
  prevEnPassant: string;
  lastMove: StoredMove;
  currentTurn: Seat;
  moveCount: number;
  status: 'won' | 'draw' | 'playing';
  winner: '' | Seat;
}

interface SeededPly {
  ply: number;
  seat: Seat;
  move: Move;
  legalMoves: Move[];
  after: Position;
  inCheckAfter: boolean;
  outcomeAfter: Outcome;
  updateMeta: {
    castling: string;
    enPassant: string;
    lastMove: StoredMove;
    currentTurn: Seat;
    moveCount: number;
    status: 'won' | 'draw' | 'playing';
    winner: '' | Seat;
  };
  verifyMove: boolean;
}

interface GoldenTape {
  schemaVersion: number;
  sourceCommit: string;
  constants: {
    FILES: string;
    COLLECTION: string;
    id: string;
    title: string;
    colorHost: Color;
    colorGuest: Color;
  };
  squareNameChecks: Array<{ sq: number; expected: string }>;
  squareOfChecks: Array<{ name: string; value: number | null; isNaN: boolean }>;
  initialPosition: Position;
  initialFields: ChessFields;
  initialBoardKeyOrder: string[];
  summary: {
    seeds: number[];
    maxPlies: number;
    totalPlies: number;
    castlings: number;
    enPassants: number;
    promotions: number;
    checks: number;
    checkmates: number;
    stalemates: number;
  };
  seededGames: Array<{ seed: number; plies: SeededPly[] }>;
  baselinePositions: Array<{
    name: string;
    pos: Position;
    legalMoves: Move[];
    inCheck: boolean;
    enPassant: number;
    outcome: Outcome;
    movesSha256: string;
  }>;
  targeted: {
    pieceMovementCases: RecordedPos[];
    attackedCases: Array<{ label: string; board: Board; sq: number; by: Color; expected: boolean }>;
    checkAndPinCases: RecordedPos[];
    castlingCases: RecordedPos[];
    castlingApplyCases: Array<{ label: string; pos: Position; move: Move; after: Position; update: RecordedUpdate }>;
    epCases: RecordedPos[];
    epApplyCases: Array<{ label: string; pos: Position; move: Move; after: Position; update: RecordedUpdate }>;
    promotionCases: RecordedPos[];
    promotionMoveChecks: Array<{
      label: string;
      pos: Position;
      move: Move;
      legal: boolean;
      after: Position;
      update: RecordedUpdate;
    }>;
    promoRejectChecks: Array<{ label: string; pos: Position; move: Move; expected: boolean }>;
    terminalCases: RecordedPos[];
    terminalUpdates: Array<{ label: string; doc: ChessDoc; move: Move; update: RecordedUpdate }>;
    nonDrawCases: RecordedPos[];
    knightShuffle100: {
      plies: number;
      cycle: Array<[string, string]>;
      finalOutcome: Outcome;
      finalPos: Position;
    };
    fromMapMissing: { input: BoardMap; expected: Board };
    fromMapNull: { input: BoardMap; expected: Board };
    partialBoardMoveUpdate: { doc: ChessDoc; move: Move; expected: RecordedUpdate };
    verifyMoveCases: Array<{ label: string; doc: ChessDoc; expected: boolean }>;
    boundary: {
      outOfTurnApply: { pos: Position; move: Move; expected: Position };
      sameSqApply: { pos: Position; move: Move; expected: Position };
      isLegalCases: Array<{ label: string; pos: Position; move: Move; expected: boolean }>;
    };
    petrovic218: {
      fen: string;
      pos: Position;
      moveCount: number;
      legalMoves: Move[];
      movesSha256: string;
      inCheck: boolean;
      outcome: Outcome;
    };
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

class FakeTimestamp {
  readonly seconds: number;
  readonly nanoseconds: number;
  constructor(seconds: number, nanoseconds = 0) {
    this.seconds = seconds;
    this.nanoseconds = nanoseconds;
  }
}

const tape = (await Bun.file(new URL('./chess-golden-tape.json', import.meta.url)).json()) as GoldenTape;
const report = (await Bun.file(new URL('../out/lowering-report.json', import.meta.url)).json()) as LoweringReport;

function shaMoves(moves: Move[]): string {
  return createHash('sha256')
    .update(moves.map((m) => `${squareName(m.from)}->${squareName(m.to)}${m.promotion ?? ''}`).sort().join(','))
    .digest('hex');
}

function assertMoveShapes(moves: Move[]): void {
  for (const m of moves) {
    expect(typeof m.from).toBe('number');
    expect(typeof m.to).toBe('number');
    if (m.promotion === undefined) {
      expect('promotion' in m).toBe(false);
    } else {
      expect(['q', 'r', 'b', 'n']).toContain(m.promotion);
    }
  }
}

function assertRecordedPos(c: RecordedPos): void {
  const boardCopy = c.pos.board.slice();
  const got = legalMoves(c.pos);
  expect(c.pos.board).toEqual(boardCopy);
  expect(got).toStrictEqual(c.legalMoves);
  assertMoveShapes(got);
  expect(inCheck(c.pos)).toBe(c.inCheckDefault);
  expect(inCheck(c.pos, 'w')).toBe(c.inCheckW);
  expect(inCheck(c.pos, 'b')).toBe(c.inCheckB);
  expect(outcome(c.pos)).toBe(c.outcome);
}

function makeDocFromPos(pos: Position, moveCount = 0, createdAt: unknown = '2026-11-30T00:00:00.000Z'): ChessDoc {
  const board = toMap(pos.board);
  const ep = pos.enPassant < 0 ? '' : squareName(pos.enPassant);
  return {
    host: 'host-uid',
    guest: 'guest-uid',
    currentTurn: pos.turn === 'w' ? 'host' : 'guest',
    status: 'playing',
    winner: '',
    moveCount,
    createdAt,
    board,
    castling: pos.castling,
    enPassant: ep,
    prevBoard: board,
    prevCastling: pos.castling,
    prevEnPassant: ep,
    lastMove: { from: '', to: '', promotion: '', extra: [] },
  };
}

function makeBaseCreateDoc(extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    host: 'host-uid',
    guest: '',
    currentTurn: 'host',
    status: 'waiting',
    winner: '',
    moveCount: 0,
    createdAt: '2026-11-30T00:00:00.000Z',
    ...initialFields(),
    ...extra,
  };
}

describe('chess policy parity against pre-rewrite golden tape', () => {
  test('matches constants, lobby GameDefinition stubs, and squareName/squareOf codecs', () => {
    expect(tape.schemaVersion).toBe(1);
    expect(tape.sourceCommit).toBe('66e14d4');
    expect(FILES).toBe(tape.constants.FILES);
    expect(COLLECTION).toBe(tape.constants.COLLECTION);
    expect(chess.id).toBe(tape.constants.id);
    expect(chess.title).toBe(tape.constants.title);
    expect(colorOf('host')).toBe(tape.constants.colorHost);
    expect(colorOf('guest')).toBe(tape.constants.colorGuest);

    const init = chess.logic.initial();
    expect(init).toStrictEqual(tape.initialFields);
    expect(chess.logic.legalMoves(init, 'host')).toEqual([]);
    expect(chess.logic.apply(init, { from: 52, to: 36 }, 'host')).toBe(init);
    expect(chess.logic.outcome(init)).toStrictEqual({ status: 'playing' });
    const fieldsCopy = chess.toFields(init, null);
    expect(fieldsCopy).toStrictEqual({ ...init });
    expect(fieldsCopy).not.toBe(init);
    expect(chess.fromFields(fieldsCopy)).toBe(fieldsCopy as unknown as ChessFields);

    for (const c of tape.squareNameChecks) {
      expect(squareName(c.sq)).toBe(c.expected);
    }
    for (const c of tape.squareOfChecks) {
      const got = squareOf(c.name);
      if (c.isNaN) {
        expect(Number.isNaN(got)).toBe(true);
      } else {
        expect(got).toBe(c.value as number);
      }
    }
  });

  test('matches initialPosition, initialFields, canonical _S0 key order, and non-plain/undefined boundaries', () => {
    const pos = initialPosition();
    expect(pos).toStrictEqual(tape.initialPosition);

    const fields = initialFields();
    expect(fields).toStrictEqual(tape.initialFields);
    expect(Object.getPrototypeOf(fields)).toBe(Object.prototype);
    expect(Object.getPrototypeOf(fields.board)).toBe(Object.prototype);
    expect(Object.getPrototypeOf(fields.prevBoard)).toBe(Object.prototype);
    expect(Object.keys(fields.board)).toEqual(tape.initialBoardKeyOrder);
    expect(Object.keys(fields.prevBoard)).toEqual(tape.initialBoardKeyOrder);
    expect(fromMap(toMap(pos.board))).toEqual(pos.board);

    expect(fromMap(tape.targeted.fromMapMissing.input)).toEqual(tape.targeted.fromMapMissing.expected);
    expect(fromMap(tape.targeted.fromMapNull.input)).toEqual(tape.targeted.fromMapNull.expected);
    expect(
      fromMap({ a8: 'br', b8: undefined as unknown as string, c8: null as unknown as string, e1: 'wk' }),
    ).toEqual(tape.targeted.fromMapMissing.expected);

    // Minimal Pick input plus non-plain createdAt (`Date` and custom `FakeTimestamp`) must never throw in data().
    const minPos = positionOf({
      board: fields.board,
      castling: fields.castling,
      enPassant: fields.enPassant,
      currentTurn: 'host',
    });
    expect(minPos).toStrictEqual(pos);

    for (const createdAt of [new Date('2026-11-30T00:00:00Z'), new FakeTimestamp(1796000000, 42)]) {
      const doc = makeDocFromPos(pos, 0, createdAt);
      expect(positionOf(doc)).toStrictEqual(pos);
      const upd = moveUpdate(doc, { from: squareOf('e2'), to: squareOf('e4'), promotion: undefined });
      const nextDoc: ChessDoc = { ...doc, ...upd };
      expect(verifyMove(nextDoc)).toBe(true);
    }

    // Partial board containing explicit undefined property value passes boundary cleanly.
    const docWithUndef = makeDocFromPos(pos, 0);
    docWithUndef.board = { ...docWithUndef.board, d4: undefined as unknown as string };
    expect(moveUpdate(docWithUndef, tape.targeted.partialBoardMoveUpdate.move)).toStrictEqual(
      tape.targeted.partialBoardMoveUpdate.expected,
    );
  });

  test('matches exact 3 Wave 0 baseline benchmark positions and SHA-256 move digests', () => {
    const expectedDigests: Record<string, { count: number; sha: string }> = {
      posStarting: {
        count: 20,
        sha: 'feb4c4c60c42f6d5a8e9bfd19ac4995cbe9433727a3953c7ea9a7b64d3f7ac32',
      },
      posMidgameCheck: {
        count: 7,
        sha: '04333d76b6396ae202c4aaaf24b52b56b021a90ea7f7936a6d10fa871083d84c',
      },
      posCastlingEnPassant: {
        count: 42,
        sha: '580ed2283c9a77a2e4a9ffb3bbdda6fba741685f1d45937b6140eeda0c7302ea',
      },
    };
    expect(tape.baselinePositions.length).toBe(3);
    for (const bp of tape.baselinePositions) {
      const moves = legalMoves(bp.pos);
      expect(moves).toStrictEqual(bp.legalMoves);
      assertMoveShapes(moves);
      expect(inCheck(bp.pos)).toBe(bp.inCheck);
      expect(bp.pos.enPassant).toBe(bp.enPassant);
      expect(outcome(bp.pos)).toBe(bp.outcome);
      const digest = shaMoves(moves);
      expect(digest).toBe(bp.movesSha256);
      expect(moves.length).toBe(expectedDigests[bp.name].count);
      expect(digest).toBe(expectedDigests[bp.name].sha);
    }
    const cepMoves = legalMoves(tape.baselinePositions[2].pos).map((m) => `${squareName(m.from)}->${squareName(m.to)}`);
    expect(cepMoves).toContain('e1->g1');
    expect(cepMoves).toContain('e1->c1');
    expect(cepMoves).toContain('e5->f6');
  });

  test('replays all 8 seeded random games (912 plies, incl. castling, EP, promo, checkmate) with 100% parity', () => {
    expect(tape.summary.seeds).toEqual([1, 2, 3, 4, 5, 6, 15, 25]);
    expect(tape.summary.castlings).toBeGreaterThan(0);
    expect(tape.summary.enPassants).toBeGreaterThan(0);
    expect(tape.summary.promotions).toBeGreaterThan(0);
    expect(tape.summary.checks).toBeGreaterThan(0);
    expect(tape.summary.checkmates).toBeGreaterThan(0);

    let replayed = 0;
    for (const game of tape.seededGames) {
      let pos = initialPosition();
      let doc = makeDocFromPos(pos, 0, new FakeTimestamp(game.seed));
      for (const p of game.plies) {
        const beforeSnap = pos.board.slice();
        const legal = legalMoves(pos);
        expect(legal).toStrictEqual(p.legalMoves);
        assertMoveShapes(legal);
        expect(isLegal(pos, p.move)).toBe(true);

        const after = applyMove(pos, p.move);
        expect(pos.board).toEqual(beforeSnap);
        expect(after).toStrictEqual(p.after);
        expect(inCheck(after)).toBe(p.inCheckAfter);
        expect(outcome(after)).toBe(p.outcomeAfter);
        expect(fromMap(toMap(after.board))).toEqual(after.board);

        const upd = moveUpdate(doc, p.move);
        expect({
          castling: upd.castling,
          enPassant: upd.enPassant,
          lastMove: upd.lastMove,
          currentTurn: upd.currentTurn,
          moveCount: upd.moveCount,
          status: upd.status,
          winner: upd.winner,
        }).toStrictEqual(p.updateMeta);
        expect(upd.board).toStrictEqual(toMap(after.board));
        expect(Object.keys(upd.board)).toEqual(tape.initialBoardKeyOrder);
        expect(upd.prevBoard).toStrictEqual(doc.board);
        expect(upd.prevCastling).toBe(doc.castling);
        expect(upd.prevEnPassant).toBe(doc.enPassant);

        const nextDoc: ChessDoc = { ...doc, ...upd };
        expect(verifyMove(nextDoc)).toBe(p.verifyMove);

        pos = after;
        doc = nextDoc;
        replayed++;
      }
    }
    expect(replayed).toBe(tape.summary.totalPlies);
  }, 60_000);

  test('matches targeted piece movement, direct attacked() grid, check/pins, and king safety', () => {
    for (const c of tape.targeted.pieceMovementCases) assertRecordedPos(c);
    for (const c of tape.targeted.attackedCases) {
      expect(attacked(c.board, c.sq, c.by)).toBe(c.expected);
    }
    for (const c of tape.targeted.checkAndPinCases) assertRecordedPos(c);
  });

  test('matches targeted castling, en passant, and promotion rules', () => {
    for (const c of tape.targeted.castlingCases) assertRecordedPos(c);
    for (const c of tape.targeted.castlingApplyCases) {
      expect(applyMove(c.pos, c.move)).toStrictEqual(c.after);
      expect(moveUpdate(makeDocFromPos(c.pos, 10), c.move)).toStrictEqual(c.update);
    }
    for (const c of tape.targeted.epCases) assertRecordedPos(c);
    for (const c of tape.targeted.epApplyCases) {
      expect(applyMove(c.pos, c.move)).toStrictEqual(c.after);
      expect(moveUpdate(makeDocFromPos(c.pos, 6), c.move)).toStrictEqual(c.update);
    }
    for (const c of tape.targeted.promotionCases) assertRecordedPos(c);
    for (const c of tape.targeted.promotionMoveChecks) {
      expect(isLegal(c.pos, c.move)).toBe(c.legal);
      expect(applyMove(c.pos, c.move)).toStrictEqual(c.after);
      const mc = c.label === 'white-mate-promo-q' ? 40 : 30;
      expect(moveUpdate(makeDocFromPos(c.pos, mc), c.move)).toStrictEqual(c.update);
    }
    for (const c of tape.targeted.promoRejectChecks) {
      expect(isLegal(c.pos, c.move)).toBe(c.expected);
    }
  });

  test('matches checkmates, stalemates, and explicit 66e14d4 non-draw parity', () => {
    for (const c of tape.targeted.terminalCases) assertRecordedPos(c);
    for (const c of tape.targeted.terminalUpdates) {
      expect(moveUpdate(c.doc, c.move)).toStrictEqual(c.update);
    }
    for (const c of tape.targeted.nonDrawCases) {
      assertRecordedPos(c);
      expect(outcome(c.pos)).toBe('playing');
    }

    let shufflePos = initialPosition();
    for (let i = 0; i < tape.targeted.knightShuffle100.plies; i++) {
      const [f, t] = tape.targeted.knightShuffle100.cycle[i % 4];
      shufflePos = applyMove(shufflePos, { from: squareOf(f), to: squareOf(t) });
    }
    expect(shufflePos).toStrictEqual(tape.targeted.knightShuffle100.finalPos);
    expect(outcome(shufflePos)).toBe('playing');
    expect(outcome(shufflePos)).toBe(tape.targeted.knightShuffle100.finalOutcome);
  });

  test('matches logic.ts verifyMove matrix, partial board update, and boundary safety cases', () => {
    const partial = tape.targeted.partialBoardMoveUpdate;
    expect(moveUpdate(partial.doc, partial.move)).toStrictEqual(partial.expected);

    for (const vc of tape.targeted.verifyMoveCases) {
      expect(verifyMove(vc.doc)).toBe(vc.expected);
      // Also confirm non-plain createdAt doesn't affect any verifyMove verdict.
      expect(verifyMove({ ...vc.doc, createdAt: new FakeTimestamp(123) })).toBe(vc.expected);
    }

    const { outOfTurnApply, sameSqApply, isLegalCases } = tape.targeted.boundary;
    const ootSnap = outOfTurnApply.pos.board.slice();
    expect(applyMove(outOfTurnApply.pos, outOfTurnApply.move)).toStrictEqual(outOfTurnApply.expected);
    expect(outOfTurnApply.pos.board).toEqual(ootSnap);
    expect(applyMove(sameSqApply.pos, sameSqApply.move)).toStrictEqual(sameSqApply.expected);

    const withUndefPromo = applyMove(initialPosition(), { from: 52, to: 36, promotion: undefined });
    expect(withUndefPromo).toStrictEqual(applyMove(initialPosition(), { from: 52, to: 36 }));

    for (const c of isLegalCases) {
      expect(isLegal(c.pos, c.move)).toBe(c.expected);
    }
  });

  test('handles Petrovic 218-move stress position cleanly under expressionLimit (0 ResourceLimitError)', () => {
    const p = tape.targeted.petrovic218;
    const moves = legalMoves(p.pos);
    expect(moves.length).toBe(218);
    expect(moves).toStrictEqual(p.legalMoves);
    assertMoveShapes(moves);
    expect(shaMoves(moves)).toBe(p.movesSha256);
    expect(inCheck(p.pos)).toBe(p.inCheck);
    expect(outcome(p.pos)).toBe(p.outcome);
  });
});

describe('chess compiled server transition .judge() and function helper checks', () => {
  test('chessCreateState accepts valid create with and without optional rematchOf and rejects forgeries', () => {
    expect(judgeCreate({ before: null, after: makeBaseCreateDoc() })).toEqual({ ok: true });
    expect(judgeCreate({ before: null, after: makeBaseCreateDoc({ rematchOf: 'prev-match-1' }) })).toEqual({
      ok: true,
    });

    expect(judgeCreate({ before: null, after: makeBaseCreateDoc({ clock: 300 }) }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeBaseCreateDoc({ currentTurn: 'guest' }) }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeBaseCreateDoc({ winner: 'host' }) }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeBaseCreateDoc({ moveCount: 1 }) }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeBaseCreateDoc({ castling: 'KQ' }) }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeBaseCreateDoc({ prevCastling: 'KQ' }) }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeBaseCreateDoc({ enPassant: 'e3' }) }).ok).toBe(false);
    expect(judgeCreate({ before: null, after: makeBaseCreateDoc({ prevEnPassant: 'e3' }) }).ok).toBe(false);
    expect(
      judgeCreate({
        before: null,
        after: makeBaseCreateDoc({ lastMove: { from: 'e2', to: 'e4', promotion: '', extra: [] } }),
      }).ok,
    ).toBe(false);

    const startBoard = initialFields().board;
    expect(
      judgeCreate({
        before: null,
        after: makeBaseCreateDoc({ board: { ...startBoard, d4: 'wq' }, prevBoard: { ...startBoard, d4: 'wq' } }),
      }).ok,
    ).toBe(false);
    expect(
      judgeCreate({
        before: null,
        after: makeBaseCreateDoc({ prevBoard: { ...startBoard, e2: '', e4: 'wp' } }),
      }).ok,
    ).toBe(false);
    const missingSq = { ...startBoard };
    delete missingSq.h1;
    expect(judgeCreate({ before: null, after: makeBaseCreateDoc({ board: missingSq, prevBoard: missingSq }) }).ok).toBe(
      false,
    );
  });

  test('chessMoveCore accepts real moves (incl. castling, EP, promo, checkmate) and rejects forged writes', () => {
    // Replay seeded game 2 (contains castling, promotion, checks) + seed 25 (contains checkmate) + EP case.
    for (const seed of [2, 6, 25]) {
      const game = tape.seededGames.find((g) => g.seed === seed)!;
      let doc = makeDocFromPos(initialPosition(), 0);
      for (const p of game.plies) {
        const upd = moveUpdate(doc, p.move);
        const nextDoc = { ...doc, ...upd };
        const uid = p.seat === 'host' ? 'host-uid' : 'guest-uid';
        expect(
          judgeMove({ before: doc, after: nextDoc, input: { auth: { uid }, uid } }),
        ).toEqual({ ok: true });
        doc = nextDoc;
      }
    }

    // Targeted forged chessMoveCore cases from starting position playing e2->e4.
    const beforeDoc = makeDocFromPos(initialPosition(), 0);
    const upd = moveUpdate(beforeDoc, { from: squareOf('e2'), to: squareOf('e4') });
    const afterDoc = { ...beforeDoc, ...upd };
    const hostInput = { auth: { uid: 'host-uid' }, uid: 'host-uid' };

    expect(judgeMove({ before: beforeDoc, after: afterDoc, input: hostInput })).toEqual({ ok: true });
    expect(judgeMove({ before: beforeDoc, after: afterDoc, input: { auth: null, uid: null } }).ok).toBe(false);
    expect(judgeMove({ before: { ...beforeDoc, status: 'waiting' }, after: afterDoc, input: hostInput }).ok).toBe(false);
    expect(
      judgeMove({ before: beforeDoc, after: afterDoc, input: { auth: { uid: 'guest-uid' }, uid: 'guest-uid' } }).ok,
    ).toBe(false);
    expect(judgeMove({ before: beforeDoc, after: { ...afterDoc, currentTurn: 'host' }, input: hostInput }).ok).toBe(
      false,
    );
    expect(judgeMove({ before: beforeDoc, after: { ...afterDoc, moveCount: 2 }, input: hostInput }).ok).toBe(false);
    expect(
      judgeMove({
        before: beforeDoc,
        after: { ...afterDoc, lastMove: { ...afterDoc.lastMove, note: '!' } },
        input: hostInput,
      }).ok,
    ).toBe(false);
    expect(
      judgeMove({
        before: beforeDoc,
        after: { ...afterDoc, lastMove: { from: 'e2', to: 'e2', promotion: '', extra: [] } },
        input: hostInput,
      }).ok,
    ).toBe(false);
    // List nested-path lookup attempt in map.get() rejected by `is string` guard.
    expect(
      judgeMove({
        before: beforeDoc,
        after: { ...afterDoc, lastMove: { from: ['e2'], to: 'e4', promotion: '', extra: [] } },
        input: hostInput,
      }).ok,
    ).toBe(false);
    // Missing `from` and missing `to` keys must not alias sentinels ('!b' vs '!a').
    expect(
      judgeMove({
        before: beforeDoc,
        after: {
          ...afterDoc,
          board: beforeDoc.board,
          lastMove: { from: 'x9', to: 'y9', promotion: '', extra: [] },
        },
        input: hostInput,
      }).ok,
    ).toBe(false);
    expect(
      judgeMove({
        before: beforeDoc,
        after: { ...afterDoc, board: { ...afterDoc.board, e2: 'wp' } },
        input: hostInput,
      }).ok,
    ).toBe(false);
    expect(
      judgeMove({
        before: beforeDoc,
        after: { ...afterDoc, board: { ...afterDoc.board, e4: 'wq' } },
        input: hostInput,
      }).ok,
    ).toBe(false);
    expect(
      judgeMove({
        before: beforeDoc,
        after: { ...afterDoc, board: { ...afterDoc.board, z9: 'wq' } },
        input: hostInput,
      }).ok,
    ).toBe(false);
    expect(
      judgeMove({
        before: beforeDoc,
        after: { ...afterDoc, board: { ...afterDoc.board, e7: '' } },
        input: hostInput,
      }).ok,
    ).toBe(false);
    expect(
      judgeMove({ before: beforeDoc, after: { ...afterDoc, prevBoard: afterDoc.board }, input: hostInput }).ok,
    ).toBe(false);
    expect(judgeMove({ before: beforeDoc, after: { ...afterDoc, prevCastling: '' }, input: hostInput }).ok).toBe(false);
    expect(judgeMove({ before: beforeDoc, after: { ...afterDoc, prevEnPassant: 'e3' }, input: hostInput }).ok).toBe(
      false,
    );
    expect(judgeMove({ before: beforeDoc, after: { ...afterDoc, winner: 'host' }, input: hostInput }).ok).toBe(false);
    expect(
      judgeMove({
        before: beforeDoc,
        after: { ...afterDoc, status: 'won', winner: 'guest' },
        input: hostInput,
      }).ok,
    ).toBe(false);
  });

  test('pure function helpers handle valid moves and OOB/1-char/non-string edge cases', () => {
    // chessMovePieceValid(piece, target, color, to, promo)
    expect(chessMovePieceValid('wp', '', 'w', 'e4', '')).toBe(true);
    expect(chessMovePieceValid('wn', 'bp', 'w', 'c6', '')).toBe(true);
    expect(chessMovePieceValid('wp', 'br', 'w', 'a8', 'q')).toBe(true);
    expect(chessMovePieceValid('bp', '', 'b', 'd1', 'n')).toBe(true);
    // Reject wrong color, empty, 1-char, non-string, king capture, invalid promotion
    expect(chessMovePieceValid('bp', '', 'w', 'e5', '')).toBe(false);
    expect(chessMovePieceValid('', '', 'w', 'e4', '')).toBe(false);
    expect(chessMovePieceValid(null, '', 'w', 'e4', '')).toBe(false);
    expect(chessMovePieceValid(42, '', 'w', 'e4', '')).toBe(false);
    expect(chessMovePieceValid('wp', 'wp', 'w', 'e3', '')).toBe(false);
    expect(chessMovePieceValid('wp', 'bk', 'w', 'e8', '')).toBe(false);
    expect(chessMovePieceValid('bp', 'wk', 'b', 'e1', '')).toBe(false);
    expect(chessMovePieceValid('wp', 'b', 'w', 'e4', '')).toBe(false);
    expect(chessMovePieceValid('wp', 'x', 'w', 'e4', '')).toBe(false);
    expect(chessMovePieceValid('wp', 123, 'w', 'e4', '')).toBe(false);
    expect(chessMovePieceValid('wr', '', 'w', 'a8', 'q')).toBe(false);
    expect(chessMovePieceValid('wp', '', 'w', 'b8', 'k')).toBe(false);
    expect(chessMovePieceValid('wp', '', 'w', 'b8', 'p')).toBe(false);
    expect(chessMovePieceValid('wp', '', 'w', 'b7', 'q')).toBe(false);
    expect(chessMovePieceValid('wp', '', 'w', 'b', 'q')).toBe(false);
    expect(chessMovePieceValid('wp', '', 'w', '', 'q')).toBe(false);
    expect(chessMovePieceValid('wp', '', 'w', 88, 'q')).toBe(false);
    expect(chessMovePieceValid('bp', '', 'b', 'b8', 'q')).toBe(false);

    // chessCastleSquares(piece, color, from, to, extra)
    expect(chessCastleSquares('wk', 'w', 'e1', 'g1', ['f1', 'h1'])).toBe(true);
    expect(chessCastleSquares('wk', 'w', 'e1', 'c1', ['a1', 'd1'])).toBe(true);
    expect(chessCastleSquares('bk', 'b', 'e8', 'g8', ['f8', 'h8'])).toBe(true);
    expect(chessCastleSquares('bk', 'b', 'e8', 'c8', ['a8', 'd8'])).toBe(true);
    expect(chessCastleSquares('wn', 'w', 'e1', 'g1', ['f1', 'h1'])).toBe(false);
    expect(chessCastleSquares('wk', 'w', 'h1', 'g1', ['f1', 'h1'])).toBe(false);
    expect(chessCastleSquares('wk', 'w', 'e1', 'g1', ['h1', 'f1'])).toBe(false);
    expect(chessCastleSquares('wk', 'w', 'e8', 'g8', ['f8', 'h8'])).toBe(false);
    expect(chessCastleSquares('wk', 'w', 'e1', 'c1', ['a1', 'd5'])).toBe(false);

    // chessEnPassantSquares(piece, color, from, to, extra, enPassant)
    expect(chessEnPassantSquares('wp', 'w', 'e5', 'd6', ['d5'], 'd6')).toBe(true);
    expect(chessEnPassantSquares('wp', 'w', 'e5', 'f6', ['f5'], 'f6')).toBe(true);
    expect(chessEnPassantSquares('bp', 'b', 'd4', 'e3', ['e4'], 'e3')).toBe(true);
    expect(chessEnPassantSquares('bp', 'b', 'd4', 'c3', ['c4'], 'c3')).toBe(true);
    expect(chessEnPassantSquares('wq', 'w', 'e5', 'd6', ['d5'], 'd6')).toBe(false);
    expect(chessEnPassantSquares('wp', 'w', 'e5', 'd6', ['d5'], '')).toBe(false);
    expect(chessEnPassantSquares('wp', 'w', 'e5', '', [''], '')).toBe(false);
    expect(chessEnPassantSquares('wp', 'w', 'e', 'd6', ['d'], 'd6')).toBe(false);
    expect(chessEnPassantSquares('wp', 'w', '', 'd6', ['d'], 'd6')).toBe(false);
    expect(chessEnPassantSquares('wp', 'w', 12, 'd6', ['d5'], 'd6')).toBe(false);
    expect(chessEnPassantSquares('wp', 'w', 'e5', 12, ['d5'], 12)).toBe(false);
    expect(chessEnPassantSquares('wp', 'w', 'e5', 'd6', ['a6'], 'd6')).toBe(false);
  });
});

describe('chess lowering-report.json telemetry', () => {
  test('confirms 26/26 Firestore requirements, 3/3 functions, 0 residuals, and canonical _S0 shapes', () => {
    expect(report.schemaVersion).toBe(1);
    expect(report.game).toBe('chess');
    expect(report.sharedRuntimeImport).toBe('@games/turn-net/policy-runtime');
    expect(report.totals.entries).toBe(6);
    expect(report.totals.jsModules).toBe(6);
    expect(report.totals.shapeConstructors).toBe(2);
    expect(report.totals.staticShapeAllocs).toBe(2);
    expect(report.totals.dynamicRecordFallbacks).toBe(0);
    expect(report.totals.requirements.firestore).toEqual({
      total: 26,
      lowered: 26,
      residual: 0,
      incompleteDerive: 0,
    });
    expect(report.totals.functionLowerings.firestore).toEqual({
      total: 3,
      lowered: 3,
      residual: 0,
    });

    for (const entry of report.entries) {
      if (entry.js) {
        expect(entry.js.runtimeImport).toBe('@games/turn-net/policy-runtime');
        expect(entry.js.shapes.dynamicRecordFallbacks).toBe(0);
      }
    }

    const byId = Object.fromEntries(report.entries.map((e) => [e.id, e]));
    expect(byId['chess-logic']?.js?.exports.length).toBe(16);
    expect(byId['chess-logic']?.js?.shapes.shapeConstructors).toBe(1);
    expect(byId['chess-logic']?.js?.shapes.staticShapeAllocs).toBe(1);
    expect(byId['chess-create']?.js?.shapes.shapeConstructors).toBe(1);
    expect(byId['chess-create']?.js?.shapes.staticShapeAllocs).toBe(1);

    for (const fnId of ['chess-move-piece-valid', 'chess-castle-squares', 'chess-en-passant-squares']) {
      expect(byId[fnId]?.lowerings[0]?.lowerable).toBe(true);
      expect(byId[fnId]?.lowerings[0]?.emitted).toBe(true);
    }
    expect(byId['chess-create']?.lowerings[0]?.total).toBe(11);
    expect(byId['chess-create']?.lowerings[0]?.lowered).toBe(11);
    expect(byId['chess-create']?.lowerings[0]?.residual).toBe(0);
    expect(byId['chess-move']?.lowerings[0]?.total).toBe(15);
    expect(byId['chess-move']?.lowerings[0]?.lowered).toBe(15);
    expect(byId['chess-move']?.lowerings[0]?.residual).toBe(0);
  });
});
