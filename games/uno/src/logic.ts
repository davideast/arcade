/**
 * Uno match state and the writes each action makes. Every action returns a
 * list of write operations; the browser applies them in one Firestore batch
 * and the rules tests apply the same list through pyric-admin, so both
 * exercise identical writes.
 *
 * Documents:
 *   uno/{m}              the public match: seats, turn, direction, top card, counts
 *   uno/{m}/deck/{i}     card i of the host's shuffled deck ({ card })
 *   uno/{m}/draws/{i}    who drew card i ({ uid }); only they may read deck/{i}
 *   uno/{m}/played/{i}   card i was played ({ by }); played cards are public
 *
 * Thin typed wrapper over `./uno.generated.mjs` (browser boundedModule only).
 * Projects strictly the 14 plain `UnoMatch` fields across the policy boundary
 * so live Firestore `createdAt: Timestamp` instances, explicit `undefined`
 * extras, symbol keys, and forbidden own keys never reach `data()`.
 */
import { DECK_SIZE, HAND_SIZE, MAX_PLAYERS, canPlay, colorOf, isWild, valueOf, type Card } from './cards.ts';
import {
  afterDraw as policyAfterDraw,
  afterPlay as policyAfterPlay,
  collection as policyCollection,
  createdMatch as policyCreatedMatch,
  dealOps as policyDealOps,
  deckOpsChunk as policyDeckOpsChunk,
  drawOpsPlan as policyDrawOpsPlan,
  handIndexes as policyHandIndexes,
  joinOps as policyJoinOps,
  matchPath as policyMatchPath,
  playOpsPlan as policyPlayOpsPlan,
  startOps as policyStartOps,
} from './uno.generated.mjs';

const MAX_STR = 4096;
const MAX_LIST = 4096;
const MAX_RANGE = 256;

export type UnoStatus = 'waiting' | 'dealing' | 'playing' | 'won';
export type UnoAction = 'create' | 'join' | 'start' | 'deal' | 'play' | 'draw' | 'pass';

export interface UnoMatch {
  host: string;
  players: string[];
  counts: number[];
  status: UnoStatus;
  turn: number;
  direction: 1 | -1;
  /** The color in play: the top card's color, or the color chosen for a wild. */
  color: string;
  /** The top card's value. */
  value: string;
  /** Cards the player on turn must draw before playing (after a draw two or wild draw four). */
  pending: number;
  drawIndex: number;
  lastCard: number;
  lastAction: UnoAction;
  moveCount: number;
  winner: string;
}

export type WriteOp =
  | { type: 'set'; path: string; data: Record<string, unknown> }
  | { type: 'update'; path: string; data: Record<string, unknown> };

interface PlayPlan {
  setOp: WriteOp;
  updatePath: string;
  updateEntries: Array<[string, unknown]>;
}

interface DrawPlan {
  setOps: WriteOp[];
  updatePath: string;
  updateEntries: Array<[string, unknown]>;
}

export const COLLECTION = policyCollection() as 'uno';

function isPlainStr(v: unknown, max = MAX_STR): v is string {
  return typeof v === 'string' && v.length <= max;
}

function isPlainStrList(xs: unknown, maxLen = MAX_LIST, maxItem = MAX_STR): xs is string[] {
  if (!Array.isArray(xs) || xs.length > maxLen) return false;
  for (let i = 0; i < xs.length; i++) {
    if (!isPlainStr(xs[i], maxItem)) return false;
  }
  return true;
}

function isPlainNumList(xs: unknown, maxLen = MAX_LIST): xs is number[] {
  if (!Array.isArray(xs) || xs.length > maxLen) return false;
  for (let i = 0; i < xs.length; i++) {
    if (typeof xs[i] !== 'number') return false;
  }
  return true;
}

function projectMatch(m: UnoMatch): UnoMatch {
  return {
    host: m.host,
    players: Array.from(m.players),
    counts: Array.from(m.counts),
    status: m.status,
    turn: m.turn,
    direction: m.direction,
    color: m.color,
    value: m.value,
    pending: m.pending,
    drawIndex: m.drawIndex,
    lastCard: m.lastCard,
    lastAction: m.lastAction,
    moveCount: m.moveCount,
    winner: m.winner,
  };
}

