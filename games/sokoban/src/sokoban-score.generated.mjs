// GENERATED from games/sokoban/policies/sokoban-score.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fEq as F,fGe as S,fIn as U,fLe as Q,fMem as A,fNe as J,isOp as _v,makeRecord as _o,mapGet as _U,mapKeys as _V,read as _c,strMatches as _2,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["auth_present","7:3",7,3,"input.auth != null","binaryOp"];
const _trM1 = ["owner_auth","10:3",10,3,"input.auth.uid == input.uid","binaryOp"];
const _trM2 = ["valid_level","13:3",13,3,"input.level in ['1', '2', '3', '4', '5', '7']","inExpr"];
const _trM3 = ["allowed_keys","16:3",16,3,"after.keys().hasOnly(['uid', 'level', 'moves', 'pushes', 'solve', 'object', 'createdAt'])","methodCall"];
const _trM4 = ["uid_matches_path","19:3",19,3,"after.uid == input.uid","binaryOp"];
const _trM5 = ["level_matches_path","22:3",22,3,"after.level == input.level","binaryOp"];
const _trM6 = ["moves_is_int","25:3",25,3,"after.moves is int","isExpr"];
const _trM7 = ["pushes_is_int","28:3",28,3,"after.pushes is int","isExpr"];
const _trM8 = ["moves_at_least_min","31:3",31,3,"after.moves >= {'1': 33, '2': 16, '3': 41, '4': 23, '5': 25, '7': 26}.get(input.level, 9999)","binaryOp"];
const _trM9 = ["moves_within_max","34:3",34,3,"after.moves <= 2000","binaryOp"];
const _trM10 = ["pushes_at_least_min","37:3",37,3,"after.pushes >= {'1': 8, '2': 3, '3': 13, '4': 7, '5': 6, '7': 6}.get(input.level, 9999)","binaryOp"];
const _trM11 = ["pushes_at_most_moves","40:3",40,3,"after.pushes <= after.moves","binaryOp"];
const _trM12 = ["solve_format","43:3",43,3,"after.solve.matches('[A-Za-z0-9]{20}')","methodCall"];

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
      C($, 7);
      const ok = _c(F($,A(A(input,"auth"),"uid"),A(input,"uid")));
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
      C($, 11);
      const ok = _c(U($,["1","2","3","4","5","7"],A(input,"level")));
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
      C($, 12);
      const ok = _c(_7($,_V($,after),"hasOnly",["uid","level","moves","pushes","solve","object","createdAt"]));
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
      C($, 6);
      const ok = _c(F($,A(after,"uid"),A(input,"uid")));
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
      const ok = _c(F($,A(after,"level"),A(input,"level")));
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
      C($, 4);
      const ok = _c(_v(A(after,"moves"),"int"));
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
      C($, 4);
      const ok = _c(_v(A(after,"pushes"),"int"));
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
      C($, 15);
      const ok = _c(S(A(after,"moves"),_U(_o([["1",33n],["2",16n],["3",41n],["4",23n],["5",25n],["7",26n]]),A(input,"level"),9999n)));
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
      const ok = _c(Q(A(after,"moves"),2000n));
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
      C($, 15);
      const ok = _c(S(A(after,"pushes"),_U(_o([["1",8n],["2",3n],["3",13n],["4",7n],["5",6n],["7",6n]]),A(input,"level"),9999n)));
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
      const ok = _c(Q(A(after,"pushes"),A(after,"moves")));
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
      const ok = _c(_2($,A(after,"solve"),"[A-Za-z0-9]{20}"));
      if (ok !== true) return _trFail(_trM12, 'Requirement failed: ' + _trM12[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM12, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
