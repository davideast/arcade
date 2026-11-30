// GENERATED from games/yacht/policies/yacht.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{append as _K,conv as _y,createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fEq as F,fGe as S,fGt as I,fIn as U,fIx as P,fLe as Q,fLt as M,fM as T,fMem as A,fMl as O,fMod as $c,fMul as H,fNe as J,fOr as L,fRec as D,fail as _N,fold as _J,isOp as _v,listToSet as _5,locate as _E,makeRecord as _o,mapGet as _U,methodSize as _T,range as _D,read as _c,size as _B,strMatches as _2,tick as C,traverse as _I} from "@games/turn-net/policy-runtime";

function p0($){
C($,2);
return "yacht";
}

function entry0(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as collection };

function p1($){
C($,2);
return 4n;
}

function entry1(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p1($, ...args.map(v => _d($, v))))); }
export { entry1 as maxPlayers };

function p2($){
C($,2);
return 5n;
}

function entry2(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p2($, ...args.map(v => _d($, v))))); }
export { entry2 as diceCount };

function p3($){
C($,2);
return 3n;
}

function entry3(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p3($, ...args.map(v => _d($, v))))); }
export { entry3 as rollsPerTurn };

function p4($){
C($,7);
return [false,false,false,false,false];
}

function entry4(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p4($, ...args.map(v => _d($, v))))); }
export { entry4 as noKeep };

function p5($){
C($,14);
return ["ones","twos","threes","fours","fives","sixes","fullHouse","fourKind","littleStraight","bigStraight","choice","yacht"];
}

function entry5(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p5($, ...args.map(v => _d($, v))))); }
export { entry5 as categories };

function p6($){
C($,14);
let q;
return (q=new T(),q.ones="Ones",q.twos="Twos",q.threes="Threes",q.fours="Fours",q.fives="Fives",q.sixes="Sixes",q.fullHouse="Full House",q.fourKind="4 of a Kind",q.littleStraight="L. Straight",q.bigStraight="B. Straight",q.choice="Choice",q.yacht="Yacht",q);
}

function entry6(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p6($, ...args.map(v => _d($, v))))); }
export { entry6 as categoryLabels };

function p7($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9,v10,v11){
C($,14);
let q;
return D((q=new T(),q.ones=v0,q.twos=v1,q.threes=v2,q.fours=v3,q.fives=v4,q.sixes=v5,q.fullHouse=v6,q.fourKind=v7,q.littleStraight=v8,q.bigStraight=v9,q.choice=v10,q.yacht=v11,q));
}

function p8($){
C($,14);
return p7($,(-1n),(-1n),(-1n),(-1n),(-1n),(-1n),(-1n),(-1n),(-1n),(-1n),(-1n),(-1n));
}

function entry8(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p8($, ...args.map(v => _d($, v))))); }
export { entry8 as freshCard };

function p9($,v0,v1,v2){
C($,86);
let q;
return p7($,((q=F($,v1,"ones"))===true?v2:q===false?A(v0,"ones"):q),((q=F($,v1,"twos"))===true?v2:q===false?A(v0,"twos"):q),((q=F($,v1,"threes"))===true?v2:q===false?A(v0,"threes"):q),((q=F($,v1,"fours"))===true?v2:q===false?A(v0,"fours"):q),((q=F($,v1,"fives"))===true?v2:q===false?A(v0,"fives"):q),((q=F($,v1,"sixes"))===true?v2:q===false?A(v0,"sixes"):q),((q=F($,v1,"fullHouse"))===true?v2:q===false?A(v0,"fullHouse"):q),((q=F($,v1,"fourKind"))===true?v2:q===false?A(v0,"fourKind"):q),((q=F($,v1,"littleStraight"))===true?v2:q===false?A(v0,"littleStraight"):q),((q=F($,v1,"bigStraight"))===true?v2:q===false?A(v0,"bigStraight"):q),((q=F($,v1,"choice"))===true?v2:q===false?A(v0,"choice"):q),((q=F($,v1,"yacht"))===true?v2:q===false?A(v0,"yacht"):q));
}

function p10($,v0,v1){
C($,6);
return _I($,"count",v0,v2=>F($,v2,v1),4096);
}

function p11($,v0){
C($,7);
return _J($,v0,0n,(v1,v2)=>B(v1,v2),4096);
}

