// GENERATED from games/battleship/policies/battleship-logic.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{conv as _y,createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fCi as W,fEq as F,fGe as S,fIx as P,fLe as Q,fLt as M,fM as T,fMem as A,fMl as O,fMnan as $d,fMod as $c,fMul as H,fNb as K,fNt as R,fOr as L,fRec as D,fSub as G,fold as _J,isOp as _v,range as _D,read as _c,size as _B,slice as _t,tick as C,traverse as _I} from "@games/turn-net/policy-runtime";

function p0($){
C($,2);
return "battleship";
}

function entry0(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as collection };

function p1($){
C($,2);
return 10n;
}

function entry1(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p1($, ...args.map(v => _d($, v))))); }
export { entry1 as boardSize };

function p2($){
C($,7);
return [5n,4n,3n,3n,2n];
}

function entry2(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p2($, ...args.map(v => _d($, v))))); }
export { entry2 as fleet };

function p3($){
C($,7);
return _J($,p2($),0n,(v0,v1)=>B(v0,v1),5);
}

function entry3(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p3($, ...args.map(v => _d($, v))))); }
export { entry3 as fleetCells };

function p4($){
C($,7);
return ["Carrier","Battleship","Cruiser","Submarine","Destroyer"];
}

function entry4(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p4($, ...args.map(v => _d($, v))))); }
export { entry4 as shipNames };

function p5($,v0){
C($,6);
return B(B(p0($),"/"),v0);
}

function entry5(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p5($, ...args.map(v => _d($, v))))); }
export { entry5 as matchPath };

function p6($,v0){
C($,10);
let q,w;
return ((q=_v(v0,"int"))===true?true:L(q,((w=_v(v0,"float"))===false?false:E(w,F($,v0,0n)))));
}

function p7($,v0,v1,v2){
C($,34);
let q;
const v3=((q=_v(v0,"number"))===true?((q=((q=$d(v0))===true?true:L(q,Q(v0,0n))))===true?0n:q===false?W(v0):q):q===false?0n:q);
const v4=((q=F($,v2,"h"))===true?1n:q===false?p1($):q);
return ((q=Q(v3,0n))===true?[]:q===false?_I($,"map",_D($,v3),v5=>B(v1,H(v5,v4)),256):q);
}

function entry7(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p7($, ...args.map(v => _d($, v))))); }
export { entry7 as shipCells };

function p8($,v0,v1,v2){
C($,48);
let q;
const v3=p6($,v1);
const v4=((q=v3)===true?W(v1):q===false?(-1n):q);
const v5=p1($);
const v6=H(v5,v5);
return ((q=((q=((q=((q=v3)===false?false:E(q,S(v4,0n))))===false?false:E(q,M(v4,v6))))===false?false:E(q,_v(v0,"number"))))===true?((q=F($,v2,"h"))===true?M(G(B($c(v4,v5),v0),1n),v5):q===false?M(B(v4,H(G(v0,1n),v5)),v6):q):q===false?false:q);
}

function entry8(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p8($, ...args.map(v => _d($, v))))); }
export { entry8 as inBounds };

function p9($,v0){
C($,30);
let q;
const v1=p2($);
const v2=((q=M(_B(v0),5n))===true?_B(v0):q===false?5n:q);
return ((q=Q(v2,0n))===true?[]:q===false?_I($,"flatMap",_D($,v2),v3=>p7($,P(v3,v1),A(P(v3,v0),"start"),A(P(v3,v0),"dir")),5):q);
}

function p10($,v0,v1,v2,v3){
C($,15);
const v4=p9($,v0);
const v5=p7($,v1,v2,v3);
return _I($,"all",v5,v6=>R(_I($,"any",v4,v7=>F($,v7,v6),17)),5);
}

function p11($,v0,v1,v2,v3){
C($,32);
let q;
const v4=p2($);
const v5=((q=p6($,v1))===true?W(v1):q===false?(-1n):q);
return ((q=((q=S(v5,0n))===false?false:E(q,M(v5,5n))))===true?((q=p8($,P(v5,v4),v2,v3))===true?p10($,v0,P(v5,v4),v2,v3):q===false?false:q):q===false?false:q);
}

function entry11(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p11($, ...args.map(v => _d($, v))))); }
export { entry11 as canPlace };

function p12($,v0){
C($,12);
let q;
return D((q=new T(),q.starts=_I($,"map",v0,v1=>A(v1,"start"),4096),q.dirs=_I($,"map",v0,v2=>A(v2,"dir"),4096),q.cells=p9($,v0),q));
}

function entry12(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p12($, ...args.map(v => _d($, v))))); }
export { entry12 as boardDoc };

function p13($,v0,v1){
C($,10);
let q;
return ((q=Q(v1,0n))===true?[]:q===false?_t($,v0,0n,v1):q);
}

function p14($,v0){
C($,22);
let q;
return ((q=F($,_B(v0),5n))===false?false:E(q,_I($,"all",_D($,5n),v1=>p11($,p13($,v0,v1),v1,A(P(v1,v0),"start"),A(P(v1,v0),"dir")),5)));
}

