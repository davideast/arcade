// GENERATED from games/pool/policies/pool-finish.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fAn as E,fEq as F,fMem as A,fNe as J,listToSet as _5,read as _c,setOp as _8,tick as C,used as _b,valTag as _h} from "@games/turn-net/policy-runtime";

function p0($){
C($,9);
return [1n,2n,3n,4n,5n,6n,7n];
}

function p1($){
C($,9);
return [9n,10n,11n,12n,13n,14n,15n];
}

function p2($,v0){
C($,7);
let q;
return ((q=F($,v0,"host"))===true?"guest":q===false?"host":q);
}

function _trSafe(x, d = 0, st = { n: 0 }) { if (++st.n > 512) return { $truncated: 'max-nodes' }; if (d > 12) return { $truncated: 'max-depth' }; if (typeof x === 'bigint') return x >= -9007199254740991n && x <= 9007199254740991n ? Number(x) : { $int64: String(x) }; if (typeof x === 'string') return x.length > 512 ? x.slice(0, 512) + '...(truncated)' : x; if (typeof x === 'number') return Object.is(x, -0) ? { $float: '-0' } : Number.isFinite(x) ? x : { $float: String(x) }; if (x === null || x === undefined) return null; if (typeof x === 'object') { const t = _h(x); if (t === 1) return { $bytes: Array.from(x.d.slice(0, 64)), size: x.d.length }; if (t === 2) return { $timestamp: { seconds: x.s, nanos: x.n } }; if (t === 3) return { $duration: { seconds: x.s, nanos: x.n } }; if (t === 4) return { $set: x.items.slice(0, 64).map((v) => _trSafe(v, d + 1, st)) }; if (Array.isArray(x)) return x.slice(0, 64).map((v) => _trSafe(v, d + 1, st)); return Object.fromEntries(Object.keys(x).slice(0, 64).map((k) => [k, _trSafe(x[k], d + 1, st)])); } return x; }

function _trBind(out, name, scope, v, line, col) { const rec = { name, scope }; if (v instanceof Error) rec.error = v.message; else rec.value = _trSafe(v); if (line !== undefined) rec.span = { line, col, location: line + ':' + col }; out.push(rec); }

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["eight_pocketed","19:3",19,3,"newly.hasAny([8])","methodCall"];
const _trM1 = ["status_won","23:3",23,3,"after.status == 'won'","binaryOp"];
const _trM2 = ["winner_decided","26:3",26,3,"after.winner == (cleared && after.scratch == false ? seat : poolOther(seat))","binaryOp"];

export function judge(transition) {
  const $ = _a(32768);
  const before = _d($, transition.before);
  const after = _d($, transition.after);
  const input = transition.input === undefined ? Object.create(null) : _d($, transition.input);
  {
    const reqBindings = [];
    try {
      C($, 12);
    const v0=_8($,_5($,A(after,"potted")),"difference",_5($,A(before,"potted")));
      _trBind(reqBindings,"newly","require",v0,20,5);
      const ok = _c(_7($,v0,"hasAny",[8n]));
      if (ok !== true) return _trFail(_trM0, 'Requirement failed: ' + _trM0[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM0, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 5);
      const ok = _c(F($,A(after,"status"),"won"));
      if (ok !== true) return _trFail(_trM1, 'Requirement failed: ' + _trM1[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM1, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 49);
      let q;
    const v0=A(before,"currentTurn");
    const v1=((q=F($,v0,"host"))===true?((q=F($,A(after,"hostGroup"),"solids"))===true?p0($):q===false?((q=F($,A(after,"hostGroup"),"stripes"))===true?p1($):q===false?[]:q):q):q===false?((q=F($,A(after,"hostGroup"),"solids"))===true?p1($):q===false?p0($):q):q);
    const v2=((q=J($,A(after,"hostGroup"),""))===false?false:E(q,_7($,A(before,"potted"),"hasAll",v1)));
      _trBind(reqBindings,"seat","require",v0,27,5);
      _trBind(reqBindings,"mineBalls","require",v1,28,5);
      _trBind(reqBindings,"cleared","require",v2,31,5);
      const ok = _c(F($,A(after,"winner"),((q=((q=v2)===false?false:E(q,F($,A(after,"scratch"),false))))===true?v0:q===false?p2($,v0):q)));
      if (ok !== true) return _trFail(_trM2, 'Requirement failed: ' + _trM2[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM2, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
