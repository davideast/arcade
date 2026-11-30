// GENERATED from games/chess/policies/chess-create.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{ResourceLimitError as _g,RuleError as _f,collHas as _7,createBudget as _a,data as _d,fEq as F,fExp as Y,fM as T,fMem as A,fMkSp as $h,fRegSp as $i,mapKeys as _V,read as _c,tick as C,used as _b} from "@games/turn-net/policy-runtime";

function _S0(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,t,u,v,w,x,y,z,A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,W,X,Y,Z,_0,_1,_2,_3,_4,_5,_6,_7,_8,_9,_10,_11){this.a8=a;this.b8=b;this.c8=c;this.d8=d;this.e8=e;this.f8=f;this.g8=g;this.h8=h;this.a7=i;this.b7=j;this.c7=k;this.d7=l;this.e7=m;this.f7=n;this.g7=o;this.h7=p;this.a6=q;this.b6=r;this.c6=s;this.d6=t;this.e6=u;this.f6=v;this.g6=w;this.h6=x;this.a5=y;this.b5=z;this.c5=A;this.d5=B;this.e5=C;this.f5=D;this.g5=E;this.h5=F;this.a4=G;this.b4=H;this.c4=I;this.d4=J;this.e4=K;this.f4=L;this.g4=M;this.h4=N;this.a3=O;this.b3=P;this.c3=Q;this.d3=R;this.e3=S;this.f3=T;this.g3=U;this.h3=V;this.a2=W;this.b2=X;this.c2=Y;this.d2=Z;this.e2=_0;this.f2=_1;this.g2=_2;this.h2=_3;this.a1=_4;this.b1=_5;this.c1=_6;this.d1=_7;this.e1=_8;this.f1=_9;this.g1=_10;this.h1=_11}
function _E0(s,v,d){const n=d+1;return{a8:Y(s,v.a8,n),b8:Y(s,v.b8,n),c8:Y(s,v.c8,n),d8:Y(s,v.d8,n),e8:Y(s,v.e8,n),f8:Y(s,v.f8,n),g8:Y(s,v.g8,n),h8:Y(s,v.h8,n),a7:Y(s,v.a7,n),b7:Y(s,v.b7,n),c7:Y(s,v.c7,n),d7:Y(s,v.d7,n),e7:Y(s,v.e7,n),f7:Y(s,v.f7,n),g7:Y(s,v.g7,n),h7:Y(s,v.h7,n),a6:Y(s,v.a6,n),b6:Y(s,v.b6,n),c6:Y(s,v.c6,n),d6:Y(s,v.d6,n),e6:Y(s,v.e6,n),f6:Y(s,v.f6,n),g6:Y(s,v.g6,n),h6:Y(s,v.h6,n),a5:Y(s,v.a5,n),b5:Y(s,v.b5,n),c5:Y(s,v.c5,n),d5:Y(s,v.d5,n),e5:Y(s,v.e5,n),f5:Y(s,v.f5,n),g5:Y(s,v.g5,n),h5:Y(s,v.h5,n),a4:Y(s,v.a4,n),b4:Y(s,v.b4,n),c4:Y(s,v.c4,n),d4:Y(s,v.d4,n),e4:Y(s,v.e4,n),f4:Y(s,v.f4,n),g4:Y(s,v.g4,n),h4:Y(s,v.h4,n),a3:Y(s,v.a3,n),b3:Y(s,v.b3,n),c3:Y(s,v.c3,n),d3:Y(s,v.d3,n),e3:Y(s,v.e3,n),f3:Y(s,v.f3,n),g3:Y(s,v.g3,n),h3:Y(s,v.h3,n),a2:Y(s,v.a2,n),b2:Y(s,v.b2,n),c2:Y(s,v.c2,n),d2:Y(s,v.d2,n),e2:Y(s,v.e2,n),f2:Y(s,v.f2,n),g2:Y(s,v.g2,n),h2:Y(s,v.h2,n),a1:Y(s,v.a1,n),b1:Y(s,v.b1,n),c1:Y(s,v.c1,n),d1:Y(s,v.d1,n),e1:Y(s,v.e1,n),f1:Y(s,v.f1,n),g1:Y(s,v.g1,n),h1:Y(s,v.h1,n)}}
_S0.prototype=$h(_E0);
const _sp=$i([_S0]);

function _trFail(m, reason, outcome, fatal, bindings, used, isErr) { const src = m[4]; const sub = isErr ? { source: src, kind: m[5], error: reason } : { source: src, kind: m[5], value: false }; const trace = { requirement: m[0], span: { line: m[2], col: m[3], location: m[1] }, source: src, outcome, fatal, bindings, failingSubExpression: sub, expressionUnitsUsed: used, expressionLimit: 32768 }; return fatal ? { ok: false, requirement: m[0], location: m[1], reason, fatal: true, trace } : { ok: false, requirement: m[0], location: m[1], reason, trace }; }

