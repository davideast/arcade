// GENERATED from games/checkers/policies/checkers-create.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fEq as F,fExp as Y,fM as T,fMem as A,fMkSp as $h,fRegSp as $i,mapKeys as _V,read as _c,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _S0(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,t,u,v,w,x,y,z,A,B,C,D,E,F){this.b8=a;this.d8=b;this.f8=c;this.h8=d;this.a7=e;this.c7=f;this.e7=g;this.g7=h;this.b6=i;this.d6=j;this.f6=k;this.h6=l;this.a5=m;this.c5=n;this.e5=o;this.g5=p;this.b4=q;this.d4=r;this.f4=s;this.h4=t;this.a3=u;this.c3=v;this.e3=w;this.g3=x;this.b2=y;this.d2=z;this.f2=A;this.h2=B;this.a1=C;this.c1=D;this.e1=E;this.g1=F}
function _E0(s,v,d){const n=d+1;return{b8:Y(s,v.b8,n),d8:Y(s,v.d8,n),f8:Y(s,v.f8,n),h8:Y(s,v.h8,n),a7:Y(s,v.a7,n),c7:Y(s,v.c7,n),e7:Y(s,v.e7,n),g7:Y(s,v.g7,n),b6:Y(s,v.b6,n),d6:Y(s,v.d6,n),f6:Y(s,v.f6,n),h6:Y(s,v.h6,n),a5:Y(s,v.a5,n),c5:Y(s,v.c5,n),e5:Y(s,v.e5,n),g5:Y(s,v.g5,n),b4:Y(s,v.b4,n),d4:Y(s,v.d4,n),f4:Y(s,v.f4,n),h4:Y(s,v.h4,n),a3:Y(s,v.a3,n),c3:Y(s,v.c3,n),e3:Y(s,v.e3,n),g3:Y(s,v.g3,n),b2:Y(s,v.b2,n),d2:Y(s,v.d2,n),f2:Y(s,v.f2,n),h2:Y(s,v.h2,n),a1:Y(s,v.a1,n),c1:Y(s,v.c1,n),e1:Y(s,v.e1,n),g1:Y(s,v.g1,n)}}
_S0.prototype=$h(_E0);
const _sp=$i([_S0]);

function p0($){
C($,34);
return new _S0("l","l","l","l","l","l","l","l","l","l","l","l","","","","","","","","","d","d","d","d","d","d","d","d","d","d","d","d");
}

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["allowed_keys","20:3",20,3,"after.keys().hasOnly([\n      'host', 'guest', 'currentTurn', 'status', 'winner', 'moveCount',\n      'board', 'prevBoard', 'lastMove', 'createdAt', 'rematchOf'\n    ])","methodCall"];
const _trM1 = ["initial_turn","26:3",26,3,"after.currentTurn == 'host'","binaryOp"];
const _trM2 = ["initial_winner","29:3",29,3,"after.winner == ''","binaryOp"];
const _trM3 = ["initial_move_count","32:3",32,3,"after.moveCount == 0","binaryOp"];
const _trM4 = ["initial_board","35:3",35,3,"after.board == checkersStartBoard()","binaryOp"];
const _trM5 = ["initial_prev_board","38:3",38,3,"after.prevBoard == after.board","binaryOp"];
const _trM6 = ["initial_last_move","41:3",41,3,"after.lastMove == {'path': [], 'captures': []}","binaryOp"];

export function judge(transition) {
  const $ = _a(32768,_sp);
  const before = _d($, transition.before);
  const after = _d($, transition.after);
  const input = transition.input === undefined ? Object.create(null) : _d($, transition.input);
  {
    const reqBindings = [];
    try {
      C($, 16);
      const ok = _c(_7($,_V($,after),"hasOnly",["host","guest","currentTurn","status","winner","moveCount","board","prevBoard","lastMove","createdAt","rematchOf"]));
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
      const ok = _c(F($,A(after,"board"),p0($)));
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
      const ok = _c(F($,A(after,"lastMove"),(q=new T(),q.path=[],q.captures=[],q)));
      if (ok !== true) return _trFail(_trM6, 'Requirement failed: ' + _trM6[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM6, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