function p12($,v0){
C($,25);
let q;
return _J($,[1n,2n,3n,4n,5n,6n],0n,(v1,v2)=>((q=I(v1,0n))===true?v1:q===false?((q=S(p10($,v0,v2),4n))===true?H(v2,4n):q===false?0n:q):q),6);
}

function p13($,v0){
C($,17);
let q;
const v1=p10($,v0,P(0n,v0));
return ((q=((q=F($,v1,2n))===true?true:L(q,F($,v1,3n))))===true?p11($,v0):q===false?0n:q);
}

function p14($,v0,v1){
C($,93);
let q;
const v2=_E($,p5($),v0);
return ((q=((q=S(v2,0n))===false?false:E(q,M(v2,6n))))===true?H(B(v2,1n),p10($,v1,B(v2,1n))):q===false?((q=F($,v0,"fullHouse"))===true?((q=F($,_T(_5($,v1)),2n))===true?p13($,v1):q===false?0n:q):q===false?((q=F($,v0,"fourKind"))===true?p12($,v1):q===false?((q=F($,v0,"littleStraight"))===true?((q=F($,_5($,v1),_5($,[1n,2n,3n,4n,5n])))===true?30n:q===false?0n:q):q===false?((q=F($,v0,"bigStraight"))===true?((q=F($,_5($,v1),_5($,[2n,3n,4n,5n,6n])))===true?30n:q===false?0n:q):q===false?((q=F($,v0,"choice"))===true?p11($,v1):q===false?((q=F($,v0,"yacht"))===true?((q=F($,_T(_5($,v1)),1n))===true?50n:q===false?0n:q):q===false?0n:q):q):q):q):q):q):q);
}

function entry14(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p14($, ...args.map(v => _d($, v))))); }
export { entry14 as points };

function p15($,v0){
C($,9);
return _I($,"select",p5($),v1=>F($,_U(v0,v1,0n),(-1n)),12);
}

function entry15(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p15($, ...args.map(v => _d($, v))))); }
export { entry15 as unused };

function p16($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9,v10,v11,v12,v13,v14,v15,v16){
C($,19);
let q;
return D((q=new T(),q.host=v0,q.players=v1,q.status=v2,q.turn=v3,q.rolls=v4,q.commit=v5,q.keep=v6,q.nonces=v7,q.salt=v8,q.dice=v9,q.scores=v10,q.totals=v11,q.lastAction=v12,q.lastSeat=v13,q.lastCategory=v14,q.moveCount=v15,q.winner=v16,q));
}

function p17($,v0,v1,v2,v3,v4){
C($,32);
let q;
return ((q=Q(v0,0n))===true?new T():q===false?((q=F($,v0,1n))===true?_o([["0",v1]]):q===false?((q=F($,v0,2n))===true?_o([["0",v1],["1",v2]]):q===false?((q=F($,v0,3n))===true?_o([["0",v1],["1",v2],["2",v3]]):q===false?_o([["0",v1],["1",v2],["2",v3],["3",v4]]):q):q):q):q);
}

function p18($,v0){
C($,33);
let q;
const v1=p8($);
return ((q=Q(v0,0n))===true?new T():q===false?((q=F($,v0,1n))===true?D((q=new T(),q.s0=v1,q)):q===false?((q=F($,v0,2n))===true?D((q=new T(),q.s0=v1,q.s1=v1,q)):q===false?((q=F($,v0,3n))===true?D((q=new T(),q.s0=v1,q.s1=v1,q.s2=v1,q)):q===false?D((q=new T(),q.s0=v1,q.s1=v1,q.s2=v1,q.s3=v1,q)):q):q):q):q);
}

function p19($,v0,v1,v2,v3){
C($,87);
let q,w;
return ((q=F($,v1,1n))===true?D((q=new T(),q.s0=((w=F($,v2,0n))===true?v3:w===false?A(v0,"s0"):w),q)):q===false?((q=F($,v1,2n))===true?D((q=new T(),q.s0=((w=F($,v2,0n))===true?v3:w===false?A(v0,"s0"):w),q.s1=((w=F($,v2,1n))===true?v3:w===false?A(v0,"s1"):w),q)):q===false?((q=F($,v1,3n))===true?D((q=new T(),q.s0=((w=F($,v2,0n))===true?v3:w===false?A(v0,"s0"):w),q.s1=((w=F($,v2,1n))===true?v3:w===false?A(v0,"s1"):w),q.s2=((w=F($,v2,2n))===true?v3:w===false?A(v0,"s2"):w),q)):q===false?D((q=new T(),q.s0=((w=F($,v2,0n))===true?v3:w===false?A(v0,"s0"):w),q.s1=((w=F($,v2,1n))===true?v3:w===false?A(v0,"s1"):w),q.s2=((w=F($,v2,2n))===true?v3:w===false?A(v0,"s2"):w),q.s3=((w=F($,v2,3n))===true?v3:w===false?A(v0,"s3"):w),q)):q):q):q);
}

