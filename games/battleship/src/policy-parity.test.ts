/**
 * Battleship policy-rewrite parity, adversarial boundary, server transition
 * `.judge()`, sandbox cancel/rematch, and lowering-report telemetry checks.
 */
import { describe, expect, test } from 'bun:test';
import { initializeSandbox } from 'pyric/sandbox';
import { FieldValue, getFirestore } from 'pyric-admin/firestore';
import { mulberry32 } from '@games/harness';
import {
  COLLECTION,
  FLEET,
  FLEET_CELLS,
  SHIP_NAMES,
  SIZE,
  afterShot,
  boardDoc,
  canPlace,
  createdMatch,
  inBounds,
  joinOps,
  matchPath,
  randomFleet,
  readyOps,
  shipAt,
  shipCells,
  shotId,
  shotOps,
  validFleet,
  type BattleshipMatch,
  type BoardDoc,
  type Dir,
  type Placement,
  type WriteOp,
} from './logic.ts';
import { bsFleetValid } from './battleship-fleet-valid.generated.mjs';
import { judge as judgeCreate } from './battleship-create.generated.mjs';
import { judge as judgeJoin } from './battleship-join.generated.mjs';
import { judge as judgeCancel } from './battleship-cancel.generated.mjs';
import { judge as judgeReady } from './battleship-ready.generated.mjs';
import { judge as judgeBoardCreate } from './battleship-board-create.generated.mjs';
import { judge as judgeBoardRead } from './battleship-board-read.generated.mjs';
import { judge as judgeShotCreate } from './battleship-shot-create.generated.mjs';
import { judge as judgeShot } from './battleship-shot.generated.mjs';
import { judge as judgeShotRef } from './battleship-shot-ref.generated.mjs';

interface GoldenTape {
  schemaVersion: number;
  sourceCommit: string;
  summary: {
    hostWins: number;
    guestWins: number;
    fullMatches: number;
    totalShotTransitions: number;
  };
  constants: {
    COLLECTION: string;
    SIZE: number;
    FLEET: number[];
    FLEET_CELLS: number;
    SHIP_NAMES: string[];
    typeofSize: string;
    typeofFleetCells: string;
    typeofFleetItems: string[];
  };
  matchPathCases: Array<{ id: string; result: string }>;
  shipCellsCases: Array<{ length: number; placement: Placement; result: number[] }>;
  inBoundsCases: Array<{ length: number; placement: Placement; result: boolean }>;
  canPlaceCases: Array<{ label: string; placed: Placement[]; index: number; placement: Placement; result: boolean }>;
  fleetCases: Array<{
    label: string;
    placements: Placement[];
    boardDoc: BoardDoc;
    boardDocKeys: string[];
    validFleet: boolean;
  }>;
  randomFleetSeeds: Array<{
    seed: number;
    placements: Placement[];
    boardDoc: BoardDoc;
    validFleet: boolean;
    nextRandom: number;
  }>;
  shipAtCases: Array<{ label: string; board: BoardDoc; cells: number[]; results: number[] }>;
  shotIdCases: Array<{ seat: 'host' | 'guest'; cell: number; result: string }>;
  lifecycleCases: {
    createdMatchHost: { host: string; result: BattleshipMatch; keys: string[] };
    createdMatchEmpty: { host: string; result: BattleshipMatch; keys: string[] };
    joinOpsCase: { id: string; uid: string; result: WriteOp[]; opKeys: string[]; dataKeys: string[] };
    readyOpsCases: Array<{
      label: string;
      id: string;
      m: BattleshipMatch;
      seat: 'host' | 'guest';
      placements: Placement[];
      result: WriteOp[];
    }>;
    shotBoundaries: Array<{
      label: string;
      id: string;
      m: BattleshipMatch;
      cell: number;
      hit: boolean;
      afterShot: BattleshipMatch;
      afterKeys: string[];
      shotOps: WriteOp[];
    }>;
  };
  fullMatches: Array<{
    seed: number;
    id: string;
    hostUid: string;
    guestUid: string;
    firstReadySeat: 'host' | 'guest';
    createdMatch: BattleshipMatch;
    joinOps: WriteOp[];
    hostFleet: Placement[];
    guestFleet: Placement[];
    ready1: WriteOp[];
    ready2: WriteOp[];
    winner: 'host' | 'guest';
    totalShots: number;
    loserShipHits: number[];
    repeatShotSample: { m: BattleshipMatch; cell: number; hit: boolean; shotOps: WriteOp[] };
    transitions: Array<{
      seat: 'host' | 'guest';
      cell: number;
      hit: boolean;
      shipAt: number;
      sunkShip: boolean;
      shotId: string;
      shotOps: WriteOp[];
      afterShot: BattleshipMatch;
    }>;
  }>;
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
    requirements: {
      firestore: { total: number; lowered: number; residual: number; incompleteDerive: number };
      storage: { total: number; lowered: number; residual: number; incompleteDerive: number };
      rtdb: { total: number; lowered: number; residual: number; incompleteDerive: number };
    };
    functionLowerings: {
      firestore: { total: number; lowered: number; residual: number };
      rtdb: { total: number; lowered: number; residual: number };
    };
  };
  entries: Array<{
    id: string;
    kind: string;
    js?: {
      runtimeImport: string | null;
      shapes: { dynamicRecordFallbacks: number };
    };
  }>;
}

const tape = (await Bun.file(new URL('./battleship-golden-tape.json', import.meta.url)).json()) as GoldenTape;
const report = (await Bun.file(new URL('../out/lowering-report.json', import.meta.url)).json()) as LoweringReport;

class FakeTimestamp {
  constructor(private readonly ms: number) {}
  toMillis(): number {
    return this.ms;
  }
  toDate(): Date {
    return new Date(this.ms);
  }
}

class FakeFieldValue {
  readonly _methodName = 'serverTimestamp';
}

const VALID_HOST_FLEET: Placement[] = [
  { start: 0, dir: 'h' },
  { start: 10, dir: 'h' },
  { start: 20, dir: 'h' },
  { start: 30, dir: 'h' },
  { start: 40, dir: 'h' },
];

