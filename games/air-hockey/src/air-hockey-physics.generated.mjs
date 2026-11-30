// GENERATED from games/air-hockey/policies/air-hockey-physics.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fCf as V,fDiv as N,fEq as F,fGe as S,fGt as I,fLe as Q,fLt as M,fM as T,fM1 as X,fMabs as $f,fMem as A,fMnan as $d,fMrnd as $e,fMul as H,fNe as J,fNg as $b,fNt as R,fOr as L,fRec as D,fSub as G,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($){
C($,4);
return (1 / 60);
}

function p1($,v0){
C($,7);
let q;
return ((q=F($,v0,"host"))===true?"guest":q===false?"host":q);
}

function entry1(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p1($, ...args.map(v => _d($, v))))); }
export { entry1 as otherSide };

function p2($,v0){
C($,15);
let q;
return ((q=F($,v0,"host"))===true?(q=new T(),q.minX=4.5,q.maxX=91.5,q.minY=68.5,q.maxY=123.5,q):q===false?(q=new T(),q.minX=4.5,q.maxX=91.5,q.minY=4.5,q.maxY=59.5,q):q);
}

function entry2(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p2($, ...args.map(v => _d($, v))))); }
export { entry2 as malletBox };

function p3($,v0,v1,v2){
C($,12);
let q;
return ((q=M(v0,v1))===true?v1:q===false?((q=I(v0,v2))===true?v2:q===false?v0:q):q);
}

function entry3(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p3($, ...args.map(v => _d($, v))))); }
export { entry3 as clamp };

function p4($,v0,v1){
C($,18);
let q;
const v2=p2($,v0);
return D((q=new T(),q.x=p3($,A(v1,"x"),A(v2,"minX"),A(v2,"maxX")),q.y=p3($,A(v1,"y"),A(v2,"minY"),A(v2,"maxY")),q));
}

function entry4(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p4($, ...args.map(v => _d($, v))))); }
export { entry4 as clampMallet };

function p5($,v0){
C($,9);
let q,w;
return D((q=new T(),q.x=48n,q.y=((w=F($,v0,"host"))===true?112n:w===false?16n:w),q));
}

function entry5(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p5($, ...args.map(v => _d($, v))))); }
export { entry5 as malletHome };

function p6($,v0){
C($,11);
let q,w;
return D((q=new T(),q.x=48n,q.y=((w=F($,v0,"host"))===true?96n:w===false?32n:w),q.vx=0n,q.vy=0n,q));
}

function entry6(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p6($, ...args.map(v => _d($, v))))); }
export { entry6 as servedPuck };

function p7($){
C($,15);
let q,w;
return D((q=new T(),q.puck=(w=new T(),w.x=48n,w.y=64n,w.vx=0n,w.vy=0n,w),q.host=p5($,"host"),q.guest=p5($,"guest"),q.score=(w=new T(),w.host=0n,w.guest=0n,w),q.tick=0n,q));
}

function entry7(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p7($, ...args.map(v => _d($, v))))); }
export { entry7 as initialWorld };

function p8($,v0){
C($,14);
let q;
const v1=V(v0);
return ((q=S(G(v1,3.5),32))===false?false:E(q,Q(B(v1,3.5),64)));
}

function p9($,v0,v1,v2,v3){
C($,54);
let q;
const v4=p4($,v0,v2);
const v5=V(A(v1,"x"));
const v6=V(A(v1,"y"));
const v7=G(V(A(v4,"x")),v5);
const v8=G(V(A(v4,"y")),v6);
const v9=X(Math.sqrt,"sqrt",B(H(v7,v7),H(v8,v8)));
const v10=H(240,V(v3));
return ((q=Q(v9,v10))===true?v4:q===false?p4($,v0,D((q=new T(),q.x=B(v5,H(N(v7,v9),v10)),q.y=B(v6,H(N(v8,v9),v10)),q))):q);
}

function entry9(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p9($, ...args.map(v => _d($, v))))); }
export { entry9 as moveMallet };

function p10($,v0){
C($,35);
let q;
const v1=V(A(v0,"vx"));
const v2=V(A(v0,"vy"));
const v3=X(Math.sqrt,"sqrt",B(H(v1,v1),H(v2,v2)));
return ((q=Q(v3,180))===true?v0:q===false?D((q=new T(),q.x=A(v0,"x"),q.y=A(v0,"y"),q.vx=H(N(v1,v3),180),q.vy=H(N(v2,v3),180),q)):q);
}

function p11($,v0,v1,v2,v3,v4,v5,v6,v7){
C($,89);
let q;
const v8=V(A(v1,"x"));
const v9=V(A(v1,"y"));
const v10=((q=F($,v6,0))===true?0:q===false?N(v4,v6):q);
const v11=((q=F($,v6,0))===true?((q=I(v9,64))===true?(-(1)):q===false?1:q):q===false?N(v5,v6):q);
const v12=V(A(v0,"vx"));
const v13=V(A(v0,"vy"));
const v14=G(v12,V(v2));
const v15=G(v13,V(v3));
const v16=B(H(v14,v10),H(v15,v11));
const v17=H((1 + 0.9),v16);
const v18=((q=M(v16,0))===true?G(v12,H(v17,v10)):q===false?v12:q);
const v19=((q=M(v16,0))===true?G(v13,H(v17,v11)):q===false?v13:q);
return p10($,D((q=new T(),q.x=B(v8,H(v10,v7)),q.y=B(v9,H(v11,v7)),q.vx=v18,q.vy=v19,q)));
}

