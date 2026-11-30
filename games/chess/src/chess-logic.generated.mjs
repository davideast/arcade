// GENERATED from games/chess/policies/chess-logic.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{chain as Z,conv as _y,createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fCf as V,fCi as W,fDiv as N,fEq as F,fExp as Y,fGe as S,fGt as I,fIx as P,fLt as M,fM as T,fM1 as X,fMem as A,fMkSp as $h,fMl as O,fMod as $c,fMul as H,fNb as K,fNe as J,fNt as R,fOr as L,fRec as D,fRegSp as $i,fSub as G,locate as _E,mapGet as _U,omit as _G,range as _D,read as _c,replaceAt as _C,size as _B,sorted as _F,tick as C,traverse as _I} from "@games/turn-net/policy-runtime";

function _S0(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,t,u,v,w,x,y,z,A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,W,X,Y,Z,_0,_1,_2,_3,_4,_5,_6,_7,_8,_9,_10,_11){this.a8=a;this.b8=b;this.c8=c;this.d8=d;this.e8=e;this.f8=f;this.g8=g;this.h8=h;this.a7=i;this.b7=j;this.c7=k;this.d7=l;this.e7=m;this.f7=n;this.g7=o;this.h7=p;this.a6=q;this.b6=r;this.c6=s;this.d6=t;this.e6=u;this.f6=v;this.g6=w;this.h6=x;this.a5=y;this.b5=z;this.c5=A;this.d5=B;this.e5=C;this.f5=D;this.g5=E;this.h5=F;this.a4=G;this.b4=H;this.c4=I;this.d4=J;this.e4=K;this.f4=L;this.g4=M;this.h4=N;this.a3=O;this.b3=P;this.c3=Q;this.d3=R;this.e3=S;this.f3=T;this.g3=U;this.h3=V;this.a2=W;this.b2=X;this.c2=Y;this.d2=Z;this.e2=_0;this.f2=_1;this.g2=_2;this.h2=_3;this.a1=_4;this.b1=_5;this.c1=_6;this.d1=_7;this.e1=_8;this.f1=_9;this.g1=_10;this.h1=_11}
function _E0(s,v,d){const n=d+1;return{a8:Y(s,v.a8,n),b8:Y(s,v.b8,n),c8:Y(s,v.c8,n),d8:Y(s,v.d8,n),e8:Y(s,v.e8,n),f8:Y(s,v.f8,n),g8:Y(s,v.g8,n),h8:Y(s,v.h8,n),a7:Y(s,v.a7,n),b7:Y(s,v.b7,n),c7:Y(s,v.c7,n),d7:Y(s,v.d7,n),e7:Y(s,v.e7,n),f7:Y(s,v.f7,n),g7:Y(s,v.g7,n),h7:Y(s,v.h7,n),a6:Y(s,v.a6,n),b6:Y(s,v.b6,n),c6:Y(s,v.c6,n),d6:Y(s,v.d6,n),e6:Y(s,v.e6,n),f6:Y(s,v.f6,n),g6:Y(s,v.g6,n),h6:Y(s,v.h6,n),a5:Y(s,v.a5,n),b5:Y(s,v.b5,n),c5:Y(s,v.c5,n),d5:Y(s,v.d5,n),e5:Y(s,v.e5,n),f5:Y(s,v.f5,n),g5:Y(s,v.g5,n),h5:Y(s,v.h5,n),a4:Y(s,v.a4,n),b4:Y(s,v.b4,n),c4:Y(s,v.c4,n),d4:Y(s,v.d4,n),e4:Y(s,v.e4,n),f4:Y(s,v.f4,n),g4:Y(s,v.g4,n),h4:Y(s,v.h4,n),a3:Y(s,v.a3,n),b3:Y(s,v.b3,n),c3:Y(s,v.c3,n),d3:Y(s,v.d3,n),e3:Y(s,v.e3,n),f3:Y(s,v.f3,n),g3:Y(s,v.g3,n),h3:Y(s,v.h3,n),a2:Y(s,v.a2,n),b2:Y(s,v.b2,n),c2:Y(s,v.c2,n),d2:Y(s,v.d2,n),e2:Y(s,v.e2,n),f2:Y(s,v.f2,n),g2:Y(s,v.g2,n),h2:Y(s,v.h2,n),a1:Y(s,v.a1,n),b1:Y(s,v.b1,n),c1:Y(s,v.c1,n),d1:Y(s,v.d1,n),e1:Y(s,v.e1,n),f1:Y(s,v.f1,n),g1:Y(s,v.g1,n),h1:Y(s,v.h1,n)}}
_S0.prototype=$h(_E0);
const _sp=$i([_S0]);

function p0($,v0){
C($,7);
let q;
return ((q=F($,v0,"w"))===true?"b":q===false?"w":q);
}

function p1($,v0,v1){
C($,16);
let q;
return ((q=((q=((q=S(v0,0n))===false?false:E(q,M(v0,8n))))===false?false:E(q,S(v1,0n))))===false?false:E(q,M(v1,8n)));
}

function p2($,v0){
C($,24);
let q;
return ((q=((q=((q=((q=((q=F($,v0,"wp"))===true?true:L(q,F($,v0,"wn"))))===true?true:L(q,F($,v0,"wb"))))===true?true:L(q,F($,v0,"wr"))))===true?true:L(q,F($,v0,"wq"))))===true?true:L(q,F($,v0,"wk")));
}

function p3($,v0){
C($,24);
let q;
return ((q=((q=((q=((q=((q=F($,v0,"bp"))===true?true:L(q,F($,v0,"bn"))))===true?true:L(q,F($,v0,"bb"))))===true?true:L(q,F($,v0,"br"))))===true?true:L(q,F($,v0,"bq"))))===true?true:L(q,F($,v0,"bk")));
}

function p4($,v0,v1){
C($,9);
let q;
return ((q=F($,v1,"w"))===true?p3($,v0):q===false?p2($,v0):q);
}

function p5($,v0){
C($,6);
let q;
return ((q=p2($,v0))===true?"w":q===false?"b":q);
}

function p6($,v0){
C($,56);
let q;
return ((q=((q=F($,v0,"wp"))===true?true:L(q,F($,v0,"bp"))))===true?"p":q===false?((q=((q=F($,v0,"wn"))===true?true:L(q,F($,v0,"bn"))))===true?"n":q===false?((q=((q=F($,v0,"wb"))===true?true:L(q,F($,v0,"bb"))))===true?"b":q===false?((q=((q=F($,v0,"wr"))===true?true:L(q,F($,v0,"br"))))===true?"r":q===false?((q=((q=F($,v0,"wq"))===true?true:L(q,F($,v0,"bq"))))===true?"q":q===false?((q=((q=F($,v0,"wk"))===true?true:L(q,F($,v0,"bk"))))===true?"k":q===false?"":q):q):q):q):q):q);
}

function p7($,v0){
C($,11);
let q;
const v1=_U(v0,"promotion","");
return ((q=F($,v1,null))===true?"":q===false?v1:q);
}

