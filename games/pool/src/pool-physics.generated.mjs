// GENERATED from games/pool/policies/pool-physics.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{append as _K,createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fCf as V,fDiv as N,fEq as F,fGe as S,fGt as I,fIn as U,fIx as P,fLe as Q,fLt as M,fM as T,fM1 as X,fMem as A,fMl as O,fMnan as $d,fMrnd as $e,fMul as H,fNb as K,fNe as J,fNg as $b,fNt as R,fOr as L,fRec as D,fSub as G,fold as _J,isOp as _v,range as _D,read as _c,replaceAt as _C,size as _B,tick as C,traverse as _I} from "@games/turn-net/policy-runtime";

function p0($,v0){
C($,10);
let q,w;
return ((q=_v(v0,"int"))===true?true:L(q,((w=_v(v0,"float"))===false?false:E(w,F($,v0,0)))));
}

function p1($,v0){
C($,16);
let q;
return D((q=new T(),q.on=A(v0,"on"),q.x=V(A(v0,"x")),q.y=V(A(v0,"y")),q.vx=V(A(v0,"vx")),q.vy=V(A(v0,"vy")),q));
}

function p2($,v0){
C($,7);
let q;
return ((q=$d(v0))===true?v0:q===false?$e(v0):q);
}

function p3($,v0,v1,v2,v3){
C($,145);
let q;
const v4=v0;
const v5=G(v0,56);
const v6=G(v0,112);
const v7=v1;
const v8=G(v1,(-(2)));
const v9=G(v1,60);
const v10=G(v1,62);
const v11=H(v4,v4);
const v12=H(v5,v5);
const v13=H(v6,v6);
const v14=H(v7,v7);
const v15=H(v8,v8);
const v16=H(v9,v9);
const v17=H(v10,v10);
const v18=((q=((q=((q=((q=((q=M(B(v11,v14),30.25))===true?true:L(q,M(B(v12,v15),30.25))))===true?true:L(q,M(B(v13,v14),30.25))))===true?true:L(q,M(B(v11,v16),30.25))))===true?true:L(q,M(B(v12,v17),30.25))))===true?true:L(q,M(B(v13,v16),30.25)));
const v19=((q=M(v0,3))===true?G(6,v0):q===false?((q=I(v0,109))===true?G(218,v0):q===false?v0:q):q);
const v20=((q=((q=M(v0,3))===true?true:L(q,I(v0,109))))===true?H($b(v2),0.8):q===false?v2:q);
const v21=((q=M(v1,3))===true?G(6,v1):q===false?((q=I(v1,57))===true?G(114,v1):q===false?v1:q):q);
const v22=((q=((q=M(v1,3))===true?true:L(q,I(v1,57))))===true?H($b(v3),0.8):q===false?v3:q);
return ((q=v18)===true?D((q=new T(),q.on=false,q.x=v0,q.y=v1,q.vx=0,q.vy=0,q)):q===false?D((q=new T(),q.on=true,q.x=v19,q.y=v21,q.vx=v20,q.vy=v22,q)):q);
}

function p4($,v0){
C($,46);
let q;
const v1=B(A(v0,"x"),N(A(v0,"vx"),4));
const v2=B(A(v0,"y"),N(A(v0,"vy"),4));
return ((q=((q=((q=((q=M(v1,5.5))===true?true:L(q,I(v1,106.5))))===true?true:L(q,M(v2,5.5))))===true?true:L(q,I(v2,54.5))))===true?p3($,v1,v2,A(v0,"vx"),A(v0,"vy")):q===false?D((q=new T(),q.on=true,q.x=v1,q.y=v2,q.vx=A(v0,"vx"),q.vy=A(v0,"vy"),q)):q);
}

