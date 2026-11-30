// GENERATED shared @pyric/rules policy runtime by scripts/compile-arcade-policies.mjs. Do not edit.
const VAL_TAG = /*#__PURE__*/ Symbol('pyric.val');
class RuleError extends Error {}
class ResourceLimitError extends Error {}
function fail(m) { throw new RuleError(m); }
function limit(m) { throw new ResourceLimitError(m); }
function createBudget(b = 1000000, s) { return { b, r: b, i: 0, s }; }
function rtUsed(st) { return st.b - st.r; }
function rtTick(st, n = 1) { if ((st.r -= n) < 0) limit('Evaluation budget exceeded'); }
function read(v) { if (v instanceof RuleError) throw v; return v; }
function bool(x) { if (typeof x !== 'boolean') fail('Expected a boolean'); return x; }
function list(x) { if (!Array.isArray(x)) fail('Expected a list'); if (x.length > 4096) limit('List bound exceeded'); return x; }
function text(x) { if (typeof x !== 'string') fail('Expected a string'); if (x.length > 4096) limit('String bound exceeded'); return x; }
function valTag(x) { return x !== null && typeof x === 'object' && Object.hasOwn(x, VAL_TAG) ? x[VAL_TAG] : 0; }
function checkKey(k) { if (k.length >= 9 && (k === '__proto__' || k === 'constructor' || k === 'prototype')) fail('Missing own data value: forbidden key ' + k); return k; }
function ownData(obj, key) {
if (typeof key === 'string') checkKey(key);
const desc = Object.getOwnPropertyDescriptor(obj, key);
if (!desc || !Object.hasOwn(desc, 'value')) fail('Missing own data value');
return desc.value;
}
function logicalImpl(determining, left, right) {
let first;
try { first = bool(read(left())); }
catch (error) {
if (!(error instanceof RuleError)) throw error;
let second;
try { second = bool(read(right())); }
catch (err2) { if (!(err2 instanceof RuleError)) throw err2; throw error; }
if (second === determining) return second;
throw error;
}
return first === determining ? first : bool(read(right()));
}
function cap1(fn, a) { if (a instanceof RuleError) return a; try { return fn(a); } catch (e) { if (e instanceof RuleError) return e; throw e; } }
function cap2(fn, a, b) { if (a instanceof RuleError) return a; if (b instanceof RuleError) return b; try { return fn(a, b); } catch (e) { if (e instanceof RuleError) return e; throw e; } }
function capSt1(fn, s, a) { if (a instanceof RuleError) return a; try { return fn(s, a); } catch (e) { if (e instanceof RuleError) return e; throw e; } }
function capSt2(fn, s, a, b) { if (a instanceof RuleError) return a; if (b instanceof RuleError) return b; try { return fn(s, a, b); } catch (e) { if (e instanceof RuleError) return e; throw e; } }
function capSt3(fn, s, a, b, c) { if (a instanceof RuleError) return a; if (b instanceof RuleError) return b; if (c instanceof RuleError) return c; try { return fn(s, a, b, c); } catch (e) { if (e instanceof RuleError) return e; throw e; } }
const INT64_MIN = -(1n << 63n);
const INT64_MAX = (1n << 63n) - 1n;
const MAX_SAFE = 9007199254740991n;
const MIN_SAFE = -9007199254740991n;
const NANOS_PER_SEC = 1000000000;
const BIG_NANOS_PER_SEC = 1000000000n;
const MIN_TS_SEC = -62135596800;
const MAX_TS_SEC = 253402300799;
const MIN_TS_MS = -62135596800000n;
const MAX_TS_MS = 253402300799999n;
const MAX_DUR_SEC = 315576000000;
const BIG_MAX_DUR_SEC = 315576000000n;
const HEX = '0123456789ABCDEF';
const DUR_UNITS = {
w: 604800000000000n, d: 86400000000000n, h: 3600000000000n,
m: 60000000000n, s: 1000000000n, ms: 1000000n, ns: 1n,
};
const mapOrder = /*#__PURE__*/ new WeakMap();
class BytesVal {
constructor(d) { this.d = d; this[VAL_TAG] = 1; }
size() { return BigInt(this.d.length); }
toHexString() {
let out = '';
for (let i = 0; i < this.d.length; i++) {
const b = this.d[i];
out += HEX[b >>> 4] + HEX[b & 15];
}
return out;
}
toBase64() {
let bin = '';
for (let i = 0; i < this.d.length; i++) bin += String.fromCharCode(this.d[i]);
return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_');
}
equals(other) {
if (valTag(other) !== 1 || this.d.length !== other.d.length) return false;
for (let i = 0; i < this.d.length; i++) if (this.d[i] !== other.d[i]) return false;
return true;
}
cmp(other) {
const len = Math.min(this.d.length, other.d.length);
for (let i = 0; i < len; i++) if (this.d[i] !== other.d[i]) return this.d[i] < other.d[i] ? -1 : 1;
return this.d.length === other.d.length ? 0 : this.d.length < other.d.length ? -1 : 1;
}
}
class DurationVal {
constructor(sec, nanos) {
let s = sec + Math.trunc(nanos / NANOS_PER_SEC);
let n = nanos % NANOS_PER_SEC;
if (s > 0 && n < 0) { s -= 1; n += NANOS_PER_SEC; }
else if (s < 0 && n > 0) { s += 1; n -= NANOS_PER_SEC; }
if (!Number.isFinite(s) || Math.abs(s) > MAX_DUR_SEC) fail('Duration is not valid');
this.s = s === 0 ? 0 : s;
this.n = n === 0 ? 0 : n;
this[VAL_TAG] = 3;
}
equals(o) { return valTag(o) === 3 && this.s === o.s && this.n === o.n; }
cmp(o) { return this.s !== o.s ? this.s - o.s : this.n - o.n; }
negated() { return new DurationVal(-this.s, -this.n); }
addDur(o) { return new DurationVal(this.s + o.s, this.n + o.n); }
subDur(o) { return new DurationVal(this.s - o.s, this.n - o.n); }
}
function durFromNanos(total) {
const s = total / BIG_NANOS_PER_SEC;
if (s > BIG_MAX_DUR_SEC || s < -BIG_MAX_DUR_SEC) fail('Duration is not valid');
return new DurationVal(Number(s), Number(total % BIG_NANOS_PER_SEC));
}
class TimestampVal {
constructor(sec, nanos) {
const carry = Math.floor(nanos / NANOS_PER_SEC);
const s = sec + carry;
const n = nanos - carry * NANOS_PER_SEC;
if (!Number.isFinite(s) || s < MIN_TS_SEC || s > MAX_TS_SEC) fail('Timestamp is not valid');
this.s = s === 0 ? 0 : s;
this.n = n === 0 ? 0 : n;
this[VAL_TAG] = 2;
}
toMillis() { return this.s * 1000 + Math.floor(this.n / 1000000); }
equals(o) { return valTag(o) === 2 && this.s === o.s && this.n === o.n; }
cmp(o) { return this.s !== o.s ? this.s - o.s : this.n - o.n; }
addDur(d) { return new TimestampVal(this.s + d.s, this.n + d.n); }
subDur(d) { return new TimestampVal(this.s - d.s, this.n - d.n); }
subTs(o) { return new DurationVal(this.s - o.s, this.n - o.n); }
}
function tsFromMillis(ms) {
if (!Number.isFinite(ms)) fail('Timestamp is not valid');
const s = Math.floor(ms / 1000);
return new TimestampVal(s, (ms - s * 1000) * 1000000);
}
function tsFromYMD(y, m, d) {
if (y < 1 || y > 9999 || m < 1 || m > 12 || d < 1 || d > 31) fail('Date is not valid');
const dt = new Date(0);
dt.setUTCFullYear(y, m - 1, d);
dt.setUTCHours(0, 0, 0, 0);
if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) fail('Date is not valid');
return tsFromMillis(dt.getTime());
}
class SetVal {
constructor(st, items) {
this.items = [];
this[VAL_TAG] = 4;
for (const item of items) {
rtTick(st);
if (!this.items.some((e) => setEq(st, e, item))) this.items.push(item);
}
}
equals(st, o) {
if (valTag(o) !== 4 || o.items.length !== this.items.length) return false;
return this.items.every((item) => o.items.some((cand) => setEq(st, item, cand)));
}
has(st, el) { return this.items.some((item) => setEq(st, item, el)); }
}
class MapDiffVal {
constructor(before, after) { this.before = before; this.after = after; this[VAL_TAG] = 5; }
addedKeys(st) { return new SetVal(st, Object.keys(this.after).filter((k) => !Object.hasOwn(this.before, k))); }
removedKeys(st) { return new SetVal(st, Object.keys(this.before).filter((k) => !Object.hasOwn(this.after, k))); }
changedKeys(st) {
return new SetVal(st, Object.keys(this.after).filter((k) => Object.hasOwn(this.before, k) && !setEq(st, this.before[k], this.after[k])));
}
affectedKeys(st) {
const keys = new Set([...Object.keys(this.before), ...Object.keys(this.after)]);
return new SetVal(st, [...keys].filter((k) => !Object.hasOwn(this.before, k) || !Object.hasOwn(this.after, k) || !setEq(st, this.before[k], this.after[k])));
}
unchangedKeys(st) {
return new SetVal(st, Object.keys(this.before).filter((k) => Object.hasOwn(this.after, k) && setEq(st, this.before[k], this.after[k])));
}
}
function isInt(x) { return typeof x === 'bigint'; }
function isFloat(x) { return typeof x === 'number'; }
function isNum(x) { return typeof x === 'number' || typeof x === 'bigint'; }
function asDouble(x) { return typeof x === 'number' ? x : typeof x === 'bigint' ? Number(x) : undefined; }
function isMap(x) {
if (x === null || typeof x !== 'object' || Array.isArray(x)) return false;
if (x[_EXP] !== undefined) return true;
const proto = Object.getPrototypeOf(x);
return proto === null || proto === Object.prototype;
}
function checkInt64(n) {
if (n < INT64_MIN || n > INT64_MAX) fail('Integer value is out of range');
return n;
}
function requireInt(x) {
if (typeof x !== 'bigint') fail('Expected an integer');
return checkInt64(x);
}
function intIndex(x) {
const n = requireInt(x);
if (n < MIN_SAFE || n > MAX_SAFE) fail('Index outside collection');
return Number(n);
}
function intOp(op, a, b) {
switch (op) {
case '+': return checkInt64(a + b);
case '-': return checkInt64(a - b);
case '*': return checkInt64(a * b);
case '/':
if (b === 0n) fail('Divide by zero error.');
if (a === INT64_MIN && b === -1n) return INT64_MIN;
return a / b;
case '%':
if (b === 0n) fail('Divide by zero error.');
return a % b;
default: fail('Unknown integer op');
}
}
function floatOp(op, a, b) {
switch (op) {
case '+': return a + b;
case '-': return a - b;
case '*': return a * b;
case '/': return a / b;
case '%': return a % b;
default: fail('Unknown float op');
}
}
function saturateInt(v, fn) {
if (Number.isNaN(v)) return 0n;
if (v <= -(2 ** 63)) return INT64_MIN;
if (v >= 2 ** 63) return INT64_MAX;
return BigInt(fn(v));
}
function formatFloat(value) {
if (Number.isNaN(value)) return 'NaN';
if (value === Infinity) return 'Infinity';
if (value === -Infinity) return '-Infinity';
if (value === 0) return Object.is(value, -0) ? '-0.0' : '0.0';
const mag = Math.abs(value);
if (mag >= 1e-3 && mag < 1e7) {
const t = String(value);
return t.includes('.') ? t : t + '.0';
}
const s = value.toExponential();
const chosen = s.includes('.') ? s : (Number(value.toExponential(1)) === value ? value.toExponential(1) : s);
const [d, e] = chosen.split('e');
return (d.includes('.') ? d : d + '.0') + 'E' + Number(e);
}
function intIsFloat(i, f) { return Number.isInteger(f) && BigInt(f) === i; }
function cmpNum(mode, a, b) {
const ai = typeof a === 'bigint';
const bi = typeof b === 'bigint';
if (ai && bi) return a === b;
const af = typeof a === 'number';
const bf = typeof b === 'number';
if (af && bf) {
if (mode === 1) return a === b && Object.is(a, b);
if (mode === 3) return a === b || (a !== a && b !== b);
return a === b;
}
if (mode === 1 || mode === 2) return false;
if (mode === 3) return ai ? intIsFloat(a, b) : intIsFloat(b, a);
return (ai ? Number(a) : a) === (bi ? Number(b) : b);
}
function valsEq(st, a, b, mode) {
rtTick(st);
const aNum = typeof a === 'number' || typeof a === 'bigint';
const bNum = typeof b === 'number' || typeof b === 'bigint';
if (aNum || bNum) return aNum && bNum && cmpNum(mode, a, b);
if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return a === b;
const at = Object.hasOwn(a, VAL_TAG) ? a[VAL_TAG] : 0;
if (at >= 1 && at <= 4) return at === 4 ? a.equals(st, b) : a.equals(b);
const bt = Object.hasOwn(b, VAL_TAG) ? b[VAL_TAG] : 0;
if (bt >= 1 && bt <= 4) return bt === 4 ? b.equals(st, a) : b.equals(a);
const entryMode = mode === 3 ? 3 : 1;
if (Array.isArray(a) || Array.isArray(b)) {
if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
for (let i = 0; i < a.length; i++) if (!valsEq(st, a[i], b[i], entryMode)) return false;
return true;
}
if (isMap(a) || isMap(b)) {
if (!isMap(a) || !isMap(b)) return false;
const ak = Object.keys(a);
if (ak.length !== Object.keys(b).length) return false;
for (let i = 0; i < ak.length; i++) {
const k = ak[i];
if (!Object.hasOwn(b, k) || !valsEq(st, a[k], b[k], entryMode)) return false;
}
return true;
}
return a === b;
}
function eq(st, a, b) { return valsEq(st, a, b, 0); }
function listEq(st, a, b) { return valsEq(st, a, b, 2); }
function setEq(st, a, b) { return valsEq(st, a, b, 3); }
function cmpCodePoints(a, b) {
const len = Math.min(a.length, b.length);
for (let i = 0; i < len; i++) {
if (a.charCodeAt(i) !== b.charCodeAt(i)) return a.codePointAt(i) - b.codePointAt(i);
}
return a.length - b.length;
}
function conv(name, x) {
if (name === 'int') {
if (isInt(x)) return x;
if (isFloat(x)) return saturateInt(x, Math.trunc);
if (typeof x === 'string') {
if (!/^[+-]?\d+$/.test(x)) fail('Type conversion error');
return checkInt64(BigInt(x));
}
fail('Unsupported int() conversion');
}
if (name === 'float') {
if (isFloat(x)) return x;
if (isInt(x)) return Number(x);
if (typeof x === 'string') {
const t = x.replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, '');
if (/^[+-]?(?:NaN|Infinity|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?[fFdD]?)$/.test(t)) {
return parseFloat(t.replace(/[fFdD]$/, ''));
}
fail('Type conversion error');
}
fail('Unsupported float() conversion');
}
if (name === 'string') {
if (typeof x === 'string') return text(x);
if (isFloat(x)) return formatFloat(x);
if (isInt(x) || typeof x === 'boolean') return String(x);
if (x === null) return 'null';
fail('Unsupported string() conversion');
}
fail('Unknown conversion ' + name);
}
function nsMath(fn, a0, a1, arity) {
if (!isNum(a0) || (arity > 1 && !isNum(a1))) fail('Expected numeric argument for math.' + fn);
if (fn === 'abs') return isInt(a0) ? (a0 < 0n && a0 !== INT64_MIN ? -a0 : a0) : Math.abs(a0);
if (fn === 'ceil') return Math.ceil(asDouble(a0));
if (fn === 'floor') return Math.floor(asDouble(a0));
if (fn === 'round') return isInt(a0) ? a0 : saturateInt(a0, Math.round);
if (fn === 'sqrt') return Math.sqrt(asDouble(a0));
if (fn === 'pow') return Math.pow(asDouble(a0), asDouble(a1));
if (fn === 'isNaN') return Number.isNaN(asDouble(a0));
if (fn === 'sin') return Math.sin(asDouble(a0));
if (fn === 'cos') return Math.cos(asDouble(a0));
if (fn === 'log1p') return Math.log1p(asDouble(a0));
fail('Unknown math method ' + fn);
}
function nsTimestamp(fn, a0, a1, a2) {
if (fn === 'value') {
const ms = requireInt(a0);
if (ms < MIN_TS_MS || ms > MAX_TS_MS) fail('Timestamp out of range');
return tsFromMillis(Number(ms));
}
if (fn === 'date') {
return tsFromYMD(Number(requireInt(a0)), Number(requireInt(a1)), Number(requireInt(a2)));
}
fail('Unknown timestamp method ' + fn);
}
function nsDuration(fn, a0, a1, a2, a3) {
if (fn === 'value') {
const mag = requireInt(a0);
const u = text(a1);
if (!Object.hasOwn(DUR_UNITS, u)) fail('Unknown duration unit');
return durFromNanos(mag * DUR_UNITS[u]);
}
if (fn === 'time') {
const h = requireInt(a0), m = requireInt(a1), s = requireInt(a2), n = requireInt(a3);
return durFromNanos((h * 3600n + m * 60n + s) * BIG_NANOS_PER_SEC + n);
}
if (fn === 'abs') {
if (valTag(a0) !== 3) fail('Expected a duration');
return new DurationVal(Math.abs(a0.s), Math.abs(a0.n));
}
fail('Unknown duration method ' + fn);
}
function ns(space, fn, ...args) {
if (space === 'math') {
if (args.some((a) => !isNum(a))) fail('Expected numeric argument for math.' + fn);
return nsMath(fn, args[0], args[1], args.length);
}
if (space === 'timestamp') return nsTimestamp(fn, args[0], args[1], args[2]);
if (space === 'duration') return nsDuration(fn, args[0], args[1], args[2], args[3]);
fail('Unknown namespace ' + space);
}
let _re2St = null;
function tick(amount = 1) {
if (_re2St === null) limit('Missing active evaluation budget');
rtTick(_re2St, amount);
}
const RE2_MAX_STATES = 20000;
const RE2_GEN_CATS = /*#__PURE__*/ new Set([
'C','Cc','Cf','Co','Cs','L','Ll','Lm','Lo','Lt','Lu','M','Mc','Me','Mn',
'N','Nd','Nl','No','P','Pc','Pd','Pe','Pf','Pi','Po','Ps','S','Sc','Sk',
'Sm','So','Z','Zl','Zp','Zs','Any',
]);
const RE2_SHORT_CATS = /*#__PURE__*/ new Set(['C','L','M','N','P','S','Z']);
const RE2_ORBIT_MAP = /*#__PURE__*/ (() => {
const groups = [
[0x004b,0x006b,0x212a],[0x0053,0x0073,0x017f],[0x00b5,0x039c,0x03bc],
[0x00c5,0x00e5,0x212b],[0x01c4,0x01c5,0x01c6],[0x01c7,0x01c8,0x01c9],
[0x01ca,0x01cb,0x01cc],[0x01f1,0x01f2,0x01f3],[0x1e60,0x1e61,0x1e9b],
[0x0345,0x0399,0x03b9,0x1fbe],[0x0392,0x03b2,0x03d0],[0x0395,0x03b5,0x03f5],
[0x0398,0x03b8,0x03d1,0x03f4],[0x039a,0x03ba,0x03f0],[0x03a0,0x03c0,0x03d6],
[0x03a1,0x03c1,0x03f1],[0x03a3,0x03c2,0x03c3],[0x03a6,0x03c6,0x03d5],
[0x03a9,0x03c9,0x2126],[0x0412,0x0432,0x1c80],[0x0414,0x0434,0x1c81],
[0x041e,0x043e,0x1c82],[0x0421,0x0441,0x1c83],[0x0422,0x0442,0x1c84,0x1c85],
[0x042a,0x044a,0x1c86],[0x0462,0x0463,0x1c87],[0xa64a,0xa64b,0x1c88],
[0x00df,0x1e9e],[0x0390,0x1fd3],[0x03b0,0x1fe3],[0x1fb3,0x1fbc],
[0x1fc3,0x1fcc],[0x1ff3,0x1ffc],[0xfb05,0xfb06],
];
for (const base of [0x1f80, 0x1f90, 0x1fa0]) {
for (let i = 0; i < 8; i++) groups.push([base + i, base + 8 + i]);
}
const map = new Map();
for (const cps of groups) {
const chars = cps.map((cp) => String.fromCodePoint(cp));
for (const ch of chars) map.set(ch, chars);
}
return map;
})();
const re2PairCache = /*#__PURE__*/ new Map();
const re2CacheSet = (k, v) => { if (re2PairCache.size >= 4096) re2PairCache.clear(); re2PairCache.set(k, v); };
function re2Orbit(ch) {
const special = RE2_ORBIT_MAP.get(ch);
if (special !== undefined) return special;
const cached = re2PairCache.get(ch);
if (cached !== undefined) return cached;
const lo = ch.toLowerCase();
if (lo !== ch && Array.from(lo).length === 1 && lo.toUpperCase() === ch) {
const pair = [ch, lo];
re2CacheSet(ch, pair);
re2CacheSet(lo, pair);
return pair;
}
const up = ch.toUpperCase();
if (up !== ch && Array.from(up).length === 1 && up.toLowerCase() === ch) {
const pair = [ch, up];
re2CacheSet(ch, pair);
re2CacheSet(up, pair);
return pair;
}
const single = [ch];
re2CacheSet(ch, single);
return single;
}
function re2Word(c) {
if (!c || c.length !== 1) return false;
const k = c.charCodeAt(0);
return (k >= 48 && k <= 57) || (k >= 65 && k <= 90) || (k >= 97 && k <= 122) || k === 95;
}
function re2PosixSpace(c) {
return c === ' ' || c === '\t' || c === '\n' || c === '\r' || c === '\f' || c === '\v';
}
function re2PerlSpace(c) {
return c === ' ' || c === '\t' || c === '\n' || c === '\r' || c === '\f';
}
function re2IsAsciiAlnum(c) {
if (!c || c.length !== 1) return false;
const k = c.charCodeAt(0);
return (k >= 48 && k <= 57) || (k >= 65 && k <= 90) || (k >= 97 && k <= 122);
}
function re2Posix(name) {
switch (name) {
case 'alnum': return (c) => /^[0-9A-Za-z]$/.test(c);
case 'alpha': return (c) => /^[A-Za-z]$/.test(c);
case 'ascii': return (c) => c.length === 1 && c.charCodeAt(0) <= 127;
case 'blank': return (c) => c === ' ' || c === '\t';
case 'cntrl': return (c) => c.length === 1 && (c.charCodeAt(0) <= 31 || c.charCodeAt(0) === 127);
case 'digit': return (c) => c >= '0' && c <= '9';
case 'graph': return (c) => c.length === 1 && c.charCodeAt(0) >= 33 && c.charCodeAt(0) <= 126;
case 'lower': return (c) => c >= 'a' && c <= 'z';
case 'print': return (c) => c.length === 1 && c.charCodeAt(0) >= 32 && c.charCodeAt(0) <= 126;
case 'punct': return (c) => /^[!-\/:-@\[-\`{-~]$/.test(c);
case 'space': return re2PosixSpace;
case 'upper': return (c) => c >= 'A' && c <= 'Z';
case 'word': return re2Word;
case 'xdigit': return (c) => /^[0-9A-Fa-f]$/.test(c);
default: fail('Unknown POSIX class: ' + name);
}
}
function re2UnicodeProp(spec, neg, ci) {
if (!spec) fail('Invalid Unicode property class');
const hasCaret = spec[0] === '^';
const name = hasCaret ? spec.slice(1) : spec;
if (!/^[A-Za-z_]+$/.test(name)) fail('Invalid Unicode property class: ' + spec);
const prop = RE2_GEN_CATS.has(name) ? name : 'Script=' + name;
const inv = neg !== hasCaret;
let re;
try { re = new RegExp('^\\p{' + prop + '}$', 'u'); }
catch { fail('Invalid Unicode property class: ' + spec); }
return (c) => {
const hit = ci ? re2Orbit(c).some((p) => re.test(p)) : re.test(c);
return inv ? !hit : hit;
};
}
function re2Octal(pat, pos, inClass) {
const rest = pat.slice(pos);
const m3 = /^[0-3][0-7]{2}/.exec(rest);
if (m3) return [String.fromCodePoint(parseInt(m3[0], 8)), pos + 3];
if (inClass) {
const m2 = /^[1-7][0-7]/.exec(rest);
if (m2) return [String.fromCodePoint(parseInt(m2[0], 8)), pos + 2];
}
const m0 = /^0[0-7]{0,2}/.exec(rest);
if (m0) return [String.fromCodePoint(parseInt(m0[0], 8)), pos + m0[0].length];
return null;
}
function re2EscapeChar(pat, pos, inClass) {
if (pos >= pat.length) fail('Trailing backslash in regex');
const c = pat[pos];
if (c === 't') return ['\t', pos + 1];
if (c === 'n') return ['\n', pos + 1];
if (c === 'r') return ['\r', pos + 1];
if (c === 'f') return ['\f', pos + 1];
if (c === 'v') return ['\v', pos + 1];
if (c === 'a') return ['\x07', pos + 1];
const oct = re2Octal(pat, pos, inClass);
if (oct) return oct;
if (c === 'x') {
if (pat[pos + 1] === '{') {
const end = pat.indexOf('}', pos + 2);
if (end === -1) fail('Unclosed hex escape');
const hex = pat.slice(pos + 2, end);
if (!/^[0-9A-Fa-f]{1,8}$/.test(hex)) fail('Invalid hex escape');
const cp = parseInt(hex, 16);
if (!Number.isSafeInteger(cp) || cp > 0x10ffff) fail('Hex escape out of Unicode range');
return [String.fromCodePoint(cp), end + 1];
}
const hex = pat.slice(pos + 1, pos + 3);
if (!/^[0-9A-Fa-f]{2}$/.test(hex)) fail('Invalid hex escape');
return [String.fromCharCode(parseInt(hex, 16)), pos + 3];
}
if (re2IsAsciiAlnum(c)) fail('Invalid escape sequence: \\' + c);
const cp = pat.codePointAt(pos);
const ch = String.fromCodePoint(cp);
return [ch, pos + ch.length];
}
function re2FoldEq(a, b, ci) {
if (!ci || a === b) return a === b;
return re2Orbit(a).includes(b);
}
function re2ClassTest(pat, start, ci) {
let pos = start + 1;
const neg = pat[pos] === '^';
if (neg) pos++;
const tests = [];
const readAtom = () => {
const pm = /^\[:(\^?)([^:\]]*):\]/.exec(pat.slice(pos));
if (pm) {
const base = re2Posix(pm[2]);
const inv = pm[1] === '^';
pos += pm[0].length;
return { fn: (c) => { const hit = ci ? re2Orbit(c).some((p) => base(p)) : base(c); return inv ? !hit : hit; } };
}
if (pat[pos] === '\\') {
const nx = pat[pos + 1];
if (nx === 'd' || nx === 'D' || nx === 'w' || nx === 'W' || nx === 's' || nx === 'S') {
pos += 2;
return { fn: re2ShortClass(nx) };
}
if ((nx === 'p' || nx === 'P') && pat[pos + 2] === '{') {
const end = pat.indexOf('}', pos + 3);
if (end === -1) fail('Unclosed Unicode property class');
const spec = pat.slice(pos + 3, end);
pos = end + 1;
return { fn: re2UnicodeProp(spec, nx === 'P', ci) };
}
if ((nx === 'p' || nx === 'P') && /[A-Za-z]/.test(pat[pos + 2] || '')) {
const spec = pat[pos + 2];
if (!RE2_SHORT_CATS.has(spec)) fail('Invalid Unicode property class: \\' + nx + spec);
pos += 3;
return { fn: re2UnicodeProp(spec, nx === 'P', ci) };
}
const [ch, nextPos] = re2EscapeChar(pat, pos + 1, true);
pos = nextPos;
return { ch };
}
const cp = pat.codePointAt(pos);
const ch = String.fromCodePoint(cp);
pos += ch.length;
return { ch };
};
let first = true;
while (pos < pat.length && (first || pat[pos] !== ']')) {
first = false;
const left = readAtom();
if (pat[pos] === '-' && pat[pos + 1] !== undefined && pat[pos + 1] !== ']') {
if (left.ch === undefined) fail('Invalid character class range');
pos++;
const right = readAtom();
if (right.ch === undefined) fail('Invalid character class range');
const lo = left.ch.codePointAt(0), hi = right.ch.codePointAt(0);
if (lo > hi) fail('Invalid character class range');
tests.push((c) => {
const cp = c.codePointAt(0);
if (cp >= lo && cp <= hi) return true;
if (!ci) return false;
return re2Orbit(c).some((p) => { const pc = p.codePointAt(0); return pc >= lo && pc <= hi; });
});
} else if (left.fn) {
tests.push(left.fn);
} else {
const target = left.ch;
tests.push((c) => re2FoldEq(c, target, ci));
}
}
if (pat[pos] !== ']') fail('Unclosed character class');
const fn = (c) => {
const hit = tests.some((t) => t(c));
return neg ? !hit : hit;
};
return [fn, pos + 1];
}
function re2ShortClass(esc) {
if (esc === 'd') return (c) => c >= '0' && c <= '9';
if (esc === 'D') return (c) => !(c >= '0' && c <= '9');
if (esc === 'w') return re2Word;
if (esc === 'W') return (c) => !re2Word(c);
if (esc === 's') return re2PerlSpace;
return (c) => !re2PerlSpace(c);
}
function re2Parse(pat) {
let pos = 0, ci = false, ml = false, dotAll = false, ungreedy = false, groups = 0;
const named = Object.create(null);
const applyFlags = (fl) => {
let off = false;
for (const f of fl) {
if (f === '-') off = true;
else if (f === 'i') ci = !off;
else if (f === 'm') ml = !off;
else if (f === 's') dotAll = !off;
else if (f === 'U') ungreedy = !off;
else fail('Unsupported regex flag: ' + f);
}
};
const parseAlt = (outer) => {
const union = new Set();
const branch = () => {
const local = new Set();
const node = parseSeq(outer, local);
for (const n of local) union.add(n);
return node;
};
let left = branch();
while (pos < pat.length && pat[pos] === '|') {
pos++;
left = { k: 'alt', a: left, b: branch() };
}
return [left, union];
};
const parseSeq = (outer, local) => {
const items = [];
while (pos < pat.length && pat[pos] !== '|' && pat[pos] !== ')') {
if (pat.startsWith('\\Q', pos)) {
const end = pat.indexOf('\\E', pos + 2);
const stop = end === -1 ? pat.length : end;
const f = ci;
const lits = Array.from(pat.slice(pos + 2, stop)).map((ch) => ({ k: 'ch', fn: (c) => re2FoldEq(c, ch, f) }));
pos = end === -1 ? stop : end + 2;
const last = lits.pop();
if (last) { items.push(...lits, parseQuant(last, outer, local)); }
} else {
items.push(parseQuant(undefined, outer, local));
}
}
if (items.length === 0) return { k: 'empty' };
return items.length === 1 ? items[0] : { k: 'seq', items };
};
const isQuantAt = (i) => {
const c = pat[i];
return c === '*' || c === '+' || c === '?' || (c === '{' && /^\{\d+(?:,\d*)?\}/.test(pat.slice(i)));
};
const parseQuant = (preset, outer, local) => {
const node = preset || parseAtom(outer, local);
if (pos >= pat.length || !isQuantAt(pos)) return node;
if (node.k === 'as' || node.noQ) fail('Invalid regular expression: nothing to repeat');
const ch = pat[pos];
let min, max;
if (ch === '*' || ch === '+' || ch === '?') {
pos++;
min = ch === '+' ? 1 : 0;
max = ch === '?' ? 1 : Infinity;
} else {
const m = /^\{(\d+)(?:,(\d*))?\}/.exec(pat.slice(pos));
pos += m[0].length;
min = Number(m[1]);
max = m[2] === undefined ? min : (m[2] === '' ? Infinity : Number(m[2]));
if (min > max || min > 1000 || (max !== Infinity && max > 1000)) fail('Invalid repeat count');
}
const lazy = pat[pos] === '?';
if (lazy) pos++;
if (pos < pat.length && isQuantAt(pos)) fail('Invalid regular expression: nothing to repeat');
return { k: 'rep', body: node, min, max, greedy: lazy === ungreedy };
};
const parseAtom = (outer, local) => {
const ch = pat[pos];
if (ch === ')' || isQuantAt(pos)) fail('Unexpected regex token: ' + ch);
if (ch === '(') {
pos++;
const sCi = ci, sMl = ml, sDa = dotAll, sUg = ungreedy;
let cap;
if (pat[pos] !== '?') cap = ++groups;
else {
pos++;
if (pat[pos] === '=' || pat[pos] === '!' || (pat[pos] === '<' && (pat[pos + 1] === '=' || pat[pos + 1] === '!'))) {
fail('RE2 does not support lookaround');
}
if (pat[pos] === ':') pos++;
else if (pat[pos] === '<' || (pat[pos] === 'P' && pat[pos + 1] === '<')) {
const ns = pat.indexOf('<', pos) + 1;
const ne = pat.indexOf('>', ns);
if (ne === -1) fail('Unclosed group name');
const gname = pat.slice(ns, ne);
if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(gname)) fail('Invalid group specifier name: ' + gname);
if (outer(gname) || local.has(gname)) fail('Duplicate group specifier name: ' + gname);
cap = ++groups;
local.add(gname);
named[gname] = cap;
pos = ne + 1;
} else {
const fm = /^([imsU-]+)/.exec(pat.slice(pos));
if (!fm) fail('Unsupported group syntax');
applyFlags(fm[1]);
pos += fm[0].length;
if (pat[pos] === ')') {
pos++;
if (pat[pos] === '{') fail('Invalid regular expression: nothing to repeat');
return { k: 'empty', noQ: true };
}
if (pat[pos] === ':') pos++;
else fail('Invalid inline flag group');
}
}
const subOuter = local.size ? (g) => outer(g) || local.has(g) : outer;
const [inner, innerNames] = parseAlt(subOuter);
for (const n of innerNames) local.add(n);
if (pat[pos] !== ')') fail('Unclosed regex group');
pos++;
ci = sCi; ml = sMl; dotAll = sDa; ungreedy = sUg;
return cap === undefined
? (inner.k === 'as' || inner.noQ ? { k: 'seq', items: [inner] } : inner)
: { k: 'seq', items: [inner], cap };
}
if (ch === '[') {
const [fn, nextPos] = re2ClassTest(pat, pos, ci);
pos = nextPos;
return { k: 'ch', fn };
}
if (ch === '^') { pos++; const m = ml; return { k: 'as', fn: (s, p) => p === 0 || (m && p > 0 && s[p - 1] === '\n') }; }
if (ch === '$') { pos++; const m = ml; return { k: 'as', fn: (s, p) => p === s.length || (m && p < s.length && s[p] === '\n') }; }
if (ch === '.') { pos++; const da = dotAll; return { k: 'ch', fn: (c) => da || c !== '\n' }; }
if (ch === '\\') {
const esc = pat[pos + 1];
if (esc === undefined) fail('Trailing backslash in regex');
const oct = re2Octal(pat, pos + 1, false);
if (oct) {
pos = oct[1];
const f = ci;
return { k: 'ch', fn: (c) => re2FoldEq(c, oct[0], f) };
}
if (esc >= '1' && esc <= '9') fail('RE2 does not support backreferences');
if (esc === 'b') { pos += 2; return { k: 'as', fn: (s, p) => re2Word(s[p - 1]) !== re2Word(s[p]) }; }
if (esc === 'B') { pos += 2; return { k: 'as', fn: (s, p) => re2Word(s[p - 1]) === re2Word(s[p]) }; }
if (esc === 'A') { pos += 2; return { k: 'as', fn: (_s, p) => p === 0 }; }
if (esc === 'z') { pos += 2; return { k: 'as', fn: (s, p) => p === s.length }; }
if (esc === 'd' || esc === 'D' || esc === 'w' || esc === 'W' || esc === 's' || esc === 'S') {
pos += 2;
return { k: 'ch', fn: re2ShortClass(esc) };
}
if ((esc === 'p' || esc === 'P') && pat[pos + 2] === '{') {
const end = pat.indexOf('}', pos + 3);
if (end === -1) fail('Unclosed Unicode property class');
const spec = pat.slice(pos + 3, end);
pos = end + 1;
return { k: 'ch', fn: re2UnicodeProp(spec, esc === 'P', ci) };
}
if ((esc === 'p' || esc === 'P') && /[A-Za-z]/.test(pat[pos + 2] || '')) {
const spec = pat[pos + 2];
if (!RE2_SHORT_CATS.has(spec)) fail('Invalid Unicode property class: \\' + esc + spec);
pos += 3;
return { k: 'ch', fn: re2UnicodeProp(spec, esc === 'P', ci) };
}
const [lit, nextPos] = re2EscapeChar(pat, pos + 1, false);
pos = nextPos;
const f = ci;
return { k: 'ch', fn: (c) => re2FoldEq(c, lit, f) };
}
const cp = pat.codePointAt(pos);
const lit = String.fromCodePoint(cp);
pos += lit.length;
const f = ci;
return { k: 'ch', fn: (c) => re2FoldEq(c, lit, f) };
};
const [ast] = parseAlt(() => false);
if (pos !== pat.length) fail('Unexpected trailing ) in regex');
return { ast, groups, named };
}
function re2Build(ast) {
const states = [{ k: 'acc' }];
const add = (st) => {
if (states.length >= RE2_MAX_STATES) fail('Regex exceeds state limit');
if ((states.length & 15) === 0) tick();
const id = states.length;
states.push(st);
return id;
};
const emit = (node, out) => {
if (node.k === 'empty') return out;
if (node.k === 'ch') return add({ k: 'ch', fn: node.fn, out });
if (node.k === 'as') return add({ k: 'as', fn: node.fn, out });
if (node.k === 'seq') {
let cur = node.cap === undefined ? out : add({ k: 'save', slot: 2 * node.cap + 1, out });
for (let i = node.items.length - 1; i >= 0; i--) cur = emit(node.items[i], cur);
return node.cap === undefined ? cur : add({ k: 'save', slot: 2 * node.cap, out: cur });
}
if (node.k === 'alt') return add({ k: 'split', a: emit(node.a, out), b: emit(node.b, out) });
const mk = (more, exit) => node.greedy === false ? { k: 'split', a: exit, b: more } : { k: 'split', a: more, b: exit };
let tail = out;
if (node.max === Infinity) {
const sp = add(mk(0, out));
states[sp] = mk(emit(node.body, sp), out);
tail = sp;
} else {
for (let k = node.min; k < node.max; k++) tail = add(mk(emit(node.body, tail), tail));
}
for (let k = node.min - 1; k >= 0; k--) tail = emit(node.body, tail);
return tail;
};
return { states, start: emit(ast, 0) };
}
function re2Matches(subject, pattern) {
text(subject); text(pattern);
const { ast } = re2Parse(pattern);
const nfa = re2Build(ast);
const chars = Array.from(subject);
const marks = new Uint32Array(nfa.states.length);
let mark = 0, steps = 0;
const close = (seeds, pos) => {
mark++;
const stack = [...seeds], out = [];
while (stack.length) {
if ((++steps & 7) === 0) tick();
const id = stack.pop();
if (marks[id] === mark) continue;
marks[id] = mark;
const st = nfa.states[id];
if (st.k === 'split') stack.push(st.b, st.a);
else if (st.k === 'save') stack.push(st.out);
else if (st.k === 'as') { if (st.fn(chars, pos)) stack.push(st.out); }
else out.push(id);
}
return out;
};
let cur = close([nfa.start], 0);
for (let i = 0; i < chars.length && cur.length; i++) {
tick();
const next = [];
for (const id of cur) {
if ((++steps & 7) === 0) tick();
const st = nfa.states[id];
if (st.k === 'ch' && st.fn(chars[i])) next.push(st.out);
}
cur = close(next, i + 1);
}
return cur.includes(0);
}
function re2Find(chars, nfa, groupCount, startPos) {
const slotsLen = 2 * (groupCount + 1);
let steps = 0;
const addThread = (list, seen, id, slots, pos) => {
if ((++steps & 7) === 0) tick();
if (seen.has(id)) return;
seen.add(id);
const st = nfa.states[id];
if (st.k === 'split') {
addThread(list, seen, st.a, slots, pos);
addThread(list, seen, st.b, slots, pos);
} else if (st.k === 'save') {
tick(1 + (slotsLen >> 3));
const next = slots.slice();
next[st.slot] = pos;
addThread(list, seen, st.out, next, pos);
} else if (st.k === 'as') {
if (st.fn(chars, pos)) addThread(list, seen, st.out, slots, pos);
} else {
list.push({ id, slots });
}
};
let cur = [], best = null;
for (let pos = startPos; pos <= chars.length; pos++) {
tick();
if (best === null) {
const init = new Array(slotsLen).fill(-1);
init[0] = pos;
const seenStart = new Set(cur.map((t) => t.id));
addThread(cur, seenStart, nfa.start, init, pos);
}
const next = [], seenNext = new Set();
for (const th of cur) {
if ((++steps & 7) === 0) tick();
const st = nfa.states[th.id];
if (st.k === 'acc') {
const done = th.slots.slice();
done[1] = pos;
best = done;
break;
}
if (pos < chars.length && st.k === 'ch' && st.fn(chars[pos])) {
addThread(next, seenNext, st.out, th.slots, pos + 1);
}
}
cur = next;
if (cur.length === 0 && best !== null) break;
}
return best;
}
function re2Subject(subject) {
const chars = Array.from(subject);
const offsets = [];
const charAt = new Int32Array(subject.length + 1).fill(-1);
let off = 0;
for (let i = 0; i < chars.length; i++) {
offsets.push(off);
charAt[off] = i;
off += chars[i].length;
}
offsets.push(off);
charAt[off] = chars.length;
return {
find(nfa, groups, from) {
const idx = charAt[from];
if (idx >= 0) {
const m = re2Find(chars, nfa, groups, idx);
return m ? m.map((p) => p < 0 ? -1 : offsets[p]) : null;
}
const nextIdx = charAt[from + 1];
const subChars = [subject[from - 1], subject[from], ...chars.slice(nextIdx)];
const m = re2Find(subChars, nfa, groups, 1);
if (!m) return null;
return m.map((p) => p < 0 ? -1 : p === 1 ? from : offsets[nextIdx + p - 2]);
},
};
}
function re2Split(subject, pattern) {
text(subject); text(pattern);
const { ast, groups } = re2Parse(pattern);
const nfa = re2Build(ast);
const sub = re2Subject(subject);
if (subject.length === 0) return sub.find(nfa, groups, 0) === null ? [''] : [];
const pieces = [];
let pieceStart = 0, from = 0;
while (from < subject.length) {
const m = sub.find(nfa, groups, from);
if (!m || m[0] >= subject.length) break;
if (m[1] === pieceStart) { from = m[0] + 1; continue; }
pieces.push(subject.slice(pieceStart, m[0]));
pieceStart = m[1];
from = pieceStart;
}
pieces.push(subject.slice(pieceStart));
while (pieces.length > 1 && pieces[pieces.length - 1] === '') pieces.pop();
return pieces;
}
function re2Replace(subject, pattern, replacement) {
text(subject); text(pattern); text(replacement);
const { ast, groups, named } = re2Parse(pattern);
const nfa = re2Build(ast);
const sub = re2Subject(subject);
let out = '', copied = 0, from = 0;
while (from <= subject.length) {
const m = sub.find(nfa, groups, from);
if (!m) break;
out += subject.slice(copied, m[0]);
const gs = [];
for (let g = 0; g <= groups; g++) {
const a = m[2 * g], b = m[2 * g + 1];
gs.push(a >= 0 && b >= a ? subject.slice(a, b) : '');
}
for (let i = 0; i < replacement.length; ) {
const c = replacement[i];
if (c === '\\') {
if (i + 1 >= replacement.length) fail('Invalid replace escape');
out += replacement[i + 1]; i += 2; continue;
}
if (c !== '$') { out += c; i++; continue; }
if (replacement[i + 1] === '{') {
const end = replacement.indexOf('}', i + 2);
if (end === -1) fail('Unclosed group reference');
const name = replacement.slice(i + 2, end);
if (!Object.hasOwn(named, name)) fail('Unknown group: ' + name);
out += gs[named[name]] || ''; i = end + 1; continue;
}
const d = replacement[i + 1];
if (d === undefined || d < '0' || d > '9') fail('Illegal group reference');
let num = Number(d), end = i + 2;
while (end < replacement.length && replacement[end] >= '0' && replacement[end] <= '9') {
const nextNum = num * 10 + Number(replacement[end]);
if (nextNum > groups) break;
num = nextNum; end++;
}
if (num > groups) fail('Group index out of range');
out += gs[num] || ''; i = end;
}
copied = m[1];
from = m[1] === m[0] ? m[1] + 1 : m[1];
}
return text(out + subject.slice(copied));
}
function re2MatchesSt(st, subject, pattern) {
const prev = _re2St;
_re2St = st;
try { return re2Matches(subject, pattern); }
finally { _re2St = prev; }
}
function re2SplitSt(st, subject, pattern) {
const prev = _re2St;
_re2St = st;
try { return re2Split(subject, pattern); }
finally { _re2St = prev; }
}
function re2ReplaceSt(st, subject, pattern, replacement) {
const prev = _re2St;
_re2St = st;
try { return re2Replace(subject, pattern, replacement); }
finally { _re2St = prev; }
}
let _utf8Enc;
function uMeth(n) { fail('Unknown method ' + n); }
function member(xs, key) {
if (!isMap(xs)) fail('Expected a record for member access');
return ownData(xs, key);
}
function index(xs, i) {
if (typeof xs === 'string' || Array.isArray(xs)) {
const idx = intIndex(i);
if (idx < 0 || idx >= xs.length) fail('Index outside collection');
return typeof xs === 'string' ? text(xs)[idx] : ownData(xs, idx);
}
if (!isMap(xs) || typeof i !== 'string') fail('Expected a record key');
return ownData(xs, i);
}
function indexAt(i, xs) {
return index(xs, i);
}
function slice(st, xs, start, end) {
const from = requireInt(start);
const to = requireInt(end);
if (typeof xs !== 'string' && !Array.isArray(xs)) fail('Slice not supported on this type');
const len = BigInt(xs.length);
if (from < 0n || from >= len) fail('Index out of bound error');
const endIdx = to - 1n;
if (endIdx < 0n || endIdx >= len) fail('Index out of bound error');
if (from > to) fail('Illegal range error');
rtTick(st, Number(to - from));
return xs.slice(Number(from), Number(to));
}
function inOp(st, coll, el) {
if (coll === null || coll === undefined) fail('Null value error.');
if (Array.isArray(coll)) {
rtTick(st, coll.length);
return coll.some((m) => listEq(st, m, el));
}
if (valTag(coll) === 4) {
rtTick(st, coll.items.length);
return coll.has(st, el);
}
if (isMap(coll)) {
if (typeof el !== 'string') fail('Expected a string key');
return Object.hasOwn(coll, el);
}
fail('Function not found error: Name: [in].');
}
function isOp(v, t) {
switch (t) {
case 'string': return typeof v === 'string';
case 'int': return isInt(v);
case 'float': return isFloat(v);
case 'number': return isNum(v);
case 'bool': return typeof v === 'boolean';
case 'null': return v === null;
case 'list': return Array.isArray(v);
case 'set': return valTag(v) === 4;
case 'map': return isMap(v);
case 'timestamp': return valTag(v) === 2;
case 'duration': return valTag(v) === 3;
case 'bytes': return valTag(v) === 1;
default: return false;
}
}
const _frozenData = /*#__PURE__*/ new WeakMap();
const _EXP = /*#__PURE__*/ Symbol('pyric.rec');
const _BI = /*#__PURE__*/ Array.from({length:529},(_,i)=>BigInt(i-16));
const _OP=Object.prototype,_ho=Object.hasOwn,_gpd=Object.getOwnPropertyDescriptor,_gpn=Object.getOwnPropertyNames,_gps=Object.getOwnPropertySymbols,_gpo=Object.getPrototypeOf,_dp=Object.defineProperty,_ie=Object.isExtensible,_rc=Reflect.construct;
const _MV='Missing own data value',_NS='Expected plain data without symbols';
const _DEF={__proto__:null,value:undefined,enumerable:true,writable:true,configurable:true};
const _sb = /*#__PURE__*/ Object.create(null);
function _def(o,k,v){_DEF.value=v;try{_dp(o,k,_DEF);}finally{_DEF.value=undefined;}}
function _nd(x){return !x||('writable' in _OP?!_ho(x,'value'):x.writable===undefined);}
function _mkArg(n){const a=[];_DEF.value=null;try{for(let j=0;j<n;j++)_dp(a,j,_DEF);}finally{_DEF.value=undefined;}return a;}
function _mkSp(ef){const p=Object.create(null);_dp(p,_EXP,{__proto__:null,value:ef});return Object.freeze(p);}
function _regSp(ctors){const m=Object.create(null);for(let i=0;i<ctors.length;i++){const c=ctors[i],ks=Object.keys(new c()),l=ks.length,b=m[l]||(m[l]=[]);_def(b,b.length,[ks,c]);}return m;}
const _MP = /*#__PURE__*/ _mkSp(_expMap);
const _M = /*#__PURE__*/ (()=>{function _M(){}_M.prototype=_MP;return Object.freeze(_M);})();
let _modSp, _taLen, _fc = 0, _lf = false, _lh = 0, _on = 0;
function _inLim(){limit('Input depth or node bound exceeded');}
function _num(v){
if((v|0)===v)return v===0?(1/v>0?0n:v):v>=-16&&v<=512?_BI[v+16]:BigInt(v);
return v>=-2147483648&&v<=2147483647?v:Number.isSafeInteger(v)?BigInt(v):v;
}
function _prim(v,t){
return t==='number'?_num(v):v===null||t==='boolean'?v:t==='string'?text(v):t==='bigint'?checkInt64(v):fail('Expected plain data');
}
function _tryCache(st,v,p,nl,r,sn,h){
if(!_ie(v)&&_gpo(v)===p&&_gpn(v).length===nl&&_gps(v).length===0){
_frozenData.set(v,{v:r,n:st.i-sn,h});_fc=1;return true;
}
return false;
}
function _matchSp(sh,ns,nl){
const cs=sh[nl];
if(!cs)return undefined;
const k0=ns[0],kl=ns[nl-1];
for(let c=0;c<cs.length;c++){
const e=cs[c],ks=e[0];
if(ks[0]!==k0||ks[nl-1]!==kl)continue;
let ok=true;
for(let j=1;j<nl-1;j++)if(ks[j]!==ns[j]){ok=false;break;}
if(ok)return e;
}
return undefined;
}
function data(st,v,d=0){
const t=typeof v;
if(v===null||t!=='object'){
if(++st.i>16384||d>32)_inLim();
_lf=true;_lh=0;return _prim(v,t);
}
if(_fc){
const c=_frozenData.get(v);
if(c!==undefined&&!_ie(v)){
if(st.i+c.n>16384||d+c.h>32)_inLim();
st.i+=c.n;_lf=true;_lh=c.h;return c.v;
}
}
const sn=st.i;
if(++st.i>16384||d>32)_inLim();
const p=_gpo(v);
if(p!==_OP&&p!==null&&v instanceof Uint8Array){
if(p!==Uint8Array.prototype)fail('Expected plain bytes data');
let len;
try{len=(_taLen||(_taLen=_gpd(_gpo(Uint8Array.prototype),'byteLength').get)).call(v);}catch{fail('Expected plain bytes data');}
if(len>65536)limit('Bytes bound exceeded');
if(_gps(v).length)fail(_NS);
const ns=_gpn(v);
for(let i=0;i<ns.length;i++){const x=_gpd(v,ns[i]);if(x&&_nd(x))fail(_MV);}
const cp=new Uint8Array(len);
try{Uint8Array.prototype.set.call(cp,v);}catch{fail('Expected plain bytes data');}
_lf=false;_lh=0;return new BytesVal(cp);
}
if(Array.isArray(v)){
if(p!==Array.prototype)fail('Expected plain list data');
const ld=_gpd(v,'length');
if(_nd(ld)||typeof ld.value!=='number'||!Number.isInteger(ld.value)||ld.value<0)fail(_MV);
const len=ld.value;
if(len>4096)limit('List bound exceeded');
if(_gps(v).length)fail(_NS);
const ns=_gpn(v),r=new Array(len);
let filled=0,af=true,seenLen=false,mh=-1;
for(let i=0;i<ns.length;i++){
const k=ns[i],x=_gpd(v,k);
if(k==='length'){if(_nd(x))fail(_MV);if(typeof x.value==='number'&&x.value>4096)limit('List bound exceeded');if(x.value!==len)fail(_MV);if(x.configurable||x.writable)af=false;seenLen=true;continue;}
if(_nd(x))fail(_MV);
if(x.configurable||x.writable)af=false;
const idx=k>>>0;
if(idx<len&&String(idx)===k){r[idx]=x.value;filled++;}
}
if(!seenLen||filled!==len)fail(_MV);
const nd=d+1;
for(let i=0;i<len;i++){r[i]=data(st,r[i],nd);if(!_lf)af=false;if(_lh>mh)mh=_lh;}
const h=mh+1;_lf=af&&seenLen&&_tryCache(st,v,Array.prototype,ns.length,r,sn,h);_lh=h;return r;
}
if(p!==null&&p!==_OP)fail('Expected plain record data');
if(_gps(v).length)fail(_NS);
const ns=_gpn(v),nl=ns.length,nd=d+1;
const sh=st.s||_modSp;
const hit=sh&&nl>=20?_matchSp(sh,ns,nl):undefined;
if(hit!==undefined){
const ks=hit[0],pl=_sb[nl]||(_sb[nl]=[]),a=pl.pop()||_mkArg(nl);
let af=true,mh=-1,i=0,r;
try{
for(;i<nl;i++){
const k=ks[i],x=_gpd(v,k);
if(_nd(x))fail(_MV);
if(x.configurable||x.writable)af=false;
if(!x.enumerable){
const m=new _M();
for(let j=0;j<i;j++)m[ks[j]]=a[j];
for(let j=i+1;j<nl;j++){
const kj=ks[j],xj=_gpd(v,kj);
if(_nd(xj))fail(_MV);
if(xj.configurable||xj.writable)af=false;
if(!xj.enumerable)continue;
m[kj]=data(st,xj.value,nd);
if(!_lf)af=false;if(_lh>mh)mh=_lh;
}
r=m;break;
}
const val=x.value,vt=typeof val;
if(val===null||vt!=='object'){
if(++st.i>16384||nd>32)_inLim();
if(mh<0)mh=0;
a[i]=_prim(val,vt);
}else{
a[i]=data(st,val,nd);
if(!_lf)af=false;if(_lh>mh)mh=_lh;
}
}
if(r===undefined)r=_rc(hit[1],a);
}finally{
for(let j=0;j<i;j++)a[j]=null;
if(pl.length<32)_def(pl,pl.length,a);
}
const h=mh+1;_lf=af&&_tryCache(st,v,p,nl,r,sn,h);_lh=h;return r;
}
const r=new _M();
let cnt=0,af=true,mh=-1;
for(let i=0;i<nl;i++){
const k=ns[i],x=_gpd(v,k);
if(_nd(x))fail(_MV);
if(x.configurable||x.writable)af=false;
if(!x.enumerable)continue;
if(++cnt>4096)limit('Record size bound exceeded');
if(k.length>4096)limit('String bound exceeded');
checkKey(k);
const val=x.value,vt=typeof val;
if(val===null||vt!=='object'){
if(++st.i>16384||nd>32)_inLim();
if(mh<0)mh=0;
r[k]=_prim(val,vt);
}else{
r[k]=data(st,val,nd);
if(!_lf)af=false;if(_lh>mh)mh=_lh;
}
}
const h=mh+1;_lf=af&&_tryCache(st,v,p,nl,r,sn,h);_lh=h;return r;
}
function _setOut(out,k,ev){if(k in _OP)_def(out,k,ev);else out[k]=ev;}
function _expMap(st,v,d){
const out={},nd=d+1;
if(v[_EXP]!==undefined||_gpo(v)===null){for(const k in v)_setOut(out,k,_exp(st,v[k],nd));return out;}
const ks=Object.keys(v);
for(let i=0;i<ks.length;i++){const k=ks[i];_setOut(out,k,_exp(st,v[k],nd));}
return out;
}
function _exp(st,v,d){
if(++_on>16384||d>64)limit('Output depth or node bound exceeded');
if(--st.r<0)limit('Evaluation budget exceeded');
const t=typeof v;
if(t==='number'||t==='string'||t==='boolean'||v===null)return v;
if(t==='bigint')return v>=MIN_SAFE&&v<=MAX_SAFE?Number(v):v;
if(t!=='object')return v;
const ef=v[_EXP];
if(ef!==undefined)return ef(st,v,d);
if(Array.isArray(v)){const l=v.length,o=new Array(l);for(let i=0;i<l;i++)o[i]=_exp(st,v[i],d+1);return o;}
const tag=_ho(v,VAL_TAG)?v[VAL_TAG]:0;
if(tag===1)return new Uint8Array(v.d);
if(tag===2)return {__type:'timestamp',seconds:v.s,nanos:v.n};
if(tag===3)return {__type:'duration',seconds:v.s,nanos:v.n};
if(tag===4){const xs=v.items,o=new Array(xs.length);for(let i=0;i<xs.length;i++)o[i]=_exp(st,xs[i],d+1);return o;}
return isMap(v)?_expMap(st,v,d):v;
}
function exportVal(st,v,d=0,out){
const prev=_on;_on=out===undefined?0:out.n;
try{return _exp(st,v,d);}finally{if(out!==undefined)out.n=_on;_on=prev;}
}
function makeList(xs) {
for (const x of xs) read(x);
if (xs.length > 4096) limit('List bound exceeded');
return xs;
}
function makeRecord(pairs) {
const obj = Object.create(null);
const order = [];
for (const pair of pairs) {
const k = checkKey(text(read(pair[0])));
const v = read(pair[1]);
if (!Object.hasOwn(obj, k)) {
if (order.length >= 4096) limit('Record size bound exceeded');
order.push(k);
}
Object.defineProperty(obj, k, { value: v, enumerable: true, writable: true, configurable: true });
}
mapOrder.set(obj, order);
return obj;
}
function trimRules(s) {
let a = 0, b = s.length;
while (a < b && s.charCodeAt(a) <= 32) a++;
while (b > a && s.charCodeAt(b - 1) <= 32) b--;
return s.slice(a, b);
}
function methodSize(obj) {
const t = valTag(obj);
if (t === 1) return obj.size();
if (t === 4) return BigInt(obj.items.length);
if (typeof obj === 'string') { text(obj); return BigInt(obj.length); }
if (Array.isArray(obj)) { list(obj); return BigInt(obj.length); }
if (isMap(obj)) return BigInt(Object.keys(obj).length);
uMeth('size');
}
function mapGet(obj, keyArg, def) {
if (!isMap(obj)) uMeth('get');
if (Array.isArray(keyArg)) {
for (const seg of keyArg) if (typeof seg !== 'string') fail('Expected string path segment');
let cur = obj;
for (const seg of keyArg) {
if (!isMap(cur) || !Object.hasOwn(cur, seg)) return def;
cur = cur[seg];
}
return cur;
}
if (typeof keyArg !== 'string') fail('Expected string key');
return Object.hasOwn(obj, keyArg) ? obj[keyArg] : def;
}
function mapKeys(st, obj) {
if (!isMap(obj)) uMeth('keys');
const ks = Object.keys(obj);
rtTick(st, ks.length);
return ks.sort(cmpCodePoints);
}
function mapValues(st, obj) {
if (!isMap(obj)) uMeth('values');
const order = mapOrder.get(obj) || Object.keys(obj);
rtTick(st, order.length);
return order.map((k) => obj[k]);
}
function mapDiff(obj, other) {
if (!isMap(obj)) uMeth('diff');
if (!isMap(other)) fail('diff() requires a map');
return new MapDiffVal(other, obj);
}
function mapDiffMethod(st, obj, name) {
if (valTag(obj) !== 5) uMeth(name);
if (name === 'addedKeys' || name === 'removedKeys' || name === 'changedKeys' || name === 'affectedKeys' || name === 'unchangedKeys') {
return obj[name](st);
}
fail('Unknown map_diff method ' + name);
}
function bytesMethod(obj, name) {
if (valTag(obj) !== 1) uMeth(name);
if (name === 'toBase64') return obj.toBase64();
if (name === 'toHexString') return obj.toHexString();
fail('Unknown bytes method ' + name);
}
function temporalMethod(obj, name) {
const t = valTag(obj);
if (t === 3) {
if (name === 'seconds') return BigInt(obj.s);
if (name === 'nanos') return BigInt(obj.n);
fail('Unknown duration method ' + name);
}
if (t !== 2) uMeth(name);
const d = () => new Date(obj.toMillis());
switch (name) {
case 'seconds': return BigInt(((obj.s % 60) + 60) % 60);
case 'nanos': return BigInt(obj.n);
case 'toMillis': return BigInt(obj.toMillis());
case 'year': return BigInt(d().getUTCFullYear());
case 'month': return BigInt(d().getUTCMonth() + 1);
case 'day': return BigInt(d().getUTCDate());
case 'hours': return BigInt(d().getUTCHours());
case 'minutes': return BigInt(d().getUTCMinutes());
case 'dayOfWeek': { const wd = d().getUTCDay(); return BigInt(wd === 0 ? 7 : wd); }
case 'dayOfYear': {
const dt = d();
return BigInt(Math.floor((obj.toMillis() - Date.UTC(dt.getUTCFullYear(), 0, 1)) / 86400000) + 1);
}
case 'date': { const dt = d(); return tsFromYMD(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate()); }
case 'time': {
const sod = ((obj.s % 86400) + 86400) % 86400;
return durFromNanos(BigInt(sod) * BIG_NANOS_PER_SEC + BigInt(obj.n));
}
default: fail('Unknown timestamp method ' + name);
}
}
function strMethod(obj, name) {
if (typeof obj !== 'string') uMeth(name);
text(obj);
if (name === 'lower') return obj.replace(/[A-Z]+/g, (s) => s.toLowerCase());
if (name === 'upper') return obj.replace(/[a-z]+/g, (s) => s.toUpperCase());
if (name === 'trim') return trimRules(obj);
if (name === 'toUtf8') return new BytesVal((_utf8Enc ??= new TextEncoder()).encode(obj));
fail('Unknown string method ' + name);
}
function strMatches(st, obj, pat) {
if (typeof obj !== 'string') uMeth('matches');
text(obj);
return re2MatchesSt(st, obj, pat);
}
function strSplit(st, obj, pat) {
if (typeof obj !== 'string') uMeth('split');
text(obj);
return re2SplitSt(st, obj, pat);
}
function strReplace(st, obj, pat, rep) {
if (typeof obj !== 'string') uMeth('replace');
text(obj);
return re2ReplaceSt(st, obj, pat, rep);
}
function listToSet(st, obj) {
if (!Array.isArray(obj)) uMeth('toSet');
list(obj);
return new SetVal(st, obj);
}
function listMethod(st, obj, name, arg) {
if (!Array.isArray(obj)) uMeth(name);
list(obj);
if (name === 'concat') {
const other = list(arg);
rtTick(st, obj.length + other.length);
if (obj.length + other.length > 4096) limit('List result bound exceeded');
return obj.concat(other);
}
if (name === 'join') {
const sep = text(arg);
rtTick(st, obj.length);
return text(obj.map((el) => conv('string', el)).join(sep));
}
if (name === 'removeAll') {
const rem = list(arg);
rtTick(st, obj.length * Math.max(1, rem.length));
return obj.filter((v) => !rem.some((r) => listEq(st, v, r)));
}
fail('Unknown list method ' + name);
}
function collHas(st, obj, name, arg) {
if (valTag(obj) === 4) {
const arr = valTag(arg) === 4 ? arg.items : Array.isArray(arg) ? arg : fail('Expected list or set');
rtTick(st, obj.items.length + arr.length);
if (name === 'hasAll') return arr.every((k) => obj.has(st, k));
if (name === 'hasAny') return arr.some((k) => obj.has(st, k));
if (name === 'hasOnly') return obj.items.every((item) => arr.some((k) => setEq(st, item, k)));
fail('Unknown set method ' + name);
}
if (Array.isArray(obj)) {
list(obj);
const cand = list(arg);
rtTick(st, obj.length * Math.max(1, cand.length));
if (name === 'hasAll') return cand.every((c) => obj.some((m) => listEq(st, m, c)));
if (name === 'hasAny') return cand.some((c) => obj.some((m) => listEq(st, m, c)));
if (name === 'hasOnly') return obj.every((m) => cand.some((c) => listEq(st, m, c)));
fail('Unknown list method ' + name);
}
uMeth(name);
}
function setOp(st, obj, name, arg) {
if (valTag(obj) !== 4) uMeth(name);
if (valTag(arg) !== 4) fail('Expected a set');
rtTick(st, obj.items.length + arg.items.length);
if (name === 'union') return new SetVal(st, [...obj.items, ...arg.items]);
if (name === 'difference') return new SetVal(st, obj.items.filter((x) => !arg.has(st, x)));
if (name === 'intersection') return new SetVal(st, obj.items.filter((x) => arg.has(st, x)));
fail('Unknown set method ' + name);
}
function methodFixed(st, obj, name, argc, a0, a1) {
if (argc === 0 && name === 'size') return methodSize(obj);
if (argc === 2 && name === 'get') return mapGet(obj, a0, a1);
if (argc === 0) {
if (name === 'keys') return mapKeys(st, obj);
if (name === 'values') return mapValues(st, obj);
if (name === 'toSet') return listToSet(st, obj);
if (name === 'lower' || name === 'upper' || name === 'trim' || name === 'toUtf8') return strMethod(obj, name);
if (name === 'toBase64' || name === 'toHexString') return bytesMethod(obj, name);
if (name === 'addedKeys' || name === 'removedKeys' || name === 'changedKeys' || name === 'affectedKeys' || name === 'unchangedKeys') {
return mapDiffMethod(st, obj, name);
}
const t = valTag(obj);
if (t === 2 || t === 3) return temporalMethod(obj, name);
uMeth(name);
}
if (argc === 1) {
if (name === 'matches') return strMatches(st, obj, a0);
if (name === 'split') return strSplit(st, obj, a0);
if (name === 'concat' || name === 'join' || name === 'removeAll') return listMethod(st, obj, name, a0);
if (name === 'hasAll' || name === 'hasAny' || name === 'hasOnly') return collHas(st, obj, name, a0);
if (name === 'union' || name === 'difference' || name === 'intersection') return setOp(st, obj, name, a0);
if (name === 'diff') return mapDiff(obj, a0);
uMeth(name);
}
if (argc === 2 && name === 'replace') return strReplace(st, obj, a0, a1);
uMeth(name);
}
function binary(st, op, left, right) {
if (op === '==') return eq(st, left, right);
if (op === '!=') return !eq(st, left, right);
if (op === '<' || op === '<=' || op === '>' || op === '>=') {
if (isInt(left) && isInt(right)) {
return op === '<' ? left < right : op === '<=' ? left <= right : op === '>' ? left > right : left >= right;
}
if (isNum(left) && isNum(right)) {
const a = asDouble(left), b = asDouble(right);
return op === '<' ? a < b : op === '<=' ? a <= b : op === '>' ? a > b : a >= b;
}
if (typeof left === 'string' && typeof right === 'string') {
return op === '<' ? left < right : op === '<=' ? left <= right : op === '>' ? left > right : left >= right;
}
const lt = valTag(left);
if (lt >= 1 && lt <= 3 && lt === valTag(right)) {
const c = left.cmp(right);
return op === '<' ? c < 0 : op === '<=' ? c <= 0 : op === '>' ? c > 0 : c >= 0;
}
fail('Operator ' + op + ' is not defined for operand types');
}
if (op === '+') {
if (typeof left === 'string' && typeof right === 'string') return text(left + right);
if (isInt(left) && isInt(right)) return intOp('+', left, right);
if (isNum(left) && isNum(right)) return floatOp('+', asDouble(left), asDouble(right));
const lt = valTag(left), rt = valTag(right);
if (lt === 2 && rt === 3) return left.addDur(right);
if (lt === 3 && rt === 2) return right.addDur(left);
if (lt === 3 && rt === 3) return left.addDur(right);
fail('Operator + is not defined for operand types');
}
if (op === '-') {
if (isInt(left) && isInt(right)) return intOp('-', left, right);
if (isNum(left) && isNum(right)) return floatOp('-', asDouble(left), asDouble(right));
const lt = valTag(left), rt = valTag(right);
if (lt === 2 && rt === 2) return left.subTs(right);
if (lt === 2 && rt === 3) return left.subDur(right);
if (lt === 3 && rt === 3) return left.subDur(right);
fail('Operator - is not defined for operand types');
}
if (op === '*' || op === '/' || op === '%') {
if (isInt(left) && isInt(right)) return intOp(op, left, right);
if (isNum(left) && isNum(right)) return floatOp(op, asDouble(left), asDouble(right));
fail('Operator ' + op + ' is not defined for operand types');
}
fail('Unknown operation ' + op);
}
function neg(x) {
if (isInt(x)) return checkInt64(-x);
if (isFloat(x)) return -x;
if (valTag(x) === 3) return x.negated();
fail('Unsupported unary minus');
}
function absImpl(n) {
return isInt(n) ? (n < 0n && n !== INT64_MIN ? -n : n) : isFloat(n) ? Math.abs(n) : fail('Expected a number');
}
function signImpl(n) {
return isInt(n) ? (n < 0n ? -1n : n > 0n ? 1n : 0n) : isFloat(n) ? Math.sign(n) : fail('Expected a number');
}
function size(x) {
if (typeof x === 'string') return BigInt(text(x).length);
if (Array.isArray(x)) return BigInt(list(x).length);
if (isMap(x)) return BigInt(Object.keys(x).length);
const t = valTag(x);
if (t === 4) return BigInt(x.items.length);
if (t === 1) return x.size();
fail('Expected a sized collection');
}
function replaceAt(st, xs, i, v) {
list(xs);
const idx = intIndex(i);
if (idx < 0 || idx >= xs.length) fail('Index outside collection');
rtTick(st, xs.length);
const copy = [...xs];
copy[idx] = v;
return copy;
}
function range(st, n) {
const k = intIndex(n);
if (k < 0 || k > 256) limit('Range bound exceeded');
rtTick(st, k);
const out = new Array(k);
for (let i = 0; i < k; i++) out[i] = _BI[i + 16];
return out;
}
function locate(st, xs, v) {
if (typeof xs === 'string') {
text(xs); rtTick(st, xs.length);
return BigInt(xs.indexOf(text(v)));
}
list(xs); rtTick(st, xs.length);
for (let i = 0; i < xs.length; i++) if (listEq(st, xs[i], v)) return BigInt(i);
return -1n;
}
function sorted(st, xs) {
list(xs); rtTick(st, xs.length * Math.max(1, Math.ceil(Math.log2(xs.length + 1))));
if (!xs.every((v) => typeof v === 'string')) fail('Expected strings');
return [...xs].sort();
}
function chain(st, xs, ys) {
list(xs); list(ys);
rtTick(st, xs.length + ys.length);
if (xs.length + ys.length > 4096) limit('List result bound exceeded');
return xs.concat(ys);
}
function omit(st, s, flag) { text(s); text(flag); rtTick(st, s.length); return s.replace(flag, ''); }
function kind(x) {
if (Array.isArray(x)) return 'list';
if (x === null) return 'null';
if (isNum(x)) return 'number';
const t = valTag(x);
if (t === 1) return 'bytes';
if (t === 2) return 'timestamp';
if (t === 3) return 'duration';
if (t === 4) return 'set';
if (t === 5) return 'map_diff';
return typeof x;
}
function traverse(st, op, xs, pred, bound) {
list(xs);
if (xs.length > bound) limit('Traversal bound exceeded');
const result = [];
let firstError;
let count = 0;
for (let i = 0; i < xs.length; i++) {
rtTick(st);
const value = xs[i];
let answer;
try {
answer = pred(value);
} catch (err) {
if (err instanceof RuleError) answer = err;
else throw err;
}
if (op === 'any' || op === 'all' || op === 'select' || op === 'count') {
if (answer !== true && answer !== false && !(answer instanceof RuleError)) answer = new RuleError('Expected a boolean');
}
if (op === 'flatMap') {
if (!Array.isArray(answer)) { if (!(answer instanceof RuleError)) answer = new RuleError('Expected a list'); }
else if (answer.length > 4096) limit('List bound exceeded');
}
if (answer instanceof RuleError) {
firstError ??= answer;
continue;
}
if (op === 'any') { if (answer) return true; }
else if (op === 'all') { if (!answer) return false; }
else if (op === 'count') { if (answer) count++; }
else if (op === 'select') { if (answer) result.push(value); }
else if (op === 'map') { result.push(answer); }
else {
const part = list(answer);
if (part.length + result.length > 4096) limit('List result bound exceeded');
rtTick(st, part.length);
result.push(...part);
}
}
if (firstError) return firstError;
if (op === 'any') return false;
if (op === 'all') return true;
if (op === 'count') return BigInt(count);
return result;
}
function fold(st, xs, init, step, bound) {
let err;
if (xs instanceof RuleError) { err = xs; }
else {
try { list(xs); if (xs.length > bound) limit('Traversal bound exceeded'); }
catch (e) { if (e instanceof RuleError) err = e; else throw e; }
}
if (err) return err;
let acc = read(init);
for (let i = 0; i < xs.length; i++) {
rtTick(st);
acc = read(step(acc, xs[i]));
}
return acc;
}
function append(st, xs, ys, bound) {
let err;
let lx, ly;
if (xs instanceof RuleError) err = xs;
else {
try { lx = list(xs); if (lx.length > bound) limit('Append exceeds declared limit ' + bound); }
catch (e) { if (e instanceof RuleError) err = e; else throw e; }
}
if (ys instanceof RuleError) err ??= ys;
else {
try { ly = list(ys); }
catch (e) { if (e instanceof RuleError) err = e; else throw e; }
}
if (err) return err;
if (lx.length + ly.length > bound) limit('Append exceeds declared limit ' + bound);
rtTick(st, lx.length + ly.length);
return lx.concat(ly);
}
function loopList(xs, bound) {
list(xs);
if (xs.length > bound) limit('Loop input length ' + xs.length + ' exceeds declared bound ' + bound);
return xs;
}
const _EB='Expected a boolean',_EO='Missing own data value',_EM='Expected numeric argument for math.';
function _bs(o,a,b){if(a instanceof RuleError)return a;if(b instanceof RuleError)return b;try{return binary(null,o,a,b);}catch(e){if(e instanceof RuleError)return e;throw e;}}
function _i6(r){return r>=INT64_MIN&&r<=INT64_MAX?r:new RuleError('Integer value is out of range');}
function _nm(x){return x!==null&&typeof x==='object'&&(x[_EXP]!==undefined||Object.getPrototypeOf(x)===null);}
function fTk(st,v){if(--st.r<0)limit('Evaluation budget exceeded');return v;}
function fNb(x){return x instanceof RuleError?x:new RuleError(_EB);}
function fCb(x){return x===true||x===false?x:fNb(x);}
function fAn(a,b){return a===true?fCb(b):b===false?false:fNb(a);}
function fOr(a,b){return a===false?fCb(b):b===true?true:fNb(a);}
function fNt(x){return x===true?false:x===false?true:fNb(x);}
function fNg(x){return typeof x==='number'?-x:typeof x==='bigint'?_i6(-x):cap1(neg,x);}
function fAdd(a,b){const t=typeof a,u=typeof b;if(t==='number'){if(u==='number')return a+b;if(u==='bigint')return a+Number(b);}else if(t==='bigint'){if(u==='bigint')return _i6(a+b);if(u==='number')return Number(a)+b;}else if(t==='string'&&u==='string'){const r=a+b;if(r.length>4096)limit('String bound exceeded');return r;}return _bs('+',a,b);}
function fSub(a,b){const t=typeof a,u=typeof b;if(t==='number'){if(u==='number')return a-b;if(u==='bigint')return a-Number(b);}else if(t==='bigint'){if(u==='bigint')return _i6(a-b);if(u==='number')return Number(a)-b;}return _bs('-',a,b);}
function fMul(a,b){const t=typeof a,u=typeof b;if(t==='number'){if(u==='number')return a*b;if(u==='bigint')return a*Number(b);}else if(t==='bigint'){if(u==='bigint')return _i6(a*b);if(u==='number')return Number(a)*b;}return _bs('*',a,b);}
function fDiv(a,b){const t=typeof a,u=typeof b;if(t==='number'){if(u==='number')return a/b;if(u==='bigint')return a/Number(b);}else if(t==='bigint'){if(u==='bigint')return b===0n?new RuleError('Divide by zero error.'):a===INT64_MIN&&b===-1n?INT64_MIN:a/b;if(u==='number')return Number(a)/b;}return _bs('/',a,b);}
function fMod(a,b){const t=typeof a,u=typeof b;if(t==='number'){if(u==='number')return a%b;if(u==='bigint')return a%Number(b);}else if(t==='bigint'){if(u==='bigint')return b===0n?new RuleError('Divide by zero error.'):a%b;if(u==='number')return Number(a)%b;}return _bs('%',a,b);}
function fLt(a,b){const t=typeof a,u=typeof b;if(t==='number'){if(u==='number')return a<b;if(u==='bigint')return a<Number(b);}else if(t==='bigint'){if(u==='bigint')return a<b;if(u==='number')return Number(a)<b;}else if(t==='string'&&u==='string')return a<b;return _bs('<',a,b);}
function fLe(a,b){const t=typeof a,u=typeof b;if(t==='number'){if(u==='number')return a<=b;if(u==='bigint')return a<=Number(b);}else if(t==='bigint'){if(u==='bigint')return a<=b;if(u==='number')return Number(a)<=b;}else if(t==='string'&&u==='string')return a<=b;return _bs('<=',a,b);}
function fGt(a,b){const t=typeof a,u=typeof b;if(t==='number'){if(u==='number')return a>b;if(u==='bigint')return a>Number(b);}else if(t==='bigint'){if(u==='bigint')return a>b;if(u==='number')return Number(a)>b;}else if(t==='string'&&u==='string')return a>b;return _bs('>',a,b);}
function fGe(a,b){const t=typeof a,u=typeof b;if(t==='number'){if(u==='number')return a>=b;if(u==='bigint')return a>=Number(b);}else if(t==='bigint'){if(u==='bigint')return a>=b;if(u==='number')return Number(a)>=b;}else if(t==='string'&&u==='string')return a>=b;return _bs('>=',a,b);}
function fEq(st,a,b){const t=typeof a,u=typeof b;if(t==='number'){if(u==='number')return fTk(st,a===b);if(u==='bigint')return fTk(st,a===Number(b));if(b===null)return fTk(st,false);}else if(t==='bigint'){if(u==='bigint')return fTk(st,a===b);if(u==='number')return fTk(st,Number(a)===b);if(b===null)return fTk(st,false);}else if((t==='string'&&u==='string')||(t==='boolean'&&u==='boolean')||(a===null&&b===null))return fTk(st,a===b);else if(b===null&&!(a instanceof RuleError))return fTk(st,false);else if(a===null&&!(b instanceof RuleError))return fTk(st,false);return capSt2(eq,st,a,b);}
function fNe(st,a,b){const r=fEq(st,a,b);return typeof r==='boolean'?!r:r;}
function fMem(x,k){if(_nm(x)){const v=x[k];return v!==undefined||Object.hasOwn(x,k)?v:new RuleError(_EO);}return cap2(member,x,k);}
function fIx(i,x){if(typeof i==='string'&&_nm(x)){if(i.length>=9&&(i==='__proto__'||i==='constructor'||i==='prototype'))return new RuleError(_EO+': forbidden key '+i);const v=x[i];return v!==undefined||Object.hasOwn(x,i)?v:new RuleError(_EO);}if(typeof i==='bigint'&&Array.isArray(x)&&i>=0n&&i<=MAX_SAFE){const n=Number(i);return n<x.length?x[n]:new RuleError('Index outside collection');}return i instanceof RuleError?i:cap2(index,x,i);}
function fIn(st,c,e){return typeof e==='string'&&_nm(c)?Object.hasOwn(c,e):capSt2(inOp,st,c,e);}
function fRec(o){for(const k in o){const v=o[k];if(v!==null&&typeof v==='object'&&v instanceof RuleError)return v;}return o;}
function fMl(xs){for(let i=0;i<xs.length;i++){const v=xs[i];if(v!==null&&typeof v==='object'&&v instanceof RuleError)return v;}return xs;}
function fCf(x){return typeof x==='number'?x:typeof x==='bigint'?Number(x):cap2(conv,'float',x);}
function fCi(x){return typeof x==='bigint'?x:typeof x==='number'?saturateInt(x,Math.trunc):cap2(conv,'int',x);}
function fM1(f,n,x){return typeof x==='number'?f(x):typeof x==='bigint'?f(Number(x)):x instanceof RuleError?x:new RuleError(_EM+n);}
function fMnan(x){return typeof x==='number'?Number.isNaN(x):typeof x==='bigint'?false:x instanceof RuleError?x:new RuleError(_EM+'isNaN');}
function fMrnd(x){return typeof x==='bigint'?x:typeof x==='number'?saturateInt(x,Math.round):x instanceof RuleError?x:new RuleError(_EM+'round');}
function fMabs(x){return typeof x==='number'?Math.abs(x):typeof x==='bigint'?(x<0n&&x!==INT64_MIN?-x:x):x instanceof RuleError?x:new RuleError(_EM+'abs');}
function fMpow(a,b){const t=typeof a,u=typeof b;if(t==='number'&&u==='number')return Math.pow(a,b);if((t==='number'||t==='bigint')&&(u==='number'||u==='bigint'))return Math.pow(Number(a),Number(b));return a instanceof RuleError?a:b instanceof RuleError?b:new RuleError(_EM+'pow');}
function opLogical(d,l,r){if(d instanceof RuleError)return d;try{return logicalImpl(d,l,r);}catch(e){if(e instanceof RuleError)return e;throw e;}}
function opBinary(s,o,a,b){return capSt3(binary,s,o,a,b);}
function opNeg(x){return cap1(neg,x);}
function opNot(x){return fNt(x);}
function opChoose(c,y,n){if(c instanceof RuleError)return c;try{return bool(c)?y():n();}catch(e){if(e instanceof RuleError)return e;throw e;}}
function opMakeList(x){return cap1(makeList,x);}
function opMakeRecord(p){return cap1(makeRecord,p);}
function opBool(x){return fCb(x);}
function opMember(x,k){return cap2(member,x,k);}
function opIndex(x,i){return cap2(index,x,i);}
function opIndexAt(i,x){return i instanceof RuleError?i:cap2(index,x,i);}
function opSlice(s,x,a,b){return capSt3(slice,s,x,a,b);}
function opInOp(s,c,e){return capSt2(inOp,s,c,e);}
function opIsOp(v,t){if(v instanceof RuleError)return v;if(t instanceof RuleError)return t;return isOp(v,t);}
function opConv(n,x){return cap2(conv,n,x);}
function opFlt(n){return n;}
function opBytes(a){return a instanceof RuleError?a:new BytesVal(new Uint8Array(a));}
function opSize(x){return cap1(size,x);}
function opReplaceAt(s,x,i,v){return capSt3(replaceAt,s,x,i,v);}
function opRange(s,n){return capSt1(range,s,n);}
function opLocate(s,x,v){return capSt2(locate,s,x,v);}
function opSorted(s,x){return capSt1(sorted,s,x);}
function opChain(s,x,y){return capSt2(chain,s,x,y);}
function opOmit(s,x,f){return capSt2(omit,s,x,f);}
function opEq(s,a,b){return capSt2(eq,s,a,b);}
function opTraverse(s,o,x,p,b){if(o instanceof RuleError)return o;if(x instanceof RuleError)return x;if(p instanceof RuleError)return p;if(b instanceof RuleError)return b;try{return traverse(s,o,x,p,b);}catch(e){if(e instanceof RuleError)return e;throw e;}}
function opLoopList(x,b){return cap2(loopList,x,b);}
function opKind(x){return cap1(kind,x);}
function opAbs(n){return cap1(absImpl,n);}
function opSign(n){return cap1(signImpl,n);}
function opFail(msg){if(msg instanceof RuleError)return msg;let m;try{m=text(msg);}catch(e){if(e instanceof RuleError)return e;throw e;}throw new Error(m);}
function opFold(s,x,i,f,b){try{return fold(s,x,i,f,b);}catch(e){if(e instanceof RuleError)return e;throw e;}}
function opAppend(s,x,y,b){try{return append(s,x,y,b);}catch(e){if(e instanceof RuleError)return e;throw e;}}
function opNsMath(fn,a0,a1){if(fn instanceof RuleError)return fn;const n=arguments.length-1;if(n>=1&&a0 instanceof RuleError)return a0;if(n>=2&&a1 instanceof RuleError)return a1;try{return nsMath(fn,a0,a1,n);}catch(e){if(e instanceof RuleError)return e;throw e;}}
function opNsTimestamp(fn,a0,a1,a2){if(fn instanceof RuleError)return fn;const n=arguments.length-1;if(n>=1&&a0 instanceof RuleError)return a0;if(n>=2&&a1 instanceof RuleError)return a1;if(n>=3&&a2 instanceof RuleError)return a2;try{return nsTimestamp(fn,a0,a1,a2);}catch(e){if(e instanceof RuleError)return e;throw e;}}
function opNsDuration(fn,a0,a1,a2,a3){if(fn instanceof RuleError)return fn;const n=arguments.length-1;if(n>=1&&a0 instanceof RuleError)return a0;if(n>=2&&a1 instanceof RuleError)return a1;if(n>=3&&a2 instanceof RuleError)return a2;if(n>=4&&a3 instanceof RuleError)return a3;try{return nsDuration(fn,a0,a1,a2,a3);}catch(e){if(e instanceof RuleError)return e;throw e;}}
function opNs(sp,fn,a0,a1,a2,a3){
if(sp instanceof RuleError)return sp;if(fn instanceof RuleError)return fn;
const n=arguments.length-2;
if(sp==='math'){if(n===1)return opNsMath(fn,a0);if(n===2)return opNsMath(fn,a0,a1);}
else if(sp==='timestamp'){if(n===1)return opNsTimestamp(fn,a0);if(n===3)return opNsTimestamp(fn,a0,a1,a2);}
else if(sp==='duration'){if(n===1)return opNsDuration(fn,a0);if(n===2)return opNsDuration(fn,a0,a1);if(n===4)return opNsDuration(fn,a0,a1,a2,a3);}
const rest=[];for(let i=2;i<arguments.length;i++){const v=arguments[i];if(v instanceof RuleError)return v;rest.push(v);}
try{return ns(sp,fn,...rest);}catch(e){if(e instanceof RuleError)return e;throw e;}
}
function opMethodSize(o){return cap1(methodSize,o);}
function opMapGet(o,k,d){if(o instanceof RuleError)return o;if(k instanceof RuleError)return k;if(d instanceof RuleError)return d;try{return mapGet(o,k,d);}catch(e){if(e instanceof RuleError)return e;throw e;}}
function opMapKeys(s,o){return capSt1(mapKeys,s,o);}
function opMapValues(s,o){return capSt1(mapValues,s,o);}
function opMapDiff(o,x){return cap2(mapDiff,o,x);}
function opMapDiffMethod(s,o,n){return capSt2(mapDiffMethod,s,o,n);}
function opBytesMethod(o,n){return cap2(bytesMethod,o,n);}
function opTemporalMethod(o,n){return cap2(temporalMethod,o,n);}
function opStrMethod(o,n){return cap2(strMethod,o,n);}
function opStrMatches(s,o,p){return capSt2(strMatches,s,o,p);}
function opStrSplit(s,o,p){return capSt2(strSplit,s,o,p);}
function opStrReplace(s,o,p,r){return capSt3(strReplace,s,o,p,r);}
function opListToSet(s,o){return capSt1(listToSet,s,o);}
function opListMethod(s,o,n,a){return capSt3(listMethod,s,o,n,a);}
function opCollHas(s,o,n,a){return capSt3(collHas,s,o,n,a);}
function opSetOp(s,o,n,a){return capSt3(setOp,s,o,n,a);}
function opMethod(s,o,n,a0,a1){
if(o instanceof RuleError)return o;if(n instanceof RuleError)return n;
const c=arguments.length-3;
if(c>=1&&a0 instanceof RuleError)return a0;if(c>=2&&a1 instanceof RuleError)return a1;
for(let i=5;i<arguments.length;i++)if(arguments[i] instanceof RuleError)return arguments[i];
try{return methodFixed(s,o,n,c,a0,a1);}catch(e){if(e instanceof RuleError)return e;throw e;}
}
class Runtime{
constructor(b=1000000){this.b=b;this.r=b;this.i=0;this.s=undefined;}
tick(n=1){if((this.r-=n)<0)limit('Evaluation budget exceeded');}
used(){return this.b-this.r;}
data(v,d=0){return data(this,v,d);}
read(v){return read(v);}
exportVal(v){return exportVal(this,v);}
fold(x,i,f,b){return opFold(this,x,i,f,b);}
append(x,y,b){return opAppend(this,x,y,b);}
logical(d,l,r){return opLogical(d,l,r);}
binary(o,a,b){return opBinary(this,o,a,b);}
neg(x){return opNeg(x);}
not(x){return opNot(x);}
choose(c,y,n){return opChoose(c,y,n);}
makeList(x){return opMakeList(x);}
makeRecord(p){return opMakeRecord(p);}
bool(x){return opBool(x);}
member(x,k){return opMember(x,k);}
index(x,i){return opIndex(x,i);}
indexAt(i,x){return opIndexAt(i,x);}
slice(x,a,b){return opSlice(this,x,a,b);}
inOp(c,e){return opInOp(this,c,e);}
isOp(v,t){return opIsOp(v,t);}
method(o,n,a0,a1){const c=arguments.length;return c===2?opMethod(this,o,n):c===3?opMethod(this,o,n,a0):c===4?opMethod(this,o,n,a0,a1):opMethod(this,...arguments);}
ns(sp,fn,a0,a1,a2,a3){const c=arguments.length;return c===3?opNs(sp,fn,a0):c===4?opNs(sp,fn,a0,a1):c===5?opNs(sp,fn,a0,a1,a2):c===6?opNs(sp,fn,a0,a1,a2,a3):opNs(...arguments);}
conv(n,x){return opConv(n,x);}
flt(n){return opFlt(n);}
bytes(a){return opBytes(a);}
size(x){return opSize(x);}
replaceAt(x,i,v){return opReplaceAt(this,x,i,v);}
range(n){return opRange(this,n);}
locate(x,v){return opLocate(this,x,v);}
sorted(x){return opSorted(this,x);}
chain(x,y){return opChain(this,x,y);}
omit(x,f){return opOmit(this,x,f);}
eq(a,b){return opEq(this,a,b);}
traverse(o,x,p,b){return opTraverse(this,o,x,p,b);}
loopList(x,b){return opLoopList(x,b);}
kind(x){return opKind(x);}
fail(m){return opFail(m);}
abs(n){return opAbs(n);}
sign(n){return opSign(n);}
}
function runtime(budget = 1000000) {
return new Runtime(budget);
}
export{createBudget,rtUsed as used,rtTick as tick,read,data,exportVal,runtime,RuleError,ResourceLimitError,BytesVal,DurationVal,TimestampVal,SetVal,MapDiffVal,valTag,opLogical as logical,opBinary as binary,opNeg as neg,opNot as not,opChoose as choose,opMakeList as makeList,opMakeRecord as makeRecord,opBool as bool,opMember as member,opIndex as index,opIndexAt as indexAt,opSlice as slice,opInOp as inOp,opIsOp as isOp,opMethod as method,opNs as ns,opConv as conv,opFlt as flt,opBytes as bytes,opSize as size,opReplaceAt as replaceAt,opRange as range,opLocate as locate,opSorted as sorted,opChain as chain,opOmit as omit,opEq as eq,opTraverse as traverse,opFold as fold,opAppend as append,opLoopList as loopList,opKind as kind,opFail as fail,opAbs as abs,opSign as sign,opNsMath as nsMath,opNsTimestamp as nsTimestamp,opNsDuration as nsDuration,opMethodSize as methodSize,opMapGet as mapGet,opMapKeys as mapKeys,opMapValues as mapValues,opMapDiff as mapDiff,opMapDiffMethod as mapDiffMethod,opBytesMethod as bytesMethod,opTemporalMethod as temporalMethod,opStrMethod as strMethod,opStrMatches as strMatches,opStrSplit as strSplit,opStrReplace as strReplace,opListToSet as listToSet,opListMethod as listMethod,opCollHas as collHas,opSetOp as setOp,fTk,fNb,fCb,fAn,fOr,fNt,fNg,fAdd,fSub,fMul,fDiv,fMod,fLt,fLe,fGt,fGe,fEq,fNe,fMem,fIx,fIn,fRec,fMl,fCf,fCi,fM1,fMnan,fMrnd,fMabs,fMpow,_exp as fExp,_mkSp as fMkSp,_regSp as fRegSp,_M as fM};