describe('Battleship golden-tape parity vs 66e14d4', () => {
  test('fixture metadata and all 5 exported constants match verbatim', () => {
    expect(tape.schemaVersion).toBe(1);
    expect(tape.sourceCommit).toBe('66e14d4');
    expect(tape.summary.hostWins).toBeGreaterThan(0);
    expect(tape.summary.guestWins).toBeGreaterThan(0);

    expect(COLLECTION as string).toBe(tape.constants.COLLECTION);
    expect(SIZE as number).toBe(tape.constants.SIZE);
    expect([...FLEET] as number[]).toEqual(tape.constants.FLEET);
    expect(Object.isFrozen(FLEET)).toBe(false);
    expect(FLEET_CELLS).toBe(tape.constants.FLEET_CELLS);
    expect(SHIP_NAMES).toEqual(tape.constants.SHIP_NAMES);
    expect(typeof SIZE as string).toBe(tape.constants.typeofSize);
    expect(typeof FLEET_CELLS as string).toBe(tape.constants.typeofFleetCells);
    expect(FLEET.map((n) => typeof n as string)).toEqual(tape.constants.typeofFleetItems);
  });

  test('matchPath, shipCells, inBounds, canPlace, and shotId replay 100%', () => {
    for (const c of tape.matchPathCases) {
      expect(matchPath(c.id)).toBe(c.result);
    }
    for (const c of tape.shipCellsCases) {
      const actual = shipCells(c.length, c.placement);
      expect(actual).toEqual(c.result);
      for (const n of actual) expect(typeof n).toBe('number');
    }
    for (const c of tape.inBoundsCases) {
      expect(inBounds(c.length, c.placement)).toBe(c.result);
    }
    for (const c of tape.canPlaceCases) {
      expect(canPlace(c.placed, c.index, c.placement)).toBe(c.result);
    }
    for (const c of tape.shotIdCases) {
      expect(shotId(c.seat, c.cell)).toBe(c.result);
    }
  });

  test('boardDoc, validFleet, randomFleet PRNG lockstep, and shipAt replay 100%', () => {
    for (const c of tape.fleetCases) {
      const doc = boardDoc(c.placements);
      expect(doc).toEqual(c.boardDoc);
      expect(Object.keys(doc)).toEqual(c.boardDocKeys);
      expect(Object.getPrototypeOf(doc)).toBe(Object.prototype);
      expect(validFleet(c.placements)).toBe(c.validFleet);
    }
    for (const s of tape.randomFleetSeeds) {
      const rng = mulberry32(s.seed);
      const placements = randomFleet(rng);
      const nextRandom = rng();
      expect(placements).toEqual(s.placements);
      expect(boardDoc(placements)).toEqual(s.boardDoc);
      expect(validFleet(placements)).toBe(s.validFleet);
      expect(Object.is(nextRandom, s.nextRandom)).toBe(true);
    }
    for (const c of tape.shipAtCases) {
      expect(c.cells.map((cell) => shipAt(c.board, cell))).toEqual(c.results);
    }
  });

  test('lifecycle builders and all 16 full deterministic matches replay 100%', () => {
    const ch = createdMatch(tape.lifecycleCases.createdMatchHost.host);
    expect(ch).toEqual(tape.lifecycleCases.createdMatchHost.result);
    expect(Object.keys(ch)).toEqual(tape.lifecycleCases.createdMatchHost.keys);
    expect(Object.getPrototypeOf(ch)).toBe(Object.prototype);

    const ce = createdMatch(tape.lifecycleCases.createdMatchEmpty.host);
    expect(ce).toEqual(tape.lifecycleCases.createdMatchEmpty.result);
    expect(Object.keys(ce)).toEqual(tape.lifecycleCases.createdMatchEmpty.keys);

    const jo = joinOps(tape.lifecycleCases.joinOpsCase.id, tape.lifecycleCases.joinOpsCase.uid);
    expect(jo).toEqual(tape.lifecycleCases.joinOpsCase.result);
    expect(Object.keys(jo[0])).toEqual(tape.lifecycleCases.joinOpsCase.opKeys);
    expect(Object.keys(jo[0].data)).toEqual(tape.lifecycleCases.joinOpsCase.dataKeys);
    expect(Object.getPrototypeOf(jo[0])).toBe(Object.prototype);
    expect(Object.getPrototypeOf(jo[0].data)).toBe(Object.prototype);

    for (const c of tape.lifecycleCases.readyOpsCases) {
      const before = JSON.stringify(c.m);
      const ops = readyOps(c.id, c.m, c.seat, c.placements);
      expect(ops).toEqual(c.result);
      expect(JSON.stringify(c.m)).toBe(before);
      expect(Object.keys(ops[0])).toEqual(['type', 'path', 'data']);
      expect(Object.keys(ops[0].data)).toEqual(['starts', 'dirs', 'cells']);
      expect(Object.keys(ops[1].data)).toEqual([`${c.seat}Ready`, 'status']);
    }

    for (const c of tape.lifecycleCases.shotBoundaries) {
      const copy = structuredClone(c.m);
      const after = afterShot(copy, c.cell, c.hit);
      const ops = shotOps(c.id, copy, c.cell, c.hit);
      expect(after).toEqual(c.afterShot);
      expect(Object.keys(after)).toEqual(c.afterKeys);
      expect(ops).toEqual(c.shotOps);
      expect(copy).toEqual(c.m);
    }

    let replayedHostWins = 0;
    let replayedGuestWins = 0;
    let replayedShots = 0;
    for (const g of tape.fullMatches) {
      const rng = mulberry32(g.seed);
      const created = createdMatch(g.hostUid);
      expect(created).toEqual(g.createdMatch);
      expect(joinOps(g.id, g.guestUid)).toEqual(g.joinOps);

      let m: BattleshipMatch = { ...created, guest: g.guestUid, status: 'placing' };
      const hostFleet = randomFleet(rng);
      const guestFleet = randomFleet(rng);
      expect(hostFleet).toEqual(g.hostFleet);
      expect(guestFleet).toEqual(g.guestFleet);
      const boards = { host: boardDoc(hostFleet), guest: boardDoc(guestFleet) };

      const first = g.firstReadySeat;
      const second: 'host' | 'guest' = first === 'host' ? 'guest' : 'host';
      expect(readyOps(g.id, m, first, first === 'host' ? hostFleet : guestFleet)).toEqual(g.ready1);
      m = { ...m, [`${first}Ready`]: true };
      expect(readyOps(g.id, m, second, second === 'host' ? hostFleet : guestFleet)).toEqual(g.ready2);
      m = { ...m, [`${second}Ready`]: true, status: 'playing' };

      const shipHitCounts = { host: [0, 0, 0, 0, 0], guest: [0, 0, 0, 0, 0] };
      for (const step of g.transitions) {
        const other: 'host' | 'guest' = step.seat === 'host' ? 'guest' : 'host';
        const hitShip = shipAt(boards[other], step.cell);
        expect(hitShip).toBe(step.shipAt);
        if (hitShip >= 0) {
          shipHitCounts[other][hitShip]++;
          expect(shipHitCounts[other][hitShip] === FLEET[hitShip]).toBe(step.sunkShip);
        } else {
          expect(step.sunkShip).toBe(false);
        }
        expect(shotId(step.seat, step.cell)).toBe(step.shotId);
        const snap = JSON.stringify(m);
        expect(shotOps(g.id, m, step.cell, step.hit)).toEqual(step.shotOps);
        const next = afterShot(m, step.cell, step.hit);
        expect(next).toEqual(step.afterShot);
        expect(JSON.stringify(m)).toBe(snap);
        m = next;
        replayedShots++;
      }

      const repSnap = JSON.stringify(g.repeatShotSample.m);
      expect(shotOps(g.id, g.repeatShotSample.m, g.repeatShotSample.cell, g.repeatShotSample.hit)).toEqual(
        g.repeatShotSample.shotOps,
      );
      expect(JSON.stringify(g.repeatShotSample.m)).toBe(repSnap);

      const loser: 'host' | 'guest' = g.winner === 'host' ? 'guest' : 'host';
      expect(shipHitCounts[loser]).toEqual(g.loserShipHits);
      expect(m.winner).toBe(g.winner);
      if (m.winner === 'host') replayedHostWins++;
      else replayedGuestWins++;
    }
    expect(replayedHostWins).toBe(tape.summary.hostWins);
    expect(replayedGuestWins).toBe(tape.summary.guestWins);
    expect(replayedShots).toBe(tape.summary.totalShotTransitions);
  });
});

