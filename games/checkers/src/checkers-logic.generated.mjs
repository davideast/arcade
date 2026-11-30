// GENERATED from games/checkers/policies/checkers-logic.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{append as _K,conv as _y,createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fCf as V,fCi as W,fDiv as N,fEq as F,fExp as Y,fGe as S,fGt as I,fIn as U,fIx as P,fLe as Q,fLt as M,fM as T,fM1 as X,fMem as A,fMkSp as $h,fMl as O,fMod as $c,fMul as H,fNb as K,fNe as J,fNt as R,fOr as L,fRec as D,fRegSp as $i,fSub as G,fold as _J,isOp as _v,locate as _E,mapGet as _U,range as _D,read as _c,replaceAt as _C,size as _B,strMethod as _1,tick as C,traverse as _I} from "@games/turn-net/policy-runtime";

function _S0(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,t,u,v,w,x,y,z,A,B,C,D,E,F){this.b8=a;this.d8=b;this.f8=c;this.h8=d;this.a7=e;this.c7=f;this.e7=g;this.g7=h;this.b6=i;this.d6=j;this.f6=k;this.h6=l;this.a5=m;this.c5=n;this.e5=o;this.g5=p;this.b4=q;this.d4=r;this.f4=s;this.h4=t;this.a3=u;this.c3=v;this.e3=w;this.g3=x;this.b2=y;this.d2=z;this.f2=A;this.h2=B;this.a1=C;this.c1=D;this.e1=E;this.g1=F}
function _E0(s,v,d){const n=d+1;return{b8:Y(s,v.b8,n),d8:Y(s,v.d8,n),f8:Y(s,v.f8,n),h8:Y(s,v.h8,n),a7:Y(s,v.a7,n),c7:Y(s,v.c7,n),e7:Y(s,v.e7,n),g7:Y(s,v.g7,n),b6:Y(s,v.b6,n),d6:Y(s,v.d6,n),f6:Y(s,v.f6,n),h6:Y(s,v.h6,n),a5:Y(s,v.a5,n),c5:Y(s,v.c5,n),e5:Y(s,v.e5,n),g5:Y(s,v.g5,n),b4:Y(s,v.b4,n),d4:Y(s,v.d4,n),f4:Y(s,v.f4,n),h4:Y(s,v.h4,n),a3:Y(s,v.a3,n),c3:Y(s,v.c3,n),e3:Y(s,v.e3,n),g3:Y(s,v.g3,n),b2:Y(s,v.b2,n),d2:Y(s,v.d2,n),f2:Y(s,v.f2,n),h2:Y(s,v.h2,n),a1:Y(s,v.a1,n),c1:Y(s,v.c1,n),e1:Y(s,v.e1,n),g1:Y(s,v.g1,n)}}
_S0.prototype=$h(_E0);
const _sp=$i([_S0]);

function p0($){
C($,10);
return ["a","b","c","d","e","f","g","h"];
}

function p1($,v0){
C($,7);
return W(X(Math.floor,"floor",N(V(v0),8)));
}

function p2($,v0){
C($,6);
return $c(W(X(Math.floor,"floor",v0)),8n);
}

function p3($,v0){
C($,11);
return B(P(p2($,v0),p0($)),_y("string",G(8n,p1($,v0))));
}

function entry3(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p3($, ...args.map(v => _d($, v))))); }
export { entry3 as squareName };

function p4($,v0){
C($,36);
let q;
const v1=((q=_v(v0,"string"))===false?false:E(q,S(_B(v0),2n)));
const v2=((q=v1)===true?_E($,"0123456789",P(1n,v0)):q===false?(-1n):q);
const v3=((q=v1)===true?_E($,"abcdefgh",P(0n,v0)):q===false?(-1n):q);
return ((q=S(v2,0n))===true?B(H(G(8n,v2),8n),v3):q===false?(-999n):q);
}

function p5($,v0){
C($,3);
return p4($,v0);
}

function entry5(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p5($, ...args.map(v => _d($, v))))); }
export { entry5 as squareOf };

function p6($,v0){
C($,10);
return F($,$c(B(p1($,v0),p2($,v0)),2n),1n);
}

function entry6(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p6($, ...args.map(v => _d($, v))))); }
export { entry6 as isPlayable };

function p7($,v0){
C($,8);
let q;
return ((q=F($,v0,""))===true?"":q===false?_1(v0,"lower"):q);
}

function entry7(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p7($, ...args.map(v => _d($, v))))); }
export { entry7 as sideOf };

function p8($,v0){
C($,8);
let q;
return ((q=F($,v0,"D"))===true?true:L(q,F($,v0,"L")));
}

