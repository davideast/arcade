// GENERATED from games/checkers/policies/checkers-move.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fAdd as B,fAn as E,fEq as F,fGe as S,fMem as A,fNe as J,fOr as L,fSub as G,mapKeys as _V,methodSize as _T,read as _c,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["auth_present","6:3",6,3,"input.auth != null","binaryOp"];
const _trM1 = ["is_playing","9:3",9,3,"before.status == 'playing'","binaryOp"];
const _trM2 = ["is_my_turn","12:3",12,3,"(before.currentTurn == 'host' && input.uid == before.host)\n      || (before.currentTurn == 'guest' && input.uid == before.guest)","binaryOp"];
const _trM3 = ["turn_flipped","16:3",16,3,"(before.currentTurn == 'host' && after.currentTurn == 'guest')\n      || (before.currentTurn == 'guest' && after.currentTurn == 'host')","binaryOp"];
const _trM4 = ["move_incremented","20:3",20,3,"after.moveCount == before.moveCount + 1","binaryOp"];
const _trM5 = ["last_move_keys","23:3",23,3,"after.lastMove.keys().hasOnly(['path', 'captures'])","methodCall"];
const _trM6 = ["path_min_length","26:3",26,3,"after.lastMove.path.size() >= 2","binaryOp"];
const _trM7 = ["captures_length_valid","29:3",29,3,"after.lastMove.captures.size() == after.lastMove.path.size() - 1\n      || (after.lastMove.captures.size() == 0 && after.lastMove.path.size() == 2)","binaryOp"];
const _trM8 = ["board_keys_closed","33:3",33,3,"after.board.keys().hasOnly(before.board.keys())","methodCall"];
const _trM9 = ["prev_board_saved","36:3",36,3,"after.prevBoard == before.board","binaryOp"];
const _trM10 = ["winner_matches_status","39:3",39,3,"after.winner == (after.status == 'won' ? before.currentTurn : '')","binaryOp"];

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
      C($, 20);
      let q, w;
      const ok = _c(((q=((q=F($,A(before,"currentTurn"),"host"))===false?false:E(q,F($,A(after,"currentTurn"),"guest"))))===true?true:L(q,((w=F($,A(before,"currentTurn"),"guest"))===false?false:E(w,F($,A(after,"currentTurn"),"host"))))));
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
      C($, 8);
      const ok = _c(_7($,_V($,A(after,"lastMove")),"hasOnly",["path","captures"]));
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
      C($, 7);
      const ok = _c(S(_T(A(A(after,"lastMove"),"path")),2n));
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
      C($, 26);
      let q, w;
      const ok = _c(((q=F($,_T(A(A(after,"lastMove"),"captures")),G(_T(A(A(after,"lastMove"),"path")),1n)))===true?true:L(q,((w=F($,_T(A(A(after,"lastMove"),"captures")),0n))===false?false:E(w,F($,_T(A(A(after,"lastMove"),"path")),2n))))));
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
      const ok = _c(_7($,_V($,A(after,"board")),"hasOnly",_V($,A(before,"board"))));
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
      C($, 6);
      const ok = _c(F($,A(after,"prevBoard"),A(before,"board")));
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
      C($, 12);
      let q;
      const ok = _c(F($,A(after,"winner"),((q=F($,A(after,"status"),"won"))===true?A(before,"currentTurn"):q===false?"":q)));
      if (ok !== true) return _trFail(_trM10, 'Requirement failed: ' + _trM10[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM10, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