function p20($,v0,v1,v2){
C($,13);
let q;
return _I($,"map",_D($,_B(v0)),v3=>((q=F($,v3,v1))===true?v2:q===false?P(v3,v0):q),256);
}

function p21($,v0){
C($,4);
return B("yacht/",v0);
}

function entry21(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p21($, ...args.map(v => _d($, v))))); }
export { entry21 as matchPath };

function p22($,v0){
C($,25);
return p16($,v0,O([v0]),"waiting",0n,0n,"",p4($),new T(),"",[0n,0n,0n,0n,0n],new T(),[],"create",0n,"",0n,(-1n));
}

function entry22(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p22($, ...args.map(v => _d($, v))))); }
export { entry22 as createdMatch };

function p23($,v0){
C($,10);
let q;
return B("s",_y("string",((q=F($,v0,0n))===true?0n:q===false?v0:q)));
}

function entry23(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p23($, ...args.map(v => _d($, v))))); }
export { entry23 as scoreKey };

function p24($,v0){
C($,7);
return p17($,v0,"","","","");
}

function entry24(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p24($, ...args.map(v => _d($, v))))); }
export { entry24 as emptyNonces };

function p25($,v0,v1,v2,v3){
C($,20);
let q;
return ((q=F($,v0,""))===true?[]:q===false?_I($,"select",_D($,v1),v4=>((q=J($,v4,v2))===false?false:E(q,F($,_U(v3,_y("string",v4),"!"),""))),256):q);
}

function entry25(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p25($, ...args.map(v => _d($, v))))); }
export { entry25 as missingNonces };

function p26($,v0){
C($,5);
return H(_B(p5($)),v0);
}

function entry26(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p26($, ...args.map(v => _d($, v))))); }
export { entry26 as totalTurns };

function p27($,v0,v1){
C($,11);
let q;
const v2=_U(v0,v1,"");
return ((q=F($,v2,null))===true?"":q===false?v2:q);
}

function p28($,v0,v1){
C($,18);
return B(B(B(B(v0,p27($,v1,"0")),p27($,v1,"1")),p27($,v1,"2")),p27($,v1,"3"));
}

function entry28(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p28($, ...args.map(v => _d($, v))))); }
export { entry28 as rollInput };

function p29($,v0,v1){
C($,17);
let q;
const v2=_E($,"0123456789AB",v1);
return ((q=S(v2,0n))===true?_K($,v0,O([B($c(v2,6n),1n)]),5):q===false?v0:q);
}

function p30($,v0){
C($,25);
let q;
const v3=_J($,_D($,_B(v0)),[],(v1,v2)=>((q=S(_B(v1),5n))===true?v1:q===false?p29($,v1,P(v2,v0)):q),256);
return ((q=M(_B(v3),5n))===true?_N("This roll cannot be derived; commit a new salt."):q===false?v3:q);
}

function entry30(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p30($, ...args.map(v => _d($, v))))); }
export { entry30 as derivedFacesFromHash };

function p31($,v0,v1,v2){
C($,22);
let q;
const v3=p30($,v2);
return _I($,"map",_D($,_B(v0)),v4=>((q=((q=M(v4,_B(v1)))===false?false:E(q,P(v4,v1))))===true?P(v4,v0):q===false?P(v4,v3):q),256);
}

function entry31(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p31($, ...args.map(v => _d($, v))))); }
export { entry31 as rolledDiceFromHash };

function p32($,v0,v1){
C($,16);
let q;
return ((q=((q=((q=_v(v1,"int"))===false?false:E(q,S(v1,0n))))===false?false:E(q,F($,_B(v0),v1))))===false?false:E(q,_2($,v0,"[0-9A-F]*")));
}

function entry32(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p32($, ...args.map(v => _d($, v))))); }
export { entry32 as isHex };

