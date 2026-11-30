// GENERATED from games/uno/policies/uno-create.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fEq as F,fMem as A,fMl as O,mapKeys as _V,read as _c,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["allowed_keys","7:3",7,3,"after.keys().hasOnly([\n      'host', 'players', 'counts', 'status', 'turn', 'direction',\n      'color', 'value', 'pending', 'drawIndex', 'lastCard', 'lastAction',\n      'moveCount', 'winner', 'createdAt'\n    ])","methodCall"];
const _trM1 = ["host_is_caller","14:3",14,3,"after.host == input.uid","binaryOp"];
const _trM2 = ["initial_players","17:3",17,3,"after.players == [input.uid]","binaryOp"];
const _trM3 = ["initial_counts","20:3",20,3,"after.counts == [0]","binaryOp"];
const _trM4 = ["initial_status","23:3",23,3,"after.status == 'waiting'","binaryOp"];
const _trM5 = ["initial_turn","26:3",26,3,"after.turn == 0","binaryOp"];
const _trM6 = ["initial_direction","29:3",29,3,"after.direction == 1","binaryOp"];
const _trM7 = ["initial_color","32:3",32,3,"after.color == ''","binaryOp"];
const _trM8 = ["initial_value","35:3",35,3,"after.value == ''","binaryOp"];
const _trM9 = ["initial_pending","38:3",38,3,"after.pending == 0","binaryOp"];
const _trM10 = ["initial_draw_index","41:3",41,3,"after.drawIndex == 0","binaryOp"];
const _trM11 = ["initial_last_card","44:3",44,3,"after.lastCard == -1","binaryOp"];
const _trM12 = ["initial_last_action","47:3",47,3,"after.lastAction == 'create'","binaryOp"];
const _trM13 = ["initial_move_count","50:3",50,3,"after.moveCount == 0","binaryOp"];
const _trM14 = ["initial_winner","53:3",53,3,"after.winner == ''","binaryOp"];

export function judge(transition) {
  const $ = _a(32768);
  const before = _d($, transition.before);
  const after = _d($, transition.after);
  const input = transition.input === undefined ? Object.create(null) : _d($, transition.input);
  {
    const reqBindings = [];
    try {
      C($, 20);
      const ok = _c(_7($,_V($,after),"hasOnly",["host","players","counts","status","turn","direction","color","value","pending","drawIndex","lastCard","lastAction","moveCount","winner","createdAt"]));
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
      C($, 6);
      const ok = _c(F($,A(after,"host"),A(input,"uid")));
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
      C($, 7);
      const ok = _c(F($,A(after,"players"),O([A(input,"uid")])));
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
      C($, 6);
      const ok = _c(F($,A(after,"counts"),[0n]));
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
      const ok = _c(F($,A(after,"turn"),0n));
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
      const ok = _c(F($,A(after,"direction"),1n));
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
      const ok = _c(F($,A(after,"color"),""));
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
      const ok = _c(F($,A(after,"value"),""));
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
      const ok = _c(F($,A(after,"pending"),0n));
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
      const ok = _c(F($,A(after,"drawIndex"),0n));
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
      const ok = _c(F($,A(after,"lastCard"),(-1n)));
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
      const ok = _c(F($,A(after,"lastAction"),"create"));
      if (ok !== true) return _trFail(_trM12, 'Requirement failed: ' + _trM12[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM12, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 5);
      const ok = _c(F($,A(after,"moveCount"),0n));
      if (ok !== true) return _trFail(_trM13, 'Requirement failed: ' + _trM13[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM13, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 5);
      const ok = _c(F($,A(after,"winner"),""));
      if (ok !== true) return _trFail(_trM14, 'Requirement failed: ' + _trM14[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM14, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
