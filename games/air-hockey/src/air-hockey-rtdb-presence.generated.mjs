// GENERATED from games/air-hockey/policies/air-hockey-rtdb-presence.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,createBudget as _a,data as _d,fAn as E,fEq as F,fMem as A,fNe as J,fOr as L,isOp as _v,read as _c,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["no_delete","2:3",2,3,"after != null","binaryOp"];
const _trM1 = ["match_playing","5:3",5,3,"input.metaStatus == 'playing'","binaryOp"];
const _trM2 = ["caller_matches_side","8:3",8,3,"(input.side == 'host' && input.auth != null && input.uid == input.host)\n      || (input.side == 'guest' && input.auth != null && input.metaGuest == input.uid)","binaryOp"];
const _trM3 = ["value_is_bool","12:3",12,3,"after is bool","isExpr"];

export function judge(transition) {
  const $ = _a(32768);
  const before = _d($, transition.before);
  const after = _d($, transition.after);
  const input = transition.input === undefined ? Object.create(null) : _d($, transition.input);
  {
    const reqBindings = [];
    try {
      C($, 4);
      const ok = _c(J($,after,null));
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
      const ok = _c(F($,A(input,"metaStatus"),"playing"));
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
      C($, 32);
      let q, w;
      const ok = _c(((q=((q=((q=F($,A(input,"side"),"host"))===false?false:E(q,J($,A(input,"auth"),null))))===false?false:E(q,F($,A(input,"uid"),A(input,"host")))))===true?true:L(q,((w=((w=F($,A(input,"side"),"guest"))===false?false:E(w,J($,A(input,"auth"),null))))===false?false:E(w,F($,A(input,"metaGuest"),A(input,"uid")))))));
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
      C($, 3);
      const ok = _c(_v(after,"bool"));
      if (ok !== true) return _trFail(_trM3, 'Requirement failed: ' + _trM3[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM3, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
