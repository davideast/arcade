// GENERATED from games/reversi/policies/reversi-logic.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{conv as _y,createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fCf as V,fCi as W,fDiv as N,fEq as F,fGe as S,fGt as I,fIx as P,fLt as M,fM as T,fM1 as X,fMem as A,fMl as O,fMod as $c,fMul as H,fNe as J,fNt as R,fOr as L,fRec as D,fSub as G,fold as _J,isOp as _v,locate as _E,makeRecord as _o,mapGet as _U,range as _D,read as _c,replaceAt as _C,size as _B,tick as C,traverse as _I} from "@games/turn-net/policy-runtime";

function p0($){
C($,26);
return [[1n,0n],[1n,1n],[0n,1n],[(-1n),1n],[(-1n),0n],[(-1n),(-1n)],[0n,(-1n)],[1n,(-1n)]];
}

function entry0(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as directions };

function p1($,v0){
C($,7);
let q;
return ((q=F($,v0,"d"))===true?"l":q===false?"d":q);
}

function entry1(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p1($, ...args.map(v => _d($, v))))); }
export { entry1 as other };

function p2($,v0){
C($,7);
const v1=W(X(Math.floor,"floor",v0));
return $c(v1,8n);
}

function entry2(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p2($, ...args.map(v => _d($, v))))); }
export { entry2 as fileOf };

function p3($,v0){
C($,9);
return G(8n,W(X(Math.floor,"floor",N(V(v0),8))));
}

function entry3(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p3($, ...args.map(v => _d($, v))))); }
export { entry3 as rankOf };

function p4($,v0,v1){
C($,25);
let q;
return ((q=((q=((q=((q=M(v0,0n))===true?true:L(q,I(v0,7n))))===true?true:L(q,M(v1,1n))))===true?true:L(q,I(v1,8n))))===true?(-1n):q===false?B(H(G(8n,v1),8n),v0):q);
}

function entry4(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p4($, ...args.map(v => _d($, v))))); }
export { entry4 as squareAt };

function p5($,v0){
C($,21);
let q;
const v1=p2($,v0);
const v2=p3($,v0);
const v3=((q=((q=S(v1,0n))===false?false:E(q,M(v1,8n))))===true?P(v1,"abcdefgh"):q===false?"undefined":q);
return B(v3,_y("string",v2));
}

function entry5(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p5($, ...args.map(v => _d($, v))))); }
export { entry5 as squareName };

function p6($,v0){
C($,37);
let q;
const v1=_B(v0);
const v2=((q=S(v1,1n))===true?_E($,"abcdefgh",P(0n,v0)):q===false?(-1n):q);
const v3=((q=S(v1,2n))===true?_E($,"12345678",P(1n,v0)):q===false?(-1n):q);
return ((q=((q=M(v2,0n))===true?true:L(q,M(v3,0n))))===true?(-1n):q===false?p4($,v2,B(v3,1n)):q);
}

function entry6(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p6($, ...args.map(v => _d($, v))))); }
export { entry6 as squareOfName };

function p7($,v0){
C($,5);
return _I($,"map",_D($,64n),v1=>v0,64);
}

function p8($){
C($,19);
const v0=p7($,"");
const v1=_C($,v0,35n,"l");
const v2=_C($,v1,28n,"l");
const v3=_C($,v2,27n,"d");
return _C($,v3,36n,"d");
}

function p9($){
C($,4);
let q;
return D((q=new T(),q.board=p8($),q.turn="d",q));
}

function entry9(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p9($, ...args.map(v => _d($, v))))); }
export { entry9 as initialPosition };

function p10($,v0,v1,v2,v3,v4){
C($,17);
let q;
const v5=p4($,v2,v3);
return ((q=((q=S(v5,0n))===false?false:E(q,M(v5,v1))))===false?false:E(q,F($,P(v5,v0),v4)));
}

