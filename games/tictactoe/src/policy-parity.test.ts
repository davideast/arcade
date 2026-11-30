import { describe, expect, test } from 'bun:test';
import { otherSeat, type Outcome, type Seat } from '@games/turn-net/types';
import {
  CELL_NAMES,
  LINES,
  SIZE,
  cellName,
  logic,
  ticTacToe,
  type Board,
} from './logic.ts';
import { judge as judgeCreate } from './tictactoe-create.generated.mjs';
import { judge as judgeDraw } from './tictactoe-draw.generated.mjs';
import { ticTacToeHasLine } from './tictactoe-has-line.generated.mjs';
import { judge as judgeMove } from './tictactoe-move.generated.mjs';

interface GoldenTransition {
  game: number;
  ply: number;
  seat: Seat;
  before: Board;
  legalMoves: number[];
  move: number;
  after: Board;
  outcome: Outcome;
  fields: { board: Record<string, string>; lastMove: string };
  fieldKeyOrder: string[];
  roundTrip: Board;
}

interface GoldenTape {
  schemaVersion: number;
  sourceCommit: string;
  seed: number;
  constants: {
    SIZE: number;
    LINES: Array<[number, number, number]>;
    CELL_NAMES: string[];
    id: string;
    title: string;
  };
  cellNameChecks: Array<{ index: number; expected: string }>;
  initial: Board;
  initialFields: { board: Record<string, string>; lastMove: string };
  initialFieldKeyOrder: string[];
  initialRoundTrip: Board;
  missingKeyCases: Array<{ input: Record<string, unknown>; expected: Board }>;
  summary: {
    games: number;
    totalTransitions: number;
    hostWins: number;
    guestWins: number;
    draws: number;
  };
  transitions: GoldenTransition[];
  targeted: {
    allLineWins: Array<{
      lineIndex: number;
      line: number[];
      seat: Seat;
      board: Board;
      boardMap: Record<string, string>;
      outcome: Outcome;
    }>;
    move9Win: { board: Board; boardMap: Record<string, string>; outcome: Outcome };
    dualLineCases: Array<{ name: string; board: Board; outcome: Outcome }>;
    draw: {
      board: Board;
      boardMap: Record<string, string>;
      outcome: Outcome;
      hasWinnerKey: boolean;
    };
    errorCases: Array<{
      label: string;
      move: number;
      seat: Seat;
      board: Board;
      errorName: string;
      errorMessage: string;
      boardUnchanged: boolean;
    }>;
  };
}

