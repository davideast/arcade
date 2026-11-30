// GENERATED from games/air-hockey/policies/air-hockey-rtdb-frame.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fAdd as B,fAn as E,fEq as F,fGe as S,fGt as I,fLe as Q,fMem as A,fMul as H,fNe as J,fOr as L,isOp as _v,mapKeys as _V,read as _c,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["auth_present","4:3",4,3,"input.auth != null","binaryOp"];
const _trM1 = ["caller_is_host","7:3",7,3,"input.uid == input.host","binaryOp"];
const _trM2 = ["no_delete","10:3",10,3,"after != null","binaryOp"];
const _trM3 = ["match_playing","13:3",13,3,"input.metaStatus == 'playing'","binaryOp"];
const _trM4 = ["puck_required","16:3",16,3,"after.puck.keys().hasAll(['x', 'y', 'vx', 'vy', 't']) && after.puck.t is number","binaryOp"];
const _trM5 = ["puck_x_bounds","19:3",19,3,"after.puck.x is number && after.puck.x >= 0 && after.puck.x <= 96","binaryOp"];
const _trM6 = ["puck_y_bounds","22:3",22,3,"after.puck.y is number && after.puck.y >= 0 && after.puck.y <= 128","binaryOp"];
const _trM7 = ["puck_vx_bounds","25:3",25,3,"after.puck.vx is number && after.puck.vx >= -180 && after.puck.vx <= 180","binaryOp"];
const _trM8 = ["puck_vy_bounds","28:3",28,3,"after.puck.vy is number && after.puck.vy >= -180 && after.puck.vy <= 180","binaryOp"];
const _trM9 = ["puck_speed_cap","31:3",31,3,"after.puck.vx is number\n      && after.puck.vy is number\n      && after.puck.vx * after.puck.vx + after.puck.vy * after.puck.vy <= 32400","binaryOp"];
const _trM10 = ["puck_tick_monotonic","36:3",36,3,"before == null\n      || (before.puck.t is number && after.puck.t is number && after.puck.t > before.puck.t)","binaryOp"];
const _trM11 = ["host_mallet_required","40:3",40,3,"after.host.keys().hasAll(['x', 'y'])","methodCall"];
const _trM12 = ["host_mallet_bounds","43:3",43,3,"after.host.x is number\n      && after.host.x >= 4.5\n      && after.host.x <= 91.5\n      && after.host.y is number\n      && after.host.y >= 68.5\n      && after.host.y <= 123.5","binaryOp"];
const _trM13 = ["guest_mallet_required","51:3",51,3,"after.guest.keys().hasAll(['x', 'y'])","methodCall"];
const _trM14 = ["guest_mallet_bounds","54:3",54,3,"after.guest.x is number\n      && after.guest.x >= 4.5\n      && after.guest.x <= 91.5\n      && after.guest.y is number\n      && after.guest.y >= 4.5\n      && after.guest.y <= 59.5","binaryOp"];
const _trM15 = ["frame_closed_keys","62:3",62,3,"after.keys().hasOnly(['puck', 'host', 'guest'])","methodCall"];
const _trM16 = ["puck_closed_keys","65:3",65,3,"after.puck.keys().hasOnly(['x', 'y', 'vx', 'vy', 't'])","methodCall"];
const _trM17 = ["host_mallet_closed_keys","68:3",68,3,"after.host.keys().hasOnly(['x', 'y'])","methodCall"];
const _trM18 = ["guest_mallet_closed_keys","71:3",71,3,"after.guest.keys().hasOnly(['x', 'y'])","methodCall"];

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
      C($, 6);
      const ok = _c(F($,A(input,"uid"),A(input,"host")));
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
      C($, 4);
      const ok = _c(J($,after,null));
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
      const ok = _c(F($,A(input,"metaStatus"),"playing"));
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
      C($, 16);
      let q;
      const ok = _c(((q=_7($,_V($,A(after,"puck")),"hasAll",["x","y","vx","vy","t"]))===false?false:E(q,_v(A(A(after,"puck"),"t"),"number"))));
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
      C($, 17);
      let q;
      const ok = _c(((q=((q=_v(A(A(after,"puck"),"x"),"number"))===false?false:E(q,S(A(A(after,"puck"),"x"),0n))))===false?false:E(q,Q(A(A(after,"puck"),"x"),96n))));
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
      C($, 17);
      let q;
      const ok = _c(((q=((q=_v(A(A(after,"puck"),"y"),"number"))===false?false:E(q,S(A(A(after,"puck"),"y"),0n))))===false?false:E(q,Q(A(A(after,"puck"),"y"),128n))));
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
      C($, 17);
      let q;
      const ok = _c(((q=((q=_v(A(A(after,"puck"),"vx"),"number"))===false?false:E(q,S(A(A(after,"puck"),"vx"),(-180n)))))===false?false:E(q,Q(A(A(after,"puck"),"vx"),180n))));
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
      C($, 17);
      let q;
      const ok = _c(((q=((q=_v(A(A(after,"puck"),"vy"),"number"))===false?false:E(q,S(A(A(after,"puck"),"vy"),(-180n)))))===false?false:E(q,Q(A(A(after,"puck"),"vy"),180n))));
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
      C($, 28);
      let q;
      const ok = _c(((q=((q=_v(A(A(after,"puck"),"vx"),"number"))===false?false:E(q,_v(A(A(after,"puck"),"vy"),"number"))))===false?false:E(q,Q(B(H(A(A(after,"puck"),"vx"),A(A(after,"puck"),"vx")),H(A(A(after,"puck"),"vy"),A(A(after,"puck"),"vy"))),32400n))));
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
      C($, 22);
      let q, w;
      const ok = _c(((q=F($,before,null))===true?true:L(q,((w=((w=_v(A(A(before,"puck"),"t"),"number"))===false?false:E(w,_v(A(A(after,"puck"),"t"),"number"))))===false?false:E(w,I(A(A(after,"puck"),"t"),A(A(before,"puck"),"t")))))));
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
      const ok = _c(_7($,_V($,A(after,"host")),"hasAll",["x","y"]));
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
      C($, 34);
      let q;
      const ok = _c(((q=((q=((q=((q=((q=_v(A(A(after,"host"),"x"),"number"))===false?false:E(q,S(A(A(after,"host"),"x"),4.5))))===false?false:E(q,Q(A(A(after,"host"),"x"),91.5))))===false?false:E(q,_v(A(A(after,"host"),"y"),"number"))))===false?false:E(q,S(A(A(after,"host"),"y"),68.5))))===false?false:E(q,Q(A(A(after,"host"),"y"),123.5))));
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
      C($, 8);
      const ok = _c(_7($,_V($,A(after,"guest")),"hasAll",["x","y"]));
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
      C($, 34);
      let q;
      const ok = _c(((q=((q=((q=((q=((q=_v(A(A(after,"guest"),"x"),"number"))===false?false:E(q,S(A(A(after,"guest"),"x"),4.5))))===false?false:E(q,Q(A(A(after,"guest"),"x"),91.5))))===false?false:E(q,_v(A(A(after,"guest"),"y"),"number"))))===false?false:E(q,S(A(A(after,"guest"),"y"),4.5))))===false?false:E(q,Q(A(A(after,"guest"),"y"),59.5))));
      if (ok !== true) return _trFail(_trM14, 'Requirement failed: ' + _trM14[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM14, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 8);
      const ok = _c(_7($,_V($,after),"hasOnly",["puck","host","guest"]));
      if (ok !== true) return _trFail(_trM15, 'Requirement failed: ' + _trM15[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM15, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 11);
      const ok = _c(_7($,_V($,A(after,"puck")),"hasOnly",["x","y","vx","vy","t"]));
      if (ok !== true) return _trFail(_trM16, 'Requirement failed: ' + _trM16[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM16, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 8);
      const ok = _c(_7($,_V($,A(after,"host")),"hasOnly",["x","y"]));
      if (ok !== true) return _trFail(_trM17, 'Requirement failed: ' + _trM17[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM17, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  {
    const reqBindings = [];
    try {
      C($, 8);
      const ok = _c(_7($,_V($,A(after,"guest")),"hasOnly",["x","y"]));
      if (ok !== true) return _trFail(_trM18, 'Requirement failed: ' + _trM18[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM18, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