function _trCatch(m, err, bindings, used) { if (err instanceof _f) return _trFail(m, err.message, 'eval-error', false, bindings, used, true); if (err instanceof _g) return _trFail(m, err.message, 'resource-limit', true, bindings, used, true); return undefined; }

const _trM0 = ["allowed_keys","7:3",7,3,"after.keys().hasOnly([\n      'host', 'guest', 'currentTurn', 'status', 'winner', 'moveCount',\n      'board', 'castling', 'enPassant', 'prevBoard', 'prevCastling',\n      'prevEnPassant', 'lastMove', 'createdAt', 'rematchOf'\n    ])","methodCall"];
const _trM1 = ["initial_turn","14:3",14,3,"after.currentTurn == 'host'","binaryOp"];
const _trM2 = ["initial_winner","17:3",17,3,"after.winner == ''","binaryOp"];
const _trM3 = ["initial_move_count","20:3",20,3,"after.moveCount == 0","binaryOp"];
const _trM4 = ["initial_board","23:3",23,3,"after.board == {\n      'a8': 'br', 'b8': 'bn', 'c8': 'bb', 'd8': 'bq', 'e8': 'bk', 'f8': 'bb', 'g8': 'bn', 'h8': 'br',\n      'a7': 'bp', 'b7': 'bp', 'c7': 'bp', 'd7': 'bp', 'e7': 'bp', 'f7': 'bp', 'g7': 'bp', 'h7': 'bp',\n      'a6': '', 'b6': '', 'c6': '', 'd6': '', 'e6': '', 'f6': '', 'g6': '', 'h6': '',\n      'a5': '', 'b5': '', 'c5': '', 'd5': '', 'e5': '', 'f5': '', 'g5': '', 'h5': '',\n      'a4': '', 'b4': '', 'c4': '', 'd4': '', 'e4': '', 'f4': '', 'g4': '', 'h4': '',\n      'a3': '', 'b3': '', 'c3': '', 'd3': '', 'e3': '', 'f3': '', 'g3': '', 'h3': '',\n      'a2': 'wp', 'b2': 'wp', 'c2': 'wp', 'd2': 'wp', 'e2': 'wp', 'f2': 'wp', 'g2': 'wp', 'h2': 'wp',\n      'a1': 'wr', 'b1': 'wn', 'c1': 'wb', 'd1': 'wq', 'e1': 'wk', 'f1': 'wb', 'g1': 'wn', 'h1': 'wr'\n    }","binaryOp"];
const _trM5 = ["initial_prev_board","35:3",35,3,"after.prevBoard == after.board","binaryOp"];
const _trM6 = ["initial_castling","38:3",38,3,"after.castling == 'KQkq'","binaryOp"];
const _trM7 = ["initial_prev_castling","41:3",41,3,"after.prevCastling == 'KQkq'","binaryOp"];
const _trM8 = ["initial_en_passant","44:3",44,3,"after.enPassant == ''","binaryOp"];
const _trM9 = ["initial_prev_en_passant","47:3",47,3,"after.prevEnPassant == ''","binaryOp"];
const _trM10 = ["initial_last_move","50:3",50,3,"after.lastMove == { 'from': '', 'to': '', 'promotion': '', 'extra': [] }","binaryOp"];

export function judge(transition) {
  const $ = _a(32768,_sp);
  const before = _d($, transition.before);
  const after = _d($, transition.after);
  const input = transition.input === undefined ? Object.create(null) : _d($, transition.input);
  {
    const reqBindings = [];
    try {
      C($, 20);
      const ok = _c(_7($,_V($,after),"hasOnly",["host","guest","currentTurn","status","winner","moveCount","board","castling","enPassant","prevBoard","prevCastling","prevEnPassant","lastMove","createdAt","rematchOf"]));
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
      const ok = _c(F($,A(after,"board"),new _S0("br","bn","bb","bq","bk","bb","bn","br","bp","bp","bp","bp","bp","bp","bp","bp","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","wp","wp","wp","wp","wp","wp","wp","wp","wr","wn","wb","wq","wk","wb","wn","wr")));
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
      C($, 5);
      const ok = _c(F($,A(after,"castling"),"KQkq"));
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
      const ok = _c(F($,A(after,"prevCastling"),"KQkq"));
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
      const ok = _c(F($,A(after,"enPassant"),""));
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
      const ok = _c(F($,A(after,"prevEnPassant"),""));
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
      let q;
      const ok = _c(F($,A(after,"lastMove"),(q=new T(),q.from="",q.to="",q.promotion="",q.extra=[],q)));
      if (ok !== true) return _trFail(_trM10, 'Requirement failed: ' + _trM10[4], 'false', false, [...reqBindings], _b($), false);
    } catch (err) {
      const v = _trCatch(_trM10, err, [...reqBindings], _b($));
      if (v) return v;
      throw err;
    }
  }
  return { ok: true };
}
