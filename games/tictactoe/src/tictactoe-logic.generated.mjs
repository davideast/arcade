// GENERATED from games/tictactoe/policies/tictactoe-logic.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{conv as _y,createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fCf as V,fCi as W,fDiv as N,fEq as F,fGe as S,fIx as P,fLt as M,fM as T,fM1 as X,fMl as O,fMod as $c,fNe as J,fOr as L,fRec as D,fail as _N,fold as _J,mapGet as _U,range as _D,read as _c,replaceAt as _C,size as _B,tick as C,traverse as _I} from "@games/turn-net/policy-runtime";

function p0($,v0){
C($,22);
const v1=W(X(Math.floor,"floor",v0));
const v2=$c(v1,3n);
const v3=W(X(Math.floor,"floor",N(V(v0),3)));
return B(B(B("c",_y("string",v2)),"r"),_y("string",v3));
}

function entry0(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as cellName };

function p1($){
C($,6);
return _I($,"map",_D($,9n),v0=>p0($,v0),9);
}

function entry1(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p1($, ...args.map(v => _d($, v))))); }
export { entry1 as cellNames };

function p2($){
C($,34);
return [[0n,1n,2n],[3n,4n,5n],[6n,7n,8n],[0n,3n,6n],[1n,4n,7n],[2n,5n,8n],[0n,4n,8n],[2n,4n,6n]];
}

function entry2(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p2($, ...args.map(v => _d($, v))))); }
export { entry2 as lines };

function p3($){
C($,11);
return ["","","","","","","","",""];
}

function entry3(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p3($, ...args.map(v => _d($, v))))); }
export { entry3 as initialBoard };

function p4($,v0){
C($,11);
return _I($,"select",_D($,9n),v1=>F($,P(W(X(Math.floor,"floor",v1)),v0),""),9);
}

function entry4(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p4($, ...args.map(v => _d($, v))))); }
export { entry4 as legalMoves };

function p5($,v0,v1,v2){
C($,30);
let q;
const v3=W(X(Math.floor,"floor",v1));
return ((q=((q=((q=M(v3,0n))===true?true:L(q,S(v3,_B(v0)))))===true?true:L(q,J($,P(v3,v0),""))))===true?_N(B(B("Cell ",p0($,v3))," is taken")):q===false?_C($,v0,v3,v2):q);
}

function entry5(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p5($, ...args.map(v => _d($, v))))); }
export { entry5 as applyMove };

function p6($,v0){
C($,43);
let q;
return _J($,p2($),"",(v1,v2)=>{const v3=P(W(X(Math.floor,"floor",P(0n,v2))),v0);const v4=((q=((q=J($,v3,""))===false?false:E(q,F($,v3,P(W(X(Math.floor,"floor",P(1n,v2))),v0)))))===false?false:E(q,F($,v3,P(W(X(Math.floor,"floor",P(2n,v2))),v0))));return ((q=J($,v1,""))===true?v1:q===false?((q=v4)===true?v3:q===false?"":q):q);},8);
}

function entry6(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p6($, ...args.map(v => _d($, v))))); }
export { entry6 as winner };

function p7($,v0){
C($,21);
let q;
const v1=p6($,v0);
const v3=_I($,"all",v0,v2=>J($,v2,""),9);
return ((q=J($,v1,""))===true?D((q=new T(),q.status="won",q.winner=v1,q)):q===false?((q=v3)===true?(q=new T(),q.status="draw",q):q===false?(q=new T(),q.status="playing",q):q):q);
}

function entry7(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p7($, ...args.map(v => _d($, v))))); }
export { entry7 as outcome };

function p8($,v0,v1){
C($,38);
let q,w;
const v2=D((q=new T(),q.c0r0=P(0n,v0),q.c1r0=P(1n,v0),q.c2r0=P(2n,v0),q.c0r1=P(3n,v0),q.c1r1=P(4n,v0),q.c2r1=P(5n,v0),q.c0r2=P(6n,v0),q.c1r2=P(7n,v0),q.c2r2=P(8n,v0),q));
return D((q=new T(),q.board=v2,q.lastMove=((w=F($,v1,null))===true?"":w===false?p0($,v1):w),q));
}

function entry8(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p8($, ...args.map(v => _d($, v))))); }
export { entry8 as toFields };

function p9($,v0,v1){
C($,11);
let q;
const v2=_U(v0,v1,"");
return ((q=F($,v2,null))===true?"":q===false?v2:q);
}

function p10($,v0){
C($,29);
return O([p9($,v0,"c0r0"),p9($,v0,"c1r0"),p9($,v0,"c2r0"),p9($,v0,"c0r1"),p9($,v0,"c1r1"),p9($,v0,"c2r1"),p9($,v0,"c0r2"),p9($,v0,"c1r2"),p9($,v0,"c2r2")]);
}

function entry10(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p10($, ...args.map(v => _d($, v))))); }
export { entry10 as fromBoardMap };
