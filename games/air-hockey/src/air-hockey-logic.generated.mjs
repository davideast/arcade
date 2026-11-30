// GENERATED from games/air-hockey/policies/air-hockey-logic.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fCf as V,fCi as W,fDiv as N,fEq as F,fGe as S,fLe as Q,fLt as M,fM as T,fMem as A,fMl as O,fMnan as $d,fMrnd as $e,fMul as H,fNe as J,fNt as R,fOr as L,fRec as D,fail as _N,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0){
C($,14);
let q;
return ((q=S(A(v0,"host"),7n))===true?"host":q===false?((q=S(A(v0,"guest"),7n))===true?"guest":q===false?null:q):q);
}

function p1($,v0){
C($,23);
let q;
const v1=$e(v0);
return ((q=F($,v1,0n))===true?((q=M(v0,0))===true?(-(0)):q===false?((q=F($,v0,0))===true?v0:q===false?0:q):q):q===false?N(V(v1),100):q);
}

function p2($,v0){
C($,22);
let q;
const v1=H(V(v0),100);
return ((q=((q=((q=$d(v1))===true?true:L(q,S(v1,4503599627370496))))===true?true:L(q,Q(v1,(-(4503599627370496))))))===true?N(v1,100):q===false?p1($,v1):q);
}

function p3($,v0){
C($,23);
let q;
const v1=W(v0);
return ((q=F($,v1,0n))===true?((q=M(v0,0))===true?(-(0)):q===false?((q=F($,v0,0))===true?v0:q===false?0:q):q):q===false?N(V(v1),100):q);
}

function p4($,v0){
C($,22);
let q;
const v1=H(V(v0),100);
return ((q=((q=((q=$d(v1))===true?true:L(q,S(v1,4503599627370496))))===true?true:L(q,Q(v1,(-(4503599627370496))))))===true?N(v1,100):q===false?p3($,v1):q);
}

function entry4(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p4($, ...args.map(v => _d($, v))))); }
export { entry4 as trunc2 };

function p5($,v0){
C($,4);
return B("airhockey/",v0);
}

function entry5(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p5($, ...args.map(v => _d($, v))))); }
export { entry5 as matchPath };

function p6($){
C($,6);
let q,w;
return (q=new T(),q.score=(w=new T(),w.host=0n,w.guest=0n,w),q.endedBy="",q);
}

function entry6(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p6($, ...args.map(v => _d($, v))))); }
export { entry6 as initialFields };

function p7($){
C($,2);
return [];
}

function entry7(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p7($, ...args.map(v => _d($, v))))); }
export { entry7 as legalMoves };

function p8($){
C($,3);
let q;
return (q=new T(),q.status="playing",q);
}

function entry8(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p8($, ...args.map(v => _d($, v))))); }
export { entry8 as outcome };

function p9($,v0,v1){
C($,23);
let q,w,u;
const v2=p0($,v1);
return ((q=F($,v2,null))===true?_N("No side has won yet."):q===false?O([D((q=new T(),q.type="update",q.path=p5($,v0),q.data=D((w=new T(),w.status="won",w.winner=v2,w.score=D((u=new T(),u.host=A(v1,"host"),u.guest=A(v1,"guest"),u)),w.endedBy="goals",w)),q))]):q);
}

function entry9(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p9($, ...args.map(v => _d($, v))))); }
export { entry9 as finishOps };

function p10($,v0,v1,v2){
C($,15);
let q,w,u;
return O([D((q=new T(),q.type="update",q.path=p5($,v0),q.data=D((w=new T(),w.status="won",w.winner=v1,w.score=D((u=new T(),u.host=A(v2,"host"),u.guest=A(v2,"guest"),u)),w.endedBy="forfeit",w)),q))]);
}

function entry10(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p10($, ...args.map(v => _d($, v))))); }
export { entry10 as forfeitOps };

function p11($,v0,v1){
C($,8);
return B(B(B("airhockey/",v0),"/"),v1);
}

function entry11(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p11($, ...args.map(v => _d($, v))))); }
export { entry11 as livePath };

function p12($,v0){
C($,8);
let q;
return D((q=new T(),q.x=p2($,A(v0,"x")),q.y=p2($,A(v0,"y")),q));
}