function p11($,v0,v1,v2,v3,v4,v5){
C($,37);
let q;
const v6=_B(v0);
return _J($,[1n,2n,3n,4n,5n,6n,7n],0n,(v7,v8)=>((q=J($,v7,G(v8,1n)))===true?v7:q===false?((q=p10($,v0,v6,B(v1,H(v8,v4)),B(v2,H(v8,v5)),v3))===true?v8:q===false?v7:q):q),7);
}

function p12($,v0,v1,v2,v3){
C($,20);
const v4=P(W(X(Math.floor,"floor",v3)),p0($));
return p11($,v0,p2($,v1),p3($,v1),p1($,v2),P(0n,v4),P(1n,v4));
}

function entry12(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p12($, ...args.map(v => _d($, v))))); }
export { entry12 as reach };

function p13($,v0,v1,v2,v3,v4,v5,v6){
C($,49);
let q;
const v7=p11($,v0,v1,v2,v4,v5,v6);
const v8=((q=I(v7,0n))===true?p4($,B(v1,H(B(v7,1n),v5)),B(v2,H(B(v7,1n),v6))):q===false?(-1n):q);
return ((q=((q=((q=((q=I(v7,0n))===false?false:E(q,S(v8,0n))))===false?false:E(q,M(v8,_B(v0)))))===false?false:E(q,F($,P(v8,v0),v3))))===true?v7:q===false?0n:q);
}

function p14($,v0,v1,v2,v3){
C($,21);
const v4=P(W(X(Math.floor,"floor",v3)),p0($));
return p13($,v0,p2($,v1),p3($,v1),v2,p1($,v2),P(0n,v4),P(1n,v4));
}

function entry14(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p14($, ...args.map(v => _d($, v))))); }
export { entry14 as flipsIn };

function p15($,v0,v1,v2){
C($,20);
const v3=p2($,v1);
const v4=p3($,v1);
const v5=p1($,v2);
return _I($,"map",p0($),v6=>p11($,v0,v3,v4,v5,P(0n,v6),P(1n,v6)),8);
}

function entry15(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p15($, ...args.map(v => _d($, v))))); }
export { entry15 as runsOf };

function p16($,v0,v1,v2){
C($,23);
const v3=p2($,v2);
const v4=p3($,v2);
const v5=p1($,v1);
return _I($,"any",p0($),v6=>I(p13($,v0,v3,v4,v1,v5,P(0n,v6),P(1n,v6)),0n),8);
}

function p17($,v0,v1,v2){
C($,24);
let q;
return ((q=((q=((q=((q=S(v2,0n))===false?false:E(q,M(v2,64n))))===false?false:E(q,M(v2,_B(v0)))))===false?false:E(q,F($,P(v2,v0),""))))===false?false:E(q,p16($,v0,v1,v2)));
}

function p18($,v0,v1){
C($,9);
return p17($,A(v0,"board"),A(v0,"turn"),W(X(Math.floor,"floor",v1)));
}

function entry18(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p18($, ...args.map(v => _d($, v))))); }
export { entry18 as isLegal };

function p19($,v0){
C($,10);
return _I($,"select",_D($,64n),v1=>p17($,A(v0,"board"),A(v0,"turn"),v1),64);
}

function entry19(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p19($, ...args.map(v => _d($, v))))); }
export { entry19 as legalMoves };

function p20($,v0,v1,v2,v3,v4,v5){
C($,40);
let q;
const v6=p13($,v0,v1,v2,v3,v4,P(0n,v5),P(1n,v5));
return ((q=F($,v6,0n))===true?[]:q===false?_I($,"map",_D($,v6),v7=>p4($,B(v1,H(B(v7,1n),P(0n,v5))),B(v2,H(B(v7,1n),P(1n,v5)))),7):q);
}

function p21($,v0,v1,v2){
C($,44);
let q;
const v3=p2($,v2);
const v4=p3($,v2);
const v5=p1($,v1);
const v7=_I($,"flatMap",p0($),v6=>p20($,v0,v3,v4,v1,v5,v6),8);
const v9=_I($,"map",p0($),v8=>p11($,v0,v3,v4,v5,P(0n,v8),P(1n,v8)),8);
const v12=_J($,v7,v0,(v10,v11)=>_C($,v10,v11,v1),64);
const v13=_C($,v12,v2,v1);
return D((q=new T(),q.board=v13,q.runs=v9,q.flipped=v7,q));
}