function p8($){
C($,66);
return ["a8","b8","c8","d8","e8","f8","g8","h8","a7","b7","c7","d7","e7","f7","g7","h7","a6","b6","c6","d6","e6","f6","g6","h6","a5","b5","c5","d5","e5","f5","g5","h5","a4","b4","c4","d4","e4","f4","g4","h4","a3","b3","c3","d3","e3","f3","g3","h3","a2","b2","c2","d2","e2","f2","g2","h2","a1","b1","c1","d1","e1","f1","g1","h1"];
}

function p9($,v0){
C($,20);
const v1=$c(W(X(Math.floor,"floor",v0)),8n);
const v2=G(8n,W(X(Math.floor,"floor",N(V(v0),8))));
return B(P(v1,"abcdefgh"),_y("string",v2));
}

function entry9(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p9($, ...args.map(v => _d($, v))))); }
export { entry9 as squareName };

function p10($,v0){
C($,15);
return B(H(G(8n,W(P(1n,v0))),8n),_E($,"abcdefgh",P(0n,v0)));
}

function entry10(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p10($, ...args.map(v => _d($, v))))); }
export { entry10 as squareOf };

function p11($,v0){
C($,14);
let q;
return ((q=M(_B(v0),2n))===true?(-1n):q===false?p12($,P(0n,v0),P(1n,v0)):q);
}

function p12($,v0,v1){
C($,23);
let q;
const v2=((q=F($,v1," "))===true?0n:q===false?_E($,"0123456789",v1):q);
return ((q=M(v2,0n))===true?(-1n):q===false?B(H(G(8n,v2),8n),_E($,"abcdefgh",v0)):q);
}

function p13($){
C($,70);
let q;
return (q=new T(),q.board=["br","bn","bb","bq","bk","bb","bn","br","bp","bp","bp","bp","bp","bp","bp","bp","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","wp","wp","wp","wp","wp","wp","wp","wp","wr","wn","wb","wq","wk","wb","wn","wr"],q.turn="w",q.castling="KQkq",q.enPassant=(-1n),q);
}

function entry13(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p13($, ...args.map(v => _d($, v))))); }
export { entry13 as initialPosition };

function p14($,v0,v1,v2,v3){
C($,14);
let q;
return ((q=p1($,v1,v2))===false?false:E(q,F($,P(B(H(v1,8n),v2),v0),v3)));
}

function p15($,v0,v1,v2){
C($,8);
let q;
return ((q=F($,v0,v1))===true?true:L(q,F($,v0,v2)));
}

function p16($,v0,v1,v2,v3,v4,v5,v6){
C($,21);
let q;
const v7=B(v1,v3);
const v8=B(v2,v4);
return ((q=p1($,v7,v8))===false?false:E(q,p15($,P(B(H(v7,8n),v8),v0),v5,v6)));
}

function p17($,v0,v1,v2,v3,v4,v5,v6){
C($,27);
let q;
const v7=P(B(H(v1,8n),v2),v0);
return ((q=F($,v7,""))===true?p16($,v0,v1,v2,v3,v4,v5,v6):q===false?((q=F($,v7,v5))===true?true:L(q,F($,v7,v6))):q);
}

function p18($,v0,v1,v2,v3,v4,v5,v6){
C($,19);
let q;
const v7=B(v1,v3);
const v8=B(v2,v4);
return ((q=p1($,v7,v8))===false?false:E(q,p17($,v0,v7,v8,v3,v4,v5,v6)));
}

function p19($,v0,v1,v2,v3,v4,v5,v6){
C($,27);
let q;
const v7=P(B(H(v1,8n),v2),v0);
return ((q=F($,v7,""))===true?p18($,v0,v1,v2,v3,v4,v5,v6):q===false?((q=F($,v7,v5))===true?true:L(q,F($,v7,v6))):q);
}

function p20($,v0,v1,v2,v3,v4,v5,v6){
C($,19);
let q;
const v7=B(v1,v3);
const v8=B(v2,v4);
return ((q=p1($,v7,v8))===false?false:E(q,p19($,v0,v7,v8,v3,v4,v5,v6)));
}

function p21($,v0,v1,v2,v3,v4,v5,v6){
C($,27);
let q;
const v7=P(B(H(v1,8n),v2),v0);
return ((q=F($,v7,""))===true?p20($,v0,v1,v2,v3,v4,v5,v6):q===false?((q=F($,v7,v5))===true?true:L(q,F($,v7,v6))):q);
}

function p22($,v0,v1,v2,v3,v4,v5,v6){
C($,19);
let q;
const v7=B(v1,v3);
const v8=B(v2,v4);
return ((q=p1($,v7,v8))===false?false:E(q,p21($,v0,v7,v8,v3,v4,v5,v6)));
}

function p23($,v0,v1,v2,v3,v4,v5,v6){
C($,27);
let q;
const v7=P(B(H(v1,8n),v2),v0);
return ((q=F($,v7,""))===true?p22($,v0,v1,v2,v3,v4,v5,v6):q===false?((q=F($,v7,v5))===true?true:L(q,F($,v7,v6))):q);
}

function p24($,v0,v1,v2,v3,v4,v5,v6){
C($,19);
let q;
const v7=B(v1,v3);
const v8=B(v2,v4);
return ((q=p1($,v7,v8))===false?false:E(q,p23($,v0,v7,v8,v3,v4,v5,v6)));
}

function p25($,v0,v1,v2,v3,v4,v5,v6){
C($,27);
let q;
const v7=P(B(H(v1,8n),v2),v0);
return ((q=F($,v7,""))===true?p24($,v0,v1,v2,v3,v4,v5,v6):q===false?((q=F($,v7,v5))===true?true:L(q,F($,v7,v6))):q);
}

function p26($,v0,v1,v2,v3,v4,v5,v6){
C($,19);
let q;
const v7=B(v1,v3);
const v8=B(v2,v4);
return ((q=p1($,v7,v8))===false?false:E(q,p25($,v0,v7,v8,v3,v4,v5,v6)));
}

function p27($,v0,v1,v2,v3,v4,v5,v6){
C($,27);
let q;
const v7=P(B(H(v1,8n),v2),v0);
return ((q=F($,v7,""))===true?p26($,v0,v1,v2,v3,v4,v5,v6):q===false?((q=F($,v7,v5))===true?true:L(q,F($,v7,v6))):q);
}

function p28($,v0,v1,v2,v3,v4,v5,v6){
C($,19);
let q;
const v7=B(v1,v3);
const v8=B(v2,v4);
return ((q=p1($,v7,v8))===false?false:E(q,p27($,v0,v7,v8,v3,v4,v5,v6)));
}