function canPassMatch(pm: UnoMatch): boolean {
  return (
    isPlainStr(pm.host) &&
    isPlainStrList(pm.players) &&
    pm.players.length > 0 &&
    isPlainNumList(pm.counts) &&
    isPlainStr(pm.status) &&
    typeof pm.turn === 'number' &&
    Number.isInteger(pm.turn) &&
    pm.turn >= 0 &&
    pm.turn < pm.players.length &&
    pm.turn < pm.counts.length &&
    (pm.direction === 1 || pm.direction === -1) &&
    isPlainStr(pm.color) &&
    isPlainStr(pm.value) &&
    typeof pm.pending === 'number' &&
    typeof pm.drawIndex === 'number' &&
    typeof pm.lastCard === 'number' &&
    isPlainStr(pm.lastAction) &&
    typeof pm.moveCount === 'number' &&
    isPlainStr(pm.winner)
  );
}

function safePlayArith(pm: UnoMatch): boolean {
  const c = pm.counts[pm.turn];
  return (
    (!Number.isSafeInteger(pm.moveCount) || Number.isSafeInteger(pm.moveCount + 1)) &&
    (!Number.isSafeInteger(c) || Number.isSafeInteger(c - 1))
  );
}

function safeDrawArith(pm: UnoMatch, avail: number): boolean {
  const c = pm.counts[pm.turn];
  return (
    (!Number.isSafeInteger(pm.moveCount) || Number.isSafeInteger(pm.moveCount + 1)) &&
    (!Number.isSafeInteger(pm.drawIndex) || Number.isSafeInteger(DECK_SIZE - pm.drawIndex)) &&
    (!(Number.isSafeInteger(c) && Number.isSafeInteger(avail)) || Number.isSafeInteger(c + avail)) &&
    (!(Number.isSafeInteger(pm.drawIndex) && Number.isSafeInteger(avail)) || Number.isSafeInteger(pm.drawIndex + avail))
  );
}

function hasLongNaNCounts(counts: number[]): boolean {
  if (counts.length <= MAX_RANGE) return false;
  for (let i = 0; i < counts.length; i++) {
    if (Number.isNaN(counts[i])) return true;
  }
  return false;
}

function seatAfterFallback(m: UnoMatch, direction: 1 | -1, step: number): number {
  const n = m.players.length;
  return (((m.turn + direction * step) % n) + n) % n;
}

/** The fields of `next` that differ from `m`, plus lastAction and moveCount (fallback for oversized inputs). */
function matchUpdateFallback(m: UnoMatch, next: UnoMatch): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  for (const key of Object.keys(next) as (keyof UnoMatch)[]) {
    if (JSON.stringify(next[key]) !== JSON.stringify(m[key]) || key === 'lastAction' || key === 'moveCount') {
      data[key] = next[key];
    }
  }
  return data;
}

export function matchPath(id: string): string {
  if (!isPlainStr(id, MAX_STR - 4)) return `${COLLECTION}/${id}`;
  return policyMatchPath(id) as string;
}

export function createdMatch(host: string): UnoMatch {
  if (isPlainStr(host)) return policyCreatedMatch(host) as UnoMatch;
  const m = policyCreatedMatch('') as UnoMatch;
  m.host = host;
  m.players = [host];
  return m;
}

export function joinOps(id: string, m: UnoMatch, uid: string): WriteOp[] {
  const players = Array.from(m.players);
  const counts = Array.from(m.counts);
  if (
    isPlainStr(m.status) &&
    isPlainStr(uid) &&
    isPlainStrList(players) &&
    isPlainNumList(counts, MAX_LIST - 1)
  ) {
    const shortId = isPlainStr(id, MAX_STR - 4) ? id : '';
    const ops = policyJoinOps(shortId, m.status, players, counts, uid) as WriteOp[];
    if (shortId !== id) ops[0].path = matchPath(id);
    return ops;
  }
  if (m.status !== 'waiting' || players.includes(uid) || players.length >= MAX_PLAYERS) {
    throw new Error('That table is full or already started.');
  }
  return [{ type: 'update', path: matchPath(id), data: { players: [...players, uid], counts: [...counts, 0], lastAction: 'join' } }];
}

export function startOps(id: string, m: UnoMatch): WriteOp[] {
  const shortId = isPlainStr(id, MAX_STR - 4) ? id : '';
  const ops = policyStartOps(shortId, m.players.length) as WriteOp[];
  if (shortId !== id) ops[0].path = matchPath(id);
  return ops;
}