describe('Battleship adversarial runtime boundary parity', () => {
  test('isolates live Firestore docs (Timestamp/Date/FieldValue/rematchOf/undefined/forbidden keys/symbols/getters)', () => {
    const ts = new FakeTimestamp(1_700_000_000_000);
    const dt = new Date(0);
    const fv = new FakeFieldValue();
    const sym = Symbol('meta');
    let getterReads = 0;

    const attachDirtyProps = <T extends object>(base: T, throwOnGetter: boolean): T => {
      const obj = { ...base, createdAt: ts, dateField: dt, sentinel: fv, rematchOf: 'prev-match', extra: undefined } as Record<
        PropertyKey,
        unknown
      >;
      Object.defineProperty(obj, 'constructor', { value: 'spoof', enumerable: true, configurable: true });
      Object.defineProperty(obj, 'prototype', { value: 'proto-spoof', enumerable: true, configurable: true });
      Object.defineProperty(obj, '__proto__', { value: { polluted: true }, enumerable: true, configurable: true });
      obj[sym] = 'secret-symbol';
      Object.defineProperty(obj, 'lazyMeta', {
        enumerable: true,
        configurable: true,
        get() {
          getterReads++;
          if (throwOnGetter) throw new Error('unused getter should not be called');
          return 'computed';
        },
      });
      return obj as T;
    };

    const placingDirty = attachDirtyProps(
      { ...createdMatch('host-uid'), guest: 'guest-uid', status: 'placing' as const },
      true,
    );
    const dirtyFleet = VALID_HOST_FLEET.map((p) => attachDirtyProps(p, true));

    const rOps = readyOps('m-dirty', placingDirty, 'host', dirtyFleet);
    expect(rOps[0].path).toBe('battleship/m-dirty/boards/host-uid');
    expect(rOps[1].data).toEqual({ hostReady: true, status: 'placing' });
    expect(validFleet(dirtyFleet)).toBe(true);
    expect(canPlace(dirtyFleet.slice(0, 4), 4, dirtyFleet[4])).toBe(true);
    expect(inBounds(5, dirtyFleet[0])).toBe(true);
    expect(shipCells(5, dirtyFleet[0])).toEqual([0, 1, 2, 3, 4]);
    expect(Object.keys(boardDoc(dirtyFleet))).toEqual(['starts', 'dirs', 'cells']);

    const playingThrowing = attachDirtyProps(
      { ...createdMatch('host-uid'), guest: 'guest-uid', status: 'playing' as const, hostReady: true, guestReady: true },
      true,
    );
    const sOps = shotOps('m-dirty', playingThrowing, 7, true);
    expect(sOps[0]).toEqual({ type: 'set', path: 'battleship/m-dirty/shots/h07', data: { by: 'host-uid', cell: 7, hit: true } });
    expect(sOps[1].data).toEqual({
      hostHits: 1,
      currentTurn: 'guest',
      moveCount: 1,
      lastShot: 'h07',
      status: 'playing',
      winner: '',
    });
    expect(getterReads).toBe(0);

    const playingReadable = attachDirtyProps(
      { ...createdMatch('host-uid'), guest: 'guest-uid', status: 'playing' as const, hostReady: true, guestReady: true },
      false,
    );
    const next = afterShot(playingReadable, 7, true) as unknown as Record<PropertyKey, unknown>;
    expect(next.createdAt).toBe(ts);
    expect(next.dateField).toBe(dt);
    expect(next.sentinel).toBe(fv);
    expect(next.rematchOf).toBe('prev-match');
    expect('extra' in next).toBe(true);
    expect(next.extra).toBeUndefined();
    expect(Object.getOwnPropertyDescriptor(next, 'constructor')?.value).toBe('spoof');
    expect(Object.getOwnPropertyDescriptor(next, 'prototype')?.value).toBe('proto-spoof');
    expect(Object.getOwnPropertyDescriptor(next, '__proto__')?.value).toEqual({ polluted: true });
    expect(next[sym]).toBe('secret-symbol');
    expect(next.lazyMeta).toBe('computed');
    expect(Object.getPrototypeOf(next)).toBe(Object.prototype);

    const dirtyBoard = attachDirtyProps(boardDoc(VALID_HOST_FLEET), true);
    expect(shipAt(dirtyBoard, 41)).toBe(4);
    expect(shipAt(dirtyBoard, 99)).toBe(-1);
  });

  test('handles strings > 4096, lists > 4096, sparse arrays, and range > 256', () => {
    const id4085 = 'm'.repeat(4085);
    const id4086 = 'm'.repeat(4086);
    const id5000 = 'm'.repeat(5000);
    const uid5000 = 'u'.repeat(5000);

    expect(matchPath(id4085)).toBe(`battleship/${id4085}`);
    expect(matchPath(id4086)).toBe(`battleship/${id4086}`);
    expect(matchPath(id5000)).toBe(`battleship/${id5000}`);

    const cm4096 = createdMatch('u'.repeat(4096));
    const cm5000 = createdMatch(uid5000);
    expect(cm4096.host.length).toBe(4096);
    expect(cm5000.host).toBe(uid5000);
    expect(Object.keys(cm5000)).toEqual(Object.keys(createdMatch('h')));

    const joLong = joinOps(id5000, uid5000);
    expect(joLong[0].path).toBe(`battleship/${id5000}`);
    expect(joLong[0].data.guest).toBe(uid5000);

    const mLongReady: BattleshipMatch = {
      ...createdMatch('u'.repeat(2040)),
      guest: 'g',
      status: 'placing',
      guestReady: true,
    };
    const rLong = readyOps('m'.repeat(2040), mLongReady, 'host', VALID_HOST_FLEET);
    expect(rLong[0].path).toBe(`battleship/${'m'.repeat(2040)}/boards/${'u'.repeat(2040)}`);
    expect(rLong[1].data).toEqual({ hostReady: true, status: 'playing' });

    const mLongShot: BattleshipMatch = {
      ...createdMatch(uid5000),
      guest: 'g',
      status: 'playing',
      hostReady: true,
      guestReady: true,
    };
    expect(shotOps('m'.repeat(4060), { ...mLongShot, host: 'h' }, 7, false)[0].path).toBe(
      `battleship/${'m'.repeat(4060)}/shots/h07`,
    );
    const sLong = shotOps('m'.repeat(4075), mLongShot, 7, true);
    expect(sLong[0].path).toBe(`battleship/${'m'.repeat(4075)}/shots/h07`);
    expect(sLong[0].data.by).toBe(uid5000);

    const longDir = 'x'.repeat(5000) as Dir;
    expect(shipCells(3, { start: 0, dir: longDir })).toEqual([0, 10, 20]);
    expect(inBounds(3, { start: 0, dir: longDir })).toBe(true);
    expect(boardDoc([{ start: 0, dir: longDir }]).dirs[0]).toBe(longDir);

    expect(shipCells(256, { start: 0, dir: 'h' }).length).toBe(256);
    expect(shipCells(257, { start: 0, dir: 'h' }).length).toBe(257);
    expect(shipCells(5000, { start: 0, dir: 'h' }).length).toBe(5000);

    const fleet5000: Placement[] = Array.from({ length: 5000 }, (_, i) => ({
      start: i < 5 ? i * 10 : 90,
      dir: 'h' as const,
    }));
    expect(canPlace(fleet5000, 4, { start: 90, dir: 'h' })).toBe(true);
    expect(canPlace(fleet5000, 4, { start: 0, dir: 'h' })).toBe(false);
    expect(validFleet(fleet5000)).toBe(false);
    const bd5000 = boardDoc(fleet5000);
    expect(bd5000.starts.length).toBe(5000);
    expect(bd5000.dirs.length).toBe(5000);
    expect(bd5000.cells.length).toBe(17);
    expect(readyOps('m1', { ...createdMatch('h'), status: 'placing' }, 'host', fleet5000)[0].data.starts).toHaveLength(5000);

    // Sparse arrays
    const sparseCells: number[] = [];
    sparseCells[16] = 99;
    expect(shipAt({ starts: [], dirs: [], cells: sparseCells }, 99)).toBe(4);
    expect(shipAt({ starts: [], dirs: [], cells: sparseCells }, 0)).toBe(-1);

    const cells5000 = new Array<number>(5000).fill(50);
    cells5000[16] = 88;
    expect(shipAt({ starts: new Array<number>(5000).fill(0), dirs: new Array<Dir>(5000).fill('h'), cells: cells5000 }, 88)).toBe(4);

    const sparsePlaced: Placement[] = [];
    sparsePlaced[1] = { start: 10, dir: 'h' };
    expect(canPlace(sparsePlaced, 0, { start: 0, dir: 'h' })).toBe(true);
    expect(canPlace(sparsePlaced, 0, { start: 10, dir: 'h' })).toBe(false);
    const sparseBd = boardDoc(sparsePlaced);
    expect(sparseBd.starts.length).toBe(2);
    expect(0 in sparseBd.starts).toBe(false);
    expect(sparseBd.cells).toEqual([10, 11, 12, 13]);
  });

  test('preserves IEEE-754 edge cases (-0, NaN, Infinity, floats, BigInt safety) without bigint leaks', () => {
    expect(inBounds(5, { start: -0, dir: 'h' })).toBe(true);
    expect(canPlace([], -0, { start: -0, dir: 'h' })).toBe(true);
    expect(canPlace([{ start: 0, dir: 'h' }], -0, { start: -0, dir: 'h' })).toBe(false);
    expect(canPlace([{ start: -0, dir: 'h' }], 1, { start: 0, dir: 'v' })).toBe(false);

    const scNegZero = shipCells(5, { start: -0, dir: 'h' });
    expect(Object.is(scNegZero[0], 0)).toBe(true);

    const bdNegZero = boardDoc([{ start: -0, dir: 'h' }]);
    expect(Object.is(bdNegZero.starts[0], -0)).toBe(true);
    expect(Object.is(bdNegZero.cells[0], 0)).toBe(true);

    expect(shotId('host', -0)).toBe('h00');
    expect(shotId('guest', -0)).toBe('g00');
    expect(shotId('host', Number.NaN)).toBe('hNaN');
    expect(shotId('host', Number.POSITIVE_INFINITY)).toBe('hInfinity');
    expect(shotId('host', Number.NEGATIVE_INFINITY)).toBe('h-Infinity');
    expect(shotId('host', 1e-7)).toBe('h1e-7');
    expect(shotId('host', 9007199254740992)).toBe('h9007199254740992');
    expect(shotId('host', Number.MIN_SAFE_INTEGER)).toBe('h-9007199254740991');

    const playing: BattleshipMatch = { ...createdMatch('h'), guest: 'g', status: 'playing' };
    const negZeroOps = shotOps('m1', playing, -0, false);
    expect(negZeroOps[0].path).toBe('battleship/m1/shots/h00');
    expect(Object.is(negZeroOps[0].data.cell, -0)).toBe(true);

    expect(() => shipCells(Number.POSITIVE_INFINITY, { start: 0, dir: 'h' })).toThrow(RangeError);
    expect(shipCells(Number.NEGATIVE_INFINITY, { start: 0, dir: 'h' })).toEqual([]);
    expect(shipCells(Number.NaN, { start: 0, dir: 'h' })).toEqual([]);

    expect(inBounds(Number.NaN, { start: 0, dir: 'h' })).toBe(false);
    expect(inBounds(Number.POSITIVE_INFINITY, { start: 0, dir: 'h' })).toBe(false);
    expect(inBounds(Number.NEGATIVE_INFINITY, { start: 0, dir: 'h' })).toBe(true);
    expect(inBounds(5, { start: Number.NaN, dir: 'h' })).toBe(false);
    expect(inBounds(5, { start: Number.POSITIVE_INFINITY, dir: 'h' })).toBe(false);
    expect(inBounds(Number.MAX_SAFE_INTEGER, { start: 0, dir: 'v' })).toBe(false);
    expect(inBounds(Number.MIN_SAFE_INTEGER, { start: 0, dir: 'v' })).toBe(true);

    const maxCells = shipCells(3, { start: Number.MAX_SAFE_INTEGER, dir: 'h' });
    for (const c of maxCells) expect(typeof c).toBe('number');
    const maxBd = boardDoc([{ start: Number.MAX_SAFE_INTEGER, dir: 'h' }]);
    for (const c of [...maxBd.starts, ...maxBd.cells]) expect(typeof c).toBe('number');

    const maxMatch: BattleshipMatch = {
      ...playing,
      hostHits: Number.MAX_SAFE_INTEGER,
      moveCount: Number.MAX_SAFE_INTEGER,
    };
    const maxAfter = afterShot(maxMatch, 0, true);
    expect(typeof maxAfter.hostHits).toBe('number');
    expect(typeof maxAfter.moveCount).toBe('number');
    const maxShotOps = shotOps('m1', maxMatch, 0, true);
    expect(typeof maxShotOps[1].data.hostHits).toBe('number');
    expect(typeof maxShotOps[1].data.moveCount).toBe('number');

    // shipAt SameValueZero + BigInt non-aliasing
    const specialBoard: BoardDoc = {
      starts: [],
      dirs: [],
      cells: [0, Number.NaN, undefined as unknown as number, 5n as unknown as number, -0],
    };
    expect(shipAt(specialBoard, -0)).toBe(0);
    expect(shipAt(specialBoard, 0)).toBe(0);
    expect(shipAt(specialBoard, Number.NaN)).toBe(0);
    expect(shipAt(specialBoard, 5)).toBe(-1);
    expect(shipAt(specialBoard, 5n as unknown as number)).toBe(0);
    expect(shipAt({ starts: [], dirs: [], cells: [5] }, 5n as unknown as number)).toBe(-1);
    expect(shipAt(specialBoard, undefined as unknown as number)).toBe(0);
    expect(shipAt({ starts: [], dirs: [], cells: [-0] }, 0)).toBe(0);
  });

  test('preserves nullish TypeErrors, short-circuit parity, and non-numeric inBounds coercions', () => {
    expect(() => shipCells(5, null as never)).toThrow(TypeError);
    expect(() => inBounds(5, null as never)).toThrow(TypeError);
    expect(() => shipAt(null as never, 0)).toThrow(TypeError);
    expect(() => shipAt({ starts: [], dirs: [], cells: null as never }, 0)).toThrow(TypeError);
    expect(() => canPlace(null as never, 0, { start: 0, dir: 'h' })).toThrow(TypeError);
    expect(() => canPlace([...VALID_HOST_FLEET, null as never], 0, { start: 50, dir: 'h' })).toThrow(TypeError);
    expect(() => validFleet(null as never)).toThrow(TypeError);
    expect(() => boardDoc([null as never])).toThrow(TypeError);
    expect(() => readyOps('m1', null as never, 'host', [])).toThrow(TypeError);
    expect(() => afterShot(null as never, 0, false)).toThrow(TypeError);
    expect(() => shotOps('m1', null as never, 0, false)).toThrow(TypeError);

    expect(canPlace([null as never], 0, { start: -1, dir: 'h' })).toBe(false);
    expect(canPlace(null as never, 0, { start: -1, dir: 'h' })).toBe(false);
    expect(validFleet([{ start: -1, dir: 'h' }, null as never, null as never, null as never, null as never])).toBe(false);
    expect(() => validFleet([{ start: 0, dir: 'h' }, null as never, null as never, null as never, null as never])).toThrow(
      TypeError,
    );

    expect(inBounds(null as never, { start: 0, dir: 'h' })).toBe(true);
    expect(inBounds(undefined as never, { start: 0, dir: 'h' })).toBe(false);
    expect(inBounds(5, { start: '0' as never, dir: 'h' })).toBe(false);
  });
});