function p22($,v0,v1){
C($,9);
return p21($,A(v0,"board"),A(v0,"turn"),W(X(Math.floor,"floor",v1)));
}

function entry22(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p22($, ...args.map(v => _d($, v))))); }
export { entry22 as applyMove };

function p23($,v0){
C($,12);
let q;
return D((q=new T(),q.d=_I($,"count",v0,v1=>F($,v1,"d"),64),q.l=_I($,"count",v0,v2=>F($,v2,"l"),64),q));
}

function entry23(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p23($, ...args.map(v => _d($, v))))); }
export { entry23 as counts };

function p24($,v0,v1){
C($,8);
return _I($,"any",_D($,64n),v2=>p17($,v0,v1,v2),64);
}

function p25($,v0,v1){
C($,13);
let q;
return ((q=p24($,v0,v1))===true?"move":q===false?((q=p24($,v0,p1($,v1)))===true?"pass":q===false?"over":q):q);
}

function entry25(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p25($, ...args.map(v => _d($, v))))); }
export { entry25 as next };

function p26($,v0){
C($,4);
return B("reversi/",v0);
}

function entry26(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p26($, ...args.map(v => _d($, v))))); }
export { entry26 as matchPath };

function p27($,v0){
C($,7);
let q;
return ((q=F($,v0,"host"))===true?"d":q===false?"l":q);
}

function entry27(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p27($, ...args.map(v => _d($, v))))); }
export { entry27 as sideOfSeat };

function p28($,v0){
C($,7);
let q;
return ((q=F($,v0,"host"))===true?"guest":q===false?"host":q);
}

function p29($,v0){
C($,10);
return B(_y("string",p3($,v0)),_y("string",B(p2($,v0),1n)));
}

function entry29(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p29($, ...args.map(v => _d($, v))))); }
export { entry29 as squareKey };

function p30($,v0){
C($,37);
let q;
const v1=_B(v0);
const v2=((q=S(v1,2n))===true?_E($,"12345678",P(0n,v0)):q===false?(-1n):q);
const v3=((q=S(v1,2n))===true?_E($,"12345678",P(1n,v0)):q===false?(-1n):q);
return ((q=((q=M(v2,0n))===true?true:L(q,M(v3,0n))))===true?(-1n):q===false?p4($,v3,B(v2,1n)):q);
}

function entry30(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p30($, ...args.map(v => _d($, v))))); }
export { entry30 as squareOfKey };

function p31($,v0){
C($,194);
return _o([["11",P(56n,v0)],["12",P(57n,v0)],["13",P(58n,v0)],["14",P(59n,v0)],["15",P(60n,v0)],["16",P(61n,v0)],["17",P(62n,v0)],["18",P(63n,v0)],["21",P(48n,v0)],["22",P(49n,v0)],["23",P(50n,v0)],["24",P(51n,v0)],["25",P(52n,v0)],["26",P(53n,v0)],["27",P(54n,v0)],["28",P(55n,v0)],["31",P(40n,v0)],["32",P(41n,v0)],["33",P(42n,v0)],["34",P(43n,v0)],["35",P(44n,v0)],["36",P(45n,v0)],["37",P(46n,v0)],["38",P(47n,v0)],["41",P(32n,v0)],["42",P(33n,v0)],["43",P(34n,v0)],["44",P(35n,v0)],["45",P(36n,v0)],["46",P(37n,v0)],["47",P(38n,v0)],["48",P(39n,v0)],["51",P(24n,v0)],["52",P(25n,v0)],["53",P(26n,v0)],["54",P(27n,v0)],["55",P(28n,v0)],["56",P(29n,v0)],["57",P(30n,v0)],["58",P(31n,v0)],["61",P(16n,v0)],["62",P(17n,v0)],["63",P(18n,v0)],["64",P(19n,v0)],["65",P(20n,v0)],["66",P(21n,v0)],["67",P(22n,v0)],["68",P(23n,v0)],["71",P(8n,v0)],["72",P(9n,v0)],["73",P(10n,v0)],["74",P(11n,v0)],["75",P(12n,v0)],["76",P(13n,v0)],["77",P(14n,v0)],["78",P(15n,v0)],["81",P(0n,v0)],["82",P(1n,v0)],["83",P(2n,v0)],["84",P(3n,v0)],["85",P(4n,v0)],["86",P(5n,v0)],["87",P(6n,v0)],["88",P(7n,v0)]]);
}

