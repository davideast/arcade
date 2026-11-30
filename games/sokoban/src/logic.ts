/**
 * Sokoban's documents and objects: thin typed adapter over `policies/sokoban.policy`,
 * shared by the client and the rules tests.
 */
import { levelSpec } from './levels.ts';
import { countPushes, parseLevel, replay, type Level } from './sokoban.ts';
import {
  buildSolveWrites as policyBuildSolveWrites,
  collection as policyCollection,
  compareRankKey as policyCompareRankKey,
  contentType as policyContentType,
  improves as policyImproves,
  maxMoves as policyMaxMoves,
  objectPath as policyObjectPath,
  scorePath as policyScorePath,
  scoresPath as policyScoresPath,
  solveWrites as policySolveWrites,
  verifyEntry as policyVerifyEntry,
  verifyReplayResult as policyVerifyReplayResult,
} from './sokoban.generated.mjs';

export const COLLECTION = policyCollection() as 'sokoban';
/** The most moves a score may claim; a move list is one byte per move. */
export const MAX_MOVES = policyMaxMoves() as 2000;
export const CONTENT_TYPE = policyContentType() as 'text/plain';

export interface ScoreFields {
  uid: string;
  level: string;
  moves: number;
  pushes: number;
  /** The solve's id: 20 letters and digits. */
  solve: string;
  /** The Storage object that holds the moves. */
  object: string;
}

export interface ScoreDoc extends ScoreFields {
  createdAt: { toMillis(): number } | Date | null;
}

export interface Upload {
  path: string;
  text: string;
  contentType: string;
  customMetadata: { level: string; moves: string; pushes: string };
}

export interface SolveWrites {
  /** The score document; the writer adds `createdAt` as the server time. */
  score: { path: string; data: ScoreFields };
  upload: Upload;
}

export const scoresPath = (level: string): string => policyScoresPath(level) as string;
export const scorePath = (level: string, uid: string): string => policyScorePath(level, uid) as string;
export const objectPath = (uid: string, level: string, solve: string, moves: number, pushes: number): string =>
  policyObjectPath(uid, level, solve, moves, pushes) as string;

const STRING_CHUNK = 4096;
const REPLAY_CHUNK = 1024;
const levelCache = new Map<string, Level>();

/** The parsed level for an id, or undefined for a level the arcade doesn't have. */
export function levelById(id: string): Level | undefined {
  const spec = levelSpec(id);
  if (!spec) return undefined;
  let level = levelCache.get(id);
  if (!level) {
    level = parseLevel(spec.rows);
    levelCache.set(id, level);
  }
  return level;
}

/** The two writes for a solve of `level` by `uid` with the LURD text `moves`. */
export function solveWrites(uid: string, level: string, solve: string, moves: string): SolveWrites {
  if (moves.length <= STRING_CHUNK) {
    return policySolveWrites(uid, level, solve, moves) as SolveWrites;
  }
  const pushes = countPushes(moves);
  const w = policyBuildSolveWrites(uid, level, solve, moves.length, pushes, '') as SolveWrites;
  w.upload.text = moves;
  return w;
}

/** Whether `next` beats `best`: fewer moves, or as many moves and fewer pushes. */
export function improves(best: { moves: number; pushes: number } | undefined, next: { moves: number; pushes: number }): boolean {
  return policyImproves(
    best == null ? null : { moves: best.moves, pushes: best.pushes },
    { moves: next.moves, pushes: next.pushes },
  ) as boolean;
}

const millis = (t: ScoreDoc['createdAt']): number =>
  t === null ? Infinity : t instanceof Date ? t.getTime() : t.toMillis();

/** Leaderboard order: fewest moves, then fewest pushes, then the earlier solve. */
export function rank<T extends ScoreDoc>(entries: T[]): T[] {
  return entries
    .slice()
    .sort((a, b) =>
      policyCompareRankKey(a.moves, a.pushes, millis(a.createdAt), b.moves, b.pushes, millis(b.createdAt)) as number,
    );
}

export type Verdict = { ok: true } | { ok: false; reason: string };

function normalizeMetadata(
  metadata: Record<string, string> | undefined,
): { level: string | null; moves: string | null; pushes: string | null } | null {
  if (!metadata) return null;
  const pick = (key: 'level' | 'moves' | 'pushes'): string | null => {
    if (!Object.prototype.hasOwnProperty.call(metadata, key)) return null;
    const val = metadata[key];
    return typeof val === 'string' ? val : null;
  };
  return { level: pick('level'), moves: pick('moves'), pushes: pick('pushes') };
}

/**
 * Check a leaderboard entry against its downloaded move list (`text`, null
 * when the object is missing) and the object's custom metadata.
 */
export function verifyEntry(entry: ScoreFields, text: string | null, metadata?: Record<string, string>): Verdict {
  const level = levelById(entry.level) ?? null;
  const plainEntry: ScoreFields = {
    uid: entry.uid,
    level: entry.level,
    moves: entry.moves,
    pushes: entry.pushes,
    solve: entry.solve,
    object: entry.object,
  };
  const plainMeta = normalizeMetadata(metadata);
  if (level !== null && text !== null && text.length > REPLAY_CHUNK) {
    return policyVerifyReplayResult(plainEntry, replay(level, text), plainMeta) as Verdict;
  }
  return policyVerifyEntry(level, plainEntry, text, plainMeta) as Verdict;
}
