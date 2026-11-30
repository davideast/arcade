// GENERATED from games/air-hockey/policies/air-hockey-rtdb-score.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fAdd as B,fAn as E,fEq as F,fGe as S,fLe as Q,fLt as M,fMem as A,fNe as J,fOr as L,isOp as _v,mapKeys as _V,read as _c,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["auth_present","4:3",4,3,"input.auth != null","binaryOp"];
const _trM1 = ["caller_is_host","7:3",7,3,"input.uid == input.host","binaryOp"];
const _trM2 = ["no_delete","10:3",10,3,"after != null","binaryOp"];
const _trM3 = ["match_playing","13:3",13,3,"input.metaStatus == 'playing'","binaryOp"];
const _trM4 = ["score_required","16:3",16,3,"after.keys().hasAll(['host', 'guest'])","methodCall"];
const _trM5 = ["score_bounds","19:3",19,3,"after.host is number\n      && after.host >= 0\n      && after.host <= 7\n      && after.guest is number\n      && after.guest >= 0\n      && after.guest <= 7","binaryOp"];
const _trM6 = ["score_step","27:3",27,3,"(before == null && after.host == 0 && after.guest == 0)\n      || (before.host is number\n        && before.guest is number\n        && after.host is number\n        && after.guest is number\n        && ((after.host == before.host + 1 && after.guest == before.guest)\n          || (after.guest == before.guest + 1 && after.host == before.host)))","binaryOp"];
const _trM7 = ["score_closes_at_win","36:3",36,3,"(after.host is number && after.guest is number && after.host < 7 && after.guest < 7)\n      || input.afterMetaStatus == 'over'","binaryOp"];
const _trM8 = ["closed_keys","40:3",40,3,"after.keys().hasOnly(['host', 'guest'])","methodCall"];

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
      C($, 6);
      const ok = _c(F($,A(input,"uid"),A(input,"host")));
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
      C($, 4);
      const ok = _c(J($,after,null));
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
      C($, 5);
      const ok = _c(F($,A(input,"metaStatus"),"playing"));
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
      C($, 7);
      const ok = _c(_7($,_V($,after),"hasAll",["host","guest"]));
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
      C($, 28);
      let q;
      const ok = _c(((q=((q=((q=((q=((q=_v(A(after,"host"),"number"))===false?false:E(q,S(A(after,"host"),0n))))===false?false:E(q,Q(A(after,"host"),7n))))===false?false:E(q,_v(A(after,"guest"),"number"))))===false?false:E(q,S(A(after,"guest"),0n))))===false?false:E(q,Q(A(after,"guest"),7n))));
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
      C($, 58);
      let q, w, u, z;
      const ok = _c(((q=((q=((q=F($,before,null))===false?false:E(q,F($,A(after,"host"),0n))))===false?false:E(q,F($,A(after,"guest"),0n))))===true?true:L(q,((w=((w=((w=((w=_v(A(before,"host"),"number"))===false?false:E(w,_v(A(before,"guest"),"number"))))===false?false:E(w,_v(A(after,"host"),"number"))))===false?false:E(w,_v(A(after,"guest"),"number"))))===false?false:E(w,((u=((u=F($,A(after,"host"),B(A(before,"host"),1n)))===false?false:E(u,F($,A(after,"guest"),A(before,"guest")))))===true?true:L(u,((z=F($,A(after,"guest"),B(A(before,"guest"),1n)))===false?false:E(z,F($,A(after,"host"),A(before,"host")))))))))));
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
      C($, 23);
      let q;
      const ok = _c(((q=((q=((q=((q=_v(A(after,"host"),"number"))===false?false:E(q,_v(A(after,"guest"),"number"))))===false?false:E(q,M(A(after,"host"),7n))))===false?false:E(q,M(A(after,"guest"),7n))))===true?true:L(q,F($,A(input,"afterMetaStatus"),"over"))));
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
      C($, 7);
      const ok = _c(_7($,_V($,after),"hasOnly",["host","guest"]));
      if (ok !== true) return _trFail(_trM8, 'Requirement failed: ' + _trM8[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM8, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