function p12($,v0,v1,v2,v3){
C($,40);
let q;
const v4=G(V(A(v0,"x")),V(A(v1,"x")));
const v5=G(V(A(v0,"y")),V(A(v1,"y")));
const v6=X(Math.sqrt,"sqrt",B(H(v4,v4),H(v5,v5)));
const v7=(3.5 + 4.5);
return ((q=S(v6,v7))===true?v0:q===false?p11($,v0,v1,v2,v3,v4,v5,v6,v7):q);
}

function entry12(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p12($, ...args.map(v => _d($, v))))); }
export { entry12 as collide };

function p13($,v0){
C($,90);
let q;
const v1=V(A(v0,"x"));
const v2=V(A(v0,"y"));
const v3=V(A(v0,"vx"));
const v4=V(A(v0,"vy"));
const v5=((q=M(v1,3.5))===true?3.5:q===false?((q=I(v1,92.5))===true?92.5:q===false?v1:q):q);
const v6=((q=M(v1,3.5))===true?H($f(v3),0.9):q===false?((q=I(v1,92.5))===true?H($b($f(v3)),0.9):q===false?v3:q):q);
const v7=p8($,v5);
const v8=((q=((q=R(v7))===false?false:E(q,M(v2,3.5))))===true?3.5:q===false?((q=((q=R(v7))===false?false:E(q,I(v2,124.5))))===true?124.5:q===false?v2:q):q);
const v9=((q=((q=R(v7))===false?false:E(q,M(v2,3.5))))===true?H($f(v4),0.9):q===false?((q=((q=R(v7))===false?false:E(q,I(v2,124.5))))===true?H($b($f(v4)),0.9):q===false?v4:q):q);
return D((q=new T(),q.x=v5,q.y=v8,q.vx=v6,q.vy=v9,q));
}

function p14($,v0){
C($,15);
let q;
const v1=V(A(v0,"y"));
return ((q=M(v1,0))===true?"host":q===false?((q=I(v1,128))===true?"guest":q===false?null:q):q);
}

function entry14(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p14($, ...args.map(v => _d($, v))))); }
export { entry14 as goalAt };

function p15($,v0){
C($,14);
let q;
return ((q=S(A(v0,"host"),7n))===true?"host":q===false?((q=S(A(v0,"guest"),7n))===true?"guest":q===false?null:q):q);
}

function entry15(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p15($, ...args.map(v => _d($, v))))); }
export { entry15 as winner };

function p16($,v0,v1,v2){
C($,145);
let q,w;
const v3=p0($);
const v4=p9($,"host",A(v0,"host"),v1,v3);
const v5=p9($,"guest",A(v0,"guest"),v2,v3);
const v6=V(A(A(v0,"puck"),"vx"));
const v7=V(A(A(v0,"puck"),"vy"));
const v8=D((q=new T(),q.x=B(V(A(A(v0,"puck"),"x")),H(v6,v3)),q.y=B(V(A(A(v0,"puck"),"y")),H(v7,v3)),q.vx=H(v6,0.996),q.vy=H(v7,0.996),q));
const v9=p13($,v8);
const v10=p12($,v9,v4,N(G(V(A(v4,"x")),V(A(A(v0,"host"),"x"))),v3),N(G(V(A(v4,"y")),V(A(A(v0,"host"),"y"))),v3));
const v11=p12($,v10,v5,N(G(V(A(v5,"x")),V(A(A(v0,"guest"),"x"))),v3),N(G(V(A(v5,"y")),V(A(A(v0,"guest"),"y"))),v3));
const v12=p13($,v11);
const v13=B(A(v0,"tick"),1n);
const v14=p14($,v12);
const v15=((q=F($,v14,"host"))===true?D((q=new T(),q.host=B(A(A(v0,"score"),"host"),1n),q.guest=A(A(v0,"score"),"guest"),q)):q===false?((q=F($,v14,"guest"))===true?D((q=new T(),q.host=A(A(v0,"score"),"host"),q.guest=B(A(A(v0,"score"),"guest"),1n),q)):q===false?A(v0,"score"):q):q);
const v16=((q=J($,v14,null))===true?p6($,p1($,v14)):q===false?v12:q);
return D((q=new T(),q.world=D((w=new T(),w.puck=v16,w.host=v4,w.guest=v5,w.score=v15,w.tick=v13,w)),q.goal=v14,q));
}

function p17($,v0,v1,v2){
C($,14);
let q;
return ((q=J($,p15($,A(v0,"score")),null))===true?D((q=new T(),q.world=v0,q.goal=null,q)):q===false?p16($,v0,v1,v2):q);
}