function p9($,v0){
C($,7);
let q;
return ((q=F($,v0,"d"))===true?"l":q===false?"d":q);
}

function p10($,v0){
C($,7);
let q;
return ((q=F($,v0,"d"))===true?0n:q===false?7n:q);
}

function p11($,v0){
C($,35);
let q;
return ((q=p8($,v0))===true?[[(-1n),(-1n)],[(-1n),1n],[1n,(-1n)],[1n,1n]]:q===false?((q=F($,v0,"d"))===true?[[(-1n),(-1n)],[(-1n),1n]]:q===false?[[1n,(-1n)],[1n,1n]]:q):q);
}

function p12($,v0){
C($,19);
let q;
const v1=p1($,v0);
return ((q=R(p6($,v0)))===true?"":q===false?((q=M(v1,3n))===true?"l":q===false?((q=I(v1,4n))===true?"d":q===false?"":q):q):q);
}

function p13($){
C($,8);
let q;
return D((q=new T(),q.board=_I($,"map",_D($,64n),v0=>p12($,v0),64),q.turn="d",q));
}

function entry13(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p13($, ...args.map(v => _d($, v))))); }
export { entry13 as initialPosition };

function p14($,v0,v1,v2,v3,v4,v5,v6,v7){
C($,90);
let q,w;
const v8=p1($,v2);
const v9=p2($,v2);
const v10=B(v8,H(2n,P(0n,v7)));
const v11=B(v9,H(2n,P(1n,v7)));
const v12=((q=((q=((q=S(v10,0n))===false?false:E(q,Q(v10,7n))))===false?false:E(q,S(v11,0n))))===false?false:E(q,Q(v11,7n)));
const v13=B(H(B(v8,P(0n,v7)),8n),B(v9,P(1n,v7)));
const v14=B(H(v10,8n),v11);
const v15=((q=((q=((q=v12)===false?false:E(q,F($,p7($,P(v13,v0)),v4))))===false?false:E(q,R(U($,v6,v13)))))===false?false:E(q,((w=F($,P(v14,v0),""))===true?true:L(w,F($,v14,v1)))));
return ((q=v15)===true?O([D((q=new T(),q.done=false,q.from=v14,q.path=_K($,v5,O([v14]),10),q.captures=_K($,v6,O([v13]),9),q))]):q===false?[]:q);
}

function p15($,v0,v1,v2,v3,v4,v5,v6){
C($,13);
return _I($,"flatMap",p11($,v3),v7=>p14($,v0,v1,v2,v3,v4,v5,v6,v7),4);
}

function p16($,v0,v1,v2,v3,v4,v5){
C($,48);
let q;
const v6=((q=R(p8($,v2)))===false?false:E(q,F($,p1($,A(v5,"from")),p10($,v4))));
const v7=((q=((q=A(v5,"done"))===true?true:L(q,v6)))===true?[]:q===false?p15($,v0,v1,A(v5,"from"),v2,v3,A(v5,"path"),A(v5,"captures")):q);
return ((q=A(v5,"done"))===true?O([v5]):q===false?((q=F($,_B(v7),0n))===true?O([D((q=new T(),q.done=true,q.from=A(v5,"from"),q.path=A(v5,"path"),q.captures=A(v5,"captures"),q))]):q===false?v7:q):K(q));
}

function p17($,v0){
C($,6);
let q;
return D((q=new T(),q.path=A(v0,"path"),q.captures=A(v0,"captures"),q));
}

function p18($,v0,v1,v2,v3,v4,v5){
C($,43);
let q;
const v6=D((q=new T(),q.active=true,q.items=v5,q));
const v13=_J($,_D($,9n),v6,(v7,v8)=>{const v10=((q=A(v7,"active"))===true?_I($,"flatMap",A(v7,"items"),v9=>p16($,v0,v1,v2,v3,v4,v9),32):q===false?A(v7,"items"):K(q));const v12=((q=A(v7,"active"))===false?false:E(q,_I($,"any",v10,v11=>R(A(v11,"done")),32)));return ((q=A(v7,"active"))===true?D((q=new T(),q.active=v12,q.items=v10,q)):q===false?v7:K(q));},9);
return _I($,"map",A(v13,"items"),v14=>p17($,v14),32);
}

function p19($,v0,v1,v2){
C($,27);
let q;
const v3=p7($,v2);
const v4=p9($,v3);
const v5=p15($,v0,v1,v1,v2,v4,O([v1]),[]);
return ((q=F($,_B(v5),0n))===true?[]:q===false?p18($,v0,v1,v2,v4,v3,v5):q);
}

