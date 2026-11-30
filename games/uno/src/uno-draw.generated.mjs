// GENERATED from games/uno/policies/uno-draw.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fAdd as B,fEq as F,fMem as A,mapDiff as _X,mapDiffMethod as _Y,read as _c,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["status_playing","7:3",7,3,"before.status == 'playing'","binaryOp"];
const _trM1 = ["pending_cleared","10:3",10,3,"after.pending == 0","binaryOp"];
const _trM2 = ["move_incremented","13:3",13,3,"after.moveCount == before.moveCount + 1","binaryOp"];
const _trM3 = ["draw_fields_only","16:3",16,3,"after.diff(before).affectedKeys().hasOnly([\n      'counts', 'pending', 'drawIndex', 'turn', 'lastAction', 'moveCount'\n    ])","methodCall"];

export function judge(transition) {
  const $ = _a(32768);
  const before = _d($, transition.before);
  const after = _d($, transition.after);
  const input = transition.input === undefined ? Object.create(null) : _d($, transition.input);
  {
    const reqBindings = [];
    try {
      C($, 5);
      const ok = _c(F($,A(before,"status"),"playing"));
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
      const ok = _c(F($,A(after,"pending"),0n));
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
      C($, 8);
      const ok = _c(F($,A(after,"moveCount"),B(A(before,"moveCount"),1n)));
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
      const ok = _c(_7($,_Y($,_X(after,before),"affectedKeys"),"hasOnly",["counts","pending","drawIndex","turn","lastAction","moveCount"]));
      if (ok !== true) return _trFail(_trM3, 'Requirement failed: ' + _trM3[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM3, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