/** The host writes the shuffled deck; card i is readable only by whoever draws it. */
export function deckOps(id: string, deck: Card[]): WriteOp[] {
  const canChunk = isPlainStr(id, MAX_STR - 24) && isPlainStrList(deck, Number.MAX_SAFE_INTEGER);
  if (canChunk) {
    if (deck.length <= MAX_RANGE) {
      return policyDeckOpsChunk(id, Array.from(deck), 0) as WriteOp[];
    }
    const out: WriteOp[] = [];
    for (let offset = 0; offset < deck.length; offset += MAX_RANGE) {
      const chunk = policyDeckOpsChunk(id, deck.slice(offset, offset + MAX_RANGE), offset) as WriteOp[];
      for (let j = 0; j < chunk.length; j++) out.push(chunk[j]);
    }
    return out;
  }
  const base = matchPath(id);
  return deck.map((card, i) => ({ type: 'set', path: `${base}/deck/${i}`, data: { card } }));
}

/** Deal seven cards to each seat in turn, and turn the next card face up. */
export function dealOps(id: string, m: UnoMatch, deck: Card[]): WriteOp[] {
  const players = Array.from(m.players);
  const n = players.length;
  const k = n * HAND_SIZE;
  if (
    k <= MAX_RANGE &&
    k < deck.length &&
    isPlainStr(id, MAX_STR - 24) &&
    isPlainStr(m.host) &&
    isPlainStrList(players, MAX_RANGE) &&
    isPlainStrList(deck)
  ) {
    return policyDealOps(id, m.host, players, Array.from(deck)) as WriteOp[];
  }
  const top = deck[k];
  const base = matchPath(id);
  const ops: WriteOp[] = [];
  for (let i = 0; i < k; i++) {
    ops.push({ type: 'set', path: `${base}/draws/${i}`, data: { uid: players[i % n] } });
  }
  ops.push({ type: 'set', path: `${base}/played/${k}`, data: { by: m.host } });
  ops.push({
    type: 'update',
    path: base,
    data: {
      status: 'playing',
      counts: m.players.map(() => HAND_SIZE),
      turn: 0,
      direction: 1,
      color: colorOf(top),
      value: valueOf(top),
      pending: 0,
      drawIndex: k + 1,
      lastCard: k,
      lastAction: 'deal',
    },
  });
  return ops;
}

/** The match after the player on turn plays deck card `index` (with `chosen` color for wilds). */
export function afterPlay(m: UnoMatch, index: number, card: Card, chosen?: string): UnoMatch {
  const c = chosen ?? '';
  const pm = projectMatch(m);
  const restoreHost = !isPlainStr(pm.host);
  const restoreWinner = !isPlainStr(pm.winner);
  if (restoreHost) pm.host = '';
  if (restoreWinner) pm.winner = '';
  if (canPassMatch(pm) && safePlayArith(pm) && typeof index === 'number' && isPlainStr(card) && isPlainStr(c)) {
    const res = policyAfterPlay(pm, index, card, c) as UnoMatch;
    if (restoreHost) res.host = m.host;
    return { ...m, ...res };
  }
  if (m.pending > 0) throw new Error('Draw your penalty cards first.');
  if (!canPlay(card, m.color, m.value)) throw new Error('That card does not match.');
  if (isWild(card) && !c) throw new Error('Choose a color for the wild.');
  const value = valueOf(card);
  const n = m.players.length;
  const direction = value === 'r' ? (-m.direction as 1 | -1) : m.direction;
  const step = value === 's' || (value === 'r' && n === 2) ? 2 : 1;
  const counts = m.counts.slice();
  counts[m.turn] -= 1;
  const won = counts[m.turn] === 0;
  return {
    ...m,
    counts,
    direction,
    turn: won ? m.turn : seatAfterFallback(m, direction, step),
    color: isWild(card) ? c : colorOf(card),
    value,
    pending: value === 'd' ? 2 : value === '+' ? 4 : 0,
    lastCard: index,
    lastAction: 'play',
    moveCount: m.moveCount + 1,
    status: won ? 'won' : 'playing',
    winner: won ? m.players[m.turn] : '',
  };
}

export function playOps(id: string, m: UnoMatch, index: number, card: Card, chosen?: string): WriteOp[] {
  const c = chosen ?? '';
  const pm = projectMatch(m);
  const restoreHost = !isPlainStr(pm.host);
  if (restoreHost) pm.host = '';
  if (
    canPassMatch(pm) &&
    safePlayArith(pm) &&
    !hasLongNaNCounts(pm.counts) &&
    Number.isSafeInteger(index) &&
    Number.isFinite(pm.lastCard) &&
    isPlainStr(card) &&
    isPlainStr(c)
  ) {
    const shortId = isPlainStr(id, MAX_STR - 40) ? id : '';
    const plan = policyPlayOpsPlan(shortId, pm, index, card, c) as PlayPlan;
    const setOp = plan.setOp;
    let updatePath = plan.updatePath;
    if (shortId !== id) {
      const base = matchPath(id);
      setOp.path = `${base}/played/${index}`;
      updatePath = base;
    }
    return [setOp, { type: 'update', path: updatePath, data: Object.fromEntries(plan.updateEntries) }];
  }
  const next = afterPlay(m, index, card, chosen);
  const base = matchPath(id);
  return [
    { type: 'set', path: `${base}/played/${index}`, data: { by: m.players[m.turn] } },
    { type: 'update', path: base, data: matchUpdateFallback(m, next) },
  ];
}

