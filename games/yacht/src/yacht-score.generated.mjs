// GENERATED from games/yacht/policies/yacht-score.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fAdd as B,fAn as E,fEq as F,fGt as I,fMem as A,fMod as $c,fMul as H,fNe as J,fOr as L,mapDiff as _X,mapDiffMethod as _Y,methodSize as _T,read as _c,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["auth_present","4:3",4,3,"input.auth != null","binaryOp"];
const _trM1 = ["is_playing","7:3",7,3,"before.status == 'playing'","binaryOp"];
const _trM2 = ["no_pending_commit","10:3",10,3,"before.commit == ''","binaryOp"];
const _trM3 = ["rolled_at_least_once","13:3",13,3,"before.rolls > 0","binaryOp"];
const _trM4 = ["move_incremented","16:3",16,3,"after.moveCount == before.moveCount + 1","binaryOp"];
const _trM5 = ["rolls_reset","19:3",19,3,"after.rolls == 0","binaryOp"];
const _trM6 = ["turn_progressed","22:3",22,3,"before.moveCount + 1 == 12 * before.players.size()\n      ? after.turn == before.turn\n      : after.turn == (before.turn + 1) % before.players.size()","ternary"];
const _trM7 = ["non_final_stays_playing","27:3",27,3,"before.moveCount + 1 == 12 * before.players.size()\n      || (after.status == 'playing' && after.winner == -1)","binaryOp"];
const _trM8 = ["only_score_fields_changed","31:3",31,3,"after.diff(before).affectedKeys().hasOnly([\n      'scores', 'totals', 'turn', 'rolls', 'moveCount', 'lastCategory',\n      'lastAction', 'status', 'winner'\n    ])","methodCall"];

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
      C($, 5);
      const ok = _c(F($,A(before,"commit"),""));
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
      const ok = _c(I(A(before,"rolls"),0n));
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
      C($, 8);
      const ok = _c(F($,A(after,"moveCount"),B(A(before,"moveCount"),1n)));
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
      C($, 5);
      const ok = _c(F($,A(after,"rolls"),0n));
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
      C($, 28);
      let q;
      const ok = _c(((q=F($,B(A(before,"moveCount"),1n),H(12n,_T(A(before,"players")))))===true?F($,A(after,"turn"),A(before,"turn")):q===false?F($,A(after,"turn"),$c(B(A(before,"turn"),1n),_T(A(before,"players")))):q));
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
      C($, 21);
      let q, w;
      const ok = _c(((q=F($,B(A(before,"moveCount"),1n),H(12n,_T(A(before,"players")))))===true?true:L(q,((w=F($,A(after,"status"),"playing"))===false?false:E(w,F($,A(after,"winner"),(-1n)))))));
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
      C($, 16);
      const ok = _c(_7($,_Y($,_X(after,before),"affectedKeys"),"hasOnly",["scores","totals","turn","rolls","moveCount","lastCategory","lastAction","status","winner"]));
      if (ok !== true) return _trFail(_trM8, 'Requirement failed: ' + _trM8[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM8, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