function p5($,v0){
C($,53);
let q;
const v1=X(Math.sqrt,"sqrt",B(H(A(v0,"vx"),A(v0,"vx")),H(A(v0,"vy"),A(v0,"vy"))));
const v2=G(H(v1,0.992),0.002);
return ((q=Q(v1,0))===true?v0:q===false?((q=Q(v2,0.005))===true?D((q=new T(),q.on=true,q.x=A(v0,"x"),q.y=A(v0,"y"),q.vx=0,q.vy=0,q)):q===false?D((q=new T(),q.on=true,q.x=A(v0,"x"),q.y=A(v0,"y"),q.vx=N(H(A(v0,"vx"),v2),v1),q.vy=N(H(A(v0,"vy"),v2),v1),q)):q):q);
}

function p6($,v0){
C($,274);
let q;
const v1=P(0n,v0);
const v2=P(1n,v0);
const v3=P(2n,v0);
const v4=P(3n,v0);
const v5=P(4n,v0);
const v6=P(5n,v0);
const v7=P(6n,v0);
const v8=P(7n,v0);
const v9=P(8n,v0);
const v10=P(9n,v0);
const v11=P(10n,v0);
const v12=P(11n,v0);
const v13=P(12n,v0);
const v14=P(13n,v0);
const v15=P(14n,v0);
const v16=P(15n,v0);
return O([((q=A(v1,"on"))===true?A(v1,"x"):q===false?(-(1)):K(q)),((q=A(v1,"on"))===true?A(v1,"y"):q===false?(-(1)):K(q)),((q=A(v2,"on"))===true?A(v2,"x"):q===false?(-(1)):K(q)),((q=A(v2,"on"))===true?A(v2,"y"):q===false?(-(1)):K(q)),((q=A(v3,"on"))===true?A(v3,"x"):q===false?(-(1)):K(q)),((q=A(v3,"on"))===true?A(v3,"y"):q===false?(-(1)):K(q)),((q=A(v4,"on"))===true?A(v4,"x"):q===false?(-(1)):K(q)),((q=A(v4,"on"))===true?A(v4,"y"):q===false?(-(1)):K(q)),((q=A(v5,"on"))===true?A(v5,"x"):q===false?(-(1)):K(q)),((q=A(v5,"on"))===true?A(v5,"y"):q===false?(-(1)):K(q)),((q=A(v6,"on"))===true?A(v6,"x"):q===false?(-(1)):K(q)),((q=A(v6,"on"))===true?A(v6,"y"):q===false?(-(1)):K(q)),((q=A(v7,"on"))===true?A(v7,"x"):q===false?(-(1)):K(q)),((q=A(v7,"on"))===true?A(v7,"y"):q===false?(-(1)):K(q)),((q=A(v8,"on"))===true?A(v8,"x"):q===false?(-(1)):K(q)),((q=A(v8,"on"))===true?A(v8,"y"):q===false?(-(1)):K(q)),((q=A(v9,"on"))===true?A(v9,"x"):q===false?(-(1)):K(q)),((q=A(v9,"on"))===true?A(v9,"y"):q===false?(-(1)):K(q)),((q=A(v10,"on"))===true?A(v10,"x"):q===false?(-(1)):K(q)),((q=A(v10,"on"))===true?A(v10,"y"):q===false?(-(1)):K(q)),((q=A(v11,"on"))===true?A(v11,"x"):q===false?(-(1)):K(q)),((q=A(v11,"on"))===true?A(v11,"y"):q===false?(-(1)):K(q)),((q=A(v12,"on"))===true?A(v12,"x"):q===false?(-(1)):K(q)),((q=A(v12,"on"))===true?A(v12,"y"):q===false?(-(1)):K(q)),((q=A(v13,"on"))===true?A(v13,"x"):q===false?(-(1)):K(q)),((q=A(v13,"on"))===true?A(v13,"y"):q===false?(-(1)):K(q)),((q=A(v14,"on"))===true?A(v14,"x"):q===false?(-(1)):K(q)),((q=A(v14,"on"))===true?A(v14,"y"):q===false?(-(1)):K(q)),((q=A(v15,"on"))===true?A(v15,"x"):q===false?(-(1)):K(q)),((q=A(v15,"on"))===true?A(v15,"y"):q===false?(-(1)):K(q)),((q=A(v16,"on"))===true?A(v16,"x"):q===false?(-(1)):K(q)),((q=A(v16,"on"))===true?A(v16,"y"):q===false?(-(1)):K(q))]);
}

