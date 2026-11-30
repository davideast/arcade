// GENERATED from games/battleship/policies/battleship-ready.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fEq as F,fMem as A,fNb as K,fNe as J,fOr as L,mapDiff as _X,mapDiffMethod as _Y,read as _c,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["auth_present","6:3",6,3,"input.auth != null","binaryOp"];
const _trM1 = ["status_placing","9:3",9,3,"before.status == 'placing'","binaryOp"];
const _trM2 = ["caller_is_player","12:3",12,3,"input.uid == before.host || input.uid == before.guest","binaryOp"];
const _trM3 = ["seat_was_not_ready","15:3",15,3,"(input.uid == before.host ? before.hostReady : before.guestReady) == false","binaryOp"];
const _trM4 = ["seat_now_ready","18:3",18,3,"(input.uid == before.host ? after.hostReady : after.guestReady) == true","binaryOp"];
const _trM5 = ["next_status_matches_other","21:3",21,3,"after.status == ((input.uid == before.host ? before.guestReady : before.hostReady) ? 'playing' : 'placing')","binaryOp"];
const _trM6 = ["only_ready_and_status_changed","24:3",24,3,"after.diff(before).affectedKeys().hasOnly(\n      input.uid == before.host ? ['hostReady', 'status'] : ['guestReady', 'status']\n    )","methodCall"];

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
      const ok = _c(F($,A(before,"status"),"placing"));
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
      C($, 12);
      let q;
      const ok = _c(((q=F($,A(input,"uid"),A(before,"host")))===true?true:L(q,F($,A(input,"uid"),A(before,"guest")))));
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
      C($, 13);
      let q;
      const ok = _c(F($,((q=F($,A(input,"uid"),A(before,"host")))===true?A(before,"hostReady"):q===false?A(before,"guestReady"):q),false));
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
      C($, 13);
      let q;
      const ok = _c(F($,((q=F($,A(input,"uid"),A(before,"host")))===true?A(after,"hostReady"):q===false?A(after,"guestReady"):q),true));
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
      C($, 17);
      let q;
      const ok = _c(F($,A(after,"status"),((q=((q=F($,A(input,"uid"),A(before,"host")))===true?A(before,"guestReady"):q===false?A(before,"hostReady"):q))===true?"playing":q===false?"placing":K(q))));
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
      C($, 18);
      let q;
      const ok = _c(_7($,_Y($,_X(after,before),"affectedKeys"),"hasOnly",((q=F($,A(input,"uid"),A(before,"host")))===true?["hostReady","status"]:q===false?["guestReady","status"]:q)));
      if (ok !== true) return _trFail(_trM6, 'Requirement failed: ' + _trM6[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM6, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