function entry14(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p14($, ...args.map(v => _d($, v))))); }
export { entry14 as validFleet };

function p15($,v0){
C($,13);
let q;
return D((q=new T(),q.host=v0,q.guest="",q.currentTurn="host",q.status="waiting",q.winner="",q.moveCount=0n,q.hostReady=false,q.guestReady=false,q.hostHits=0n,q.guestHits=0n,q.lastShot="",q));
}

function entry15(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p15($, ...args.map(v => _d($, v))))); }
export { entry15 as createdMatch };

function p16($,v0,v1){
C($,9);
let q,w;
return O([D((q=new T(),q.type="update",q.path=p5($,v0),q.data=D((w=new T(),w.guest=v1,w.status="placing",w)),q))]);
}

function entry16(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p16($, ...args.map(v => _d($, v))))); }
export { entry16 as joinOps };

function p17($,v0,v1,v2,v3,v4){
C($,31);
let q;
const v5=p5($,v0);
const v6=((q=v2)===true?"playing":q===false?"placing":K(q));
const v7=((q=F($,v3,"host"))===true?D((q=new T(),q.hostReady=true,q.status=v6,q)):q===false?D((q=new T(),q.guestReady=true,q.status=v6,q)):q);
return O([D((q=new T(),q.type="set",q.path=B(B(v5,"/boards/"),v1),q.data=p12($,v4),q)),D((q=new T(),q.type="update",q.path=v5,q.data=v7,q))]);
}

function entry17(...args) { if(args.length !== 5) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p17($, ...args.map(v => _d($, v))))); }
export { entry17 as readyOps };

function p18($,v0,v1){
C($,33);
let q;
const v2=((q=F($,v0,"host"))===true?"h":q===false?"g":q);
const v3=((q=F($,v1,0n))===true?0n:q===false?v1:q);
const v4=_y("string",v3);
const v5=((q=F($,_B(v4),0n))===true?"00":q===false?((q=F($,_B(v4),1n))===true?B("0",v4):q===false?v4:q):q);
return B(v2,v5);
}

function entry18(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p18($, ...args.map(v => _d($, v))))); }
export { entry18 as shotId };

function p19($,v0,v1,v2,v3,v4){
C($,48);
let q;
const v5=B(v1,((q=v4)===true?1n:q===false?0n:K(q)));
const v6=F($,v5,p3($));
const v7=((q=F($,v0,"host"))===true?"guest":q===false?"host":q);
const v8=B(v2,1n);
const v9=p18($,v0,v3);
const v10=((q=v6)===true?"won":q===false?"playing":q);
const v11=((q=v6)===true?v0:q===false?"":q);
return ((q=F($,v0,"host"))===true?D((q=new T(),q.hostHits=v5,q.currentTurn=v7,q.moveCount=v8,q.lastShot=v9,q.status=v10,q.winner=v11,q)):q===false?D((q=new T(),q.guestHits=v5,q.currentTurn=v7,q.moveCount=v8,q.lastShot=v9,q.status=v10,q.winner=v11,q)):q);
}

function entry19(...args) { if(args.length !== 5) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p19($, ...args.map(v => _d($, v))))); }
export { entry19 as shotUpdate };

function p20($,v0,v1,v2,v3,v4,v5,v6){
C($,28);
let q,w;
const v7=p5($,v0);
const v8=p18($,v1,v5);
const v9=p19($,v1,v3,v4,v5,v6);
return O([D((q=new T(),q.type="set",q.path=B(B(v7,"/shots/"),v8),q.data=D((w=new T(),w.by=v2,w.cell=v5,w.hit=v6,w)),q)),D((q=new T(),q.type="update",q.path=v7,q.data=v9,q))]);
}

function entry20(...args) { if(args.length !== 7) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p20($, ...args.map(v => _d($, v))))); }
export { entry20 as shotOps };

function p21($,v0,v1){
C($,18);
let q;
return ((q=F($,v0,v1))===true?true:q===false?((q=((q=_v(v0,"number"))===false?false:E(q,_v(v1,"number"))))===true?((q=$d(v0))===false?false:E(q,$d(v1))):q===false?false:q):q);
}

function p22($,v0,v1,v2,v3){
C($,20);
let q;
const v4=_B(v0);
return _I($,"any",_D($,v2),v5=>((q=M(B(v1,v5),v4))===true?p21($,P(B(v1,v5),v0),v3):q===false?false:q),5);
}

function p23($,v0,v1){
C($,37);
let q;
return ((q=p22($,v0,0n,5n,v1))===true?0n:q===false?((q=p22($,v0,5n,4n,v1))===true?1n:q===false?((q=p22($,v0,9n,3n,v1))===true?2n:q===false?((q=p22($,v0,12n,3n,v1))===true?3n:q===false?((q=p22($,v0,15n,2n,v1))===true?4n:q===false?(-1n):q):q):q):q):q);
}

function entry23(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p23($, ...args.map(v => _d($, v))))); }
export { entry23 as shipAt };
