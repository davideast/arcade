// GENERATED from games/chess/policies/chess-move.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fAdd as B,fAn as E,fEq as F,fMem as A,fMl as O,fNe as J,fOr as L,isOp as _v,listMethod as _6,mapDiff as _X,mapDiffMethod as _Y,mapGet as _U,mapKeys as _V,read as _c,tick as C,used as _b,valTag as _h} from "@games/turn-net/policy-runtime";

function _trSafe(x, d = 0, st = { n: 0 }) { if (++st.n > 512) return { $truncated: 'max-nodes' }; if (d > 12) return { $truncated: 'max-depth' }; if (typeof x === 'bigint') return x >= -9007199254740991n && x <= 9007199254740991n ? Number(x) : { $int64: String(x) }; if (typeof x === 'string') return x.length > 512 ? x.slice(0, 512) + '...(truncated)' : x; if (typeof x === 'number') return Object.is(x, -0) ? { $float: '-0' } : Number.isFinite(x) ? x : { $float: String(x) }; if (x === null || x === undefined) return null; if (typeof x === 'object') { const t = _h(x); if (t === 1) return { $bytes: Array.from(x.d.slice(0, 64)), size: x.d.length }; if (t === 2) return { $timestamp: { seconds: x.s, nanos: x.n } }; if (t === 3) return { $duration: { seconds: x.s, nanos: x.n } }; if (t === 4) return { $set: x.items.slice(0, 64).map((v) => _trSafe(v, d + 1, st)) }; if (Array.isArray(x)) return x.slice(0, 64).map((v) => _trSafe(v, d + 1, st)); return Object.fromEntries(Object.keys(x).slice(0, 64).map((k) => [k, _trSafe(x[k], d + 1, st)])); } return x; }

function _trBind(out, name, scope, v, line, col) { const rec = { name, scope }; if (v instanceof Error) rec.error = v.message; else rec.value = _trSafe(v); if (line !== undefined) rec.span = { line, col, location: line + ':' + col }; out.push(rec); }

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["auth_present","7:3",7,3,"input.auth != null","binaryOp"];
const _trM1 = ["is_playing","10:3",10,3,"before.status == 'playing'","binaryOp"];
const _trM2 = ["is_my_turn","13:3",13,3,"(before.currentTurn == 'host' && input.uid == before.host)\n      || (before.currentTurn == 'guest' && input.uid == before.guest)","binaryOp"];
const _trM3 = ["turn_flipped","17:3",17,3,"(before.currentTurn == 'host' && after.currentTurn == 'guest')\n      || (before.currentTurn == 'guest' && after.currentTurn == 'host')","binaryOp"];
const _trM4 = ["move_incremented","21:3",21,3,"after.moveCount == before.moveCount + 1","binaryOp"];
const _trM5 = ["last_move_keys","24:3",24,3,"after.lastMove.keys().hasOnly(['from', 'to', 'promotion', 'extra'])","methodCall"];
const _trM6 = ["move_distinct_squares","27:3",27,3,"after.lastMove.from is string\n      && after.lastMove.to is string\n      && after.lastMove.from != after.lastMove.to","binaryOp"];
const _trM7 = ["from_emptied","32:3",32,3,"after.board.get(after.lastMove.from, '!') == ''","binaryOp"];
const _trM8 = ["piece_arrived","35:3",35,3,"after.board.get(after.lastMove.to, '!a') == (after.lastMove.promotion == '' ? piece : color + after.lastMove.promotion)","binaryOp"];
const _trM9 = ["board_keys_closed","40:3",40,3,"after.board.keys().hasOnly(before.board.keys())","methodCall"];
const _trM10 = ["board_diff_only_move_squares","43:3",43,3,"after.board.diff(before.board).affectedKeys().hasOnly(\n      [after.lastMove.from, after.lastMove.to].concat(after.lastMove.extra)\n    )","methodCall"];
const _trM11 = ["prev_board_preserved","48:3",48,3,"after.prevBoard == before.board","binaryOp"];
const _trM12 = ["prev_castling_preserved","51:3",51,3,"after.prevCastling == before.castling","binaryOp"];
const _trM13 = ["prev_en_passant_preserved","54:3",54,3,"after.prevEnPassant == before.enPassant","binaryOp"];
const _trM14 = ["winner_matches_status","57:3",57,3,"after.winner == (after.status == 'won' ? before.currentTurn : '')","binaryOp"];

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
      C($, 10);
      const ok = _c(_7($,_V($,A(after,"lastMove")),"hasOnly",["from","to","promotion","extra"]));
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
      C($, 18);
      let q;
      const ok = _c(((q=((q=_v(A(A(after,"lastMove"),"from"),"string"))===false?false:E(q,_v(A(A(after,"lastMove"),"to"),"string"))))===false?false:E(q,J($,A(A(after,"lastMove"),"from"),A(A(after,"lastMove"),"to")))));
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
      C($, 10);
      const ok = _c(F($,_U(A(after,"board"),A(A(after,"lastMove"),"from"),"!"),""));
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
      C($, 35);
      let q;
    const v0=((q=F($,A(before,"currentTurn"),"host"))===true?"w":q===false?"b":q);
    const v1=_U(A(before,"board"),A(A(after,"lastMove"),"from"),"!b");
      _trBind(reqBindings,"color","require",v0,36,5);
      _trBind(reqBindings,"piece","require",v1,37,5);
      const ok = _c(F($,_U(A(after,"board"),A(A(after,"lastMove"),"to"),"!a"),((q=F($,A(A(after,"lastMove"),"promotion"),""))===true?v1:q===false?B(v0,A(A(after,"lastMove"),"promotion")):q)));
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
      C($, 8);
      const ok = _c(_7($,_V($,A(after,"board")),"hasOnly",_V($,A(before,"board"))));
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
      C($, 19);
      const ok = _c(_7($,_Y($,_X(A(after,"board"),A(before,"board")),"affectedKeys"),"hasOnly",_6($,O([A(A(after,"lastMove"),"from"),A(A(after,"lastMove"),"to")]),"concat",A(A(after,"lastMove"),"extra"))));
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
      C($, 6);
      const ok = _c(F($,A(after,"prevBoard"),A(before,"board")));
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
      C($, 6);
      const ok = _c(F($,A(after,"prevCastling"),A(before,"castling")));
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
      C($, 6);
      const ok = _c(F($,A(after,"prevEnPassant"),A(before,"enPassant")));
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
      C($, 12);
      let q;
      const ok = _c(F($,A(after,"winner"),((q=F($,A(after,"status"),"won"))===true?A(before,"currentTurn"):q===false?"":q)));
      if (ok !== true) return _trFail(_trM14, 'Requirement failed: ' + _trM14[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM14, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