function entry17(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p17($, ...args.map(v => _d($, v))))); }
export { entry17 as step };

function p18($,v0){
C($,23);
let q;
const v1=$e(v0);
return ((q=F($,v1,0n))===true?((q=M(v0,0))===true?(-(0)):q===false?((q=F($,v0,0))===true?v0:q===false?0:q):q):q===false?N(V(v1),100):q);
}

function p19($,v0){
C($,22);
let q;
const v1=H(V(v0),100);
return ((q=((q=((q=$d(v1))===true?true:L(q,S(v1,4503599627370496))))===true?true:L(q,Q(v1,(-(4503599627370496))))))===true?N(v1,100):q===false?p18($,v1):q);
}

function entry19(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p19($, ...args.map(v => _d($, v))))); }
export { entry19 as round2 };

function p20($,v0,v1,v2){
C($,52);
let q;
const v3=V(v2);
const v4=V(A(v0,"x"));
const v5=V(A(v0,"y"));
const v6=V(A(v1,"x"));
const v7=V(A(v1,"y"));
const v8=B(H(((180 + 240) * p0($)),v3),1);
const v9=G(v6,v4);
const v10=G(v7,v5);
return ((q=Q(v3,0))===true?((q=F($,v4,v6))===false?false:E(q,F($,v5,v7))):q===false?Q(B(H(v9,v9),H(v10,v10)),H(v8,v8)):q);
}

function entry20(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p20($, ...args.map(v => _d($, v))))); }
export { entry20 as plausibleMove };

function p21($,v0,v1,v2,v3){
C($,90);
let q;
const v4=V(v3);
const v5=((q=$d(v4))===true?v4:q===false?((q=S(v4,1))===true?v4:q===false?1:q):q);
const v6=B(H(((180 + 240) * p0($)),v5),1);
const v7=V(A(v0,"x"));
const v8=V(A(v0,"y"));
const v9=((q=F($,v1,"host"))===true?v8:q===false?G(128,v8):q);
const v10=p6($,p1($,v1));
const v11=p3($,v7,32,64);
const v12=G(v7,v11);
return ((q=((q=((q=((q=((q=Q(v9,v6))===false?false:E(q,Q(X(Math.sqrt,"sqrt",B(H(v12,v12),H(v9,v9))),B(v6,3.5)))))===false?false:E(q,F($,V(A(v2,"x")),V(A(v10,"x"))))))===false?false:E(q,F($,V(A(v2,"y")),V(A(v10,"y"))))))===false?false:E(q,F($,V(A(v2,"vx")),0))))===false?false:E(q,F($,V(A(v2,"vy")),0)));
}

function entry21(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p21($, ...args.map(v => _d($, v))))); }
export { entry21 as plausibleGoal };

function p22($,v0,v1,v2){
C($,28);
let q;
const v3=B(48,N(H(V(v2),32),3));
const v4=((q=F($,v0,"host"))===true?0:q===false?128:q);
return D((q=new T(),q.mine=true,q.target=null,q.dx=G(V(A(v1,"x")),v3),q.dy=G(V(A(v1,"y")),v4),q));
}

function p23($,v0,v1,v2){
C($,36);
let q,w;
const v3=A(v1,"puck");
const v4=V(A(v3,"y"));
const v5=((q=F($,v0,"host"))===true?S(v4,64):q===false?M(v4,64):q);
return ((q=R(v5))===true?D((q=new T(),q.mine=false,q.target=p4($,v0,D((w=new T(),w.x=A(v2,"guard"),w.y=A(p5($,v0),"y"),w))),q.dx=0,q.dy=0,q)):q===false?p22($,v0,v3,A(v2,"aim")):q);
}

function entry23(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p23($, ...args.map(v => _d($, v))))); }
export { entry23 as autopilotPrep };

function p24($,v0,v1,v2,v3,v4,v5,v6){
C($,108);
let q;
const v7=V(v5);
const v8=((q=((q=F($,v7,0))===true?true:L(q,$d(v7))))===true?1:q===false?v7:q);
const v9=N(V(v3),v8);
const v10=N(V(v4),v8);
const v11=V(A(v1,"x"));
const v12=V(A(v1,"y"));
const v13=V(A(v2,"x"));
const v14=V(A(v2,"y"));
const v15=B(H(G(v13,v11),v9),H(G(v14,v12),v10));
const v16=B(H(G(v13,v11),$b(v10)),H(G(v14,v12),v9));
return ((q=I(V(v6),60))===true?p4($,v0,D((q=new T(),q.x=B(v11,H(v9,4)),q.y=B(v12,H(v10,4)),q))):q===false?((q=((q=I(v15,6))===false?false:E(q,M($f(v16),0.75))))===true?p4($,v0,D((q=new T(),q.x=G(v11,H(v9,10)),q.y=G(v12,H(v10,10)),q))):q===false?p4($,v0,D((q=new T(),q.x=B(v11,H(v9,12)),q.y=B(v12,H(v10,12)),q))):q):q);
}

function entry24(...args) { if(args.length !== 7) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p24($, ...args.map(v => _d($, v))))); }
export { entry24 as autopilotAim };