describe('Compiled server policy .judge() and bsFleetValid verification', () => {
  test('bsFleetValid accepts all valid tape fleets and rejects invalid geometries & directions', () => {
    for (const s of tape.randomFleetSeeds) {
      expect(bsFleetValid(s.boardDoc.starts, s.boardDoc.dirs, s.boardDoc.cells)).toBe(true);
    }
    const valid = boardDoc(VALID_HOST_FLEET);
    expect(bsFleetValid(valid.starts, valid.dirs, valid.cells)).toBe(true);

    // Row wrap
    expect(bsFleetValid([8, ...valid.starts.slice(1)], valid.dirs, [8, 9, 10, 11, 12, ...valid.cells.slice(5)])).toBe(false);
    // Vertical drop
    expect(
      bsFleetValid([80, ...valid.starts.slice(1)], ['v', ...valid.dirs.slice(1)], [80, 90, 100, 110, 120, ...valid.cells.slice(5)]),
    ).toBe(false);
    // Negative start
    expect(
      bsFleetValid([-20, ...valid.starts.slice(1)], ['v', ...valid.dirs.slice(1)], [-20, -10, 0, 10, 20, ...valid.cells.slice(5)]),
    ).toBe(false);
    // Past 99
    expect(bsFleetValid([105, ...valid.starts.slice(1)], valid.dirs, [105, 106, 107, 108, 109, ...valid.cells.slice(5)])).toBe(
      false,
    );
    // Fractional start
    expect(bsFleetValid([2.5, ...valid.starts.slice(1)], valid.dirs, [2.5, 3.5, 4.5, 5.5, 6.5, ...valid.cells.slice(5)])).toBe(
      false,
    );
    // Unknown direction (rules enforces `dir in ['h', 'v']`, unlike client `logic.ts`)
    expect(bsFleetValid(valid.starts, ['d', ...valid.dirs.slice(1)], [0, 10, 20, 30, 40, ...valid.cells.slice(5)])).toBe(false);
    expect(bsFleetValid(valid.starts, ['x', ...valid.dirs.slice(1)], [0, 10, 20, 30, 40, ...valid.cells.slice(5)])).toBe(false);
    // Mismatched decoy cell
    expect(bsFleetValid(valid.starts, valid.dirs, [...valid.cells.slice(0, 16), 99])).toBe(false);
  });

  test('create, join, cancel, ready transition judges accept valid transitions and reject forgeries', () => {
    const fresh = { ...createdMatch('host-uid'), createdAt: 100 };
    expect(judgeCreate({ before: {}, after: fresh, input: { auth: { uid: 'host-uid' }, uid: 'host-uid' } }).ok).toBe(true);
    expect(
      judgeCreate({
        before: {},
        after: { ...fresh, rematchOf: 'prev-1' },
        input: { auth: { uid: 'host-uid' }, uid: 'host-uid' },
      }).ok,
    ).toBe(true);
    expect(judgeCreate({ before: {}, after: fresh, input: { auth: null, uid: '' } })).toMatchObject({
      ok: false,
      requirement: 'auth_present',
    });
    expect(
      judgeCreate({ before: {}, after: { ...fresh, extra: 1 }, input: { auth: { uid: 'host-uid' }, uid: 'host-uid' } }),
    ).toMatchObject({ ok: false, requirement: 'keys_closed' });
    expect(
      judgeCreate({ before: {}, after: fresh, input: { auth: { uid: 'stranger' }, uid: 'stranger' } }),
    ).toMatchObject({ ok: false, requirement: 'host_is_caller' });
    expect(
      judgeCreate({ before: {}, after: { ...fresh, hostHits: 1 }, input: { auth: { uid: 'host-uid' }, uid: 'host-uid' } }),
    ).toMatchObject({ ok: false, requirement: 'host_hits_zero' });

    const waiting = createdMatch('host-uid');
    const joined = { ...waiting, guest: 'guest-uid', status: 'placing' };
    expect(judgeJoin({ before: waiting, after: joined, input: { auth: { uid: 'guest-uid' }, uid: 'guest-uid' } }).ok).toBe(true);
    expect(
      judgeJoin({ before: waiting, after: { ...waiting, guest: 'host-uid', status: 'placing' }, input: { auth: { uid: 'host-uid' }, uid: 'host-uid' } }),
    ).toMatchObject({ ok: false, requirement: 'caller_not_host' });
    expect(
      judgeJoin({ before: waiting, after: { ...joined, hostHits: 3 }, input: { auth: { uid: 'guest-uid' }, uid: 'guest-uid' } }),
    ).toMatchObject({ ok: false, requirement: 'only_guest_and_status_changed' });

    expect(judgeCancel({ before: waiting, after: {}, input: { auth: { uid: 'host-uid' }, uid: 'host-uid' } }).ok).toBe(true);
    expect(judgeCancel({ before: waiting, after: {}, input: { auth: null, uid: '' } })).toMatchObject({
      ok: false,
      requirement: 'auth_present',
    });
    expect(judgeCancel({ before: joined, after: {}, input: { auth: { uid: 'host-uid' }, uid: 'host-uid' } })).toMatchObject({
      ok: false,
      requirement: 'status_waiting',
    });
    expect(judgeCancel({ before: waiting, after: {}, input: { auth: { uid: 'guest-uid' }, uid: 'guest-uid' } })).toMatchObject({
      ok: false,
      requirement: 'caller_is_host',
    });

    const afterHostReady = { ...joined, hostReady: true, status: 'placing' };
    const afterBothReady = { ...afterHostReady, guestReady: true, status: 'playing' };
    expect(
      judgeReady({ before: joined, after: afterHostReady, input: { auth: { uid: 'host-uid' }, uid: 'host-uid' } }).ok,
    ).toBe(true);
    expect(
      judgeReady({ before: afterHostReady, after: afterBothReady, input: { auth: { uid: 'guest-uid' }, uid: 'guest-uid' } }).ok,
    ).toBe(true);
    expect(
      judgeReady({ before: joined, after: { ...joined, guestReady: true, status: 'placing' }, input: { auth: { uid: 'guest-uid' }, uid: 'guest-uid' } }).ok,
    ).toBe(true);
    expect(
      judgeReady({ before: joined, after: { ...joined, hostReady: true, status: 'playing' }, input: { auth: { uid: 'host-uid' }, uid: 'host-uid' } }),
    ).toMatchObject({ ok: false, requirement: 'next_status_matches_other' });
    expect(
      judgeReady({ before: afterHostReady, after: afterHostReady, input: { auth: { uid: 'host-uid' }, uid: 'host-uid' } }),
    ).toMatchObject({ ok: false, requirement: 'seat_was_not_ready' });
    expect(
      judgeReady({ before: joined, after: afterHostReady, input: { auth: { uid: 'stranger' }, uid: 'stranger' } }),
    ).toMatchObject({ ok: false, requirement: 'caller_is_player' });
  });

  test('boardCreate, boardRead, shotCreate, shot, and shotRef judges accept valid and reject forged inputs', () => {
    const validBoard = boardDoc(VALID_HOST_FLEET);
    const placingParent = { host: 'host-uid', guest: 'guest-uid', status: 'placing' };
    expect(
      judgeBoardCreate({
        before: placingParent,
        after: validBoard,
        input: { auth: { uid: 'host-uid' }, authUid: 'host-uid', uid: 'host-uid' },
      }).ok,
    ).toBe(true);
    // Strict `is list` blocks 5-char string spoof 'hhhhh'
    expect(
      judgeBoardCreate({
        before: placingParent,
        after: { ...validBoard, dirs: 'hhhhh' },
        input: { auth: { uid: 'host-uid' }, authUid: 'host-uid', uid: 'host-uid' },
      }),
    ).toMatchObject({ ok: false, requirement: 'dirs_count' });
    expect(
      judgeBoardCreate({
        before: placingParent,
        after: validBoard,
        input: { auth: { uid: 'stranger' }, authUid: 'stranger', uid: 'stranger' },
      }),
    ).toMatchObject({ ok: false, requirement: 'caller_in_match' });
    expect(
      judgeBoardCreate({
        before: placingParent,
        after: { ...validBoard, cells: [...validBoard.cells.slice(0, 16), validBoard.cells[0]] },
        input: { auth: { uid: 'host-uid' }, authUid: 'host-uid', uid: 'host-uid' },
      }),
    ).toMatchObject({ ok: false, requirement: 'cells_distinct' });

    expect(
      judgeBoardRead({
        before: { status: 'playing' },
        after: {},
        input: { auth: { uid: 'host-uid' }, authUid: 'host-uid', uid: 'host-uid' },
      }).ok,
    ).toBe(true);
    expect(
      judgeBoardRead({
        before: { status: 'won' },
        after: {},
        input: { auth: { uid: 'guest-uid' }, authUid: 'guest-uid', uid: 'host-uid' },
      }).ok,
    ).toBe(true);
    expect(
      judgeBoardRead({
        before: { status: 'resigned' },
        after: {},
        input: { auth: { uid: 'guest-uid' }, authUid: 'guest-uid', uid: 'host-uid' },
      }).ok,
    ).toBe(true);
    expect(
      judgeBoardRead({
        before: { status: 'playing' },
        after: {},
        input: { auth: { uid: 'guest-uid' }, authUid: 'guest-uid', uid: 'host-uid' },
      }),
    ).toMatchObject({ ok: false, requirement: 'owner_or_match_ended' });

    const shotInputBase = {
      auth: { uid: 'host-uid' },
      authUid: 'host-uid',
      shotId: 'h00',
      prefix: 'h',
      cell: 0,
      mBeforeStatus: 'playing',
      mBeforeTurn: 'host',
      mBeforeHost: 'host-uid',
      mBeforeGuest: 'guest-uid',
      mBeforeMoveCount: 0,
      fleetCells: validBoard.cells,
      mAfterLastShot: 'h00',
      mAfterMoveCount: 1,
    };
    expect(judgeShotCreate({ before: {}, after: { by: 'host-uid', cell: 0, hit: true }, input: shotInputBase }).ok).toBe(true);
    expect(
      judgeShotCreate({ before: {}, after: { by: 'host-uid', cell: 0, hit: false }, input: shotInputBase }),
    ).toMatchObject({ ok: false, requirement: 'hit_matches_fleet' });
    expect(
      judgeShotCreate({
        before: {},
        after: { by: 'host-uid', cell: 0, hit: true },
        input: { ...shotInputBase, mAfterLastShot: 'h01' },
      }),
    ).toMatchObject({ ok: false, requirement: 'match_after_last_shot' });
    expect(
      judgeShotCreate({
        before: {},
        after: { by: 'host-uid', cell: 0, hit: true },
        input: { ...shotInputBase, shotId: 'h000', mAfterLastShot: 'h000' },
      }),
    ).toMatchObject({ ok: false, requirement: 'shot_id_length' });
    expect(
      judgeShotCreate({
        before: {},
        after: { by: 'host-uid', cell: 0, hit: true },
        input: { ...shotInputBase, prefix: 'g' },
      }),
    ).toMatchObject({ ok: false, requirement: 'prefix_matches_seat' });

    const playing = {
      ...createdMatch('host-uid'),
      guest: 'guest-uid',
      status: 'playing' as const,
      hostReady: true,
      guestReady: true,
    };
    const almostWon = { ...playing, hostHits: 16, moveCount: 32 };
    const wonAfter = afterShot(almostWon, 41, true);
    expect(judgeShot({ before: almostWon, after: wonAfter, input: { auth: { uid: 'host-uid' }, uid: 'host-uid' } }).ok).toBe(true);
    expect(
      judgeShot({
        before: playing,
        after: { ...afterShot(playing, 0, false), status: 'won', winner: 'host' },
        input: { auth: { uid: 'host-uid' }, uid: 'host-uid' },
      }),
    ).toMatchObject({ ok: false, requirement: 'status_matches_hits' });
    expect(
      judgeShot({
        before: playing,
        after: { ...afterShot(playing, 0, false), winner: 'host' },
        input: { auth: { uid: 'host-uid' }, uid: 'host-uid' },
      }),
    ).toMatchObject({ ok: false, requirement: 'winner_matches_hits' });
    expect(
      judgeShot({
        before: playing,
        after: { ...afterShot(playing, 0, false), guestHits: 1 },
        input: { auth: { uid: 'host-uid' }, uid: 'host-uid' },
      }),
    ).toMatchObject({ ok: false, requirement: 'only_shot_fields_changed' });

    expect(
      judgeShotRef({
        before: almostWon,
        after: wonAfter,
        input: { uid: 'host-uid', shotBy: 'host-uid', shotHit: true },
      }).ok,
    ).toBe(true);
    expect(
      judgeShotRef({
        before: almostWon,
        after: wonAfter,
        input: { uid: 'host-uid', shotBy: 'host-uid', shotHit: false },
      }),
    ).toMatchObject({ ok: false, requirement: 'hits_updated' });
    expect(
      judgeShotRef({
        before: almostWon,
        after: wonAfter,
        input: { uid: 'host-uid', shotBy: 'guest-uid', shotHit: true },
      }),
    ).toMatchObject({ ok: false, requirement: 'shot_by_caller' });
  });
});