function p20($,v0,v1,v2){
C($,48);
let q;
const v3=B(p1($,v1),P(0n,v2));
const v4=B(p2($,v1),P(1n,v2));
const v5=((q=((q=((q=S(v3,0n))===false?false:E(q,Q(v3,7n))))===false?false:E(q,S(v4,0n))))===false?false:E(q,Q(v4,7n)));
const v6=B(H(v3,8n),v4);
return ((q=((q=v5)===false?false:E(q,F($,P(v6,v0),""))))===true?O([D((q=new T(),q.path=O([v1,v6]),q.captures=[],q))]):q===false?[]:q);
}

function p21($,v0,v1,v2){
C($,8);
return _I($,"flatMap",p11($,v2),v3=>p20($,v0,v1,v3),4);
}

function p22($,v0){
C($,63);
let q;
const v2=_I($,"flatMap",_D($,64n),v1=>((q=((q=J($,P(v1,A(v0,"board")),""))===false?false:E(q,F($,p7($,P(v1,A(v0,"board"))),A(v0,"turn")))))===true?p19($,A(v0,"board"),v1,P(v1,A(v0,"board"))):q===false?[]:q),64);
return ((q=I(_B(v2),0n))===true?v2:q===false?_I($,"flatMap",_D($,64n),v3=>((q=((q=J($,P(v3,A(v0,"board")),""))===false?false:E(q,F($,p7($,P(v3,A(v0,"board"))),A(v0,"turn")))))===true?p21($,A(v0,"board"),v3,P(v3,A(v0,"board"))):q===false?[]:q),64):q);
}

function entry22(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p22($, ...args.map(v => _d($, v))))); }
export { entry22 as legalMoves };

function p23($,v0,v1){
C($,61);
let q;
const v2=_B(A(v1,"path"));
const v3=W(X(Math.floor,"floor",P(0n,A(v1,"path"))));
const v4=W(X(Math.floor,"floor",P(G(v2,1n),A(v1,"path"))));
const v5=P(v3,A(v0,"board"));
const v6=_C($,A(v0,"board"),v3,"");
const v9=_J($,A(v1,"captures"),v6,(v7,v8)=>_C($,v7,W(X(Math.floor,"floor",v8)),""),64);
const v10=((q=R(p8($,v5)))===false?false:E(q,F($,p1($,v4),p10($,A(v0,"turn")))));
const v11=((q=v10)===true?_1(v5,"upper"):q===false?v5:q);
const v12=_C($,v9,v4,v11);
return D((q=new T(),q.board=v12,q.turn=p9($,A(v0,"turn")),q));
}

function entry23(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p23($, ...args.map(v => _d($, v))))); }
export { entry23 as applyMove };

function p24($,v0,v1){
C($,18);
let q;
return ((q=F($,_B(v0),_B(v1)))===false?false:E(q,_I($,"all",_D($,_B(v0)),v2=>F($,P(v2,v0),P(v2,v1)),10)));
}

function p25($,v0,v1){
C($,18);
let q;
return ((q=F($,_B(v0),_B(v1)))===false?false:E(q,_I($,"all",_D($,_B(v0)),v2=>F($,P(v2,v0),P(v2,v1)),9)));
}

function p26($,v0,v1){
C($,12);
let q;
return ((q=p24($,A(v0,"path"),A(v1,"path")))===false?false:E(q,p25($,A(v0,"captures"),A(v1,"captures"))));
}

function p27($,v0,v1){
C($,7);
return _I($,"any",p22($,v0),v2=>p26($,v2,v1),1024);
}

function entry27(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p27($, ...args.map(v => _d($, v))))); }
export { entry27 as isLegal };

function p28($,v0){
C($,6);
return F($,_B(p22($,v0)),0n);
}

function entry28(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p28($, ...args.map(v => _d($, v))))); }
export { entry28 as hasLost };

function p29($,v0){
C($,7);
let q;
return ((q=F($,v0,"host"))===true?"d":q===false?"l":q);
}

function entry29(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p29($, ...args.map(v => _d($, v))))); }
export { entry29 as sideOfSeat };

function p30($,v0){
C($,98);
return D(new _S0(P(1n,v0),P(3n,v0),P(5n,v0),P(7n,v0),P(8n,v0),P(10n,v0),P(12n,v0),P(14n,v0),P(17n,v0),P(19n,v0),P(21n,v0),P(23n,v0),P(24n,v0),P(26n,v0),P(28n,v0),P(30n,v0),P(33n,v0),P(35n,v0),P(37n,v0),P(39n,v0),P(40n,v0),P(42n,v0),P(44n,v0),P(46n,v0),P(49n,v0),P(51n,v0),P(53n,v0),P(55n,v0),P(56n,v0),P(58n,v0),P(60n,v0),P(62n,v0)));
}