function p7($,v0){
C($,338);
let q;
const v1=P(0n,v0);
const v2=P(1n,v0);
const v3=P(2n,v0);
const v4=P(3n,v0);
const v5=P(4n,v0);
const v6=P(5n,v0);
const v7=P(6n,v0);
const v8=P(7n,v0);
const v9=P(8n,v0);
const v10=P(9n,v0);
const v11=P(10n,v0);
const v12=P(11n,v0);
const v13=P(12n,v0);
const v14=P(13n,v0);
const v15=P(14n,v0);
const v16=P(15n,v0);
return O([((q=A(v1,"on"))===true?p2($,H(A(v1,"x"),100)):q===false?(-1n):K(q)),((q=A(v1,"on"))===true?p2($,H(A(v1,"y"),100)):q===false?(-1n):K(q)),((q=A(v2,"on"))===true?p2($,H(A(v2,"x"),100)):q===false?(-1n):K(q)),((q=A(v2,"on"))===true?p2($,H(A(v2,"y"),100)):q===false?(-1n):K(q)),((q=A(v3,"on"))===true?p2($,H(A(v3,"x"),100)):q===false?(-1n):K(q)),((q=A(v3,"on"))===true?p2($,H(A(v3,"y"),100)):q===false?(-1n):K(q)),((q=A(v4,"on"))===true?p2($,H(A(v4,"x"),100)):q===false?(-1n):K(q)),((q=A(v4,"on"))===true?p2($,H(A(v4,"y"),100)):q===false?(-1n):K(q)),((q=A(v5,"on"))===true?p2($,H(A(v5,"x"),100)):q===false?(-1n):K(q)),((q=A(v5,"on"))===true?p2($,H(A(v5,"y"),100)):q===false?(-1n):K(q)),((q=A(v6,"on"))===true?p2($,H(A(v6,"x"),100)):q===false?(-1n):K(q)),((q=A(v6,"on"))===true?p2($,H(A(v6,"y"),100)):q===false?(-1n):K(q)),((q=A(v7,"on"))===true?p2($,H(A(v7,"x"),100)):q===false?(-1n):K(q)),((q=A(v7,"on"))===true?p2($,H(A(v7,"y"),100)):q===false?(-1n):K(q)),((q=A(v8,"on"))===true?p2($,H(A(v8,"x"),100)):q===false?(-1n):K(q)),((q=A(v8,"on"))===true?p2($,H(A(v8,"y"),100)):q===false?(-1n):K(q)),((q=A(v9,"on"))===true?p2($,H(A(v9,"x"),100)):q===false?(-1n):K(q)),((q=A(v9,"on"))===true?p2($,H(A(v9,"y"),100)):q===false?(-1n):K(q)),((q=A(v10,"on"))===true?p2($,H(A(v10,"x"),100)):q===false?(-1n):K(q)),((q=A(v10,"on"))===true?p2($,H(A(v10,"y"),100)):q===false?(-1n):K(q)),((q=A(v11,"on"))===true?p2($,H(A(v11,"x"),100)):q===false?(-1n):K(q)),((q=A(v11,"on"))===true?p2($,H(A(v11,"y"),100)):q===false?(-1n):K(q)),((q=A(v12,"on"))===true?p2($,H(A(v12,"x"),100)):q===false?(-1n):K(q)),((q=A(v12,"on"))===true?p2($,H(A(v12,"y"),100)):q===false?(-1n):K(q)),((q=A(v13,"on"))===true?p2($,H(A(v13,"x"),100)):q===false?(-1n):K(q)),((q=A(v13,"on"))===true?p2($,H(A(v13,"y"),100)):q===false?(-1n):K(q)),((q=A(v14,"on"))===true?p2($,H(A(v14,"x"),100)):q===false?(-1n):K(q)),((q=A(v14,"on"))===true?p2($,H(A(v14,"y"),100)):q===false?(-1n):K(q)),((q=A(v15,"on"))===true?p2($,H(A(v15,"x"),100)):q===false?(-1n):K(q)),((q=A(v15,"on"))===true?p2($,H(A(v15,"y"),100)):q===false?(-1n):K(q)),((q=A(v16,"on"))===true?p2($,H(A(v16,"x"),100)):q===false?(-1n):K(q)),((q=A(v16,"on"))===true?p2($,H(A(v16,"y"),100)):q===false?(-1n):K(q))]);
}