function entry31(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p31($, ...args.map(v => _d($, v))))); }
export { entry31 as toMap };

function p32($,v0,v1){
C($,11);
let q;
const v2=_U(v0,v1,"");
return ((q=F($,v2,null))===true?"":q===false?v2:q);
}

function p33($,v0){
C($,194);
return O([p32($,v0,"81"),p32($,v0,"82"),p32($,v0,"83"),p32($,v0,"84"),p32($,v0,"85"),p32($,v0,"86"),p32($,v0,"87"),p32($,v0,"88"),p32($,v0,"71"),p32($,v0,"72"),p32($,v0,"73"),p32($,v0,"74"),p32($,v0,"75"),p32($,v0,"76"),p32($,v0,"77"),p32($,v0,"78"),p32($,v0,"61"),p32($,v0,"62"),p32($,v0,"63"),p32($,v0,"64"),p32($,v0,"65"),p32($,v0,"66"),p32($,v0,"67"),p32($,v0,"68"),p32($,v0,"51"),p32($,v0,"52"),p32($,v0,"53"),p32($,v0,"54"),p32($,v0,"55"),p32($,v0,"56"),p32($,v0,"57"),p32($,v0,"58"),p32($,v0,"41"),p32($,v0,"42"),p32($,v0,"43"),p32($,v0,"44"),p32($,v0,"45"),p32($,v0,"46"),p32($,v0,"47"),p32($,v0,"48"),p32($,v0,"31"),p32($,v0,"32"),p32($,v0,"33"),p32($,v0,"34"),p32($,v0,"35"),p32($,v0,"36"),p32($,v0,"37"),p32($,v0,"38"),p32($,v0,"21"),p32($,v0,"22"),p32($,v0,"23"),p32($,v0,"24"),p32($,v0,"25"),p32($,v0,"26"),p32($,v0,"27"),p32($,v0,"28"),p32($,v0,"11"),p32($,v0,"12"),p32($,v0,"13"),p32($,v0,"14"),p32($,v0,"15"),p32($,v0,"16"),p32($,v0,"17"),p32($,v0,"18")]);
}

function entry33(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p33($, ...args.map(v => _d($, v))))); }
export { entry33 as fromMap };

function p34($,v0,v1){
C($,6);
let q;
return D((q=new T(),q.board=p33($,v0),q.turn=p27($,v1),q));
}

function entry34(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p34($, ...args.map(v => _d($, v))))); }
export { entry34 as positionOf };

function p35($){
C($,19);
let q,w;
const v0=p31($,p8($));
return D((q=new T(),q.board=v0,q.prevBoard=v0,q.lastMove=(w=new T(),w.at="",w.runs=[],w),q.counts=(w=new T(),w.d=2n,w.l=2n,w),q.full=D((w=new T(),w.d=p31($,p7($,"d")),w.l=p31($,p7($,"l")),w)),q));
}

function entry35(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p35($, ...args.map(v => _d($, v))))); }
export { entry35 as initialFields };

function p36($,v0,v1,v2,v3){
C($,63);
let q,w;
const v4=p27($,v1);
const v5=p21($,p33($,v0),v4,W(X(Math.floor,"floor",v3)));
const v6=p23($,A(v5,"board"));
const v7=F($,p25($,A(v5,"board"),p1($,v4)),"over");
const v8=((q=R(v7))===true?"playing":q===false?((q=F($,A(v6,"d"),A(v6,"l")))===true?"draw":q===false?"won":q):q);
const v9=((q=F($,v8,"won"))===true?((q=I(A(v6,"d"),A(v6,"l")))===true?"host":q===false?"guest":q):q===false?"":q);
return D((q=new T(),q.board=p31($,A(v5,"board")),q.prevBoard=v0,q.lastMove=D((w=new T(),w.at=p29($,v3),w.runs=A(v5,"runs"),w)),q.counts=v6,q.currentTurn=p28($,v1),q.moveCount=B(v2,1n),q.status=v8,q.winner=v9,q));
}