function p29($,v0,v1,v2){
C($,297);
let q;
const v3=W(X(Math.floor,"floor",N(V(v1),8)));
const v4=$c(W(X(Math.floor,"floor",v1)),8n);
const v5=((q=F($,v2,"w"))===true?B(v3,1n):q===false?G(v3,1n):q);
const v6=((q=F($,v2,"w"))===true?"wp":q===false?"bp":q);
const v7=((q=F($,v2,"w"))===true?"wn":q===false?"bn":q);
const v8=((q=F($,v2,"w"))===true?"wk":q===false?"bk":q);
const v9=((q=F($,v2,"w"))===true?"wr":q===false?"br":q);
const v10=((q=F($,v2,"w"))===true?"wb":q===false?"bb":q);
const v11=((q=F($,v2,"w"))===true?"wq":q===false?"bq":q);
return ((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=p14($,v0,v5,G(v4,1n),v6))===true?true:L(q,p14($,v0,v5,B(v4,1n),v6))))===true?true:L(q,p14($,v0,G(v3,2n),G(v4,1n),v7))))===true?true:L(q,p14($,v0,G(v3,2n),B(v4,1n),v7))))===true?true:L(q,p14($,v0,G(v3,1n),G(v4,2n),v7))))===true?true:L(q,p14($,v0,G(v3,1n),B(v4,2n),v7))))===true?true:L(q,p14($,v0,B(v3,1n),G(v4,2n),v7))))===true?true:L(q,p14($,v0,B(v3,1n),B(v4,2n),v7))))===true?true:L(q,p14($,v0,B(v3,2n),G(v4,1n),v7))))===true?true:L(q,p14($,v0,B(v3,2n),B(v4,1n),v7))))===true?true:L(q,p14($,v0,G(v3,1n),G(v4,1n),v8))))===true?true:L(q,p14($,v0,G(v3,1n),v4,v8))))===true?true:L(q,p14($,v0,G(v3,1n),B(v4,1n),v8))))===true?true:L(q,p14($,v0,v3,G(v4,1n),v8))))===true?true:L(q,p14($,v0,v3,B(v4,1n),v8))))===true?true:L(q,p14($,v0,B(v3,1n),G(v4,1n),v8))))===true?true:L(q,p14($,v0,B(v3,1n),v4,v8))))===true?true:L(q,p14($,v0,B(v3,1n),B(v4,1n),v8))))===true?true:L(q,p28($,v0,v3,v4,(-1n),0n,v9,v11))))===true?true:L(q,p28($,v0,v3,v4,1n,0n,v9,v11))))===true?true:L(q,p28($,v0,v3,v4,0n,(-1n),v9,v11))))===true?true:L(q,p28($,v0,v3,v4,0n,1n,v9,v11))))===true?true:L(q,p28($,v0,v3,v4,(-1n),(-1n),v10,v11))))===true?true:L(q,p28($,v0,v3,v4,(-1n),1n,v10,v11))))===true?true:L(q,p28($,v0,v3,v4,1n,(-1n),v10,v11))))===true?true:L(q,p28($,v0,v3,v4,1n,1n,v10,v11)));
}

function entry29(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p29($, ...args.map(v => _d($, v))))); }
export { entry29 as attacked };

function p30($,v0,v1){
C($,20);
let q;
const v2=_E($,A(v0,"board"),((q=F($,v1,"w"))===true?"wk":q===false?"bk":q));
return ((q=S(v2,0n))===false?false:E(q,p29($,A(v0,"board"),v2,p0($,v1))));
}

function entry30(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p30($, ...args.map(v => _d($, v))))); }
export { entry30 as inCheck };

function p31($,v0,v1,v2,v3,v4){
C($,18);
let q;
return ((q=((q=F($,v1,v2))===true?true:L(q,F($,v1,v4))))===true?"":q===false?((q=F($,v1,v3))===true?"O":q===false?P(v1,v0):q):q);
}

function p32($,v0,v1,v2,v3,v4,v5,v6){
C($,17);
let q;
return ((q=p1($,v1,v2))===false?false:E(q,F($,p31($,v0,B(H(v1,8n),v2),v4,v5,v6),v3)));
}

function p33($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9){
C($,24);
let q;
const v10=B(v1,v3);
const v11=B(v2,v4);
return ((q=p1($,v10,v11))===false?false:E(q,p15($,p31($,v0,B(H(v10,8n),v11),v7,v8,v9),v5,v6)));
}

function p34($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9){
C($,33);
let q;
const v10=p31($,v0,B(H(v1,8n),v2),v7,v8,v9);
return ((q=F($,v10,""))===true?p33($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9):q===false?((q=F($,v10,v5))===true?true:L(q,F($,v10,v6))):q);
}

function p35($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9){
C($,22);
let q;
const v10=B(v1,v3);
const v11=B(v2,v4);
return ((q=p1($,v10,v11))===false?false:E(q,p34($,v0,v10,v11,v3,v4,v5,v6,v7,v8,v9)));
}

function p36($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9){
C($,33);
let q;
const v10=p31($,v0,B(H(v1,8n),v2),v7,v8,v9);
return ((q=F($,v10,""))===true?p35($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9):q===false?((q=F($,v10,v5))===true?true:L(q,F($,v10,v6))):q);
}

function p37($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9){
C($,22);
let q;
const v10=B(v1,v3);
const v11=B(v2,v4);
return ((q=p1($,v10,v11))===false?false:E(q,p36($,v0,v10,v11,v3,v4,v5,v6,v7,v8,v9)));
}

function p38($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9){
C($,33);
let q;
const v10=p31($,v0,B(H(v1,8n),v2),v7,v8,v9);
return ((q=F($,v10,""))===true?p37($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9):q===false?((q=F($,v10,v5))===true?true:L(q,F($,v10,v6))):q);
}

function p39($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9){
C($,22);
let q;
const v10=B(v1,v3);
const v11=B(v2,v4);
return ((q=p1($,v10,v11))===false?false:E(q,p38($,v0,v10,v11,v3,v4,v5,v6,v7,v8,v9)));
}

function p40($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9){
C($,33);
let q;
const v10=p31($,v0,B(H(v1,8n),v2),v7,v8,v9);
return ((q=F($,v10,""))===true?p39($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9):q===false?((q=F($,v10,v5))===true?true:L(q,F($,v10,v6))):q);
}

function p41($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9){
C($,22);
let q;
const v10=B(v1,v3);
const v11=B(v2,v4);
return ((q=p1($,v10,v11))===false?false:E(q,p40($,v0,v10,v11,v3,v4,v5,v6,v7,v8,v9)));
}

function p42($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9){
C($,33);
let q;
const v10=p31($,v0,B(H(v1,8n),v2),v7,v8,v9);
return ((q=F($,v10,""))===true?p41($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9):q===false?((q=F($,v10,v5))===true?true:L(q,F($,v10,v6))):q);
}

function p43($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9){
C($,22);
let q;
const v10=B(v1,v3);
const v11=B(v2,v4);
return ((q=p1($,v10,v11))===false?false:E(q,p42($,v0,v10,v11,v3,v4,v5,v6,v7,v8,v9)));
}

function p44($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9){
C($,33);
let q;
const v10=p31($,v0,B(H(v1,8n),v2),v7,v8,v9);
return ((q=F($,v10,""))===true?p43($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9):q===false?((q=F($,v10,v5))===true?true:L(q,F($,v10,v6))):q);
}

function p45($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9){
C($,22);
let q;
const v10=B(v1,v3);
const v11=B(v2,v4);
return ((q=p1($,v10,v11))===false?false:E(q,p44($,v0,v10,v11,v3,v4,v5,v6,v7,v8,v9)));
}