function p8($,v0,v1,v2,v3){
C($,21);
let q;
const v4=G(v0,v2);
const v5=G(v1,v3);
return ((q=F($,v0,(-1n)))===true?true:L(q,R(M(B(H(v4,v4),H(v5,v5)),490000n))));
}

function p9($,v0,v1,v2){
C($,33);
return _I($,"all",[1n,2n,3n,4n,5n,6n,7n,8n,9n,10n,11n,12n,13n,14n,15n],v3=>p8($,P(H(v3,2n),v0),P(B(H(v3,2n),1n),v0),v1,v2),15);
}

function p10($,v0){
C($,75);
let q;
const v7=_J($,_D($,40n),(q=new T(),q.found=false,q.px=2800n,q.py=3000n,q),(v1,v2)=>{const v3=G(2800n,H(v2,100n));const v4=B(2800n,H(v2,100n));const v5=((q=((q=((q=R(A(v1,"found")))===false?false:E(q,S(v3,300n))))===false?false:E(q,Q(v3,10900n))))===false?false:E(q,p9($,v0,v3,3000n)));const v6=((q=((q=((q=((q=R(A(v1,"found")))===false?false:E(q,R(v5))))===false?false:E(q,S(v4,300n))))===false?false:E(q,Q(v4,10900n))))===false?false:E(q,p9($,v0,v4,3000n)));return ((q=A(v1,"found"))===true?v1:q===false?((q=v5)===true?D((q=new T(),q.found=true,q.px=v3,q.py=3000n,q)):q===false?((q=v6)===true?D((q=new T(),q.found=true,q.px=v4,q.py=3000n,q)):q===false?v1:q):q):K(q));},40);
return O([A(v7,"px"),A(v7,"py")]);
}

function p11($){
C($,20);
return [[0n,0n],[56n,(-2n)],[112n,0n],[0n,60n],[56n,62n],[112n,60n]];
}

function entry11(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p11($, ...args.map(v => _d($, v))))); }
export { entry11 as pocketCenters };

function p12($){
C($,4);
let q;
return (q=new T(),q.x=28n,q.y=30n,q);
}

function entry12(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p12($, ...args.map(v => _d($, v))))); }
export { entry12 as headSpot };

function p13($){
C($,100);
const v0=[[1n],[9n,2n],[10n,8n,3n],[11n,7n,14n,4n],[5n,13n,15n,6n,12n]];
const v1=[2800n,3000n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n,0n];
return _J($,_D($,5n),v1,(v2,v3)=>{const v4=P(v3,v0);return _J($,_D($,_B(v4)),v2,(v5,v6)=>{const v7=P(v6,v4);const v8=B(8000n,H(v3,520n));const v9=B(3000n,$e(H(G(V(v6),N(V(v3),2)),605)));return _C($,_C($,v5,H(v7,2n),v8),B(H(v7,2n),1n),v9);},5);},5);
}

function entry13(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p13($, ...args.map(v => _d($, v))))); }
export { entry13 as buildRack };

function p14($,v0,v1,v2){
C($,42);
let q,w;
const v3=((q=((q=p0($,v0))===false?false:E(q,p0($,v1))))===false?false:E(q,p0($,v2)));
return ((q=((q=((q=((q=((q=((q=((q=v3)===false?false:E(q,S(v2,1n))))===false?false:E(q,Q(v2,100n))))===false?false:E(q,S(v0,(-1000n)))))===false?false:E(q,Q(v0,1000n))))===false?false:E(q,S(v1,(-1000n)))))===false?false:E(q,Q(v1,1000n))))===false?false:E(q,((w=J($,v0,0n))===true?true:L(w,J($,v1,0n)))));
}

