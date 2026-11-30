// GENERATED from games/reversi/policies/reversi-create.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fEq as F,fM as T,fMem as A,makeRecord as _o,mapKeys as _V,mapValues as _W,methodSize as _T,read as _c,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["allowed_keys","6:3",6,3,"after.keys().hasOnly([\n      'host', 'guest', 'currentTurn', 'status', 'winner', 'moveCount',\n      'board', 'prevBoard', 'lastMove', 'counts', 'full', 'createdAt', 'rematchOf'\n    ])","methodCall"];
const _trM1 = ["initial_turn","12:3",12,3,"after.currentTurn == 'host'","binaryOp"];
const _trM2 = ["initial_winner","15:3",15,3,"after.winner == ''","binaryOp"];
const _trM3 = ["initial_move_count","18:3",18,3,"after.moveCount == 0","binaryOp"];
const _trM4 = ["initial_board","21:3",21,3,"after.board == {\n      '81': '', '82': '', '83': '', '84': '', '85': '', '86': '', '87': '', '88': '',\n      '71': '', '72': '', '73': '', '74': '', '75': '', '76': '', '77': '', '78': '',\n      '61': '', '62': '', '63': '', '64': '', '65': '', '66': '', '67': '', '68': '',\n      '51': '', '52': '', '53': '', '54': 'd', '55': 'l', '56': '', '57': '', '58': '',\n      '41': '', '42': '', '43': '', '44': 'l', '45': 'd', '46': '', '47': '', '48': '',\n      '31': '', '32': '', '33': '', '34': '', '35': '', '36': '', '37': '', '38': '',\n      '21': '', '22': '', '23': '', '24': '', '25': '', '26': '', '27': '', '28': '',\n      '11': '', '12': '', '13': '', '14': '', '15': '', '16': '', '17': '', '18': ''\n    }","binaryOp"];
const _trM5 = ["initial_prev_board","33:3",33,3,"after.prevBoard == after.board","binaryOp"];
const _trM6 = ["initial_last_move","36:3",36,3,"after.lastMove == {'at': '', 'runs': []}","binaryOp"];
const _trM7 = ["initial_counts","39:3",39,3,"after.counts == {'d': 2, 'l': 2}","binaryOp"];
const _trM8 = ["full_size","42:3",42,3,"after.full.size() == 2","binaryOp"];
const _trM9 = ["full_d_size","45:3",45,3,"after.full.d.size() == 64","binaryOp"];
const _trM10 = ["full_d_keys","48:3",48,3,"after.full.d.keys().hasOnly(after.board.keys())","methodCall"];
const _trM11 = ["full_d_values","51:3",51,3,"after.full.d.values().hasOnly(['d'])","methodCall"];
const _trM12 = ["full_l_size","54:3",54,3,"after.full.l.size() == 64","binaryOp"];
const _trM13 = ["full_l_keys","57:3",57,3,"after.full.l.keys().hasOnly(after.board.keys())","methodCall"];
const _trM14 = ["full_l_values","60:3",60,3,"after.full.l.values().hasOnly(['l'])","methodCall"];

export function judge(transition) {
  const $ = _a(32768);
  const before = _d($, transition.before);
  const after = _d($, transition.after);
  const input = transition.input === undefined ? Object.create(null) : _d($, transition.input);
  {
    const reqBindings = [];
    try {
      C($, 18);
      const ok = _c(_7($,_V($,after),"hasOnly",["host","guest","currentTurn","status","winner","moveCount","board","prevBoard","lastMove","counts","full","createdAt","rematchOf"]));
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
      C($, 69);
      const ok = _c(F($,A(after,"board"),_o([["81",""],["82",""],["83",""],["84",""],["85",""],["86",""],["87",""],["88",""],["71",""],["72",""],["73",""],["74",""],["75",""],["76",""],["77",""],["78",""],["61",""],["62",""],["63",""],["64",""],["65",""],["66",""],["67",""],["68",""],["51",""],["52",""],["53",""],["54","d"],["55","l"],["56",""],["57",""],["58",""],["41",""],["42",""],["43",""],["44","l"],["45","d"],["46",""],["47",""],["48",""],["31",""],["32",""],["33",""],["34",""],["35",""],["36",""],["37",""],["38",""],["21",""],["22",""],["23",""],["24",""],["25",""],["26",""],["27",""],["28",""],["11",""],["12",""],["13",""],["14",""],["15",""],["16",""],["17",""],["18",""]])));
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
      C($, 6);
      const ok = _c(F($,A(after,"prevBoard"),A(after,"board")));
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
      let q;
      const ok = _c(F($,A(after,"lastMove"),(q=new T(),q.at="",q.runs=[],q)));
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
      let q;
      const ok = _c(F($,A(after,"counts"),(q=new T(),q.d=2n,q.l=2n,q)));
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
      C($, 6);
      const ok = _c(F($,_T(A(after,"full")),2n));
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
      C($, 7);
      const ok = _c(F($,_T(A(A(after,"full"),"d")),64n));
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
      C($, 9);
      const ok = _c(_7($,_V($,A(A(after,"full"),"d")),"hasOnly",_V($,A(after,"board"))));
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
      C($, 8);
      const ok = _c(_7($,_W($,A(A(after,"full"),"d")),"hasOnly",["d"]));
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
      C($, 7);
      const ok = _c(F($,_T(A(A(after,"full"),"l")),64n));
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
      C($, 9);
      const ok = _c(_7($,_V($,A(A(after,"full"),"l")),"hasOnly",_V($,A(after,"board"))));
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
      C($, 8);
      const ok = _c(_7($,_W($,A(A(after,"full"),"l")),"hasOnly",["l"]));
      if (ok !== true) return _trFail(_trM14, 'Requirement failed: ' + _trM14[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM14, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