function p46($,v0,v1,v2,v3,v4,v5){
C($,370);
let q;
const v6=N(v1,8n);
const v7=$c(v1,8n);
const v8=((q=F($,v2,"w"))===true?B(v6,1n):q===false?G(v6,1n):q);
const v9=((q=F($,v2,"w"))===true?"wp":q===false?"bp":q);
const v10=((q=F($,v2,"w"))===true?"wn":q===false?"bn":q);
const v11=((q=F($,v2,"w"))===true?"wk":q===false?"bk":q);
const v12=((q=F($,v2,"w"))===true?"wr":q===false?"br":q);
const v13=((q=F($,v2,"w"))===true?"wb":q===false?"bb":q);
const v14=((q=F($,v2,"w"))===true?"wq":q===false?"bq":q);
return ((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=p32($,v0,v8,G(v7,1n),v9,v3,v4,v5))===true?true:L(q,p32($,v0,v8,B(v7,1n),v9,v3,v4,v5))))===true?true:L(q,p32($,v0,G(v6,2n),G(v7,1n),v10,v3,v4,v5))))===true?true:L(q,p32($,v0,G(v6,2n),B(v7,1n),v10,v3,v4,v5))))===true?true:L(q,p32($,v0,G(v6,1n),G(v7,2n),v10,v3,v4,v5))))===true?true:L(q,p32($,v0,G(v6,1n),B(v7,2n),v10,v3,v4,v5))))===true?true:L(q,p32($,v0,B(v6,1n),G(v7,2n),v10,v3,v4,v5))))===true?true:L(q,p32($,v0,B(v6,1n),B(v7,2n),v10,v3,v4,v5))))===true?true:L(q,p32($,v0,B(v6,2n),G(v7,1n),v10,v3,v4,v5))))===true?true:L(q,p32($,v0,B(v6,2n),B(v7,1n),v10,v3,v4,v5))))===true?true:L(q,p32($,v0,G(v6,1n),G(v7,1n),v11,v3,v4,v5))))===true?true:L(q,p32($,v0,G(v6,1n),v7,v11,v3,v4,v5))))===true?true:L(q,p32($,v0,G(v6,1n),B(v7,1n),v11,v3,v4,v5))))===true?true:L(q,p32($,v0,v6,G(v7,1n),v11,v3,v4,v5))))===true?true:L(q,p32($,v0,v6,B(v7,1n),v11,v3,v4,v5))))===true?true:L(q,p32($,v0,B(v6,1n),G(v7,1n),v11,v3,v4,v5))))===true?true:L(q,p32($,v0,B(v6,1n),v7,v11,v3,v4,v5))))===true?true:L(q,p32($,v0,B(v6,1n),B(v7,1n),v11,v3,v4,v5))))===true?true:L(q,p45($,v0,v6,v7,(-1n),0n,v12,v14,v3,v4,v5))))===true?true:L(q,p45($,v0,v6,v7,1n,0n,v12,v14,v3,v4,v5))))===true?true:L(q,p45($,v0,v6,v7,0n,(-1n),v12,v14,v3,v4,v5))))===true?true:L(q,p45($,v0,v6,v7,0n,1n,v12,v14,v3,v4,v5))))===true?true:L(q,p45($,v0,v6,v7,(-1n),(-1n),v13,v14,v3,v4,v5))))===true?true:L(q,p45($,v0,v6,v7,(-1n),1n,v13,v14,v3,v4,v5))))===true?true:L(q,p45($,v0,v6,v7,1n,(-1n),v13,v14,v3,v4,v5))))===true?true:L(q,p45($,v0,v6,v7,1n,1n,v13,v14,v3,v4,v5)));
}

function p47($,v0,v1,v2,v3,v4,v5){
C($,13);
let q;
return ((q=M(v5,0n))===true?true:L(q,R(p46($,v0,v5,v4,v1,v2,v3))));
}

function p48($,v0,v1){
C($,30);
let q;
return ((q=F($,v1,63n))===true?_G($,v0,"K"):q===false?((q=F($,v1,56n))===true?_G($,v0,"Q"):q===false?((q=F($,v1,7n))===true?_G($,v0,"k"):q===false?((q=F($,v1,0n))===true?_G($,v0,"q"):q===false?v0:q):q):q):q);
}

function p49($,v0,v1,v2){
C($,29);
let q;
const v3=I(v2,v1);
const v4=((q=v3)===true?B(v1,3n):q===false?G(v1,4n):q);
const v5=((q=v3)===true?B(v1,1n):q===false?G(v1,1n):q);
return _C($,_C($,v0,v5,P(v4,v0)),v4,"");
}

function p50($,v0,v1){
C($,127);
let q,w;
const v2=W(X(Math.floor,"floor",A(v1,"from")));
const v3=W(X(Math.floor,"floor",A(v1,"to")));
const v4=p7($,v1);
const v5=P(v2,A(v0,"board"));
const v6=p5($,v5);
const v7=p6($,v5);
const v8=_C($,A(v0,"board"),v2,"");
const v9=((q=((q=F($,v7,"p"))===false?false:E(q,F($,v3,A(v0,"enPassant")))))===true?_C($,v8,B(v3,((q=F($,v6,"w"))===true?8n:q===false?(-8n):q)),""):q===false?v8:q);
const v10=_C($,v9,v3,((q=J($,v4,""))===true?B(v6,v4):q===false?v5:q));
const v11=G(v3,v2);
const v12=((q=((q=F($,v7,"k"))===false?false:E(q,((w=F($,v11,2n))===true?true:L(w,F($,v11,(-2n)))))))===true?p49($,v10,v2,v3):q===false?v10:q);
const v13=((q=F($,v7,"k"))===true?((q=F($,v6,"w"))===true?_G($,_G($,A(v0,"castling"),"K"),"Q"):q===false?_G($,_G($,A(v0,"castling"),"k"),"q"):q):q===false?A(v0,"castling"):q);
const v14=p48($,p48($,v13,v2),v3);
const v15=((q=((q=F($,v7,"p"))===false?false:E(q,((w=F($,v11,16n))===true?true:L(w,F($,v11,(-16n)))))))===true?N(B(v2,v3),2n):q===false?(-1n):q);
return D((q=new T(),q.board=v12,q.turn=p0($,v6),q.castling=v14,q.enPassant=v15,q));
}

function entry50(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p50($, ...args.map(v => _d($, v))))); }
export { entry50 as applyMove };

function p51($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,23);
let q;
const v9=B(v3,v5);
const v10=B(v4,v6);
return ((q=p1($,v9,v10))===true?p52($,v0,v1,v2,B(H(v9,8n),v10),v7,v8):q===false?[]:q);
}

function p52($,v0,v1,v2,v3,v4,v5){
C($,25);
let q;
const v6=P(v3,v0);
return ((q=((q=((q=F($,v6,""))===true?true:L(q,p4($,v6,v1))))===false?false:E(q,p47($,v0,v2,v3,(-1n),v4,v5))))===true?O([D((q=new T(),q.from=v2,q.to=v3,q))]):q===false?[]:q);
}

function p53($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,63);
let q;
const v9=B(H(v3,8n),v4);
const v10=P(v9,v0);
return ((q=F($,v10,""))===true?((q=p47($,v0,v2,v9,(-1n),v7,v8))===true?Z($,O([D((q=new T(),q.from=v2,q.to=v9,q))]),p51($,v0,v1,v2,v3,v4,v5,v6,v7,v8)):q===false?p51($,v0,v1,v2,v3,v4,v5,v6,v7,v8):q):q===false?((q=((q=p4($,v10,v1))===false?false:E(q,p47($,v0,v2,v9,(-1n),v7,v8))))===true?O([D((q=new T(),q.from=v2,q.to=v9,q))]):q===false?[]:q):q);
}

