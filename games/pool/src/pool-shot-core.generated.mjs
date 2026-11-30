// GENERATED from games/pool/policies/pool-shot-core.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fAdd as B,fAn as E,fEq as F,fGe as S,fLe as Q,fMem as A,fNb as K,fNe as J,fNt as R,fOr as L,isOp as _v,listToSet as _5,mapKeys as _V,methodSize as _T,read as _c,setOp as _8,tick as C,used as _b,valTag as _h} from "@games/turn-net/policy-runtime";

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

const _trM0 = ["auth_present","19:3",19,3,"input.auth != null","binaryOp"];
const _trM1 = ["is_playing","22:3",22,3,"before.status == 'playing'","binaryOp"];
const _trM2 = ["is_my_turn","25:3",25,3,"(before.currentTurn == 'host' && input.uid == before.host)\n      || (before.currentTurn == 'guest' && input.uid == before.guest)","binaryOp"];
const _trM3 = ["move_incremented","29:3",29,3,"after.moveCount == before.moveCount + 1","binaryOp"];
const _trM4 = ["prev_balls_recorded","32:3",32,3,"after.prevBalls == before.balls","binaryOp"];
const _trM5 = ["prev_potted_recorded","35:3",35,3,"after.prevPotted == before.potted","binaryOp"];
const _trM6 = ["potted_monotonic","38:3",38,3,"after.potted.hasAll(before.potted)","methodCall"];
const _trM7 = ["potted_no_duplicates","41:3",41,3,"after.potted.size() == before.potted.size() + newly.size()","binaryOp"];
const _trM8 = ["potted_valid_balls","45:3",45,3,"after.potted.hasOnly([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15])","methodCall"];
const _trM9 = ["balls_is_list","48:3",48,3,"after.balls is list","isExpr"];
const _trM10 = ["balls_size_32","51:3",51,3,"after.balls.size() == 32","binaryOp"];
const _trM11 = ["scratch_is_bool","54:3",54,3,"after.scratch is bool","isExpr"];
const _trM12 = ["shot_keys","57:3",57,3,"after.shot.keys().hasOnly(['dx', 'dy', 'power'])","methodCall"];
const _trM13 = ["shot_dx_int","60:3",60,3,"after.shot.dx is int","isExpr"];
const _trM14 = ["shot_dy_int","63:3",63,3,"after.shot.dy is int","isExpr"];
const _trM15 = ["shot_power_int","66:3",66,3,"after.shot.power is int","isExpr"];
const _trM16 = ["shot_power_range","69:3",69,3,"after.shot.power >= 1 && after.shot.power <= 100","binaryOp"];
const _trM17 = ["shot_dx_range","72:3",72,3,"after.shot.dx >= -1000 && after.shot.dx <= 1000","binaryOp"];
const _trM18 = ["shot_dy_range","75:3",75,3,"after.shot.dy >= -1000 && after.shot.dy <= 1000","binaryOp"];
const _trM19 = ["shot_nonzero_dir","78:3",78,3,"after.shot.dx != 0 || after.shot.dy != 0","binaryOp"];
const _trM20 = ["group_assigned","82:3",82,3,"after.hostGroup == (before.hostGroup != ''\n      ? before.hostGroup\n      : (after.scratch || newly.size() == 0\n        ? ''\n        : (newly.hasOnly(poolSolids())\n          ? (seat == 'host' ? 'solids' : 'stripes')\n          : (newly.hasOnly(poolStripes())\n            ? (seat == 'host' ? 'stripes' : 'solids')\n            : ''))))","binaryOp"];
const _trM21 = ["turn_passed","96:3",96,3,"after.currentTurn == (keep ? seat : poolOther(seat))","binaryOp"];

