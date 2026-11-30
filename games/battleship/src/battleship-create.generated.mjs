// GENERATED from games/battleship/policies/battleship-create.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fEq as F,fMem as A,fNe as J,mapKeys as _V,read as _c,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["auth_present","6:3",6,3,"input.auth != null","binaryOp"];
const _trM1 = ["keys_closed","9:3",9,3,"after.keys().hasOnly([\n      'host', 'guest', 'currentTurn', 'status', 'winner', 'moveCount',\n      'hostReady', 'guestReady', 'hostHits', 'guestHits', 'lastShot',\n      'createdAt', 'rematchOf'\n    ])","methodCall"];
const _trM2 = ["host_is_caller","16:3",16,3,"after.host == input.uid","binaryOp"];
const _trM3 = ["guest_empty","19:3",19,3,"after.guest == ''","binaryOp"];
const _trM4 = ["status_waiting","22:3",22,3,"after.status == 'waiting'","binaryOp"];
const _trM5 = ["turn_host","25:3",25,3,"after.currentTurn == 'host'","binaryOp"];
const _trM6 = ["winner_empty","28:3",28,3,"after.winner == ''","binaryOp"];
const _trM7 = ["move_count_zero","31:3",31,3,"after.moveCount == 0","binaryOp"];
const _trM8 = ["host_ready_false","34:3",34,3,"after.hostReady == false","binaryOp"];
const _trM9 = ["guest_ready_false","37:3",37,3,"after.guestReady == false","binaryOp"];
const _trM10 = ["host_hits_zero","40:3",40,3,"after.hostHits == 0","binaryOp"];
const _trM11 = ["guest_hits_zero","43:3",43,3,"after.guestHits == 0","binaryOp"];
const _trM12 = ["last_shot_empty","46:3",46,3,"after.lastShot == ''","binaryOp"];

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
      C($, 18);
      const ok = _c(_7($,_V($,after),"hasOnly",["host","guest","currentTurn","status","winner","moveCount","hostReady","guestReady","hostHits","guestHits","lastShot","createdAt","rematchOf"]));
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
      C($, 6);
      const ok = _c(F($,A(after,"host"),A(input,"uid")));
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
      const ok = _c(F($,A(after,"guest"),""));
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
      C($, 5);
      const ok = _c(F($,A(after,"status"),"waiting"));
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
      const ok = _c(F($,A(after,"currentTurn"),"host"));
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
      C($, 5);
      const ok = _c(F($,A(after,"winner"),""));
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
      C($, 5);
      const ok = _c(F($,A(after,"moveCount"),0n));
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
      C($, 5);
      const ok = _c(F($,A(after,"hostReady"),false));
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
      C($, 5);
      const ok = _c(F($,A(after,"guestReady"),false));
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
      C($, 5);
      const ok = _c(F($,A(after,"hostHits"),0n));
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
      C($, 5);
      const ok = _c(F($,A(after,"guestHits"),0n));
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
      C($, 5);
      const ok = _c(F($,A(after,"lastShot"),""));
      if (ok !== true) return _trFail(_trM12, 'Requirement failed: ' + _trM12[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM12, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