interface LoweringReport {
  schemaVersion: number;
  game: string;
  sharedRuntimeImport: string;
  totals: {
    entries: number;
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
    kind: string;
    js: { runtimeImport: string | null } | null;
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

const tape = (await Bun.file(new URL('./tictactoe-golden-tape.json', import.meta.url)).json()) as GoldenTape;
const report = (await Bun.file(new URL('../out/lowering-report.json', import.meta.url)).json()) as LoweringReport;

function makeBaseCreateDoc(extra: Record<string, unknown> = {}): Record<string, unknown> {
  const fields = ticTacToe.toFields(logic.initial(), null);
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

describe('tic-tac-toe policy parity against pre-rewrite golden tape', () => {
  test('matches exported constants, definition metadata, and cellName edge cases', () => {
    expect(SIZE).toBe(tape.constants.SIZE);
    expect(LINES).toEqual(tape.constants.LINES);
    for (const line of LINES) {
      for (const idx of line) expect(typeof idx).toBe('number');
    }
    expect(CELL_NAMES).toEqual(tape.constants.CELL_NAMES);
    expect(ticTacToe.id).toBe(tape.constants.id);
    expect(ticTacToe.title).toBe(tape.constants.title);

    for (const c of tape.cellNameChecks) {
      expect(cellName(c.index)).toBe(c.expected);
    }
    expect(cellName(1.5)).toBe('c1.5r0');
  });

  test('matches initial board, field key order, Object.prototype, and missing-key fromFields', () => {
    const init = logic.initial();
    expect(init).toEqual(tape.initial);

    const fields = ticTacToe.toFields(init, null) as { board: Record<string, string>; lastMove: string };
    expect(fields).toStrictEqual(tape.initialFields);
    expect(Object.getPrototypeOf(fields)).toBe(Object.prototype);
    expect(Object.getPrototypeOf(fields.board)).toBe(Object.prototype);
    expect(Object.keys(fields.board)).toEqual(tape.initialFieldKeyOrder);
    expect(ticTacToe.fromFields(fields)).toEqual(tape.initialRoundTrip);

    for (const mc of tape.missingKeyCases) {
      expect(ticTacToe.fromFields(mc.input)).toEqual(mc.expected);
    }
    expect(ticTacToe.fromFields({ board: { c0r0: 'host', c1r0: undefined, c2r0: null } })).toEqual([
      'host', '', '', '', '', '', '', '', '',
    ]);
  });

  test('replays all 60 seeded games (467 transitions) with 100% parity and JS number types', () => {
    expect(tape.summary.games).toBe(60);
    expect(tape.summary.totalTransitions).toBeGreaterThanOrEqual(450);
    expect(tape.summary.hostWins).toBeGreaterThan(0);
    expect(tape.summary.guestWins).toBeGreaterThan(0);
    expect(tape.summary.draws).toBeGreaterThan(0);
    expect(tape.transitions.length).toBe(tape.summary.totalTransitions);

    for (const tr of tape.transitions) {
      const beforeSnapshot = tr.before.slice();
      const legal = logic.legalMoves(beforeSnapshot, tr.seat);
      expect(legal).toEqual(tr.legalMoves);
      for (const m of legal) {
        expect(typeof m).toBe('number');
      }

      const after = logic.apply(beforeSnapshot, tr.move, tr.seat);
      expect(beforeSnapshot).toEqual(tr.before);
      expect(after).toEqual(tr.after);

      const out = logic.outcome(after);
      expect(out).toStrictEqual(tr.outcome);
      if (out.status !== 'won') {
        expect('winner' in out).toBe(false);
      }

      const fields = ticTacToe.toFields(after, tr.move) as {
        board: Record<string, string>;
        lastMove: string;
      };
      expect(fields).toStrictEqual(tr.fields);
      expect(Object.keys(fields.board)).toEqual(tr.fieldKeyOrder);
      expect(ticTacToe.fromFields(fields)).toEqual(tr.roundTrip);
    }
  });

  test('matches all 16 winning lines, move-9 full-board win, dual-line precedence, and draw', () => {
    expect(tape.targeted.allLineWins.length).toBe(16);
    for (const lw of tape.targeted.allLineWins) {
      expect(logic.outcome(lw.board)).toStrictEqual(lw.outcome);
      expect(ticTacToeHasLine(lw.boardMap, lw.seat)).toBe(true);
      expect(ticTacToeHasLine(lw.boardMap, otherSeat(lw.seat))).toBe(false);
    }

    const m9 = tape.targeted.move9Win;
    expect(logic.outcome(m9.board)).toStrictEqual(m9.outcome);
    expect(ticTacToeHasLine(m9.boardMap, 'host')).toBe(true);
    expect(ticTacToeHasLine(m9.boardMap, 'guest')).toBe(false);

    for (const dc of tape.targeted.dualLineCases) {
      expect(logic.outcome(dc.board)).toStrictEqual(dc.outcome);
    }

    const drawOut = logic.outcome(tape.targeted.draw.board);
    expect(drawOut).toStrictEqual(tape.targeted.draw.outcome);
    expect('winner' in drawOut).toBe(false);
    expect(tape.targeted.draw.hasWinnerKey).toBe(false);
    expect(ticTacToeHasLine(tape.targeted.draw.boardMap, 'host')).toBe(false);
    expect(ticTacToeHasLine(tape.targeted.draw.boardMap, 'guest')).toBe(false);
  });

  test('throws exact Error messages on taken/OOB/non-integer cells without mutating board', () => {
    for (const ec of tape.targeted.errorCases) {
      const boardCopy = ec.board.slice();
      let caught: unknown;
      try {
        logic.apply(boardCopy, ec.move, ec.seat);
      } catch (e) {
        caught = e;
      }
      expect(caught).toBeInstanceOf(Error);
      expect((caught as Error).name).toBe(ec.errorName);
      expect((caught as Error).message).toBe(ec.errorMessage);
      expect(boardCopy).toEqual(ec.board);
    }

    const fracBoard = logic.initial();
    expect(() => logic.apply(fracBoard, 1.5, 'host')).toThrow('Cell c1.5r0 is taken');
    expect(fracBoard).toEqual(tape.initial);
  });
});

describe('tic-tac-toe compiled transition .judge() checks', () => {
  test('ticTacToeCreateState accepts valid create with and without optional rematchOf and rejects forgeries', () => {
    expect(judgeCreate({ before: null, after: makeBaseCreateDoc() })).toEqual({ ok: true });
    expect(judgeCreate({ before: null, after: makeBaseCreateDoc({ rematchOf: 'prev-match-1' }) })).toEqual({
      ok: true,
    });

    const extraField = judgeCreate({ before: null, after: makeBaseCreateDoc({ score: 100 }) });
    expect(extraField.ok).toBe(false);

    const wrongTurn = judgeCreate({ before: null, after: makeBaseCreateDoc({ currentTurn: 'guest' }) });
    expect(wrongTurn.ok).toBe(false);

    const prefilledBoard = {
      ...(ticTacToe.toFields(logic.initial(), null).board as Record<string, string>),
      c0r0: 'host',
    };
    const prefilled = judgeCreate({ before: null, after: makeBaseCreateDoc({ board: prefilledBoard }) });
    expect(prefilled.ok).toBe(false);

    const missingCellBoard = { ...(ticTacToe.toFields(logic.initial(), null).board as Record<string, string>) };
    delete missingCellBoard.c2r2;
    const missingCell = judgeCreate({ before: null, after: makeBaseCreateDoc({ board: missingCellBoard }) });
    expect(missingCell.ok).toBe(false);

    const offGridBoard = { ...missingCellBoard, c9r9: '' };
    const offGrid = judgeCreate({ before: null, after: makeBaseCreateDoc({ board: offGridBoard }) });
    expect(offGrid.ok).toBe(false);
  });

  test('ticTacToeMoveCore and ticTacToeDrawCheck match real tape transitions and reject forged writes', () => {
    const uidOf = (seat: Seat) => (seat === 'host' ? 'host-uid' : 'guest-uid');

    for (const tr of tape.transitions) {
      const beforeFields = ticTacToe.toFields(tr.before, null);
      const beforeDoc = {
        host: 'host-uid',
        guest: 'guest-uid',
        currentTurn: tr.seat,
        status: 'playing',
        winner: '',
        moveCount: tr.ply,
        ...beforeFields,
      };
      const afterDoc = {
        host: 'host-uid',
        guest: 'guest-uid',
        currentTurn: otherSeat(tr.seat),
        status: tr.outcome.status,
        winner: tr.outcome.status === 'won' ? tr.outcome.winner : '',
        moveCount: tr.ply + 1,
        ...tr.fields,
      };
      const auth = { uid: uidOf(tr.seat) };
      expect(judgeMove({ before: beforeDoc, after: afterDoc, input: { auth, uid: auth.uid } })).toEqual({
        ok: true,
      });

      if (tr.outcome.status === 'draw') {
        expect(judgeDraw({ before: beforeDoc, after: afterDoc })).toEqual({ ok: true });
      }
    }

    // Targeted forged move cases on a mid-game position (ply 1, host marked c0r0, guest to play c1r1).
    const beforeBoard = (ticTacToe.toFields(logic.apply(logic.initial(), 0, 'host'), 0) as {
      board: Record<string, string>;
    }).board;
    const beforeDoc = {
      host: 'host-uid',
      guest: 'guest-uid',
      currentTurn: 'guest',
      status: 'playing',
      winner: '',
      moveCount: 1,
      board: beforeBoard,
      lastMove: 'c0r0',
    };
    const goodAfter = {
      ...beforeDoc,
      currentTurn: 'host',
      moveCount: 2,
      board: { ...beforeBoard, c1r1: 'guest' },
      lastMove: 'c1r1',
    };
    const guestInput = { auth: { uid: 'guest-uid' }, uid: 'guest-uid' };

    expect(judgeMove({ before: beforeDoc, after: goodAfter, input: guestInput })).toEqual({ ok: true });
    expect(judgeMove({ before: beforeDoc, after: goodAfter, input: { auth: null, uid: null } }).ok).toBe(false);
    expect(
      judgeMove({ before: beforeDoc, after: goodAfter, input: { auth: { uid: 'host-uid' }, uid: 'host-uid' } }).ok,
    ).toBe(false);
    expect(
      judgeMove({ before: beforeDoc, after: { ...goodAfter, currentTurn: 'nobody' }, input: guestInput }).ok,
    ).toBe(false);
    expect(
      judgeMove({ before: beforeDoc, after: { ...goodAfter, moveCount: 3 }, input: guestInput }).ok,
    ).toBe(false);
    expect(
      judgeMove({
        before: beforeDoc,
        after: { ...goodAfter, board: { ...beforeBoard, c0r0: 'guest' }, lastMove: 'c0r0' },
        input: guestInput,
      }).ok,
    ).toBe(false);
    expect(
      judgeMove({
        before: beforeDoc,
        after: { ...goodAfter, board: { ...beforeBoard, c1r1: 'host' }, lastMove: 'c1r1' },
        input: guestInput,
      }).ok,
    ).toBe(false);
    expect(
      judgeMove({
        before: beforeDoc,
        after: { ...goodAfter, board: { ...beforeBoard, c1r1: 'guest', c2r2: 'guest' }, lastMove: 'c1r1' },
        input: guestInput,
      }).ok,
    ).toBe(false);
    expect(
      judgeMove({
        before: beforeDoc,
        after: { ...goodAfter, board: { ...beforeBoard, c9r9: 'guest' }, lastMove: 'c9r9' },
        input: guestInput,
      }).ok,
    ).toBe(false);

    // Draw rejections: early draw and non-empty winner.
    expect(judgeDraw({ before: beforeDoc, after: { winner: '', moveCount: 8 } }).ok).toBe(false);
    expect(judgeDraw({ before: beforeDoc, after: { winner: 'host', moveCount: 9 } }).ok).toBe(false);
  });
});

describe('tic-tac-toe lowering-report.json telemetry', () => {
  test('confirms 100% Firestore lowering with zero residuals and shared runtime usage', () => {
    expect(report.schemaVersion).toBe(1);
    expect(report.game).toBe('tictactoe');
    expect(report.sharedRuntimeImport).toBe('@games/turn-net/policy-runtime');
    expect(report.totals.entries).toBe(5);
    expect(report.totals.jsModules).toBe(5);
    expect(report.totals.dynamicRecordFallbacks).toBe(0);
    expect(report.totals.requirements.firestore).toEqual({
      total: 18,
      lowered: 18,
      residual: 0,
      incompleteDerive: 0,
    });
    expect(report.totals.functionLowerings.firestore).toEqual({
      total: 1,
      lowered: 1,
      residual: 0,
    });

    for (const entry of report.entries) {
      if (entry.js) {
        expect(entry.js.runtimeImport).toBe('@games/turn-net/policy-runtime');
      }
    }

    const byId = Object.fromEntries(report.entries.map((e) => [e.id, e]));
    expect(byId['tictactoe-has-line']?.lowerings[0]?.lowerable).toBe(true);
    expect(byId['tictactoe-has-line']?.lowerings[0]?.emitted).toBe(true);
    expect(byId['tictactoe-create']?.lowerings[0]?.lowered).toBe(8);
    expect(byId['tictactoe-create']?.lowerings[0]?.residual).toBe(0);
    expect(byId['tictactoe-move']?.lowerings[0]?.lowered).toBe(8);
    expect(byId['tictactoe-move']?.lowerings[0]?.residual).toBe(0);
    expect(byId['tictactoe-draw']?.lowerings[0]?.lowered).toBe(2);
    expect(byId['tictactoe-draw']?.lowerings[0]?.residual).toBe(0);
  });
});