function p54($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,22);
let q;
const v9=B(v3,v5);
const v10=B(v4,v6);
return ((q=p1($,v9,v10))===true?p53($,v0,v1,v2,v9,v10,v5,v6,v7,v8):q===false?[]:q);
}

function p55($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,63);
let q;
const v9=B(H(v3,8n),v4);
const v10=P(v9,v0);
return ((q=F($,v10,""))===true?((q=p47($,v0,v2,v9,(-1n),v7,v8))===true?Z($,O([D((q=new T(),q.from=v2,q.to=v9,q))]),p54($,v0,v1,v2,v3,v4,v5,v6,v7,v8)):q===false?p54($,v0,v1,v2,v3,v4,v5,v6,v7,v8):q):q===false?((q=((q=p4($,v10,v1))===false?false:E(q,p47($,v0,v2,v9,(-1n),v7,v8))))===true?O([D((q=new T(),q.from=v2,q.to=v9,q))]):q===false?[]:q):q);
}

function p56($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,22);
let q;
const v9=B(v3,v5);
const v10=B(v4,v6);
return ((q=p1($,v9,v10))===true?p55($,v0,v1,v2,v9,v10,v5,v6,v7,v8):q===false?[]:q);
}

function p57($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,63);
let q;
const v9=B(H(v3,8n),v4);
const v10=P(v9,v0);
return ((q=F($,v10,""))===true?((q=p47($,v0,v2,v9,(-1n),v7,v8))===true?Z($,O([D((q=new T(),q.from=v2,q.to=v9,q))]),p56($,v0,v1,v2,v3,v4,v5,v6,v7,v8)):q===false?p56($,v0,v1,v2,v3,v4,v5,v6,v7,v8):q):q===false?((q=((q=p4($,v10,v1))===false?false:E(q,p47($,v0,v2,v9,(-1n),v7,v8))))===true?O([D((q=new T(),q.from=v2,q.to=v9,q))]):q===false?[]:q):q);
}

function p58($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,22);
let q;
const v9=B(v3,v5);
const v10=B(v4,v6);
return ((q=p1($,v9,v10))===true?p57($,v0,v1,v2,v9,v10,v5,v6,v7,v8):q===false?[]:q);
}

function p59($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,63);
let q;
const v9=B(H(v3,8n),v4);
const v10=P(v9,v0);
return ((q=F($,v10,""))===true?((q=p47($,v0,v2,v9,(-1n),v7,v8))===true?Z($,O([D((q=new T(),q.from=v2,q.to=v9,q))]),p58($,v0,v1,v2,v3,v4,v5,v6,v7,v8)):q===false?p58($,v0,v1,v2,v3,v4,v5,v6,v7,v8):q):q===false?((q=((q=p4($,v10,v1))===false?false:E(q,p47($,v0,v2,v9,(-1n),v7,v8))))===true?O([D((q=new T(),q.from=v2,q.to=v9,q))]):q===false?[]:q):q);
}

function p60($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,22);
let q;
const v9=B(v3,v5);
const v10=B(v4,v6);
return ((q=p1($,v9,v10))===true?p59($,v0,v1,v2,v9,v10,v5,v6,v7,v8):q===false?[]:q);
}

function p61($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,63);
let q;
const v9=B(H(v3,8n),v4);
const v10=P(v9,v0);
return ((q=F($,v10,""))===true?((q=p47($,v0,v2,v9,(-1n),v7,v8))===true?Z($,O([D((q=new T(),q.from=v2,q.to=v9,q))]),p60($,v0,v1,v2,v3,v4,v5,v6,v7,v8)):q===false?p60($,v0,v1,v2,v3,v4,v5,v6,v7,v8):q):q===false?((q=((q=p4($,v10,v1))===false?false:E(q,p47($,v0,v2,v9,(-1n),v7,v8))))===true?O([D((q=new T(),q.from=v2,q.to=v9,q))]):q===false?[]:q):q);
}

function p62($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,22);
let q;
const v9=B(v3,v5);
const v10=B(v4,v6);
return ((q=p1($,v9,v10))===true?p61($,v0,v1,v2,v9,v10,v5,v6,v7,v8):q===false?[]:q);
}

function p63($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,63);
let q;
const v9=B(H(v3,8n),v4);
const v10=P(v9,v0);
return ((q=F($,v10,""))===true?((q=p47($,v0,v2,v9,(-1n),v7,v8))===true?Z($,O([D((q=new T(),q.from=v2,q.to=v9,q))]),p62($,v0,v1,v2,v3,v4,v5,v6,v7,v8)):q===false?p62($,v0,v1,v2,v3,v4,v5,v6,v7,v8):q):q===false?((q=((q=p4($,v10,v1))===false?false:E(q,p47($,v0,v2,v9,(-1n),v7,v8))))===true?O([D((q=new T(),q.from=v2,q.to=v9,q))]):q===false?[]:q):q);
}

function p64($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,22);
let q;
const v9=B(v3,v5);
const v10=B(v4,v6);
return ((q=p1($,v9,v10))===true?p63($,v0,v1,v2,v9,v10,v5,v6,v7,v8):q===false?[]:q);
}

function p65($,v0,v1,v2){
C($,24);
let q;
return ((q=v2)===true?O([D((q=new T(),q.from=v0,q.to=v1,q.promotion="q",q)),D((q=new T(),q.from=v0,q.to=v1,q.promotion="r",q)),D((q=new T(),q.from=v0,q.to=v1,q.promotion="b",q)),D((q=new T(),q.from=v0,q.to=v1,q.promotion="n",q))]):q===false?O([D((q=new T(),q.from=v0,q.to=v1,q))]):K(q));
}

function p66($,v0,v1,v2,v3,v4,v5,v6){
C($,35);
let q;
return ((q=((q=S(v4,0n))===false?false:E(q,F($,v4,v6))))===true?R(p30($,D((q=new T(),q.board=_C($,_C($,_C($,v0,v2,""),v4,""),v3,B(v1,"p")),q.turn=v5,q.castling="",q.enPassant=(-1n),q)),v1)):q===false?p47($,v0,v2,v3,v4,v5,v6):q);
}

function p67($,v0,v1,v2,v3,v4,v5,v6,v7){
C($,19);
let q;
return ((q=p1($,v4,v5))===true?p68($,v0,v1,v2,v3,v4,B(H(v4,8n),v5),v6,v7):q===false?[]:q);
}

function p68($,v0,v1,v2,v3,v4,v5,v6,v7){
C($,48);
let q;
const v8=P(v5,v0);
const v9=F($,v5,v2);
const v10=((q=v9)===true?B(v5,((q=F($,v1,"w"))===true?8n:q===false?(-8n):q)):q===false?(-1n):q);
return ((q=((q=((q=((q=J($,v8,""))===false?false:E(q,p4($,v8,v1))))===true?true:L(q,v9)))===false?false:E(q,p66($,v0,v1,v3,v5,v10,v6,v7))))===true?p65($,v3,v5,((q=F($,v4,0n))===true?true:L(q,F($,v4,7n)))):q===false?[]:q);
}

