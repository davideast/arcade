// GENERATED from games/battleship/policies/battleship-shot-ref.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,createBudget as _a,data as _d,fAdd as B,fEq as F,fMem as A,fNb as K,read as _c,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["shot_by_caller","6:3",6,3,"input.shotBy == input.uid","binaryOp"];
const _trM1 = ["hits_updated","9:3",9,3,"(before.currentTurn == 'host' ? after.hostHits : after.guestHits)\n      == (before.currentTurn == 'host' ? before.hostHits : before.guestHits) + (input.shotHit ? 1 : 0)","binaryOp"];

export function judge(transition) {
  const $ = _a(32768);
  const before = _d($, transition.before);
  const after = _d($, transition.after);
  const input = transition.input === undefined ? Object.create(null) : _d($, transition.input);
  {
    const reqBindings = [];
    try {
      C($, 6);
      const ok = _c(F($,A(input,"shotBy"),A(input,"uid")));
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
      C($, 26);
      let q;
      const ok = _c(F($,((q=F($,A(before,"currentTurn"),"host"))===true?A(after,"hostHits"):q===false?A(after,"guestHits"):q),B(((q=F($,A(before,"currentTurn"),"host"))===true?A(before,"hostHits"):q===false?A(before,"guestHits"):q),((q=A(input,"shotHit"))===true?1n:q===false?0n:K(q)))));
      if (ok !== true) return _trFail(_trM1, 'Requirement failed: ' + _trM1[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM1, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
