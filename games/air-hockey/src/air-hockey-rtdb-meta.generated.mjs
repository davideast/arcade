// GENERATED from games/air-hockey/policies/air-hockey-rtdb-meta.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fAn as E,fEq as F,fMem as A,fNe as J,fOr as L,isOp as _v,mapKeys as _V,read as _c,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["auth_present","4:3",4,3,"input.auth != null","binaryOp"];
const _trM1 = ["no_delete","7:3",7,3,"after != null","binaryOp"];
const _trM2 = ["valid_transition","10:3",10,3,"(before == null\n        && input.uid == input.host\n        && after.status == 'playing'\n        && after.winner == '')\n      || (before.status == 'playing'\n        && (input.uid == input.host || before.guest == input.uid)\n        && before.guest is string\n        && after.guest is string\n        && after.guest == before.guest\n        && ((input.uid == input.host\n            && after.status == 'over'\n            && ((after.winner == 'host' && input.afterScore.host == 7)\n              || (after.winner == 'guest' && input.afterScore.guest == 7)))\n          || (after.status == 'forfeit'\n            && ((input.uid == input.host && after.winner == 'host' && input.presence.guest == false)\n              || (input.uid != input.host && after.winner == 'guest' && input.presence.host == false)))\n          || (after.status == 'resigned'\n            && ((input.uid == input.host && after.winner == 'guest')\n              || (input.uid != input.host && after.winner == 'host')))))","binaryOp"];
const _trM3 = ["required_fields","31:3",31,3,"after.keys().hasAll(['guest', 'status', 'winner'])","methodCall"];
const _trM4 = ["guest_non_empty","34:3",34,3,"after.guest is string && after.guest != ''","binaryOp"];
const _trM5 = ["guest_not_host","37:3",37,3,"after.guest is string && after.guest != input.host","binaryOp"];
const _trM6 = ["status_enum","40:3",40,3,"after.status == 'playing'\n      || after.status == 'over'\n      || after.status == 'forfeit'\n      || after.status == 'resigned'","binaryOp"];
const _trM7 = ["winner_enum","46:3",46,3,"after.winner == ''\n      || after.winner == 'host'\n      || after.winner == 'guest'","binaryOp"];
const _trM8 = ["closed_keys","51:3",51,3,"after.keys().hasOnly(['guest', 'status', 'winner'])","methodCall"];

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
      C($, 4);
      const ok = _c(J($,after,null));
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
      C($, 150);
      let q, w, u, z, _t4, _t5;
      const ok = _c(((q=((q=((q=((q=F($,before,null))===false?false:E(q,F($,A(input,"uid"),A(input,"host")))))===false?false:E(q,F($,A(after,"status"),"playing"))))===false?false:E(q,F($,A(after,"winner"),""))))===true?true:L(q,((w=((w=((w=((w=((w=F($,A(before,"status"),"playing"))===false?false:E(w,((u=F($,A(input,"uid"),A(input,"host")))===true?true:L(u,F($,A(before,"guest"),A(input,"uid")))))))===false?false:E(w,_v(A(before,"guest"),"string"))))===false?false:E(w,_v(A(after,"guest"),"string"))))===false?false:E(w,F($,A(after,"guest"),A(before,"guest")))))===false?false:E(w,((u=((u=((u=((u=F($,A(input,"uid"),A(input,"host")))===false?false:E(u,F($,A(after,"status"),"over"))))===false?false:E(u,((z=((z=F($,A(after,"winner"),"host"))===false?false:E(z,F($,A(A(input,"afterScore"),"host"),7n))))===true?true:L(z,((_t4=F($,A(after,"winner"),"guest"))===false?false:E(_t4,F($,A(A(input,"afterScore"),"guest"),7n))))))))===true?true:L(u,((z=F($,A(after,"status"),"forfeit"))===false?false:E(z,((_t4=((_t4=((_t4=F($,A(input,"uid"),A(input,"host")))===false?false:E(_t4,F($,A(after,"winner"),"host"))))===false?false:E(_t4,F($,A(A(input,"presence"),"guest"),false))))===true?true:L(_t4,((_t5=((_t5=J($,A(input,"uid"),A(input,"host")))===false?false:E(_t5,F($,A(after,"winner"),"guest"))))===false?false:E(_t5,F($,A(A(input,"presence"),"host"),false))))))))))===true?true:L(u,((z=F($,A(after,"status"),"resigned"))===false?false:E(z,((_t4=((_t4=F($,A(input,"uid"),A(input,"host")))===false?false:E(_t4,F($,A(after,"winner"),"guest"))))===true?true:L(_t4,((_t5=J($,A(input,"uid"),A(input,"host")))===false?false:E(_t5,F($,A(after,"winner"),"host"))))))))))))));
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
      const ok = _c(_7($,_V($,after),"hasAll",["guest","status","winner"]));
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
      C($, 9);
      let q;
      const ok = _c(((q=_v(A(after,"guest"),"string"))===false?false:E(q,J($,A(after,"guest"),""))));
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
      C($, 10);
      let q;
      const ok = _c(((q=_v(A(after,"guest"),"string"))===false?false:E(q,J($,A(after,"guest"),A(input,"host")))));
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
      C($, 20);
      let q;
      const ok = _c(((q=((q=((q=F($,A(after,"status"),"playing"))===true?true:L(q,F($,A(after,"status"),"over"))))===true?true:L(q,F($,A(after,"status"),"forfeit"))))===true?true:L(q,F($,A(after,"status"),"resigned"))));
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
      C($, 15);
      let q;
      const ok = _c(((q=((q=F($,A(after,"winner"),""))===true?true:L(q,F($,A(after,"winner"),"host"))))===true?true:L(q,F($,A(after,"winner"),"guest"))));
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
      C($, 8);
      const ok = _c(_7($,_V($,after),"hasOnly",["guest","status","winner"]));
      if (ok !== true) return _trFail(_trM8, 'Requirement failed: ' + _trM8[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM8, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
