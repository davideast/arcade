/**
 * Yacht match state and the writes each action makes, for 2 to 4 players.
 * Thin typed wrapper over `./yacht.generated.mjs` preserving the SHA-256
 * commit-reveal host seam (`./sha256.ts`, absent from `@pyric/rules`) and
 * `randomHex` entropy callback seam.
 */
import { CATEGORIES, type Card, type Category, type Dice } from './scoring.ts';
import { sha256Hex } from './sha256.ts';
import {
  afterCommit as policyAfterCommit,
  afterJoin as policyAfterJoin,
  afterNonce as policyAfterNonce,
  afterReveal as policyAfterReveal,
  afterScore as policyAfterScore,
  afterStart as policyAfterStart,
  bestCategory as policyBestCategory,
  collection as policyCollection,
  commitOps as policyCommitOps,
  createdMatch as policyCreatedMatch,
  derivedFacesFromHash as policyDerivedFacesFromHash,
  diceCount as policyDiceCount,
  emptyNonces as policyEmptyNonces,
  isHex as policyIsHex,
  joinOps as policyJoinOps,
  matchPath as policyMatchPath,
  maxPlayers as policyMaxPlayers,
  missingNonces as policyMissingNonces,
  noKeep as policyNoKeep,
  nonceOps as policyNonceOps,
  result as policyResult,
  revealOps as policyRevealOps,
  rolledDiceFromHash as policyRolledDiceFromHash,
  rollInput as policyRollInput,
  rollsPerTurn as policyRollsPerTurn,
  scoreKey as policyScoreKey,
  scoreOps as policyScoreOps,
  startOps as policyStartOps,
  totalTurns as policyTotalTurns,
  updateOps as policyUpdateOps,
} from './yacht.generated.mjs';

export const COLLECTION = policyCollection() as 'yacht';
export const MAX_PLAYERS = policyMaxPlayers() as 4;
export const DICE = policyDiceCount() as 5;
export const ROLLS_PER_TURN = policyRollsPerTurn() as 3;

export type YachtStatus = 'waiting' | 'playing' | 'won' | 'draw';
export type YachtAction = 'create' | 'join' | 'start' | 'commit' | 'nonce' | 'reveal' | 'score';

export interface YachtMatch {
  host: string;
  players: string[];
  status: YachtStatus;
  turn: number;
  rolls: number;
  commit: string;
  keep: boolean[];
  nonces: Record<string, string>;
  salt: string;
  dice: Dice;
  scores: Record<string, Card>;
  totals: number[];
  lastAction: YachtAction;
  lastSeat: number;
  lastCategory: string;
  moveCount: number;
  winner: number;
}

export type WriteOp =
  | { type: 'set'; path: string; data: Record<string, unknown> }
  | { type: 'update'; path: string; data: Record<string, unknown> };

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const UPDATE_ACTIONS = new Set<string>(['join', 'start', 'commit', 'nonce', 'reveal', 'score']);
const FIXED_SEATS = ['0', '1', '2', '3'] as const;

function sanitizeCard(card: Card): Record<string, number> {
  const out: Record<string, number> = {};
  for (const cat of CATEGORIES) {
    if (Object.hasOwn(card, cat)) {
      const value = card[cat];
      if (value !== undefined) out[cat] = value;
    }
  }
  return out;
}

function sanitizeNoncesMap(nonces: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of Object.keys(nonces)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    const value = nonces[key];
    if (value !== undefined) out[key] = value;
  }
  return out;
}

function sanitizeScoresMap(scores: Record<string, Card>): Record<string, Record<string, number>> {
  const out: Record<string, Record<string, number>> = {};
  for (const key of Object.keys(scores)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    const card = scores[key];
    if (card !== undefined) {
      out[key] = card !== null && typeof card === 'object'
        ? sanitizeCard(card)
        : (card as unknown as Record<string, number>);
    }
  }
  return out;
}

function projectMatch(m: YachtMatch): Record<string, unknown> {
  return {
    host: m.host,
    players: m.players,
    status: m.status,
    turn: m.turn,
    rolls: m.rolls,
    commit: m.commit,
    keep: m.keep,
    nonces: sanitizeNoncesMap(m.nonces),
    salt: m.salt,
    dice: m.dice,
    scores: sanitizeScoresMap(m.scores),
    totals: m.totals,
    lastAction: m.lastAction,
    lastSeat: m.lastSeat,
    lastCategory: m.lastCategory,
    moveCount: m.moveCount,
    winner: m.winner,
  };
}