export function judge(transition) {
  const $ = _a(32768);
  const before = _d($, transition.before);
  const after = _d($, transition.after);
  const input = transition.input === undefined ? Object.create(null) : _d($, transition.input);
  {
    const reqBindings = [];
    try {
      C($, 5);
      const ok = _c(J($,A(input,"auth"),null));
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
      const ok = _c(F($,A(before,"status"),"playing"));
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
      C($, 22);
      let q, w;
      const ok = _c(((q=((q=F($,A(before,"currentTurn"),"host"))===false?false:E(q,F($,A(input,"uid"),A(before,"host")))))===true?true:L(q,((w=F($,A(before,"currentTurn"),"guest"))===false?false:E(w,F($,A(input,"uid"),A(before,"guest")))))));
      if (ok !== true) return _trFail(_trM2, 'Requirement failed: ' + _trM2[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM2, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 8);
      const ok = _c(F($,A(after,"moveCount"),B(A(before,"moveCount"),1n)));
      if (ok !== true) return _trFail(_trM3, 'Requirement failed: ' + _trM3[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM3, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 6);
      const ok = _c(F($,A(after,"prevBalls"),A(before,"balls")));
      if (ok !== true) return _trFail(_trM4, 'Requirement failed: ' + _trM4[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM4, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 6);
      const ok = _c(F($,A(after,"prevPotted"),A(before,"potted")));
      if (ok !== true) return _trFail(_trM5, 'Requirement failed: ' + _trM5[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM5, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 6);
      const ok = _c(_7($,A(after,"potted"),"hasAll",A(before,"potted")));
      if (ok !== true) return _trFail(_trM6, 'Requirement failed: ' + _trM6[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM6, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 18);
    const v0=_8($,_5($,A(after,"potted")),"difference",_5($,A(before,"potted")));
      _trBind(reqBindings,"newly","require",v0,42,5);
      const ok = _c(F($,_T(A(after,"potted")),B(_T(A(before,"potted")),_T(v0))));
      if (ok !== true) return _trFail(_trM7, 'Requirement failed: ' + _trM7[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM7, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 20);
      const ok = _c(_7($,A(after,"potted"),"hasOnly",[1n,2n,3n,4n,5n,6n,7n,8n,9n,10n,11n,12n,13n,14n,15n]));
      if (ok !== true) return _trFail(_trM8, 'Requirement failed: ' + _trM8[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM8, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 4);
      const ok = _c(_v(A(after,"balls"),"list"));
      if (ok !== true) return _trFail(_trM9, 'Requirement failed: ' + _trM9[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM9, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 6);
      const ok = _c(F($,_T(A(after,"balls")),32n));
      if (ok !== true) return _trFail(_trM10, 'Requirement failed: ' + _trM10[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM10, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 4);
      const ok = _c(_v(A(after,"scratch"),"bool"));
      if (ok !== true) return _trFail(_trM11, 'Requirement failed: ' + _trM11[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM11, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 9);
      const ok = _c(_7($,_V($,A(after,"shot")),"hasOnly",["dx","dy","power"]));
      if (ok !== true) return _trFail(_trM12, 'Requirement failed: ' + _trM12[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM12, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 5);
      const ok = _c(_v(A(A(after,"shot"),"dx"),"int"));
      if (ok !== true) return _trFail(_trM13, 'Requirement failed: ' + _trM13[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM13, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 5);
      const ok = _c(_v(A(A(after,"shot"),"dy"),"int"));
      if (ok !== true) return _trFail(_trM14, 'Requirement failed: ' + _trM14[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM14, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 5);
      const ok = _c(_v(A(A(after,"shot"),"power"),"int"));
      if (ok !== true) return _trFail(_trM15, 'Requirement failed: ' + _trM15[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM15, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 12);
      let q;
      const ok = _c(((q=S(A(A(after,"shot"),"power"),1n))===false?false:E(q,Q(A(A(after,"shot"),"power"),100n))));
      if (ok !== true) return _trFail(_trM16, 'Requirement failed: ' + _trM16[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM16, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 12);
      let q;
      const ok = _c(((q=S(A(A(after,"shot"),"dx"),(-1000n)))===false?false:E(q,Q(A(A(after,"shot"),"dx"),1000n))));
      if (ok !== true) return _trFail(_trM17, 'Requirement failed: ' + _trM17[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM17, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 12);
      let q;
      const ok = _c(((q=S(A(A(after,"shot"),"dy"),(-1000n)))===false?false:E(q,Q(A(A(after,"shot"),"dy"),1000n))));
      if (ok !== true) return _trFail(_trM18, 'Requirement failed: ' + _trM18[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM18, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 12);
      let q;
      const ok = _c(((q=J($,A(A(after,"shot"),"dx"),0n))===true?true:L(q,J($,A(A(after,"shot"),"dy"),0n))));
      if (ok !== true) return _trFail(_trM19, 'Requirement failed: ' + _trM19[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM19, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 50);
      let q;
    const v0=A(before,"currentTurn");
    const v1=_8($,_5($,A(after,"potted")),"difference",_5($,A(before,"potted")));
      _trBind(reqBindings,"seat","require",v0,83,5);
      _trBind(reqBindings,"newly","require",v1,84,5);
      const ok = _c(F($,A(after,"hostGroup"),((q=J($,A(before,"hostGroup"),""))===true?A(before,"hostGroup"):q===false?((q=((q=A(after,"scratch"))===true?true:L(q,F($,_T(v1),0n))))===true?"":q===false?((q=_7($,v1,"hasOnly",p0($)))===true?((q=F($,v0,"host"))===true?"solids":q===false?"stripes":q):q===false?((q=_7($,v1,"hasOnly",p1($)))===true?((q=F($,v0,"host"))===true?"stripes":q===false?"solids":q):q===false?"":K(q)):K(q)):q):q)));
      if (ok !== true) return _trFail(_trM20, 'Requirement failed: ' + _trM20[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM20, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 61);
      let q;
    const v0=A(before,"currentTurn");
    const v1=_8($,_5($,A(after,"potted")),"difference",_5($,A(before,"potted")));
    const v2=((q=F($,v0,"host"))===true?((q=F($,A(after,"hostGroup"),"solids"))===true?p0($):q===false?((q=F($,A(after,"hostGroup"),"stripes"))===true?p1($):q===false?[]:q):q):q===false?((q=F($,A(after,"hostGroup"),"solids"))===true?p1($):q===false?p0($):q):q);
    const v3=((q=((q=((q=F($,A(after,"scratch"),false))===false?false:E(q,R(_7($,v1,"hasAny",[8n])))))===false?false:E(q,J($,A(after,"hostGroup"),""))))===false?false:E(q,_7($,v1,"hasAny",v2)));
      _trBind(reqBindings,"seat","require",v0,97,5);
      _trBind(reqBindings,"newly","require",v1,98,5);
      _trBind(reqBindings,"mineBalls","require",v2,99,5);
      _trBind(reqBindings,"keep","require",v3,102,5);
      const ok = _c(F($,A(after,"currentTurn"),((q=v3)===true?v0:q===false?p2($,v0):q)));
      if (ok !== true) return _trFail(_trM21, 'Requirement failed: ' + _trM21[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM21, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
