// GENERATED from games/sokoban/policies/sokoban-improve.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fAn as E,fLe as Q,fLt as M,fMem as A,fOr as L,isOp as _v,mapDiff as _X,mapDiffMethod as _Y,read as _c,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["moves_not_worse","6:3",6,3,"before.moves is number && after.moves is number && after.moves <= before.moves","binaryOp"];
const _trM1 = ["strict_improvement","9:3",9,3,"after.moves < before.moves\n      || (before.pushes is number && after.pushes is number && after.pushes < before.pushes)","binaryOp"];
const _trM2 = ["only_score_fields_changed","13:3",13,3,"after.diff(before).affectedKeys().hasOnly(['moves', 'pushes', 'solve', 'object', 'createdAt'])","methodCall"];

export function judge(transition) {
  const $ = _a(32768);
  const before = _d($, transition.before);
  const after = _d($, transition.after);
  const input = transition.input === undefined ? Object.create(null) : _d($, transition.input);
  {
    const reqBindings = [];
    try {
      C($, 14);
      let q;
      const ok = _c(((q=((q=_v(A(before,"moves"),"number"))===false?false:E(q,_v(A(after,"moves"),"number"))))===false?false:E(q,Q(A(after,"moves"),A(before,"moves")))));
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
      C($, 20);
      let q, w;
      const ok = _c(((q=M(A(after,"moves"),A(before,"moves")))===true?true:L(q,((w=((w=_v(A(before,"pushes"),"number"))===false?false:E(w,_v(A(after,"pushes"),"number"))))===false?false:E(w,M(A(after,"pushes"),A(before,"pushes")))))));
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
      const ok = _c(_7($,_Y($,_X(after,before),"affectedKeys"),"hasOnly",["moves","pushes","solve","object","createdAt"]));
      if (ok !== true) return _trFail(_trM2, 'Requirement failed: ' + _trM2[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM2, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