function hasCanonicalNonceKeys(nonces: Record<string, string>, playerCount: number): boolean {
  const keys = Object.keys(nonces);
  if (keys.length !== playerCount) return false;
  for (let i = 0; i < playerCount; i++) {
    if (!Object.hasOwn(nonces, String(i))) return false;
  }
  return true;
}

function withLongId(id: string, build: (safeId: string) => WriteOp[]): WriteOp[] {
  if (id.length <= 4090) return build(id);
  const ops = build('');
  ops[0].path = matchPath(id);
  return ops;
}

export function matchPath(id: string): string {
  if (id.length > 4090) return `${COLLECTION}/${id}`;
  return policyMatchPath(id) as string;
}

export const NO_KEEP: boolean[] = policyNoKeep() as boolean[];

export function createdMatch(host: string): YachtMatch {
  if (host.length > 4096) {
    return { ...(policyCreatedMatch('') as YachtMatch), host, players: [host] };
  }
  return policyCreatedMatch(host) as YachtMatch;
}

export const scoreKey = (seat: number): string =>
  Number.isSafeInteger(seat) ? (policyScoreKey(seat) as string) : `s${seat}`;

export function emptyNonces(players: number): Record<string, string> {
  const n = Number.isFinite(players) && players > 0 ? Math.trunc(players) : 0;
  if (n > MAX_PLAYERS) {
    return Object.fromEntries(Array.from({ length: n }, (_, i) => [String(i), '']));
  }
  return policyEmptyNonces(n) as Record<string, string>;
}

/** The seats whose nonce the pending roll still needs. */
export function missingNonces(m: YachtMatch): number[] {
  if (m.commit === '') return policyMissingNonces('', 0, 0, {}) as number[];
  const n = m.players.length;
  if (n > 256) {
    return m.players.map((_, i) => i).filter((i) => i !== m.turn && m.nonces[String(i)] === '');
  }
  const clean: Record<string, string> = {};
  for (let i = 0; i < n; i++) {
    const key = String(i);
    if (Object.hasOwn(m.nonces, key)) {
      clean[key] = m.nonces[key] === '' ? '' : 'x';
    }
  }
  const commitFlag = m.commit.length > 4096 ? 'x' : m.commit;
  return policyMissingNonces(commitFlag, n, m.turn, clean) as number[];
}

export function totalTurns(m: Pick<YachtMatch, 'players'>): number {
  return policyTotalTurns(m.players.length) as number;
}

/** The string both sides hash for a roll's faces. */
export function rollInput(salt: string, nonces: Record<string, string>): string {
  const clean: Record<string, string | null> = {};
  let totalLen = salt.length;
  for (const key of FIXED_SEATS) {
    if (Object.hasOwn(nonces, key)) {
      const value = nonces[key];
      if (value !== undefined) {
        clean[key] = value;
        if (typeof value === 'string') totalLen += value.length;
      }
    }
  }
  if (totalLen > 4096) {
    return salt + (clean['0'] ?? '') + (clean['1'] ?? '') + (clean['2'] ?? '') + (clean['3'] ?? '');
  }
  return policyRollInput(salt, clean) as string;
}

/** Five faces from a revealed salt and the nonces, as the rules derive them. */
export function derivedFaces(salt: string, nonces: Record<string, string>): Dice {
  return policyDerivedFacesFromHash(sha256Hex(rollInput(salt, nonces))) as Dice;
}

/** The dice after a reveal: kept dice stay, the others take the derived faces. */
export function rolledDice(m: YachtMatch, salt: string): Dice {
  const hashHex = sha256Hex(rollInput(salt, m.nonces));
  return policyRolledDiceFromHash(m.dice, m.keep, hashHex) as Dice;
}

export function commitmentOf(salt: string): string {
  return sha256Hex(salt);
}

export function isHex(value: string, length: number): boolean {
  if (!Number.isInteger(length) || length < 0 || value.length > 4096) {
    return new RegExp(`^[0-9A-F]{${length}}$`).test(value);
  }
  return policyIsHex(value, length === 0 ? 0 : length) as boolean;
}

/** Uppercase hex from a random source: crypto in the browser, a seeded PRNG in tests. */
export function randomHex(chars: number, random: () => number = cryptoRandom): string {
  let out = '';
  for (let i = 0; i < chars; i++) out += Math.floor(random() * 16).toString(16).toUpperCase();
  return out;
}