function entry14(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p14($, ...args.map(v => _d($, v))))); }
export { entry14 as validShot };

function p15($,v0,v1,v2){
C($,84);
let q,w;
const v4=_I($,"map",_D($,16n),v3=>((q=F($,v3,0n))===true?true:L(q,R(U($,v1,v3)))),16);
const v5=V(A(v2,"dx"));
const v6=V(A(v2,"dy"));
const v7=V(A(v2,"power"));
const v8=X(Math.sqrt,"sqrt",B(H(v5,v5),H(v6,v6)));
const v9=H(N(v7,100),4);
const v10=H(N(v5,v8),v9);
const v11=H(N(v6,v8),v9);
const v13=_I($,"map",_D($,16n),v12=>D((q=new T(),q.on=P(v12,v4),q.x=N(V(P(H(v12,2n),v0)),100),q.y=N(V(P(B(H(v12,2n),1n),v0)),100),q.vx=((w=F($,v12,0n))===true?v10:w===false?0:w),q.vy=((w=F($,v12,0n))===true?v11:w===false?0:w),q)),16);
return D((q=new T(),q.balls=v13,q.initOn=v4,q));
}

function entry15(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p15($, ...args.map(v => _d($, v))))); }
export { entry15 as initSim };

function p16($,v0,v1){
C($,206);
let q,w,u;
const v3=_I($,"map",v0,v2=>p1($,v2),16);
const v4=[0n,1n,2n,3n];
const v5=[0n,1n,2n,3n,4n,5n,6n,7n,8n,9n,10n,11n,12n,13n,14n];
const v6=[[1n,2n,3n,4n,5n,6n,7n,8n,9n,10n,11n,12n,13n,14n,15n],[2n,3n,4n,5n,6n,7n,8n,9n,10n,11n,12n,13n,14n,15n],[3n,4n,5n,6n,7n,8n,9n,10n,11n,12n,13n,14n,15n],[4n,5n,6n,7n,8n,9n,10n,11n,12n,13n,14n,15n],[5n,6n,7n,8n,9n,10n,11n,12n,13n,14n,15n],[6n,7n,8n,9n,10n,11n,12n,13n,14n,15n],[7n,8n,9n,10n,11n,12n,13n,14n,15n],[8n,9n,10n,11n,12n,13n,14n,15n],[9n,10n,11n,12n,13n,14n,15n],[10n,11n,12n,13n,14n,15n],[11n,12n,13n,14n,15n],[12n,13n,14n,15n],[13n,14n,15n],[14n,15n],[15n]];
return _J($,_D($,v1),D((q=new T(),q.balls=v3,q.frames=[],q.moving=true,q)),(v7,v8)=>{const v10=((q=A(v7,"moving"))===false?false:E(q,_I($,"any",A(v7,"balls"),v9=>((w=A(v9,"on"))===false?false:E(w,((u=J($,A(v9,"vx"),0))===true?true:L(u,J($,A(v9,"vy"),0))))),16)));return ((q=R(A(v7,"moving")))===true?v7:q===false?((q=R(v10))===true?D((q=new T(),q.balls=A(v7,"balls"),q.frames=A(v7,"frames"),q.moving=false,q)):q===false?p17($,v7,v4,v5,v6):q):q);},64);
}

function entry16(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p16($, ...args.map(v => _d($, v))))); }
export { entry16 as stepChunk };