function entry36(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p36($, ...args.map(v => _d($, v))))); }
export { entry36 as moveUpdate };

function p37($,v0,v1,v2){
C($,11);
let q,w;
return D((q=new T(),q.prevBoard=v0,q.lastMove=(w=new T(),w.at="",w.runs=[],w),q.currentTurn=p28($,v1),q.moveCount=B(v2,1n),q));
}

function entry37(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p37($, ...args.map(v => _d($, v))))); }
export { entry37 as passUpdate };

function p38($,v0,v1,v2,v3,v4){
C($,11);
let q;
return O([D((q=new T(),q.type="update",q.path=p26($,v0),q.data=p36($,v1,v2,v3,v4),q))]);
}

function entry38(...args) { if(args.length !== 5) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p38($, ...args.map(v => _d($, v))))); }
export { entry38 as moveOps };

function p39($,v0,v1,v2,v3){
C($,10);
let q;
return O([D((q=new T(),q.type="update",q.path=p26($,v0),q.data=p37($,v1,v2,v3),q))]);
}

function entry39(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p39($, ...args.map(v => _d($, v))))); }
export { entry39 as passOps };

function p40($,v0,v1,v2){
C($,12);
let q;
return ((q=F($,v0,"playing"))===false?false:E(q,J($,p25($,p33($,v1),p27($,v2)),"move")));
}

function entry40(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p40($, ...args.map(v => _d($, v))))); }
export { entry40 as mustPass };

function p41($,v0,v1,v2,v3,v4,v5,v6,v7){
C($,88);
let q,w,u;
const v8=p27($,v1);
const v9=p21($,v0,v8,v2);
const v10=p31($,A(v9,"board"));
const v11=p23($,A(v9,"board"));
const v12=F($,p25($,A(v9,"board"),p1($,v8)),"over");
const v13=((q=R(v12))===true?"playing":q===false?((q=F($,A(v11,"d"),A(v11,"l")))===true?"draw":q===false?"won":q):q);
const v14=((q=F($,v13,"won"))===true?((q=I(A(v11,"d"),A(v11,"l")))===true?"host":q===false?"guest":q):q===false?"":q);
const v15=((q=((q=((q=((q=((q=F($,v10,v3))===false?false:E(q,_v(v4,"list"))))===false?false:E(q,F($,A(v9,"runs"),v4))))===false?false:E(q,_v(v5,"map"))))===false?false:E(q,F($,_U(v5,"d",(-1n)),A(v11,"d")))))===false?false:E(q,F($,_U(v5,"l",(-1n)),A(v11,"l"))));
return ((q=v15)===false?false:E(q,((w=F($,v6,"resigned"))===true?true:L(w,((u=F($,v13,v6))===false?false:E(u,F($,v14,v7)))))));
}

function p42($,v0,v1,v2,v3,v4,v5,v6,v7){
C($,24);
let q;
const v8=p30($,v3);
const v9=p33($,v0);
return ((q=((q=S(v8,0n))===false?false:E(q,p17($,v9,p27($,v1),v8))))===false?false:E(q,p41($,v9,v1,v8,v2,v4,v5,v6,v7)));
}

function p43($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,32);
let q;
const v9=p28($,v1);
return ((q=F($,v0,0n))===true?true:q===false?((q=F($,v4,""))===true?((q=F($,v2,v3))===false?false:E(q,F($,p25($,p33($,v3),p27($,v9)),"pass"))):q===false?p42($,v3,v9,v2,v4,v5,v6,v7,v8):q):q);
}

function entry43(...args) { if(args.length !== 9) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p43($, ...args.map(v => _d($, v))))); }
export { entry43 as verifyMove };