function p33($,v0,v1){
C($,56);
let q;
return ((q=((q=((q=J($,A(v0,"status"),"waiting"))===true?true:L(q,U($,A(v0,"players"),v1))))===true?true:L(q,S(_B(A(v0,"players")),4n))))===true?_N("That table is full or already started."):q===false?p16($,A(v0,"host"),_K($,A(v0,"players"),O([v1]),4),A(v0,"status"),A(v0,"turn"),A(v0,"rolls"),A(v0,"commit"),A(v0,"keep"),A(v0,"nonces"),A(v0,"salt"),A(v0,"dice"),A(v0,"scores"),A(v0,"totals"),"join",A(v0,"lastSeat"),A(v0,"lastCategory"),A(v0,"moveCount"),A(v0,"winner")):q);
}

function entry33(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p33($, ...args.map(v => _d($, v))))); }
export { entry33 as afterJoin };

function p34($,v0){
C($,52);
let q;
const v1=_B(A(v0,"players"));
return ((q=J($,A(v0,"status"),"waiting"))===true?_N("This game already started."):q===false?((q=M(v1,2n))===true?_N("Yacht needs at least two players."):q===false?p16($,A(v0,"host"),A(v0,"players"),"playing",A(v0,"turn"),A(v0,"rolls"),A(v0,"commit"),A(v0,"keep"),p24($,v1),A(v0,"salt"),A(v0,"dice"),p18($,v1),_I($,"map",_D($,v1),v2=>0n,4),"start",A(v0,"lastSeat"),A(v0,"lastCategory"),A(v0,"moveCount"),A(v0,"winner")):q):q);
}

function entry34(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p34($, ...args.map(v => _d($, v))))); }
export { entry34 as afterStart };

function p35($,v0,v1,v2){
C($,69);
let q;
return ((q=J($,A(v0,"status"),"playing"))===true?_N("The game is not in play."):q===false?((q=J($,A(v0,"commit"),""))===true?_N("A roll is already under way."):q===false?((q=S(A(v0,"rolls"),3n))===true?_N("No rolls left: score a category."):q===false?((q=((q=F($,A(v0,"rolls"),0n))===false?false:E(q,_I($,"any",v2,v3=>F($,v3,true),4096))))===true?_N("The first roll takes all five dice."):q===false?p16($,A(v0,"host"),A(v0,"players"),A(v0,"status"),A(v0,"turn"),A(v0,"rolls"),v1,v2,p24($,_B(A(v0,"players"))),A(v0,"salt"),A(v0,"dice"),A(v0,"scores"),A(v0,"totals"),"commit",A(v0,"lastSeat"),A(v0,"lastCategory"),A(v0,"moveCount"),A(v0,"winner")):q):q):q):q);
}

function entry35(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p35($, ...args.map(v => _d($, v))))); }
export { entry35 as afterCommit };

function p36($,v0,v1,v2){
C($,108);
let q;
const v3=_y("string",((q=F($,v1,0n))===true?0n:q===false?v1:q));
const v4=_B(A(v0,"players"));
return ((q=F($,A(v0,"commit"),""))===true?_N("No roll is waiting for a nonce."):q===false?((q=F($,v1,A(v0,"turn")))===true?_N("The roller does not add a nonce."):q===false?((q=J($,_U(A(v0,"nonces"),v3,"!"),""))===true?_N("This seat already added its nonce."):q===false?p16($,A(v0,"host"),A(v0,"players"),A(v0,"status"),A(v0,"turn"),A(v0,"rolls"),A(v0,"commit"),A(v0,"keep"),p17($,v4,((q=F($,v3,"0"))===true?v2:q===false?_U(A(v0,"nonces"),"0",""):q),((q=F($,v3,"1"))===true?v2:q===false?_U(A(v0,"nonces"),"1",""):q),((q=F($,v3,"2"))===true?v2:q===false?_U(A(v0,"nonces"),"2",""):q),((q=F($,v3,"3"))===true?v2:q===false?_U(A(v0,"nonces"),"3",""):q)),A(v0,"salt"),A(v0,"dice"),A(v0,"scores"),A(v0,"totals"),"nonce",v1,A(v0,"lastCategory"),A(v0,"moveCount"),A(v0,"winner")):q):q):q);
}

function entry36(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p36($, ...args.map(v => _d($, v))))); }
export { entry36 as afterNonce };