function p69($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,29);
let q;
const v9=B(v3,v5);
return ((q=((q=p1($,v9,v4))===false?false:E(q,F($,P(B(H(v9,8n),v4),v0),""))))===true?p70($,v0,v2,v3,v4,v9,v5,v6,v7,v8):q===false?[]:q);
}

function p70($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,71);
let q;
const v9=B(H(v4,8n),v3);
const v10=((q=p47($,v0,v1,v9,(-1n),v7,v8))===true?p65($,v1,v9,((q=F($,v4,0n))===true?true:L(q,F($,v4,7n)))):q===false?[]:q);
const v11=B(v2,H(v5,2n));
const v12=B(H(v11,8n),v3);
const v13=((q=((q=((q=((q=F($,v2,v6))===false?false:E(q,p1($,v11,v3))))===false?false:E(q,F($,P(v12,v0),""))))===false?false:E(q,p47($,v0,v1,v12,(-1n),v7,v8))))===true?O([D((q=new T(),q.from=v1,q.to=v12,q))]):q===false?[]:q);
return ((q=F($,_B(v13),0n))===true?v10:q===false?Z($,v10,v13):q);
}

function p71($,v0,v1,v2,v3,v4,v5){
C($,73);
let q;
const v6=N(v3,8n);
const v7=$c(v3,8n);
const v8=((q=F($,v1,"w"))===true?(-1n):q===false?1n:q);
const v9=((q=F($,v1,"w"))===true?6n:q===false?1n:q);
const v10=p69($,v0,v1,v3,v6,v7,v8,v9,v4,v5);
const v11=p67($,v0,v1,v2,v3,B(v6,v8),G(v7,1n),v4,v5);
const v12=p67($,v0,v1,v2,v3,B(v6,v8),B(v7,1n),v4,v5);
const v13=((q=F($,_B(v11),0n))===true?v10:q===false?Z($,v10,v11):q);
return ((q=F($,_B(v12),0n))===true?v13:q===false?Z($,v13,v12):q);
}

function p72($,v0,v1,v2,v3,v4,v5,v6){
C($,17);
let q;
return ((q=p1($,v3,v4))===true?p73($,v0,v1,v2,B(H(v3,8n),v4),v5,v6):q===false?[]:q);
}

function p73($,v0,v1,v2,v3,v4,v5){
C($,25);
let q;
const v6=P(v3,v0);
return ((q=((q=((q=F($,v6,""))===true?true:L(q,p4($,v6,v1))))===false?false:E(q,p47($,v0,v2,v3,(-1n),v4,v5))))===true?O([D((q=new T(),q.from=v2,q.to=v3,q))]):q===false?[]:q);
}

function p74($,v0,v1,v2,v3,v4){
C($,112);
const v5=N(v2,8n);
const v6=$c(v2,8n);
const v7=Z($,Z($,p72($,v0,v1,v2,G(v5,2n),G(v6,1n),v3,v4),p72($,v0,v1,v2,G(v5,2n),B(v6,1n),v3,v4)),Z($,p72($,v0,v1,v2,G(v5,1n),G(v6,2n),v3,v4),p72($,v0,v1,v2,G(v5,1n),B(v6,2n),v3,v4)));
const v8=Z($,Z($,p72($,v0,v1,v2,B(v5,1n),G(v6,2n),v3,v4),p72($,v0,v1,v2,B(v5,1n),B(v6,2n),v3,v4)),Z($,p72($,v0,v1,v2,B(v5,2n),G(v6,1n),v3,v4),p72($,v0,v1,v2,B(v5,2n),B(v6,1n),v3,v4)));
return Z($,v7,v8);
}

function p75($,v0,v1,v2,v3,v4,v5,v6){
C($,17);
let q;
return ((q=p1($,v3,v4))===true?p76($,v0,v1,v2,B(H(v3,8n),v4),v5,v6):q===false?[]:q);
}

function p76($,v0,v1,v2,v3,v4,v5){
C($,37);
let q;
const v6=P(v3,v0);
const v7=((q=M(v5,0n))===true?v3:q===false?((q=M(v3,v5))===true?v3:q===false?v5:q):q);
return ((q=((q=((q=F($,v6,""))===true?true:L(q,p4($,v6,v1))))===false?false:E(q,R(p46($,v0,v7,v4,v2,v3,(-1n))))))===true?O([D((q=new T(),q.from=v2,q.to=v3,q))]):q===false?[]:q);
}

function p77($,v0,v1,v2,v3){
C($,115);
let q;
const v4=N(v2,8n);
const v5=$c(v2,8n);
const v6=_E($,_C($,v0,v2,""),((q=F($,v1,"w"))===true?"wk":q===false?"bk":q));
const v7=Z($,Z($,p75($,v0,v1,v2,G(v4,1n),G(v5,1n),v3,v6),p75($,v0,v1,v2,G(v4,1n),v5,v3,v6)),Z($,p75($,v0,v1,v2,G(v4,1n),B(v5,1n),v3,v6),p75($,v0,v1,v2,v4,G(v5,1n),v3,v6)));
const v8=Z($,Z($,p75($,v0,v1,v2,v4,B(v5,1n),v3,v6),p75($,v0,v1,v2,B(v4,1n),G(v5,1n),v3,v6)),Z($,p75($,v0,v1,v2,B(v4,1n),v5,v3,v6),p75($,v0,v1,v2,B(v4,1n),B(v5,1n),v3,v6)));
return Z($,v7,v8);
}

function p78($,v0,v1,v2,v3,v4){
C($,50);
const v5=N(v2,8n);
const v6=$c(v2,8n);
return Z($,Z($,p64($,v0,v1,v2,v5,v6,(-1n),0n,v3,v4),p64($,v0,v1,v2,v5,v6,1n,0n,v3,v4)),Z($,p64($,v0,v1,v2,v5,v6,0n,(-1n),v3,v4),p64($,v0,v1,v2,v5,v6,0n,1n,v3,v4)));
}

function p79($,v0,v1,v2,v3,v4){
C($,50);
const v5=N(v2,8n);
const v6=$c(v2,8n);
return Z($,Z($,p64($,v0,v1,v2,v5,v6,(-1n),(-1n),v3,v4),p64($,v0,v1,v2,v5,v6,(-1n),1n,v3,v4)),Z($,p64($,v0,v1,v2,v5,v6,1n,(-1n),v3,v4),p64($,v0,v1,v2,v5,v6,1n,1n,v3,v4)));
}

function p80($,v0,v1,v2,v3,v4){
C($,14);
return Z($,p78($,v0,v1,v2,v3,v4),p79($,v0,v1,v2,v3,v4));
}