function p17($,v0,v1,v2,v3){
C($,249);
let q,w;
const v32=_J($,v1,A(v0,"balls"),(v4,v5)=>{const v7=_I($,"map",v4,v6=>((q=((q=R(A(v6,"on")))===true?true:L(q,((w=((w=((w=((w=((w=F($,A(v6,"vx"),0))===false?false:E(w,F($,A(v6,"vy"),0))))===false?false:E(w,S(A(v6,"x"),5.5))))===false?false:E(w,Q(A(v6,"x"),106.5))))===false?false:E(w,S(A(v6,"y"),5.5))))===false?false:E(w,Q(A(v6,"y"),54.5))))))===true?v6:q===false?p4($,v6):q),16);return _J($,v2,v7,(v8,v9)=>((q=R(A(P(v9,v8),"on")))===true?v8:q===false?_J($,P(v9,v3),v8,(v10,v11)=>{const v12=P(v9,v10);const v13=P(v11,v10);const v14=G(A(v13,"x"),A(v12,"x"));const v15=G(A(v13,"y"),A(v12,"y"));const v16=B(H(v14,v14),H(v15,v15));return ((q=((q=((q=R(A(v13,"on")))===true?true:L(q,S(v16,36))))===true?true:L(q,Q(v16,0))))===true?v10:q===false?_J($,[0n],v10,(v17,v18)=>{const v19=X(Math.sqrt,"sqrt",v16);const v20=N(v14,v19);const v21=N(v15,v19);const v22=N(G(6,v19),2);const v23=G(A(v12,"x"),H(v20,v22));const v24=G(A(v12,"y"),H(v21,v22));const v25=B(A(v13,"x"),H(v20,v22));const v26=B(A(v13,"y"),H(v21,v22));const v27=B(H(G(A(v12,"vx"),A(v13,"vx")),v20),H(G(A(v12,"vy"),A(v13,"vy")),v21));const v28=N(H(v27,(1 + 0.95)),2);const v29=Q(v27,0);const v30=((q=v29)===true?D((q=new T(),q.on=true,q.x=v23,q.y=v24,q.vx=A(v12,"vx"),q.vy=A(v12,"vy"),q)):q===false?D((q=new T(),q.on=true,q.x=v23,q.y=v24,q.vx=G(A(v12,"vx"),H(v28,v20)),q.vy=G(A(v12,"vy"),H(v28,v21)),q)):q);const v31=((q=v29)===true?D((q=new T(),q.on=true,q.x=v25,q.y=v26,q.vx=A(v13,"vx"),q.vy=A(v13,"vy"),q)):q===false?D((q=new T(),q.on=true,q.x=v25,q.y=v26,q.vx=B(A(v13,"vx"),H(v28,v20)),q.vy=B(A(v13,"vy"),H(v28,v21)),q)):q);return _C($,_C($,v17,v9,v30),v11,v31);},1):q);},15):q),15);},4);
const v34=_I($,"map",v32,v33=>((q=((q=R(A(v33,"on")))===true?true:L(q,((w=F($,A(v33,"vx"),0))===false?false:E(w,F($,A(v33,"vy"),0))))))===true?v33:q===false?p5($,v33):q),16);
const v35=p6($,v34);
return D((q=new T(),q.balls=v34,q.frames=_K($,A(v0,"frames"),O([v35]),64),q.moving=true,q));
}

function p18($,v0,v1){
C($,85);
let q;
const v3=_I($,"map",v0,v2=>p1($,v2),16);
const v4=p7($,v3);
const v5=R(A(P(0n,v3),"on"));
const v6=((q=v5)===true?p10($,v4):q===false?[0n,0n]:q);
const v7=((q=v5)===true?_C($,_C($,v4,0n,P(0n,v6)),1n,P(1n,v6)):q===false?v4:q);
const v8=((q=v5)===true?_C($,_C($,p6($,v3),0n,N(V(P(0n,v6)),100)),1n,N(V(P(1n,v6)),100)):q===false?null:q);
const v10=_I($,"select",[1n,2n,3n,4n,5n,6n,7n,8n,9n,10n,11n,12n,13n,14n,15n],v9=>((q=P(v9,v1))===false?false:E(q,R(A(P(v9,v3),"on")))),15);
return D((q=new T(),q.balls=v7,q.newlyPotted=v10,q.scratch=v5,q.scratchFrame=v8,q));
}

function entry18(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p18($, ...args.map(v => _d($, v))))); }
export { entry18 as finalizeSim };