function p13($,v0){
C($,25);
let q,w;
const v1=A(v0,"puck");
return D((q=new T(),q.puck=D((w=new T(),w.x=p2($,A(v1,"x")),w.y=p2($,A(v1,"y")),w.vx=p4($,A(v1,"vx")),w.vy=p4($,A(v1,"vy")),w.t=A(v0,"tick"),w)),q.host=p12($,A(v0,"host")),q.guest=p12($,A(v0,"guest")),q));
}

function entry13(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p13($, ...args.map(v => _d($, v))))); }
export { entry13 as frameOf };

function p14($,v0,v1,v2){
C($,12);
let q,w;
return D((q=new T(),q.type="set",q.path=B(p11($,v0,v1),"/meta"),q.value=D((w=new T(),w.guest=v2,w.status="playing",w.winner="",w)),q));
}

function entry14(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p14($, ...args.map(v => _d($, v))))); }
export { entry14 as startMetaOp };

function p15($,v0,v1,v2){
C($,12);
let q,w,u;
return D((q=new T(),q.type="update",q.path=p11($,v0,v1),q.value=D((w=new T(),w.frame=p13($,v2),w.score=(u=new T(),u.host=0n,u.guest=0n,u),w)),q));
}

function entry15(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p15($, ...args.map(v => _d($, v))))); }
export { entry15 as startLiveOp };

function p16($,v0){
C($,25);
let q;
const v1=p13($,v0);
const v2=D((q=new T(),q.host=A(A(v0,"score"),"host"),q.guest=A(A(v0,"score"),"guest"),q));
const v3=p0($,A(v0,"score"));
return ((q=J($,v3,null))===true?D((q=new T(),q.frame=v1,q.score=v2,q["meta/status"]="over",q["meta/winner"]=v3,q)):q===false?D((q=new T(),q.frame=v1,q.score=v2,q)):q);
}

function p17($,v0,v1,v2,v3){
C($,20);
let q;
return ((q=R(v3))===true?D((q=new T(),q.type="set",q.path=B(p11($,v0,v1),"/frame"),q.value=p13($,v2),q)):q===false?D((q=new T(),q.type="update",q.path=p11($,v0,v1),q.value=p16($,v2),q)):q);
}

function entry17(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p17($, ...args.map(v => _d($, v))))); }
export { entry17 as frameOp };

function p18($,v0,v1,v2){
C($,10);
let q;
return D((q=new T(),q.type="set",q.path=B(p11($,v0,v1),"/guestMallet"),q.value=p12($,v2),q));
}

function entry18(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p18($, ...args.map(v => _d($, v))))); }
export { entry18 as malletOp };

function p19($,v0,v1,v2){
C($,8);
return B(B(p11($,v0,v1),"/presence/"),v2);
}

function entry19(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p19($, ...args.map(v => _d($, v))))); }
export { entry19 as presencePath };

function p20($,v0,v1,v2,v3){
C($,8);
let q;
return D((q=new T(),q.type="set",q.path=p19($,v0,v1,v2),q.value=v3,q));
}

function entry20(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p20($, ...args.map(v => _d($, v))))); }
export { entry20 as presenceOp };

function p21($,v0,v1,v2){
C($,11);
let q,w;
return D((q=new T(),q.type="update",q.path=B(p11($,v0,v1),"/meta"),q.value=D((w=new T(),w.status="forfeit",w.winner=v2,w)),q));
}

function entry21(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p21($, ...args.map(v => _d($, v))))); }
export { entry21 as forfeitMetaOp };

function p22($,v0,v1,v2){
C($,16);
let q,w,u;
return D((q=new T(),q.type="update",q.path=B(p11($,v0,v1),"/meta"),q.value=D((w=new T(),w.status="resigned",w.winner=((u=F($,v2,"host"))===true?"guest":u===false?"host":u),w)),q));
}

function entry22(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p22($, ...args.map(v => _d($, v))))); }
export { entry22 as resignMetaOp };

function p23($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9){
C($,38);
let q;
return ((q=F($,v0,""))===true?true:q===false?((q=R(v4))===true?false:q===false?((q=F($,v0,"forfeit"))===true?((q=F($,v5,"forfeit"))===false?false:E(q,F($,v6,v1))):q===false?((q=((q=((q=((q=F($,v5,"over"))===false?false:E(q,F($,v6,v1))))===false?false:E(q,v7)))===false?false:E(q,F($,v8,v2))))===false?false:E(q,F($,v9,v3))):q):q):q);
}

function entry23(...args) { if(args.length !== 10) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p23($, ...args.map(v => _d($, v))))); }
export { entry23 as resultMatchesLive };