describe('Battleship sandbox coverage for cancel & optional rematchOf', () => {
  test(
    'enforces battleshipCancel delete and optional rematchOf create',
    async () => {
      const rules = await Bun.file(
        process.env.ARCADE_FIRESTORE_RULES ?? new URL('../../../app/firestore.rules', import.meta.url),
      ).text();
      const sandbox = initializeSandbox();
      getFirestore(sandbox.withAuth({ uid: 'admin', token: { admin: true } })).setRules(rules);
      const host = getFirestore(sandbox.withAuth({ uid: 'host-uid' }));
      const guest = getFirestore(sandbox.withAuth({ uid: 'guest-uid' }));
      const stranger = getFirestore(sandbox.withAuth({ uid: 'stranger-uid' }));
      const anon = getFirestore(sandbox.withAuth(null));

      const expectDenied = async (run: () => Promise<unknown>) => {
        let denied = false;
        try {
          await run();
        } catch (e) {
          denied = (e as { code?: string }).code === 'permission-denied';
        }
        expect(denied).toBe(true);
      };

      // Cancel flow
      await host.doc(matchPath('c1')).set({ ...createdMatch('host-uid'), createdAt: FieldValue.serverTimestamp() });
      await expectDenied(() => anon.doc(matchPath('c1')).delete());
      await expectDenied(() => stranger.doc(matchPath('c1')).delete());
      await host.doc(matchPath('c1')).delete();

      await host.doc(matchPath('c2')).set({ ...createdMatch('host-uid'), createdAt: FieldValue.serverTimestamp() });
      await guest.doc(matchPath('c2')).update({ guest: 'guest-uid', status: 'placing' });
      await expectDenied(() => host.doc(matchPath('c2')).delete());

      // Optional rematchOf flow (mirrors packages/turn-net/src/rematch.test.ts)
      sandbox.admin.setDocument(matchPath('fin1'), {
        ...createdMatch('host-uid'),
        guest: 'guest-uid',
        status: 'won',
        winner: 'host',
        createdAt: new Date(0),
      });
      await expectDenied(() =>
        host.doc(matchPath('r-bad')).set({
          ...createdMatch('host-uid'),
          rematchOf: 'does-not-exist',
          createdAt: FieldValue.serverTimestamp(),
        }),
      );
      await expectDenied(() =>
        stranger.doc(matchPath('r-stranger')).set({
          ...createdMatch('stranger-uid'),
          rematchOf: 'fin1',
          createdAt: FieldValue.serverTimestamp(),
        }),
      );
      const batch = host.batch();
      batch.set(host.doc(matchPath('r-ok')), {
        ...createdMatch('host-uid'),
        rematchOf: 'fin1',
        createdAt: FieldValue.serverTimestamp(),
      });
      batch.set(host.doc('rematches/battleship/matches/fin1'), {
        game: 'battleship',
        match: 'r-ok',
        by: 'host-uid',
      });
      await batch.commit();
    },
    60_000,
  );
});

