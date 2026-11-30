// GENERATED from games/pool/policies/pool-logic.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{chain as Z,createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fEq as F,fGt as I,fIn as U,fIx as P,fM as T,fMem as A,fNe as J,fNt as R,fOr as L,fRec as D,fold as _J,read as _c,size as _B,tick as C,traverse as _I} from "@games/turn-net/policy-runtime";

function p0($,v0){
C($,7);
let q;
return ((q=F($,v0,"host"))===true?"guest":q===false?"host":q);
}

function p1($,v0,v1){
C($,27);
let q,w,u;
return ((q=F($,_B(v0),_B(v1)))===false?false:E(q,A(_J($,v0,(w=new T(),w.i=0n,w.ok=true,w),(v2,v3)=>D((w=new T(),w.i=B(A(v2,"i"),1n),w.ok=((u=A(v2,"ok"))===false?false:E(u,F($,v3,P(A(v2,"i"),v1)))),w)),4096),"ok")));
}

function p2($){
C($,9);
return [1n,2n,3n,4n,5n,6n,7n];
}

function entry2(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p2($, ...args.map(v => _d($, v))))); }
export { entry2 as solids };

function p3($){
C($,9);
return [9n,10n,11n,12n,13n,14n,15n];
}

function entry3(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p3($, ...args.map(v => _d($, v))))); }
export { entry3 as stripes };

function p4($,v0){
C($,12);
let q,w;
return D((q=new T(),q.balls=v0,q.potted=[],q.prevBalls=v0,q.prevPotted=[],q.shot=(w=new T(),w.dx=0n,w.dy=0n,w.power=0n,w),q.scratch=false,q.hostGroup="",q));
}

function entry4(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p4($, ...args.map(v => _d($, v))))); }
export { entry4 as initialFields };

function p5($,v0,v1){
C($,16);
let q;
return ((q=((q=F($,v0,"host"))===true?true:L(q,F($,v1,""))))===true?v1:q===false?((q=F($,v1,"solids"))===true?"stripes":q===false?"solids":q):q);
}

function entry5(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p5($, ...args.map(v => _d($, v))))); }
export { entry5 as groupOf };

function p6($,v0){
C($,12);
let q;
return ((q=F($,v0,"solids"))===true?p2($):q===false?((q=F($,v0,"stripes"))===true?p3($):q===false?[]:q):q);
}

function entry6(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p6($, ...args.map(v => _d($, v))))); }
export { entry6 as groupBalls };

function p7($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,104);
let q,w;
const v9=p2($);
const v10=p3($);
const v12=_I($,"all",v7,v11=>U($,v9,v11),64);
const v14=_I($,"all",v7,v13=>U($,v10,v13),64);
const v15=I(_B(v7),0n);
const v16=((q=((q=v15)===false?false:E(q,v12)))===true?"solids":q===false?((q=((q=v15)===false?false:E(q,v14)))===true?"stripes":q===false?"":q):q);
const v17=((q=((q=((q=F($,v1,""))===false?false:E(q,R(v8))))===false?false:E(q,J($,v16,""))))===true?p5($,v0,v16):q===false?v1:q);
const v18=p5($,v0,v17);
const v19=p6($,v18);
const v20=U($,v7,8n);
const v22=((q=((q=R(v8))===false?false:E(q,R(v20))))===false?false:E(q,_I($,"any",v7,v21=>U($,v19,v21),64)));
const v24=((q=J($,v18,""))===false?false:E(q,_I($,"all",v19,v23=>U($,v3,v23),7)));
return D((q=new T(),q.balls=v6,q.potted=Z($,v3,v7),q.prevBalls=v2,q.prevPotted=v3,q.shot=v5,q.scratch=v8,q.hostGroup=v17,q.currentTurn=((w=v22)===true?v0:w===false?p0($,v0):w),q.moveCount=B(v4,1n),q.status=((w=v20)===true?"won":w===false?"playing":w),q.winner=((w=v20)===true?((w=((w=v24)===false?false:E(w,R(v8))))===true?v0:w===false?p0($,v0):w):w===false?"":w),q));
}

function entry7(...args) { if(args.length !== 9) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p7($, ...args.map(v => _d($, v))))); }
export { entry7 as shotUpdate };

function p8($,v0,v1,v2,v3,v4,v5,v6){
C($,14);
let q;
return ((q=((q=p1($,v4,v0))===false?false:E(q,p1($,Z($,v2,v5),v1))))===false?false:E(q,F($,v6,v3)));
}

function entry8(...args) { if(args.length !== 7) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p8($, ...args.map(v => _d($, v))))); }
export { entry8 as verifyShotResult };

function p9($){
C($,2);
return [];
}

function entry9(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p9($, ...args.map(v => _d($, v))))); }
export { entry9 as legalMoves };

function p10($){
C($,3);
let q;
return (q=new T(),q.status="playing",q);
}

function entry10(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p10($, ...args.map(v => _d($, v))))); }
export { entry10 as outcome };