function p81($,v0,v1,v2,v3,v4,v5){
C($,135);
let q;
const v6=P(v3,v0);
return ((q=F($,v6,""))===true?[]:q===false?((q=F($,v1,"w"))===true?((q=F($,v6,"wp"))===true?p71($,v0,"w",v2,v3,"b",v5):q===false?((q=F($,v6,"wn"))===true?p74($,v0,"w",v3,"b",v5):q===false?((q=F($,v6,"wb"))===true?p79($,v0,"w",v3,"b",v5):q===false?((q=F($,v6,"wr"))===true?p78($,v0,"w",v3,"b",v5):q===false?((q=F($,v6,"wq"))===true?p80($,v0,"w",v3,"b",v5):q===false?((q=F($,v6,"wk"))===true?p77($,v0,"w",v3,"b"):q===false?[]:q):q):q):q):q):q):q===false?((q=F($,v6,"bp"))===true?p71($,v0,"b",v2,v3,"w",v5):q===false?((q=F($,v6,"bn"))===true?p74($,v0,"b",v3,"w",v5):q===false?((q=F($,v6,"bb"))===true?p79($,v0,"b",v3,"w",v5):q===false?((q=F($,v6,"br"))===true?p78($,v0,"b",v3,"w",v5):q===false?((q=F($,v6,"bq"))===true?p80($,v0,"b",v3,"w",v5):q===false?((q=F($,v6,"bk"))===true?p77($,v0,"b",v3,"w"):q===false?[]:q):q):q):q):q):q):q):q);
}

function p82($,v0,v1){
C($,34);
let q;
const v2=A(v0,"board");
const v3=A(v0,"turn");
const v4=((q=F($,v3,"w"))===true?60n:q===false?4n:q);
const v5=((q=F($,v3,"w"))===true?"wk":q===false?"bk":q);
return ((q=((q=F($,P(v4,v2),v5))===false?false:E(q,R(p29($,v2,v4,v1)))))===true?p83($,v0,v4,v1):q===false?[]:q);
}

function p83($,v0,v1,v2){
C($,164);
let q;
const v3=A(v0,"board");
const v4=A(v0,"turn");
const v5=((q=F($,v4,"w"))===true?"wr":q===false?"br":q);
const v6=((q=F($,v4,"w"))===true?"K":q===false?"k":q);
const v7=((q=F($,v4,"w"))===true?"Q":q===false?"q":q);
const v8=D((q=new T(),q.from=v1,q.to=B(v1,2n),q));
const v9=D((q=new T(),q.from=v1,q.to=G(v1,2n),q));
const v10=((q=((q=((q=((q=((q=((q=((q=S(_E($,A(v0,"castling"),v6),0n))===false?false:E(q,F($,P(B(v1,1n),v3),""))))===false?false:E(q,F($,P(B(v1,2n),v3),""))))===false?false:E(q,F($,P(B(v1,3n),v3),v5))))===false?false:E(q,R(p29($,v3,B(v1,1n),v2)))))===false?false:E(q,R(p29($,v3,B(v1,2n),v2)))))===false?false:E(q,R(p30($,p50($,v0,v8),v4)))))===true?O([v8]):q===false?[]:q);
const v11=((q=((q=((q=((q=((q=((q=((q=((q=S(_E($,A(v0,"castling"),v7),0n))===false?false:E(q,F($,P(G(v1,1n),v3),""))))===false?false:E(q,F($,P(G(v1,2n),v3),""))))===false?false:E(q,F($,P(G(v1,3n),v3),""))))===false?false:E(q,F($,P(G(v1,4n),v3),v5))))===false?false:E(q,R(p29($,v3,G(v1,1n),v2)))))===false?false:E(q,R(p29($,v3,G(v1,2n),v2)))))===false?false:E(q,R(p30($,p50($,v0,v9),v4)))))===true?O([v9]):q===false?[]:q);
return ((q=F($,_B(v11),0n))===true?v10:q===false?Z($,v10,v11):q);
}

function p84($,v0){
C($,39);
let q;
const v1=A(v0,"board");
const v2=A(v0,"turn");
const v3=A(v0,"enPassant");
const v4=p0($,v2);
const v5=_E($,v1,((q=F($,v2,"w"))===true?"wk":q===false?"bk":q));
const v7=_I($,"flatMap",_D($,64n),v6=>p81($,v1,v2,v3,v6,v4,v5),64);
const v8=p82($,v0,v4);
return ((q=F($,_B(v8),0n))===true?v7:q===false?Z($,v7,v8):q);
}

function entry84(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p84($, ...args.map(v => _d($, v))))); }
export { entry84 as legalMoves };

function p85($,v0,v1){
C($,31);
let q;
const v2=W(X(Math.floor,"floor",A(v1,"from")));
const v3=W(X(Math.floor,"floor",A(v1,"to")));
return ((q=((q=((q=((q=S(v2,0n))===false?false:E(q,M(v2,64n))))===false?false:E(q,S(v3,0n))))===false?false:E(q,M(v3,64n))))===false?false:E(q,p86($,v0,v2,v3,p7($,v1))));
}

function entry85(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p85($, ...args.map(v => _d($, v))))); }
export { entry85 as isLegal };

function p86($,v0,v1,v2,v3){
C($,50);
let q;
const v4=A(v0,"board");
const v5=A(v0,"turn");
const v6=p0($,v5);
const v7=_E($,v4,((q=F($,v5,"w"))===true?"wk":q===false?"bk":q));
const v8=((q=F($,v5,"w"))===true?60n:q===false?4n:q);
const v9=p81($,v4,v5,A(v0,"enPassant"),v1,v6,v7);
const v10=((q=F($,v1,v8))===true?Z($,v9,p82($,v0,v6)):q===false?v9:q);
return _I($,"any",v10,v11=>((q=F($,A(v11,"to"),v2))===false?false:E(q,F($,p7($,v11),v3))),32);
}

function p87($,v0){
C($,37);
let q;
const v1=A(v0,"board");
const v2=A(v0,"turn");
const v3=A(v0,"enPassant");
const v4=p0($,v2);
const v5=_E($,v1,((q=F($,v2,"w"))===true?"wk":q===false?"bk":q));
return ((q=_I($,"any",_D($,64n),v6=>I(_B(p81($,v1,v2,v3,v6,v4,v5)),0n),64))===true?true:L(q,I(_B(p82($,v0,v4)),0n)));
}

function p88($,v0){
C($,12);
let q;
return ((q=p87($,v0))===true?"playing":q===false?((q=p30($,v0,A(v0,"turn")))===true?"checkmate":q===false?"stalemate":q):q);
}

function entry88(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p88($, ...args.map(v => _d($, v))))); }
export { entry88 as outcome };

function p89($,v0){
C($,7);
let q;
return ((q=F($,v0,"host"))===true?"w":q===false?"b":q);
}

function entry89(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p89($, ...args.map(v => _d($, v))))); }
export { entry89 as colorOf };

function p90($,v0){
C($,194);
return D(new _S0(P(0n,v0),P(1n,v0),P(2n,v0),P(3n,v0),P(4n,v0),P(5n,v0),P(6n,v0),P(7n,v0),P(8n,v0),P(9n,v0),P(10n,v0),P(11n,v0),P(12n,v0),P(13n,v0),P(14n,v0),P(15n,v0),P(16n,v0),P(17n,v0),P(18n,v0),P(19n,v0),P(20n,v0),P(21n,v0),P(22n,v0),P(23n,v0),P(24n,v0),P(25n,v0),P(26n,v0),P(27n,v0),P(28n,v0),P(29n,v0),P(30n,v0),P(31n,v0),P(32n,v0),P(33n,v0),P(34n,v0),P(35n,v0),P(36n,v0),P(37n,v0),P(38n,v0),P(39n,v0),P(40n,v0),P(41n,v0),P(42n,v0),P(43n,v0),P(44n,v0),P(45n,v0),P(46n,v0),P(47n,v0),P(48n,v0),P(49n,v0),P(50n,v0),P(51n,v0),P(52n,v0),P(53n,v0),P(54n,v0),P(55n,v0),P(56n,v0),P(57n,v0),P(58n,v0),P(59n,v0),P(60n,v0),P(61n,v0),P(62n,v0),P(63n,v0)));
}