function p37($,v0,v1,v2,v3){
C($,69);
let q;
return ((q=F($,A(v0,"commit"),""))===true?_N("No roll to reveal."):q===false?((q=I(_B(p25($,A(v0,"commit"),_B(A(v0,"players")),A(v0,"turn"),A(v0,"nonces"))),0n))===true?_N("Waiting for the other players."):q===false?((q=J($,v2,A(v0,"commit")))===true?_N("That salt does not match the commitment."):q===false?p16($,A(v0,"host"),A(v0,"players"),A(v0,"status"),A(v0,"turn"),B(A(v0,"rolls"),1n),"",A(v0,"keep"),A(v0,"nonces"),v1,p31($,A(v0,"dice"),A(v0,"keep"),v3),A(v0,"scores"),A(v0,"totals"),"reveal",A(v0,"lastSeat"),A(v0,"lastCategory"),A(v0,"moveCount"),A(v0,"winner")):q):q):q);
}

function entry37(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p37($, ...args.map(v => _d($, v))))); }
export { entry37 as afterReveal };

function p38($,v0){
C($,68);
let q,w;
const v4=_J($,v0,D((q=new T(),q.top=P(0n,v0),q.winner=0n,q.ties=0n,q.idx=0n,q)),(v1,v2)=>{const v3=B(A(v1,"idx"),1n);return ((q=F($,A(v1,"idx"),0n))===true?D((q=new T(),q.top=v2,q.winner=0n,q.ties=1n,q.idx=v3,q)):q===false?((q=I(v2,A(v1,"top")))===true?D((q=new T(),q.top=v2,q.winner=A(v1,"idx"),q.ties=1n,q.idx=v3,q)):q===false?((q=F($,v2,A(v1,"top")))===true?D((q=new T(),q.top=A(v1,"top"),q.winner=A(v1,"winner"),q.ties=B(A(v1,"ties"),1n),q.idx=v3,q)):q===false?D((q=new T(),q.top=A(v1,"top"),q.winner=A(v1,"winner"),q.ties=A(v1,"ties"),q.idx=v3,q)):q):q):q);},4096);
return D((q=new T(),q.winner=A(v4,"winner"),q.status=((w=I(A(v4,"ties"),1n))===true?"draw":w===false?"won":w),q));
}

function p39($,v0){
C($,17);
let q;
return ((q=((q=F($,_B(v0),0n))===true?true:L(q,_I($,"any",v0,v1=>J($,v1,v1),4096))))===true?(q=new T(),q.winner=(-1n),q.status="won",q):q===false?p38($,v0):q);
}

function entry39(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p39($, ...args.map(v => _d($, v))))); }
export { entry39 as result };

function p40($,v0,v1,v2){
C($,84);
let q;
const v3=_B(A(v0,"players"));
const v4=p14($,v1,A(v0,"dice"));
const v5=p20($,A(v0,"totals"),A(v0,"turn"),B(P(A(v0,"turn"),A(v0,"totals")),v4));
const v6=B(A(v0,"moveCount"),1n);
const v7=F($,v6,p26($,v3));
const v8=((q=v7)===true?p39($,v5):q===false?(q=new T(),q.winner=(-1n),q.status="playing",q):q);
const v9=p9($,v2,v1,v4);
const v10=p19($,A(v0,"scores"),v3,A(v0,"turn"),v9);
const v11=((q=v7)===true?A(v0,"turn"):q===false?$c(B(A(v0,"turn"),1n),v3):q);
return p16($,A(v0,"host"),A(v0,"players"),A(v8,"status"),v11,0n,A(v0,"commit"),A(v0,"keep"),A(v0,"nonces"),A(v0,"salt"),A(v0,"dice"),v10,v5,"score",A(v0,"lastSeat"),v1,v6,A(v8,"winner"));
}

function p41($,v0,v1){
C($,21);
let q;
const v2=p23($,A(v0,"turn"));
const v3=P(v2,A(v0,"scores"));
return ((q=J($,_U(v3,v1,0n),(-1n)))===true?_N("That category is already scored."):q===false?p40($,v0,v1,v3):q);
}

function p42($,v0,v1){
C($,23);
let q;
return ((q=J($,A(v0,"status"),"playing"))===true?_N("The game is not in play."):q===false?((q=((q=J($,A(v0,"commit"),""))===true?true:L(q,F($,A(v0,"rolls"),0n))))===true?_N("Roll before scoring."):q===false?p41($,v0,v1):q):q);
}