function entry30(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p30($, ...args.map(v => _d($, v))))); }
export { entry30 as toMap };

function p31($,v0,v1){
C($,11);
let q;
const v2=_U(v0,v1,"");
return ((q=F($,v2,null))===true?"":q===false?v2:q);
}

function p32($,v0){
C($,130);
return O(["",p31($,v0,"b8"),"",p31($,v0,"d8"),"",p31($,v0,"f8"),"",p31($,v0,"h8"),p31($,v0,"a7"),"",p31($,v0,"c7"),"",p31($,v0,"e7"),"",p31($,v0,"g7"),"","",p31($,v0,"b6"),"",p31($,v0,"d6"),"",p31($,v0,"f6"),"",p31($,v0,"h6"),p31($,v0,"a5"),"",p31($,v0,"c5"),"",p31($,v0,"e5"),"",p31($,v0,"g5"),"","",p31($,v0,"b4"),"",p31($,v0,"d4"),"",p31($,v0,"f4"),"",p31($,v0,"h4"),p31($,v0,"a3"),"",p31($,v0,"c3"),"",p31($,v0,"e3"),"",p31($,v0,"g3"),"","",p31($,v0,"b2"),"",p31($,v0,"d2"),"",p31($,v0,"f2"),"",p31($,v0,"h2"),p31($,v0,"a1"),"",p31($,v0,"c1"),"",p31($,v0,"e1"),"",p31($,v0,"g1"),""]);
}

function entry32(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p32($, ...args.map(v => _d($, v))))); }
export { entry32 as fromMap };

function p33($,v0,v1){
C($,6);
let q;
return D((q=new T(),q.board=p32($,v0),q.turn=p29($,v1),q));
}

function entry33(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p33($, ...args.map(v => _d($, v))))); }
export { entry33 as positionOf };

function p34($){
C($,10);
let q,w;
const v0=p30($,A(p13($),"board"));
return D((q=new T(),q.board=v0,q.prevBoard=v0,q.lastMove=(w=new T(),w.path=[],w.captures=[],w),q));
}

function entry34(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p34($, ...args.map(v => _d($, v))))); }
export { entry34 as initialFields };

function p35($,v0,v1,v2,v3){
C($,42);
let q,w;
const v4=((q=F($,v1,"host"))===true?"guest":q===false?"host":q);
const v5=p23($,p33($,v0,v1),v3);
const v6=p28($,v5);
return D((q=new T(),q.board=p30($,A(v5,"board")),q.prevBoard=v0,q.lastMove=D((w=new T(),w.path=_I($,"map",A(v3,"path"),v7=>p3($,v7),64),w.captures=_I($,"map",A(v3,"captures"),v8=>p3($,v8),64),w)),q.currentTurn=v4,q.moveCount=B(v2,1n),q.status=((w=v6)===true?"won":w===false?"playing":w),q.winner=((w=v6)===true?v1:w===false?"":w),q));
}

function entry35(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p35($, ...args.map(v => _d($, v))))); }
export { entry35 as moveUpdate };

function p36($,v0,v1,v2,v3,v4,v5,v6){
C($,78);
let q,w,u;
const v7=((q=F($,v1,"host"))===true?"guest":q===false?"host":q);
const v8=((q=((q=S(_B(A(v2,"path")),2n))===false?false:E(q,Q(_B(A(v2,"path")),10n))))===false?false:E(q,Q(_B(A(v2,"captures")),9n)));
const v11=((q=v8)===true?D((q=new T(),q.path=_I($,"map",A(v2,"path"),v9=>p4($,v9),10),q.captures=_I($,"map",A(v2,"captures"),v10=>p4($,v10),9),q)):q===false?(q=new T(),q.path=[],q.captures=[],q):q);
const v12=((q=v8)===false?false:E(q,p27($,p33($,v3,v7),v11)));
const v13=((q=v12)===true?p35($,v3,v7,G(v0,1n),v11):q===false?null:q);
const v14=((q=v12)===false?false:E(q,F($,A(v13,"board"),v4)));
return ((q=v14)===false?false:E(q,((w=F($,v5,"resigned"))===true?true:L(w,((u=F($,A(v13,"status"),v5))===false?false:E(u,F($,A(v13,"winner"),v6)))))));
}

function p37($,v0,v1,v2,v3,v4,v5,v6){
C($,14);
let q;
return ((q=F($,v0,0n))===true?true:q===false?p36($,v0,v1,v2,v3,v4,v5,v6):q);
}

function entry37(...args) { if(args.length !== 7) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p37($, ...args.map(v => _d($, v))))); }
export { entry37 as verifyMove };