/** The player on turn draws their penalty, or one card; either way the turn passes. */
export function afterDraw(m: UnoMatch): UnoMatch {
  const pm = projectMatch(m);
  const restoreHost = !isPlainStr(pm.host);
  const restoreWinner = !isPlainStr(pm.winner);
  if (restoreHost) pm.host = '';
  if (restoreWinner) pm.winner = '';
  if (canPassMatch(pm)) {
    const k = pm.pending > 0 ? pm.pending : 1;
    const avail = Math.min(k, DECK_SIZE - pm.drawIndex);
    if (safeDrawArith(pm, avail)) {
      const res = policyAfterDraw(pm) as UnoMatch;
      if (restoreHost) res.host = m.host;
      if (restoreWinner) res.winner = m.winner;
      return { ...m, ...res };
    }
  }
  const k = m.pending > 0 ? m.pending : 1;
  const available = Math.min(k, DECK_SIZE - m.drawIndex);
  const counts = m.counts.slice();
  counts[m.turn] += available;
  return {
    ...m,
    counts,
    pending: 0,
    drawIndex: m.drawIndex + available,
    turn: seatAfterFallback(m, m.direction, 1),
    lastAction: available > 0 ? 'draw' : 'pass',
    moveCount: m.moveCount + 1,
  };
}

export function drawOps(id: string, m: UnoMatch): WriteOp[] {
  const pm = projectMatch(m);
  const restoreHost = !isPlainStr(pm.host);
  const restoreWinner = !isPlainStr(pm.winner);
  if (restoreHost) pm.host = '';
  if (restoreWinner) pm.winner = '';
  if (canPassMatch(pm)) {
    const k = pm.pending > 0 ? pm.pending : 1;
    const avail = Math.min(k, DECK_SIZE - pm.drawIndex);
    if (
      safeDrawArith(pm, avail) &&
      !hasLongNaNCounts(pm.counts) &&
      Number.isSafeInteger(pm.drawIndex) &&
      Number.isSafeInteger(pm.pending) &&
      Number.isFinite(pm.counts[pm.turn]) &&
      Number.isFinite(pm.moveCount) &&
      avail <= MAX_RANGE
    ) {
      if (pm.drawIndex === 0) pm.drawIndex = 0;
      const shortId = isPlainStr(id, MAX_STR - 40) ? id : '';
      const plan = policyDrawOpsPlan(shortId, pm) as DrawPlan;
      const setOps = plan.setOps;
      let updatePath = plan.updatePath;
      if (shortId !== id) {
        const base = matchPath(id);
        for (let i = 0; i < setOps.length; i++) {
          setOps[i].path = `${base}/draws/${pm.drawIndex + i}`;
        }
        updatePath = base;
      }
      return [...setOps, { type: 'update', path: updatePath, data: Object.fromEntries(plan.updateEntries) }];
    }
  }
  const next = afterDraw(m);
  const base = matchPath(id);
  const ops: WriteOp[] = [];
  for (let i = m.drawIndex; i < next.drawIndex; i++) {
    ops.push({ type: 'set', path: `${base}/draws/${i}`, data: { uid: m.players[m.turn] } });
  }
  ops.push({ type: 'update', path: base, data: matchUpdateFallback(m, next) });
  return ops;
}

/** Which deck indexes a player holds: drawn by them and not yet played. */
export function handIndexes(draws: Map<number, string>, played: Set<number>, uid: string): number[] {
  const entries = [...draws];
  const playedArr = [...played];
  if (
    entries.length <= MAX_RANGE &&
    playedArr.length <= MAX_RANGE &&
    isPlainStr(uid) &&
    entries.every(([i, holder]) => typeof i === 'number' && !Number.isNaN(i) && isPlainStr(holder)) &&
    playedArr.every((i) => typeof i === 'number' && !Number.isNaN(i))
  ) {
    return policyHandIndexes(entries, playedArr, uid) as number[];
  }
  return entries.filter(([i, holder]) => holder === uid && !played.has(i)).map(([i]) => i).sort((a, b) => a - b);
}