function entry42(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p42($, ...args.map(v => _d($, v))))); }
export { entry42 as afterScore };

function p43($,v0,v1){
C($,97);
let q;
const v2=A(v1,"lastAction");
const v3=((q=F($,v2,"join"))===true?D((q=new T(),q.players=A(v1,"players"),q.lastAction=A(v1,"lastAction"),q)):q===false?((q=F($,v2,"start"))===true?D((q=new T(),q.status=A(v1,"status"),q.nonces=A(v1,"nonces"),q.scores=A(v1,"scores"),q.totals=A(v1,"totals"),q.lastAction=A(v1,"lastAction"),q)):q===false?((q=F($,v2,"commit"))===true?D((q=new T(),q.commit=A(v1,"commit"),q.keep=A(v1,"keep"),q.nonces=A(v1,"nonces"),q.lastAction=A(v1,"lastAction"),q)):q===false?((q=F($,v2,"nonce"))===true?D((q=new T(),q.nonces=A(v1,"nonces"),q.lastSeat=A(v1,"lastSeat"),q.lastAction=A(v1,"lastAction"),q)):q===false?((q=F($,v2,"reveal"))===true?D((q=new T(),q.salt=A(v1,"salt"),q.dice=A(v1,"dice"),q.rolls=A(v1,"rolls"),q.commit=A(v1,"commit"),q.lastAction=A(v1,"lastAction"),q)):q===false?((q=F($,v2,"score"))===true?D((q=new T(),q.scores=A(v1,"scores"),q.totals=A(v1,"totals"),q.turn=A(v1,"turn"),q.rolls=A(v1,"rolls"),q.moveCount=A(v1,"moveCount"),q.lastCategory=A(v1,"lastCategory"),q.lastAction=A(v1,"lastAction"),q.status=A(v1,"status"),q.winner=A(v1,"winner"),q)):q===false?_N("Unsupported yacht action."):q):q):q):q):q):q);
return O([D((q=new T(),q.type="update",q.path=p21($,v0),q.data=v3,q))]);
}

function entry43(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p43($, ...args.map(v => _d($, v))))); }
export { entry43 as updateOps };

function p44($,v0,v1,v2){
C($,6);
return p43($,v0,p33($,v1,v2));
}

function entry44(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p44($, ...args.map(v => _d($, v))))); }
export { entry44 as joinOps };

function p45($,v0,v1){
C($,5);
return p43($,v0,p34($,v1));
}

function entry45(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p45($, ...args.map(v => _d($, v))))); }
export { entry45 as startOps };

function p46($,v0,v1,v2,v3){
C($,7);
return p43($,v0,p35($,v1,v2,v3));
}

function entry46(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p46($, ...args.map(v => _d($, v))))); }
export { entry46 as commitOps };

function p47($,v0,v1,v2,v3){
C($,7);
return p43($,v0,p36($,v1,v2,v3));
}

function entry47(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p47($, ...args.map(v => _d($, v))))); }
export { entry47 as nonceOps };

function p48($,v0,v1,v2,v3,v4){
C($,8);
return p43($,v0,p37($,v1,v2,v3,v4));
}

function entry48(...args) { if(args.length !== 5) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p48($, ...args.map(v => _d($, v))))); }
export { entry48 as revealOps };

function p49($,v0,v1,v2){
C($,6);
return p43($,v0,p42($,v1,v2));
}

function entry49(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p49($, ...args.map(v => _d($, v))))); }
export { entry49 as scoreOps };

function p50($,v0,v1){
C($,25);
let q;
const v2=P(0n,v0);
const v6=_J($,v0,D((q=new T(),q.cat=v2,q.pts=p14($,v2,v1),q)),(v3,v4)=>{const v5=p14($,v4,v1);return ((q=I(v5,A(v3,"pts")))===true?D((q=new T(),q.cat=v4,q.pts=v5,q)):q===false?v3:q);},12);
return A(v6,"cat");
}

function p51($,v0,v1){
C($,12);
let q;
const v2=p15($,v0);
return ((q=F($,_B(v2),0n))===true?null:q===false?p50($,v2,v1):q);
}

function entry51(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p51($, ...args.map(v => _d($, v))))); }
export { entry51 as bestCategory };