function entry90(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p90($, ...args.map(v => _d($, v))))); }
export { entry90 as toMap };

function p91($,v0,v1){
C($,11);
let q;
const v2=_U(v0,v1,"");
return ((q=F($,v2,null))===true?"":q===false?v2:q);
}

function p92($,v0){
C($,194);
return O([p91($,v0,"a8"),p91($,v0,"b8"),p91($,v0,"c8"),p91($,v0,"d8"),p91($,v0,"e8"),p91($,v0,"f8"),p91($,v0,"g8"),p91($,v0,"h8"),p91($,v0,"a7"),p91($,v0,"b7"),p91($,v0,"c7"),p91($,v0,"d7"),p91($,v0,"e7"),p91($,v0,"f7"),p91($,v0,"g7"),p91($,v0,"h7"),p91($,v0,"a6"),p91($,v0,"b6"),p91($,v0,"c6"),p91($,v0,"d6"),p91($,v0,"e6"),p91($,v0,"f6"),p91($,v0,"g6"),p91($,v0,"h6"),p91($,v0,"a5"),p91($,v0,"b5"),p91($,v0,"c5"),p91($,v0,"d5"),p91($,v0,"e5"),p91($,v0,"f5"),p91($,v0,"g5"),p91($,v0,"h5"),p91($,v0,"a4"),p91($,v0,"b4"),p91($,v0,"c4"),p91($,v0,"d4"),p91($,v0,"e4"),p91($,v0,"f4"),p91($,v0,"g4"),p91($,v0,"h4"),p91($,v0,"a3"),p91($,v0,"b3"),p91($,v0,"c3"),p91($,v0,"d3"),p91($,v0,"e3"),p91($,v0,"f3"),p91($,v0,"g3"),p91($,v0,"h3"),p91($,v0,"a2"),p91($,v0,"b2"),p91($,v0,"c2"),p91($,v0,"d2"),p91($,v0,"e2"),p91($,v0,"f2"),p91($,v0,"g2"),p91($,v0,"h2"),p91($,v0,"a1"),p91($,v0,"b1"),p91($,v0,"c1"),p91($,v0,"d1"),p91($,v0,"e1"),p91($,v0,"f1"),p91($,v0,"g1"),p91($,v0,"h1")]);
}

function entry92(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p92($, ...args.map(v => _d($, v))))); }
export { entry92 as fromMap };

function p93($,v0,v1,v2,v3){
C($,14);
let q,w;
return D((q=new T(),q.board=p92($,v0),q.turn=p89($,v3),q.castling=v1,q.enPassant=((w=F($,v2,""))===true?(-1n):w===false?p11($,v2):w),q));
}

function entry93(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p93($, ...args.map(v => _d($, v))))); }
export { entry93 as positionOf };

function p94($){
C($,16);
let q,w;
const v0=p90($,A(p13($),"board"));
return D((q=new T(),q.board=v0,q.castling="KQkq",q.enPassant="",q.prevBoard=v0,q.prevCastling="KQkq",q.prevEnPassant="",q.lastMove=(w=new T(),w.from="",w.to="",w.promotion="",w.extra=[],w),q));
}

function entry94(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p94($, ...args.map(v => _d($, v))))); }
export { entry94 as initialFields };

function p95($,v0,v1,v2,v3,v4,v5){
C($,87);
let q,w;
const v6=p93($,v0,v1,v2,v3);
const v7=p50($,v6,v5);
const v8=p90($,A(v7,"board"));
const v9=p9($,A(v5,"from"));
const v10=p9($,A(v5,"to"));
const v12=_F($,_I($,"select",p8($),v11=>((q=((q=J($,v11,v9))===false?false:E(q,J($,v11,v10))))===false?false:E(q,J($,_U(v0,v11,null),P(v11,v8)))),64));
const v13=p88($,v7);
return D((q=new T(),q.board=v8,q.castling=A(v7,"castling"),q.enPassant=((w=M(A(v7,"enPassant"),0n))===true?"":w===false?p9($,A(v7,"enPassant")):w),q.prevBoard=v0,q.prevCastling=v1,q.prevEnPassant=v2,q.lastMove=D((w=new T(),w.from=v9,w.to=v10,w.promotion=p7($,v5),w.extra=v12,w)),q.currentTurn=((w=F($,v3,"host"))===true?"guest":w===false?"host":w),q.moveCount=B(v4,1n),q.status=((w=F($,v13,"checkmate"))===true?"won":w===false?((w=F($,v13,"stalemate"))===true?"draw":w===false?"playing":w):w),q.winner=((w=F($,v13,"checkmate"))===true?v3:w===false?"":w),q));
}

function entry95(...args) { if(args.length !== 6) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p95($, ...args.map(v => _d($, v))))); }
export { entry95 as moveUpdate };

function p96($,v0){
C($,46);
let q;
const v1=((q=F($,A(v0,"currentTurn"),"host"))===true?"guest":q===false?"host":q);
const v2=p93($,A(v0,"prevBoard"),A(v0,"prevCastling"),A(v0,"prevEnPassant"),v1);
const v3=p11($,A(A(v0,"lastMove"),"from"));
const v4=p11($,A(A(v0,"lastMove"),"to"));
const v5=A(A(v0,"lastMove"),"promotion");
const v6=((q=J($,v5,""))===true?D((q=new T(),q.from=v3,q.to=v4,q.promotion=v5,q)):q===false?D((q=new T(),q.from=v3,q.to=v4,q)):q);
return ((q=p85($,v2,v6))===false?false:E(q,p97($,v0,v1,v6)));
}

function p97($,v0,v1,v2){
C($,48);
let q,w,u;
const v3=p95($,A(v0,"prevBoard"),A(v0,"prevCastling"),A(v0,"prevEnPassant"),v1,G(A(v0,"moveCount"),1n),v2);
return ((q=((q=((q=F($,A(v3,"board"),A(v0,"board")))===false?false:E(q,F($,A(v3,"castling"),A(v0,"castling")))))===false?false:E(q,F($,A(v3,"enPassant"),A(v0,"enPassant")))))===false?false:E(q,((w=F($,A(v0,"status"),"resigned"))===true?true:L(w,((u=F($,A(v3,"status"),A(v0,"status")))===false?false:E(u,F($,A(v3,"winner"),A(v0,"winner"))))))));
}

function p98($,v0){
C($,8);
let q;
return ((q=F($,A(v0,"moveCount"),0n))===true?true:L(q,p96($,v0)));
}

function entry98(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p98($, ...args.map(v => _d($, v))))); }
export { entry98 as verifyMove };