describe('Battleship lowering-report.json & production bundle isolation', () => {
  test('verifies exact shared runtime, zero dynamic fallbacks, and 62/62 + 1/1 lowering totals', () => {
    expect(report.schemaVersion).toBe(1);
    expect(report.game).toBe('battleship');
    expect(report.sharedRuntimeImport).toBe('@games/turn-net/policy-runtime');
    expect(report.totals.entries).toBe(11);
    expect(report.totals.boundedModules).toBe(1);
    expect(report.totals.functions).toBe(1);
    expect(report.totals.policies).toBe(9);
    expect(report.totals.jsModules).toBe(11);
    expect(report.totals.dynamicRecordFallbacks).toBe(0);
    expect(report.totals.requirements.firestore).toEqual({
      total: 62,
      lowered: 62,
      residual: 0,
      incompleteDerive: 0,
    });
    expect(report.totals.functionLowerings.firestore).toEqual({
      total: 1,
      lowered: 1,
      residual: 0,
    });
    for (const entry of report.entries) {
      expect(entry.js?.runtimeImport).toBe('@games/turn-net/policy-runtime');
      expect(entry.js?.shapes.dynamicRecordFallbacks).toBe(0);
    }
  });

  test('production client sources never import server transition .generated.mjs modules', async () => {
    for (const file of ['logic.ts', 'net.ts', 'scene.ts', 'index.ts']) {
      const src = await Bun.file(new URL(`./${file}`, import.meta.url)).text();
      const generatedImports = [...src.matchAll(/battleship-[a-z-]+\.generated\.mjs/g)].map((m) => m[0]);
      if (file === 'logic.ts') {
        expect(generatedImports.every((name) => name === 'battleship-logic.generated.mjs')).toBe(true);
        expect(generatedImports.length).toBeGreaterThan(0);
      } else {
        expect(generatedImports).toEqual([]);
      }
    }
  });
});