function cryptoRandom(): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] / 4294967296;
}

// Transitions. Each delegates validation and state updates to `./yacht.generated.mjs`.

export function afterJoin(m: YachtMatch, uid: string): YachtMatch {
  return { ...m, ...(policyAfterJoin(projectMatch(m), uid) as YachtMatch) };
}

export function afterStart(m: YachtMatch): YachtMatch {
  return { ...m, ...(policyAfterStart(projectMatch(m)) as YachtMatch) };
}

export function afterCommit(m: YachtMatch, commit: string, keep: boolean[]): YachtMatch {
  return { ...m, ...(policyAfterCommit(projectMatch(m), commit, keep) as YachtMatch) };
}

export function afterNonce(m: YachtMatch, seat: number, nonce: string): YachtMatch {
  const next = policyAfterNonce(projectMatch(m), seat, nonce) as YachtMatch;
  if (!hasCanonicalNonceKeys(m.nonces, m.players.length) || seat < 0 || seat >= m.players.length) {
    next.nonces = { ...sanitizeNoncesMap(m.nonces), [String(seat)]: nonce };
  }
  return { ...m, ...next };
}

export function afterReveal(m: YachtMatch, salt: string): YachtMatch {
  const saltCommit = sha256Hex(salt);
  const rollHash = sha256Hex(rollInput(salt, m.nonces));
  return { ...m, ...(policyAfterReveal(projectMatch(m), salt, saltCommit, rollHash) as YachtMatch) };
}

/** The first seat with the top total, and whether another seat ties it. */
export function result(totals: number[]): { winner: number; status: 'won' | 'draw' } {
  return policyResult(totals) as { winner: number; status: 'won' | 'draw' };
}

export function afterScore(m: YachtMatch, category: Category): YachtMatch {
  return { ...m, ...(policyAfterScore(projectMatch(m), category) as YachtMatch) };
}

/** The update that turns `m` into `next`: the fields its action may write. */
export function updateOps(id: string, next: YachtMatch): WriteOp[] {
  if (!UPDATE_ACTIONS.has(next.lastAction)) {
    throw new TypeError(`Unsupported yacht update action: ${String(next.lastAction)}`);
  }
  return withLongId(id, (safeId) => policyUpdateOps(safeId, projectMatch(next)) as WriteOp[]);
}

export const joinOps = (id: string, m: YachtMatch, uid: string): WriteOp[] =>
  withLongId(id, (safeId) => policyJoinOps(safeId, projectMatch(m), uid) as WriteOp[]);

export const startOps = (id: string, m: YachtMatch): WriteOp[] =>
  withLongId(id, (safeId) => policyStartOps(safeId, projectMatch(m)) as WriteOp[]);

export const commitOps = (id: string, m: YachtMatch, commit: string, keep: boolean[]): WriteOp[] =>
  withLongId(id, (safeId) => policyCommitOps(safeId, projectMatch(m), commit, keep) as WriteOp[]);

export const nonceOps = (id: string, m: YachtMatch, seat: number, nonce: string): WriteOp[] => {
  const ops = withLongId(id, (safeId) => policyNonceOps(safeId, projectMatch(m), seat, nonce) as WriteOp[]);
  if (!hasCanonicalNonceKeys(m.nonces, m.players.length) || seat < 0 || seat >= m.players.length) {
    ops[0].data.nonces = { ...sanitizeNoncesMap(m.nonces), [String(seat)]: nonce };
  }
  return ops;
};

export const revealOps = (id: string, m: YachtMatch, salt: string): WriteOp[] => {
  const saltCommit = sha256Hex(salt);
  const rollHash = sha256Hex(rollInput(salt, m.nonces));
  return withLongId(id, (safeId) => policyRevealOps(safeId, projectMatch(m), salt, saltCommit, rollHash) as WriteOp[]);
};

export const scoreOps = (id: string, m: YachtMatch, category: Category): WriteOp[] =>
  withLongId(id, (safeId) => policyScoreOps(safeId, projectMatch(m), category) as WriteOp[]);

/** The category that scores most for the player on turn, first in card order on a tie. */
export function bestCategory(m: YachtMatch): Category {
  const card = m.scores[scoreKey(m.turn)];
  const best = policyBestCategory(sanitizeCard(card), m.dice);
  return (best === null ? undefined : best) as Category;
}
