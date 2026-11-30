// GENERATED from games/tictactoe/policies/tictactoe-create.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fEq as F,fMem as A,mapKeys as _V,mapValues as _W,methodSize as _T,read as _c,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["allowed_keys","7:3",7,3,"after.keys().hasOnly([\n      'host', 'guest', 'currentTurn', 'status',\n      'winner', 'moveCount', 'board', 'lastMove', 'createdAt', 'rematchOf'\n    ])","methodCall"];
const _trM1 = ["initial_turn","13:3",13,3,"after.currentTurn == 'host'","binaryOp"];
const _trM2 = ["initial_winner","16:3",16,3,"after.winner == ''","binaryOp"];
const _trM3 = ["initial_move_count","19:3",19,3,"after.moveCount == 0","binaryOp"];
const _trM4 = ["initial_last_move","22:3",22,3,"after.lastMove == ''","binaryOp"];
const _trM5 = ["board_keys","25:3",25,3,"after.board.keys().hasOnly([\n      'c0r0', 'c1r0', 'c2r0',\n      'c0r1', 'c1r1', 'c2r1',\n      'c0r2', 'c1r2', 'c2r2'\n    ])","methodCall"];
const _trM6 = ["board_size","32:3",32,3,"after.board.size() == 9","binaryOp"];
const _trM7 = ["board_empty","35:3",35,3,"after.board.values().hasOnly([''])","methodCall"];

export function judge(transition) {
  const $ = _a(32768);
  const before = _d($, transition.before);
  const after = _d($, transition.after);
  const input = transition.input === undefined ? Object.create(null) : _d($, transition.input);
  {
    const reqBindings = [];
    try {
      C($, 15);
      const ok = _c(_7($,_V($,after),"hasOnly",["host","guest","currentTurn","status","winner","moveCount","board","lastMove","createdAt","rematchOf"]));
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
      const ok = _c(F($,A(after,"currentTurn"),"host"));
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
      const ok = _c(F($,A(after,"winner"),""));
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
      const ok = _c(F($,A(after,"moveCount"),0n));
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
      const ok = _c(F($,A(after,"lastMove"),""));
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
      C($, 15);
      const ok = _c(_7($,_V($,A(after,"board")),"hasOnly",["c0r0","c1r0","c2r0","c0r1","c1r1","c2r1","c0r2","c1r2","c2r2"]));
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
      C($, 6);
      const ok = _c(F($,_T(A(after,"board")),9n));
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
      C($, 7);
      const ok = _c(_7($,_W($,A(after,"board")),"hasOnly",[""]));
      if (ok !== true) return _trFail(_trM7, 'Requirement failed: ' + _trM7[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM7, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
