// GENERATED from games/battleship/policies/battleship-shot.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fAdd as B,fAn as E,fEq as F,fMem as A,fNe as J,fOr as L,mapDiff as _X,mapDiffMethod as _Y,read as _c,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["auth_present","8:3",8,3,"input.auth != null","binaryOp"];
const _trM1 = ["status_playing","11:3",11,3,"before.status == 'playing'","binaryOp"];
const _trM2 = ["is_my_turn","14:3",14,3,"(before.currentTurn == 'host' && input.uid == before.host)\n      || (before.currentTurn == 'guest' && input.uid == before.guest)","binaryOp"];
const _trM3 = ["turn_flipped","18:3",18,3,"after.currentTurn == (before.currentTurn == 'host' ? 'guest' : 'host')","binaryOp"];
const _trM4 = ["move_incremented","21:3",21,3,"after.moveCount == before.moveCount + 1","binaryOp"];
const _trM5 = ["status_matches_hits","24:3",24,3,"after.status == ((before.currentTurn == 'host' ? after.hostHits : after.guestHits) == 17 ? 'won' : 'playing')","binaryOp"];
const _trM6 = ["winner_matches_hits","27:3",27,3,"after.winner == ((before.currentTurn == 'host' ? after.hostHits : after.guestHits) == 17 ? before.currentTurn : '')","binaryOp"];
const _trM7 = ["only_shot_fields_changed","30:3",30,3,"after.diff(before).affectedKeys().hasOnly(\n      before.currentTurn == 'host'\n        ? ['hostHits', 'currentTurn', 'moveCount', 'lastShot', 'status', 'winner']\n        : ['guestHits', 'currentTurn', 'moveCount', 'lastShot', 'status', 'winner']\n    )","methodCall"];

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
      C($, 11);
      let q;
      const ok = _c(F($,A(after,"currentTurn"),((q=F($,A(before,"currentTurn"),"host"))===true?"guest":q===false?"host":q)));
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
      C($, 18);
      let q;
      const ok = _c(F($,A(after,"status"),((q=F($,((q=F($,A(before,"currentTurn"),"host"))===true?A(after,"hostHits"):q===false?A(after,"guestHits"):q),17n))===true?"won":q===false?"playing":q)));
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
      C($, 19);
      let q;
      const ok = _c(F($,A(after,"winner"),((q=F($,((q=F($,A(before,"currentTurn"),"host"))===true?A(after,"hostHits"):q===false?A(after,"guestHits"):q),17n))===true?A(before,"currentTurn"):q===false?"":q)));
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
      C($, 25);
      let q;
      const ok = _c(_7($,_Y($,_X(after,before),"affectedKeys"),"hasOnly",((q=F($,A(before,"currentTurn"),"host"))===true?["hostHits","currentTurn","moveCount","lastShot","status","winner"]:q===false?["guestHits","currentTurn","moveCount","lastShot","status","winner"]:q)));
      if (ok !== true) return _trFail(_trM7, 'Requirement failed: ' + _trM7[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM7, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
