// GENERATED shared @pyric/rules policy runtime declarations by scripts/compile-arcade-policies.mjs. Do not edit.
// Generated TypeScript declarations (.d.mts) for shared @pyric/rules policy runtime module.

export interface PolicyBudget {
  b: number;
  r: number;
  i: number;
}

export interface PolicyRuntime extends PolicyBudget {
  tick(amount?: number): void;
  used(): number;
  data(value: unknown, depth?: number): unknown;
  read(value: unknown): unknown;
  exportVal(value: unknown, depth?: number, out?: { n: number }): unknown;
  [op: string]: unknown;
}

export declare function createBudget(budget?: number): PolicyBudget;
export declare function used(st: PolicyBudget): number;
export declare function tick(st: PolicyBudget, amount?: number): void;
export declare function read(value: unknown): unknown;
export declare function data(st: PolicyBudget, value: unknown, depth?: number): unknown;
export declare function exportVal(st: PolicyBudget, value: unknown, depth?: number, out?: { n: number }): unknown;
export declare function runtime(budget?: number): PolicyRuntime;
export declare class RuleError extends Error {}
export declare class ResourceLimitError extends Error {}
export declare class BytesVal { d: Uint8Array; constructor(d: Uint8Array); size(): bigint; toHexString(): string; toBase64(): string; equals(other: unknown): boolean; cmp(other: BytesVal): number; }
export declare class DurationVal { s: number; n: number; constructor(sec: number, nanos: number); equals(other: unknown): boolean; cmp(other: DurationVal): number; negated(): DurationVal; }
export declare class TimestampVal { s: number; n: number; constructor(sec: number, nanos: number); toMillis(): number; equals(other: unknown): boolean; cmp(other: TimestampVal): number; }
export declare class SetVal { items: unknown[]; constructor(st: PolicyBudget, items: Iterable<unknown>); equals(st: PolicyBudget, other: unknown): boolean; has(st: PolicyBudget, el: unknown): boolean; }
export declare class MapDiffVal { before: Record<string, unknown>; after: Record<string, unknown>; constructor(before: Record<string, unknown>, after: Record<string, unknown>); addedKeys(st: PolicyBudget): SetVal; removedKeys(st: PolicyBudget): SetVal; changedKeys(st: PolicyBudget): SetVal; affectedKeys(st: PolicyBudget): SetVal; unchangedKeys(st: PolicyBudget): SetVal; }
export declare function valTag(value: unknown): number;
export declare function logical(...args: unknown[]): unknown;
export declare function binary(...args: unknown[]): unknown;
export declare function neg(...args: unknown[]): unknown;
export declare function not(...args: unknown[]): unknown;
export declare function choose(...args: unknown[]): unknown;
export declare function makeList(...args: unknown[]): unknown;
export declare function makeRecord(...args: unknown[]): unknown;
export declare function bool(...args: unknown[]): unknown;
export declare function member(...args: unknown[]): unknown;
export declare function index(...args: unknown[]): unknown;
export declare function indexAt(...args: unknown[]): unknown;
export declare function slice(...args: unknown[]): unknown;
export declare function inOp(...args: unknown[]): unknown;
export declare function isOp(...args: unknown[]): unknown;
export declare function method(...args: unknown[]): unknown;
export declare function ns(...args: unknown[]): unknown;
export declare function conv(...args: unknown[]): unknown;
export declare function flt(...args: unknown[]): unknown;
export declare function bytes(...args: unknown[]): unknown;
export declare function size(...args: unknown[]): unknown;
export declare function replaceAt(...args: unknown[]): unknown;
export declare function range(...args: unknown[]): unknown;
export declare function locate(...args: unknown[]): unknown;
export declare function sorted(...args: unknown[]): unknown;
export declare function chain(...args: unknown[]): unknown;
export declare function omit(...args: unknown[]): unknown;
export declare function eq(...args: unknown[]): unknown;
export declare function traverse(...args: unknown[]): unknown;
export declare function fold(...args: unknown[]): unknown;
export declare function append(...args: unknown[]): unknown;
export declare function loopList(...args: unknown[]): unknown;
export declare function kind(...args: unknown[]): unknown;
export declare function fail(...args: unknown[]): unknown;
export declare function abs(...args: unknown[]): unknown;
export declare function sign(...args: unknown[]): unknown;
export declare function nsMath(...args: unknown[]): unknown;
export declare function nsTimestamp(...args: unknown[]): unknown;
export declare function nsDuration(...args: unknown[]): unknown;
export declare function methodSize(...args: unknown[]): unknown;
export declare function mapGet(...args: unknown[]): unknown;
export declare function mapKeys(...args: unknown[]): unknown;
export declare function mapValues(...args: unknown[]): unknown;
export declare function mapDiff(...args: unknown[]): unknown;
export declare function mapDiffMethod(...args: unknown[]): unknown;
export declare function bytesMethod(...args: unknown[]): unknown;
export declare function temporalMethod(...args: unknown[]): unknown;
export declare function strMethod(...args: unknown[]): unknown;
export declare function strMatches(...args: unknown[]): unknown;
export declare function strSplit(...args: unknown[]): unknown;
export declare function strReplace(...args: unknown[]): unknown;
export declare function listToSet(...args: unknown[]): unknown;
export declare function listMethod(...args: unknown[]): unknown;
export declare function collHas(...args: unknown[]): unknown;
export declare function setOp(...args: unknown[]): unknown;
export declare function fTk(...args: unknown[]): unknown;
export declare function fNb(...args: unknown[]): unknown;
export declare function fCb(...args: unknown[]): unknown;
export declare function fAn(...args: unknown[]): unknown;
export declare function fOr(...args: unknown[]): unknown;
export declare function fNt(...args: unknown[]): unknown;
export declare function fNg(...args: unknown[]): unknown;
export declare function fAdd(...args: unknown[]): unknown;
export declare function fSub(...args: unknown[]): unknown;
export declare function fMul(...args: unknown[]): unknown;
export declare function fDiv(...args: unknown[]): unknown;
export declare function fMod(...args: unknown[]): unknown;
export declare function fLt(...args: unknown[]): unknown;
export declare function fLe(...args: unknown[]): unknown;
export declare function fGt(...args: unknown[]): unknown;
export declare function fGe(...args: unknown[]): unknown;
export declare function fEq(...args: unknown[]): unknown;
export declare function fNe(...args: unknown[]): unknown;
export declare function fMem(...args: unknown[]): unknown;
export declare function fIx(...args: unknown[]): unknown;
export declare function fIn(...args: unknown[]): unknown;
export declare function fRec(...args: unknown[]): unknown;
export declare function fMl(...args: unknown[]): unknown;
export declare function fCf(...args: unknown[]): unknown;
export declare function fCi(...args: unknown[]): unknown;
export declare function fM1(...args: unknown[]): unknown;
export declare function fMnan(...args: unknown[]): unknown;
export declare function fMrnd(...args: unknown[]): unknown;
export declare function fMabs(...args: unknown[]): unknown;
export declare function fMpow(...args: unknown[]): unknown;
export declare function fExp(...args: unknown[]): unknown;
export declare function fMkSp(...args: unknown[]): unknown;
export declare function fRegSp(...args: unknown[]): unknown;
export declare function fM(...args: unknown[]): unknown;
