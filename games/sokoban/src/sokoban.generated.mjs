// GENERATED from games/sokoban/policies/sokoban.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{chain as Z,conv as _y,createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fCf as V,fCi as W,fDiv as N,fEq as F,fGe as S,fGt as I,fIn as U,fIx as P,fLe as Q,fLt as M,fM as T,fM1 as X,fMem as A,fMl as O,fMod as $c,fMul as H,fNb as K,fNe as J,fNt as R,fOr as L,fRec as D,fSub as G,fold as _J,isOp as _v,mapGet as _U,range as _D,read as _c,size as _B,slice as _t,strMethod as _1,strReplace as _4,strSplit as _3,tick as C,traverse as _I} from "@games/turn-net/policy-runtime";

function p0($){
C($,2);
return "sokoban";
}

function entry0(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as collection };

function p1($){
C($,2);
return 2000n;
}

function entry1(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p1($, ...args.map(v => _d($, v))))); }
export { entry1 as maxMoves };

function p2($){
C($,2);
return "text/plain";
}

function entry2(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p2($, ...args.map(v => _d($, v))))); }
export { entry2 as contentType };

function p3($){
C($,6);
return ["l","u","r","d"];
}

function entry3(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p3($, ...args.map(v => _d($, v))))); }
export { entry3 as dirs };

function p4($,v0,v1){
C($,7);
let q;
return ((q=M(v0,v1))===true?v0:q===false?v1:q);
}

function p5($,v0){
C($,8);
let q;
return _y("string",((q=F($,v0,0n))===true?0n:q===false?v0:q));
}

function p6($,v0,v1){
C($,28);
let q;
const v2=_B(v0);
const v3=((q=F($,v1,0n))===true?[]:q===false?_t($,v0,0n,v1):q);
const v4=((q=S(B(v1,1n),v2))===true?[]:q===false?_t($,v0,B(v1,1n),v2):q);
return Z($,v3,v4);
}

function p7($,v0,v1,v2){
C($,31);
let q;
const v3=_B(v0);
const v4=((q=F($,v1,0n))===true?[]:q===false?_t($,v0,0n,v1):q);
const v5=((q=S(B(v1,1n),v3))===true?[]:q===false?_t($,v0,B(v1,1n),v3):q);
return Z($,Z($,v4,O([v2])),v5);
}

function p8($,v0,v1){
C($,17);
const v3=_I($,"select",v0,v2=>Q(v2,v1),256);
const v5=_I($,"select",v0,v4=>I(v4,v1),256);
return Z($,Z($,v3,O([v1])),v5);
}

function p9($,v0){
C($,7);
return _J($,v0,[],(v1,v2)=>p8($,v1,v2),256);
}

function p10($,v0,v1){
C($,22);
let q;
const v2=_B(v0);
return _J($,_D($,p4($,v2,256n)),(-1n),(v3,v4)=>((q=S(v3,0n))===true?v3:q===false?((q=F($,P(v4,v0),v1))===true?v4:q===false?(-1n):q):q),256);
}

function p11($,v0,v1,v2){
C($,25);
let q;
const v4=_I($,"select",v0,v3=>((q=J($,v3,v1))===false?false:E(q,M(v3,v2))),256);
const v6=_I($,"select",v0,v5=>((q=J($,v5,v1))===false?false:E(q,I(v5,v2))),256);
return Z($,Z($,v4,O([v2])),v6);
}

function p12($,v0){
C($,24);
let q;
const v1=((q=Q(v0,0n))===true?0n:q===false?N(B(v0,255n),256n):q);
return _I($,"flatMap",_D($,v1),v2=>_I($,"map",_D($,p4($,256n,G(v0,H(v2,256n)))),v3=>false,256),16);
}

function p13($,v0){
C($,13);
return U($,["#",".","$","*","@","+"," ","-","_"],v0);
}

function p14($,v0,v1,v2){
C($,90);
let q,w;
const v3=((q=F($,v1,"@"))===true?true:L(q,F($,v1,"+")));
return ((q=((q=v3)===false?false:E(q,S(A(v0,"player"),0n))))===true?D((q=new T(),q.walls=A(v0,"walls"),q.goals=A(v0,"goals"),q.boxes=A(v0,"boxes"),q.player=A(v0,"player"),q.err="two_players",q.badChar="",q)):q===false?((q=R(p13($,v1)))===true?D((q=new T(),q.walls=A(v0,"walls"),q.goals=A(v0,"goals"),q.boxes=A(v0,"boxes"),q.player=A(v0,"player"),q.err="bad_char",q.badChar=v1,q)):q===false?D((q=new T(),q.walls=Z($,A(v0,"walls"),O([F($,v1,"#")])),q.goals=((w=((w=((w=F($,v1,"."))===true?true:L(w,F($,v1,"*"))))===true?true:L(w,F($,v1,"+"))))===true?Z($,A(v0,"goals"),O([v2])):w===false?A(v0,"goals"):w),q.boxes=((w=((w=F($,v1,"$"))===true?true:L(w,F($,v1,"*"))))===true?Z($,A(v0,"boxes"),O([v2])):w===false?A(v0,"boxes"):w),q.player=((w=v3)===true?v2:w===false?A(v0,"player"):w),q.err="",q.badChar="",q)):q):q);
}

function p15($,v0,v1,v2,v3){
C($,71);
let q;
const v4=_B(v1);
const v5=H(v2,v3);
const v6=D((q=new T(),q.walls=[],q.goals=A(v0,"goals"),q.boxes=A(v0,"boxes"),q.player=A(v0,"player"),q.err="",q.badChar="",q));
const v9=_J($,_D($,v3),v6,(v7,v8)=>((q=J($,A(v7,"err"),""))===true?v7:q===false?p14($,v7,((q=M(v8,v4))===true?P(v8,v1):q===false?" ":q),B(v5,v8)):q),256);
return ((q=J($,A(v9,"err"),""))===true?D((q=new T(),q.walls=A(v0,"walls"),q.goals=A(v9,"goals"),q.boxes=A(v9,"boxes"),q.player=A(v9,"player"),q.err=A(v9,"err"),q.badChar=A(v9,"badChar"),q)):q===false?D((q=new T(),q.walls=Z($,A(v0,"walls"),A(v9,"walls")),q.goals=A(v9,"goals"),q.boxes=A(v9,"boxes"),q.player=A(v9,"player"),q.err="",q.badChar="",q)):q);
}

function p16($,v0,v1,v2){
C($,28);
let q;
return ((q=((q=((q=S(v2,0n))===false?false:E(q,R(P(v2,v0)))))===false?false:E(q,R(P(v2,A(v1,"floor"))))))===true?D((q=new T(),q.floor=p7($,A(v1,"floor"),v2,true),q.next=Z($,A(v1,"next"),O([v2])),q)):q===false?v1:q);
}

function p17($,v0,v1,v2,v3,v4){
C($,55);
let q;
const v5=$c(v4,v0);
const v6=N(v4,v0);
const v7=((q=I(v5,0n))===true?p16($,v2,v3,G(v4,1n)):q===false?v3:q);
const v8=((q=I(v6,0n))===true?p16($,v2,v7,G(v4,v0)):q===false?v7:q);
const v9=((q=M(B(v5,1n),v0))===true?p16($,v2,v8,B(v4,1n)):q===false?v8:q);
return ((q=M(B(v6,1n),v1))===true?p16($,v2,v9,B(v4,v0)):q===false?v9:q);
}

function p18($,v0,v1,v2,v3){
C($,19);
let q;
const v6=_J($,A(v3,"frontier"),D((q=new T(),q.floor=A(v3,"floor"),q.next=[],q)),(v4,v5)=>p17($,v0,v1,v2,v4,v5),4096);
return D((q=new T(),q.floor=A(v6,"floor"),q.frontier=A(v6,"next"),q));
}

function p19($,v0,v1,v2,v3){
C($,17);
let q;
return _J($,_D($,256n),v3,(v4,v5)=>((q=F($,_B(A(v4,"frontier")),0n))===true?v4:q===false?p18($,v0,v1,v2,v4):q),256);
}

function p20($,v0,v1,v2){
C($,47);
let q,w,u;
const v3=H(v0,v1);
const v4=p7($,p12($,v3),A(v2,"player"),true);
const v7=_J($,_D($,16n),D((q=new T(),q.floor=v4,q.frontier=O([A(v2,"player")]),q)),(v5,v6)=>((q=F($,_B(A(v5,"frontier")),0n))===true?v5:q===false?p19($,v0,v1,A(v2,"walls"),v5):q),16);
return D((q=new T(),q.ok=true,q.level=D((w=new T(),w.width=v0,w.height=v1,w.walls=A(v2,"walls"),w.goals=A(v2,"goals"),w.floor=A(v7,"floor"),w.start=D((u=new T(),u.player=A(v2,"player"),u.boxes=A(v2,"boxes"),u)),w)),q));
}

function p21($,v0,v1){
C($,29);
let q;
const v2=_B(v1);
const v3=_B(v0);
return ((q=F($,v2,v3))===true?F($,v1,v0):q===false?((q=I(v2,v3))===true?false:q===false?_I($,"all",_D($,p4($,v2,256n)),v4=>F($,P(v4,v1),P(v4,v0)),256):q):q);
}

function p22($,v0,v1,v2,v3,v4){
C($,28);
let q;
return ((q=P(v2,v0))===true?0n:q===false?((q=U($,v1,v2))===true?((q=((q=((q=M(v3,0n))===true?true:L(q,P(v3,v0))))===true?true:L(q,U($,v1,v3))))===true?0n:q===false?p11($,v1,v2,v3):q):q===false?v4:q):K(q));
}

function p23($,v0,v1,v2,v3){
C($,33);
let q;
return ((q=M(v3,v1))===true?((q=M(v3,v0))===true?O([v3,v0,v1,v2]):q===false?O([v0,v3,v1,v2]):q):q===false?((q=M(v3,v2))===true?O([v0,v1,v3,v2]):q===false?O([v0,v1,v2,v3]):q):q);
}

function p24($,v0,v1,v2,v3,v4,v5){
C($,63);
let q;
return ((q=M(v5,v1))===true?((q=M(v5,v0))===true?O([v5,v0,v1,v2,v3,v4]):q===false?O([v0,v5,v1,v2,v3,v4]):q):q===false?((q=M(v5,v3))===true?((q=M(v5,v2))===true?O([v0,v1,v5,v2,v3,v4]):q===false?O([v0,v1,v2,v5,v3,v4]):q):q===false?((q=M(v5,v4))===true?O([v0,v1,v2,v3,v5,v4]):q===false?O([v0,v1,v2,v3,v4,v5]):q):q):q);
}

function p25($,v0,v1,v2,v3,v4,v5,v6,v7){
C($,103);
let q,w,u;
return ((q=((q=((q=M(v6,0n))===true?true:L(q,P(v6,v0))))===true?true:L(q,((w=((w=S(v6,v1))===false?false:E(w,Q(v6,v4))))===false?false:E(w,((u=M(v6,v3))===true?((u=F($,v6,v1))===true?true:L(u,F($,v6,v2))):u===false?((u=F($,v6,v3))===true?true:L(u,F($,v6,v4))):u))))))===true?0n:q===false?((q=v7)===true?((q=M(v5,v3))===true?((q=F($,v5,v1))===true?O([v6,v2,v3,v4]):q===false?O([v1,v6,v3,v4]):q):q===false?((q=F($,v5,v3))===true?O([v1,v2,v6,v4]):q===false?O([v1,v2,v3,v6]):q):q):q===false?((q=M(v5,v3))===true?((q=F($,v5,v1))===true?p23($,v2,v3,v4,v6):q===false?p23($,v1,v3,v4,v6):q):q===false?((q=F($,v5,v3))===true?p23($,v1,v2,v4,v6):q===false?p23($,v1,v2,v3,v6):q):q):K(q)):q);
}

function p26($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9){
C($,177);
let q,w,u;
return ((q=((q=((q=M(v8,0n))===true?true:L(q,P(v8,v0))))===true?true:L(q,((w=((w=S(v8,v1))===false?false:E(w,Q(v8,v6))))===false?false:E(w,((u=M(v8,v4))===true?((u=M(v8,v2))===true?F($,v8,v1):u===false?((u=F($,v8,v2))===true?true:L(u,F($,v8,v3))):u):u===false?((u=M(v8,v5))===true?F($,v8,v4):u===false?((u=F($,v8,v5))===true?true:L(u,F($,v8,v6))):u):u))))))===true?0n:q===false?((q=v9)===true?((q=M(v7,v4))===true?((q=F($,v7,v1))===true?O([v8,v2,v3,v4,v5,v6]):q===false?((q=F($,v7,v2))===true?O([v1,v8,v3,v4,v5,v6]):q===false?O([v1,v2,v8,v4,v5,v6]):q):q):q===false?((q=F($,v7,v4))===true?O([v1,v2,v3,v8,v5,v6]):q===false?((q=F($,v7,v5))===true?O([v1,v2,v3,v4,v8,v6]):q===false?O([v1,v2,v3,v4,v5,v8]):q):q):q):q===false?((q=M(v7,v4))===true?((q=F($,v7,v1))===true?p24($,v2,v3,v4,v5,v6,v8):q===false?((q=F($,v7,v2))===true?p24($,v1,v3,v4,v5,v6,v8):q===false?p24($,v1,v2,v4,v5,v6,v8):q):q):q===false?((q=F($,v7,v4))===true?p24($,v1,v2,v3,v5,v6,v8):q===false?((q=F($,v7,v5))===true?p24($,v1,v2,v3,v4,v6,v8):q===false?p24($,v1,v2,v3,v4,v5,v8):q):q):q):K(q)):q);
}

function p27($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,292);
let q,w;
const v9=$c(v4,v0);
const v10=N(v4,v0);
const v11=G(v4,1n);
const v12=G(v4,v0);
const v13=B(v4,1n);
const v14=B(v4,v0);
const v15=((q=((q=M(v9,1n))===true?true:L(q,P(v11,v2))))===true?0n:q===false?((q=((q=((q=S(v11,v5))===false?false:E(q,Q(v11,v8))))===false?false:E(q,((w=M(v11,v7))===true?((w=F($,v11,v5))===true?true:L(w,F($,v11,v6))):w===false?((w=F($,v11,v7))===true?true:L(w,F($,v11,v8))):w))))===true?p25($,v2,v5,v6,v7,v8,v11,((q=I(v9,1n))===true?G(v4,2n):q===false?(-1n):q),true):q===false?2n:q):q);
const v16=((q=((q=M(v10,1n))===true?true:L(q,P(v12,v2))))===true?0n:q===false?((q=((q=((q=S(v12,v5))===false?false:E(q,Q(v12,v8))))===false?false:E(q,((w=M(v12,v7))===true?((w=F($,v12,v5))===true?true:L(w,F($,v12,v6))):w===false?((w=F($,v12,v7))===true?true:L(w,F($,v12,v8))):w))))===true?p25($,v2,v5,v6,v7,v8,v12,((q=I(v10,1n))===true?G(v12,v0):q===false?(-1n):q),false):q===false?4n:q):q);
const v17=((q=((q=S(B(v9,1n),v0))===true?true:L(q,P(v13,v2))))===true?0n:q===false?((q=((q=((q=S(v13,v5))===false?false:E(q,Q(v13,v8))))===false?false:E(q,((w=M(v13,v7))===true?((w=F($,v13,v5))===true?true:L(w,F($,v13,v6))):w===false?((w=F($,v13,v7))===true?true:L(w,F($,v13,v8))):w))))===true?p25($,v2,v5,v6,v7,v8,v13,((q=M(B(v9,2n),v0))===true?B(v4,2n):q===false?(-1n):q),true):q===false?8n:q):q);
const v18=((q=((q=S(B(v10,1n),v1))===true?true:L(q,P(v14,v2))))===true?0n:q===false?((q=((q=((q=S(v14,v5))===false?false:E(q,Q(v14,v8))))===false?false:E(q,((w=M(v14,v7))===true?((w=F($,v14,v5))===true?true:L(w,F($,v14,v6))):w===false?((w=F($,v14,v7))===true?true:L(w,F($,v14,v8))):w))))===true?p25($,v2,v5,v6,v7,v8,v14,((q=M(B(v10,2n),v1))===true?B(v14,v0):q===false?(-1n):q),false):q===false?16n:q):q);
const v19=((q=((q=((q=F($,v5,P(0n,v3)))===false?false:E(q,F($,v6,P(1n,v3)))))===false?false:E(q,F($,v7,P(2n,v3)))))===false?false:E(q,F($,v8,P(3n,v3))));
return ((q=((q=((q=((q=_v(v15,"int"))===false?false:E(q,_v(v16,"int"))))===false?false:E(q,_v(v17,"int"))))===false?false:E(q,_v(v18,"int"))))===true?B(B(B(B(((q=v19)===true?1n:q===false?0n:q),v15),v16),v17),v18):q===false?O([v19,v15,v16,v17,v18]):q);
}

function entry27(...args) { if(args.length !== 9) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p27($, ...args.map(v => _d($, v))))); }
export { entry27 as evalNode4 };

function p28($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9,v10){
C($,368);
let q,w;
const v11=$c(v4,v0);
const v12=N(v4,v0);
const v13=G(v4,1n);
const v14=G(v4,v0);
const v15=B(v4,1n);
const v16=B(v4,v0);
const v17=((q=((q=M(v11,1n))===true?true:L(q,P(v13,v2))))===true?0n:q===false?((q=((q=((q=S(v13,v5))===false?false:E(q,Q(v13,v10))))===false?false:E(q,((w=M(v13,v8))===true?((w=M(v13,v6))===true?F($,v13,v5):w===false?((w=F($,v13,v6))===true?true:L(w,F($,v13,v7))):w):w===false?((w=M(v13,v9))===true?F($,v13,v8):w===false?((w=F($,v13,v9))===true?true:L(w,F($,v13,v10))):w):w))))===true?p26($,v2,v5,v6,v7,v8,v9,v10,v13,((q=I(v11,1n))===true?G(v4,2n):q===false?(-1n):q),true):q===false?2n:q):q);
const v18=((q=((q=M(v12,1n))===true?true:L(q,P(v14,v2))))===true?0n:q===false?((q=((q=((q=S(v14,v5))===false?false:E(q,Q(v14,v10))))===false?false:E(q,((w=M(v14,v8))===true?((w=M(v14,v6))===true?F($,v14,v5):w===false?((w=F($,v14,v6))===true?true:L(w,F($,v14,v7))):w):w===false?((w=M(v14,v9))===true?F($,v14,v8):w===false?((w=F($,v14,v9))===true?true:L(w,F($,v14,v10))):w):w))))===true?p26($,v2,v5,v6,v7,v8,v9,v10,v14,((q=I(v12,1n))===true?G(v14,v0):q===false?(-1n):q),false):q===false?4n:q):q);
const v19=((q=((q=S(B(v11,1n),v0))===true?true:L(q,P(v15,v2))))===true?0n:q===false?((q=((q=((q=S(v15,v5))===false?false:E(q,Q(v15,v10))))===false?false:E(q,((w=M(v15,v8))===true?((w=M(v15,v6))===true?F($,v15,v5):w===false?((w=F($,v15,v6))===true?true:L(w,F($,v15,v7))):w):w===false?((w=M(v15,v9))===true?F($,v15,v8):w===false?((w=F($,v15,v9))===true?true:L(w,F($,v15,v10))):w):w))))===true?p26($,v2,v5,v6,v7,v8,v9,v10,v15,((q=M(B(v11,2n),v0))===true?B(v4,2n):q===false?(-1n):q),true):q===false?8n:q):q);
const v20=((q=((q=S(B(v12,1n),v1))===true?true:L(q,P(v16,v2))))===true?0n:q===false?((q=((q=((q=S(v16,v5))===false?false:E(q,Q(v16,v10))))===false?false:E(q,((w=M(v16,v8))===true?((w=M(v16,v6))===true?F($,v16,v5):w===false?((w=F($,v16,v6))===true?true:L(w,F($,v16,v7))):w):w===false?((w=M(v16,v9))===true?F($,v16,v8):w===false?((w=F($,v16,v9))===true?true:L(w,F($,v16,v10))):w):w))))===true?p26($,v2,v5,v6,v7,v8,v9,v10,v16,((q=M(B(v12,2n),v1))===true?B(v16,v0):q===false?(-1n):q),false):q===false?16n:q):q);
const v21=((q=((q=((q=((q=((q=F($,v5,P(0n,v3)))===false?false:E(q,F($,v6,P(1n,v3)))))===false?false:E(q,F($,v7,P(2n,v3)))))===false?false:E(q,F($,v8,P(3n,v3)))))===false?false:E(q,F($,v9,P(4n,v3)))))===false?false:E(q,F($,v10,P(5n,v3))));
return ((q=((q=((q=((q=_v(v17,"int"))===false?false:E(q,_v(v18,"int"))))===false?false:E(q,_v(v19,"int"))))===false?false:E(q,_v(v20,"int"))))===true?B(B(B(B(((q=v21)===true?1n:q===false?0n:q),v17),v18),v19),v20):q===false?O([v21,v17,v18,v19,v20]):q);
}

function entry28(...args) { if(args.length !== 11) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p28($, ...args.map(v => _d($, v))))); }
export { entry28 as evalNode6 };

function p29($,v0,v1,v2,v3){
C($,16);
return B(B(B(B(v0,H(v1,64)),H(v2,4096)),H(v3,262144)),64);
}

function p30($,v0,v1,v2,v3){
C($,33);
let q;
return ((q=M(v3,v1))===true?((q=M(v3,v0))===true?p29($,v3,v0,v1,v2):q===false?p29($,v0,v3,v1,v2):q):q===false?((q=M(v3,v2))===true?p29($,v0,v1,v3,v2):q===false?p29($,v0,v1,v2,v3):q):q);
}

function p31($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,103);
let q,w,u;
return ((q=((q=((q=M(v7,0n))===true?true:L(q,P(v7,v0))))===true?true:L(q,((w=((w=S(v6,v1))===false?false:E(w,Q(v6,v4))))===false?false:E(w,((u=M(v6,v3))===true?((u=F($,v6,v1))===true?true:L(u,F($,v6,v2))):u===false?((u=F($,v6,v3))===true?true:L(u,F($,v6,v4))):u))))))===true?0:q===false?((q=v8)===true?((q=M(v5,v3))===true?((q=F($,v5,v1))===true?p29($,v6,v2,v3,v4):q===false?p29($,v1,v6,v3,v4):q):q===false?((q=F($,v5,v3))===true?p29($,v1,v2,v6,v4):q===false?p29($,v1,v2,v3,v6):q):q):q===false?((q=M(v5,v3))===true?((q=F($,v5,v1))===true?p30($,v2,v3,v4,v6):q===false?p30($,v1,v3,v4,v6):q):q===false?((q=F($,v5,v3))===true?p30($,v1,v2,v4,v6):q===false?p30($,v1,v2,v3,v6):q):q):K(q)):q);
}

function p32($,v0,v1,v2,v3,v4,v5){
C($,443);
let q;
const v6=V(v5);
const v7=X(Math.floor,"floor",H(v6,0.000003814697265625));
const v8=G(v6,H(v7,262144));
const v9=X(Math.floor,"floor",H(v8,0.000244140625));
const v10=G(v8,H(v9,4096));
const v11=X(Math.floor,"floor",H(v10,0.015625));
const v12=G(v10,H(v11,64));
const v13=V(v4);
const v14=V(v0);
const v15=V(v1);
const v16=X(Math.floor,"floor",N(v13,v14));
const v17=G(v13,H(v16,v14));
const v18=G(v13,1);
const v19=G(v13,v14);
const v20=B(v13,1);
const v21=B(v13,v14);
const v22=G(v4,v0);
const v23=B(v4,v0);
const v24=((q=((q=M(v17,1))===true?true:L(q,P(G(v4,1n),v2))))===true?0:q===false?((q=((q=M(v18,v12))===true?true:L(q,I(v18,v7))))===true?2:q===false?((q=((q=M(v18,v9))===true?((q=F($,v18,v12))===true?true:L(q,F($,v18,v11))):q===false?((q=F($,v18,v9))===true?true:L(q,F($,v18,v7))):q))===true?p31($,v2,v12,v11,v9,v7,v18,G(v13,2),((q=I(v17,1))===true?G(v4,2n):q===false?(-1n):q),true):q===false?2:q):q):q);
const v25=((q=((q=M(v16,1))===true?true:L(q,P(v22,v2))))===true?0:q===false?((q=((q=M(v19,v12))===true?true:L(q,I(v19,v7))))===true?4:q===false?((q=((q=M(v19,v9))===true?((q=F($,v19,v12))===true?true:L(q,F($,v19,v11))):q===false?((q=F($,v19,v9))===true?true:L(q,F($,v19,v7))):q))===true?p31($,v2,v12,v11,v9,v7,v19,G(v19,v14),((q=I(v16,1))===true?G(v22,v0):q===false?(-1n):q),false):q===false?4:q):q):q);
const v26=((q=((q=S(B(v17,1),v14))===true?true:L(q,P(B(v4,1n),v2))))===true?0:q===false?((q=((q=M(v20,v12))===true?true:L(q,I(v20,v7))))===true?8:q===false?((q=((q=M(v20,v9))===true?((q=F($,v20,v12))===true?true:L(q,F($,v20,v11))):q===false?((q=F($,v20,v9))===true?true:L(q,F($,v20,v7))):q))===true?p31($,v2,v12,v11,v9,v7,v20,B(v13,2),((q=M(B(v17,2),v14))===true?B(v4,2n):q===false?(-1n):q),true):q===false?8:q):q):q);
const v27=((q=((q=S(B(v16,1),v15))===true?true:L(q,P(v23,v2))))===true?0:q===false?((q=((q=M(v21,v12))===true?true:L(q,I(v21,v7))))===true?16:q===false?((q=((q=M(v21,v9))===true?((q=F($,v21,v12))===true?true:L(q,F($,v21,v11))):q===false?((q=F($,v21,v9))===true?true:L(q,F($,v21,v7))):q))===true?p31($,v2,v12,v11,v9,v7,v21,B(v21,v14),((q=M(B(v16,2),v15))===true?B(v23,v0):q===false?(-1n):q),false):q===false?16:q):q):q);
const v28=((q=F($,v6,V(v3)))===true?1:q===false?0:q);
return ((q=M(v24,32))===true?((q=M(v25,32))===true?((q=M(v26,32))===true?((q=M(v27,32))===true?B(B(B(B(v28,v24),v25),v26),v27):q===false?B(B(B(B(B(v28,v24),v25),v26),128),H(G(v27,64),256)):q):q===false?((q=M(v27,32))===true?B(B(B(B(B(v28,v24),v25),v27),96),H(G(v26,64),256)):q===false?O([F($,v28,1),v24,v25,v26,v27]):q):q):q===false?((q=((q=M(v26,32))===false?false:E(q,M(v27,32))))===true?B(B(B(B(B(v28,v24),v26),v27),64),H(G(v25,64),256)):q===false?O([F($,v28,1),v24,v25,v26,v27]):q):q):q===false?((q=((q=((q=M(v25,32))===false?false:E(q,M(v26,32))))===false?false:E(q,M(v27,32))))===true?B(B(B(B(B(v28,v25),v26),v27),32),H(G(v24,64),256)):q===false?O([F($,v28,1),v24,v25,v26,v27]):q):q);
}

function entry32(...args) { if(args.length !== 6) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p32($, ...args.map(v => _d($, v))))); }
export { entry32 as evalNode4P };

function p33($,v0,v1,v2,v3,v4,v5){
C($,24);
return B(B(B(B(B(B(v0,H(v1,64)),H(v2,4096)),H(v3,262144)),H(v4,16777216)),H(v5,1073741824)),64);
}

function p34($,v0,v1,v2,v3,v4,v5){
C($,63);
let q;
return ((q=M(v5,v1))===true?((q=M(v5,v0))===true?p33($,v5,v0,v1,v2,v3,v4):q===false?p33($,v0,v5,v1,v2,v3,v4):q):q===false?((q=M(v5,v3))===true?((q=M(v5,v2))===true?p33($,v0,v1,v5,v2,v3,v4):q===false?p33($,v0,v1,v2,v5,v3,v4):q):q===false?((q=M(v5,v4))===true?p33($,v0,v1,v2,v3,v5,v4):q===false?p33($,v0,v1,v2,v3,v4,v5):q):q):q);
}

function p35($,v0,v1,v2,v3,v4,v5,v6,v7,v8){
C($,169);
let q,w;
return ((q=((q=((q=S(v7,v0))===false?false:E(q,Q(v7,v5))))===false?false:E(q,((w=M(v7,v3))===true?((w=M(v7,v1))===true?F($,v7,v0):w===false?((w=F($,v7,v1))===true?true:L(w,F($,v7,v2))):w):w===false?((w=M(v7,v4))===true?F($,v7,v3):w===false?((w=F($,v7,v4))===true?true:L(w,F($,v7,v5))):w):w))))===true?0:q===false?((q=v8)===true?((q=M(v6,v3))===true?((q=F($,v6,v0))===true?p33($,v7,v1,v2,v3,v4,v5):q===false?((q=F($,v6,v1))===true?p33($,v0,v7,v2,v3,v4,v5):q===false?p33($,v0,v1,v7,v3,v4,v5):q):q):q===false?((q=F($,v6,v3))===true?p33($,v0,v1,v2,v7,v4,v5):q===false?((q=F($,v6,v4))===true?p33($,v0,v1,v2,v3,v7,v5):q===false?p33($,v0,v1,v2,v3,v4,v7):q):q):q):q===false?((q=M(v6,v3))===true?((q=F($,v6,v0))===true?p34($,v1,v2,v3,v4,v5,v7):q===false?((q=F($,v6,v1))===true?p34($,v0,v2,v3,v4,v5,v7):q===false?p34($,v0,v1,v3,v4,v5,v7):q):q):q===false?((q=F($,v6,v3))===true?p34($,v0,v1,v2,v4,v5,v7):q===false?((q=F($,v6,v4))===true?p34($,v0,v1,v2,v3,v5,v7):q===false?p34($,v0,v1,v2,v3,v4,v7):q):q):q):K(q)):q);
}

function p36($,v0,v1,v2,v3,v4,v5,v6){
C($,478);
let q;
const v7=V(v5);
const v8=V(v6);
const v9=X(Math.floor,"floor",H(v7,0.000244140625));
const v10=G(v7,H(v9,4096));
const v11=X(Math.floor,"floor",H(v10,0.015625));
const v12=G(v10,H(v11,64));
const v13=X(Math.floor,"floor",H(v8,0.000244140625));
const v14=G(v8,H(v13,4096));
const v15=X(Math.floor,"floor",H(v14,0.015625));
const v16=G(v14,H(v15,64));
const v17=V(v4);
const v18=V(v0);
const v19=G(v17,1);
const v20=G(v17,v18);
const v21=B(v17,1);
const v22=B(v17,v18);
const v23=G(v4,v0);
const v24=B(v4,v0);
const v25=((q=P(G(v4,1n),v1))===true?0:q===false?((q=((q=M(v19,v12))===true?true:L(q,I(v19,v13))))===true?2:q===false?((q=((q=M(v19,v16))===true?((q=M(v19,v11))===true?F($,v19,v12):q===false?((q=F($,v19,v11))===true?true:L(q,F($,v19,v9))):q):q===false?((q=M(v19,v15))===true?F($,v19,v16):q===false?((q=F($,v19,v15))===true?true:L(q,F($,v19,v13))):q):q))===true?((q=P(G(v4,2n),v1))===true?0:q===false?p35($,v12,v11,v9,v16,v15,v13,v19,G(v17,2),true):K(q)):q===false?2:q):q):K(q));
const v26=((q=P(v23,v1))===true?0:q===false?((q=((q=M(v20,v12))===true?true:L(q,I(v20,v13))))===true?4:q===false?((q=((q=M(v20,v16))===true?((q=M(v20,v11))===true?F($,v20,v12):q===false?((q=F($,v20,v11))===true?true:L(q,F($,v20,v9))):q):q===false?((q=M(v20,v15))===true?F($,v20,v16):q===false?((q=F($,v20,v15))===true?true:L(q,F($,v20,v13))):q):q))===true?((q=P(G(v23,v0),v1))===true?0:q===false?p35($,v12,v11,v9,v16,v15,v13,v20,G(v20,v18),false):K(q)):q===false?4:q):q):K(q));
const v27=((q=P(B(v4,1n),v1))===true?0:q===false?((q=((q=M(v21,v12))===true?true:L(q,I(v21,v13))))===true?8:q===false?((q=((q=M(v21,v16))===true?((q=M(v21,v11))===true?F($,v21,v12):q===false?((q=F($,v21,v11))===true?true:L(q,F($,v21,v9))):q):q===false?((q=M(v21,v15))===true?F($,v21,v16):q===false?((q=F($,v21,v15))===true?true:L(q,F($,v21,v13))):q):q))===true?((q=P(B(v4,2n),v1))===true?0:q===false?p35($,v12,v11,v9,v16,v15,v13,v21,B(v17,2),true):K(q)):q===false?8:q):q):K(q));
const v28=((q=P(v24,v1))===true?0:q===false?((q=((q=M(v22,v12))===true?true:L(q,I(v22,v13))))===true?16:q===false?((q=((q=M(v22,v16))===true?((q=M(v22,v11))===true?F($,v22,v12):q===false?((q=F($,v22,v11))===true?true:L(q,F($,v22,v9))):q):q===false?((q=M(v22,v15))===true?F($,v22,v16):q===false?((q=F($,v22,v15))===true?true:L(q,F($,v22,v13))):q):q))===true?((q=P(B(v24,v0),v1))===true?0:q===false?p35($,v12,v11,v9,v16,v15,v13,v22,B(v22,v18),false):K(q)):q===false?16:q):q):K(q));
const v29=((q=((q=F($,v5,v2))===false?false:E(q,F($,v6,v3))))===true?1:q===false?0:q);
return ((q=M(v25,32))===true?((q=M(v26,32))===true?((q=M(v27,32))===true?((q=M(v28,32))===true?B(B(B(B(v29,v25),v26),v27),v28):q===false?B(B(B(B(B(v29,v25),v26),v27),128),H(G(v28,64),256)):q):q===false?((q=M(v28,32))===true?B(B(B(B(B(v29,v25),v26),v28),96),H(G(v27,64),256)):q===false?O([F($,v29,1),v25,v26,v27,v28]):q):q):q===false?((q=((q=M(v27,32))===false?false:E(q,M(v28,32))))===true?B(B(B(B(B(v29,v25),v27),v28),64),H(G(v26,64),256)):q===false?O([F($,v29,1),v25,v26,v27,v28]):q):q):q===false?((q=((q=((q=M(v26,32))===false?false:E(q,M(v27,32))))===false?false:E(q,M(v28,32))))===true?B(B(B(B(B(v29,v26),v27),v28),32),H(G(v25,64),256)):q===false?O([F($,v29,1),v25,v26,v27,v28]):q):q);
}

function entry36(...args) { if(args.length !== 7) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p36($, ...args.map(v => _d($, v))))); }
export { entry36 as evalNode6PB };

function p37($,v0,v1,v2,v3,v4){
C($,493);
let q;
const v5=V(v0);
const v6=X(Math.floor,"floor",H(v5,0.000244140625));
const v7=G(v5,H(v6,4096));
const v8=X(Math.floor,"floor",H(v7,0.015625));
const v9=G(v7,H(v8,64));
const v10=X(Math.floor,"floor",N(v9,v8));
const v11=G(v9,H(v10,v8));
const v12=V(v3);
const v13=V(v4);
const v14=X(Math.floor,"floor",H(v12,0.000244140625));
const v15=G(v12,H(v14,4096));
const v16=X(Math.floor,"floor",H(v15,0.015625));
const v17=G(v15,H(v16,64));
const v18=X(Math.floor,"floor",H(v13,0.000244140625));
const v19=G(v13,H(v18,4096));
const v20=X(Math.floor,"floor",H(v19,0.015625));
const v21=G(v19,H(v20,64));
const v22=G(v9,1);
const v23=G(v9,v8);
const v24=B(v9,1);
const v25=B(v9,v8);
const v26=((q=Q(v11,1))===true?0:q===false?((q=((q=M(v22,v17))===true?true:L(q,I(v22,v18))))===true?2:q===false?((q=((q=M(v22,v21))===true?((q=M(v22,v16))===true?F($,v22,v17):q===false?((q=F($,v22,v16))===true?true:L(q,F($,v22,v14))):q):q===false?((q=M(v22,v20))===true?F($,v22,v21):q===false?((q=F($,v22,v20))===true?true:L(q,F($,v22,v18))):q):q))===true?((q=Q(v11,2))===true?0:q===false?p35($,v17,v16,v14,v21,v20,v18,v22,G(v9,2),true):q):q===false?2:q):q):q);
const v27=((q=Q(v10,1))===true?0:q===false?((q=((q=M(v23,v17))===true?true:L(q,I(v23,v18))))===true?4:q===false?((q=((q=M(v23,v21))===true?((q=M(v23,v16))===true?F($,v23,v17):q===false?((q=F($,v23,v16))===true?true:L(q,F($,v23,v14))):q):q===false?((q=M(v23,v20))===true?F($,v23,v21):q===false?((q=F($,v23,v20))===true?true:L(q,F($,v23,v18))):q):q))===true?((q=Q(v10,2))===true?0:q===false?p35($,v17,v16,v14,v21,v20,v18,v23,G(v23,v8),false):q):q===false?4:q):q):q);
const v28=((q=S(B(v11,2),v8))===true?0:q===false?((q=((q=M(v24,v17))===true?true:L(q,I(v24,v18))))===true?8:q===false?((q=((q=M(v24,v21))===true?((q=M(v24,v16))===true?F($,v24,v17):q===false?((q=F($,v24,v16))===true?true:L(q,F($,v24,v14))):q):q===false?((q=M(v24,v20))===true?F($,v24,v21):q===false?((q=F($,v24,v20))===true?true:L(q,F($,v24,v18))):q):q))===true?((q=S(B(v11,3),v8))===true?0:q===false?p35($,v17,v16,v14,v21,v20,v18,v24,B(v9,2),true):q):q===false?8:q):q):q);
const v29=((q=S(B(v10,2),v6))===true?0:q===false?((q=((q=M(v25,v17))===true?true:L(q,I(v25,v18))))===true?16:q===false?((q=((q=M(v25,v21))===true?((q=M(v25,v16))===true?F($,v25,v17):q===false?((q=F($,v25,v16))===true?true:L(q,F($,v25,v14))):q):q===false?((q=M(v25,v20))===true?F($,v25,v21):q===false?((q=F($,v25,v20))===true?true:L(q,F($,v25,v18))):q):q))===true?((q=S(B(v10,3),v6))===true?0:q===false?p35($,v17,v16,v14,v21,v20,v18,v25,B(v25,v8),false):q):q===false?16:q):q):q);
const v30=((q=((q=F($,v3,v1))===false?false:E(q,F($,v4,v2))))===true?1:q===false?0:q);
return ((q=M(v26,32))===true?((q=M(v27,32))===true?((q=M(v28,32))===true?((q=M(v29,32))===true?B(B(B(B(v30,v26),v27),v28),v29):q===false?B(B(B(B(B(v30,v26),v27),v28),128),H(G(v29,64),256)):q):q===false?((q=M(v29,32))===true?B(B(B(B(B(v30,v26),v27),v29),96),H(G(v28,64),256)):q===false?O([F($,v30,1),v26,v27,v28,v29]):q):q):q===false?((q=((q=M(v28,32))===false?false:E(q,M(v29,32))))===true?B(B(B(B(B(v30,v26),v28),v29),64),H(G(v27,64),256)):q===false?O([F($,v30,1),v26,v27,v28,v29]):q):q):q===false?((q=((q=((q=M(v27,32))===false?false:E(q,M(v28,32))))===false?false:E(q,M(v29,32))))===true?B(B(B(B(B(v30,v27),v28),v29),32),H(G(v26,64),256)):q===false?O([F($,v30,1),v26,v27,v28,v29]):q):q);
}

function entry37(...args) { if(args.length !== 5) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p37($, ...args.map(v => _d($, v))))); }
export { entry37 as evalNode6PO };

function p38($,v0,v1,v2,v3,v4,v5){
C($,132);
let q;
const v6=$c(v4,v0);
const v7=N(v4,v0);
const v8=p21($,v3,v5);
const v9=((q=I(v6,0n))===true?p22($,v2,v5,G(v4,1n),((q=I(v6,1n))===true?G(v4,2n):q===false?(-1n):q),2n):q===false?0n:q);
const v10=((q=I(v7,0n))===true?p22($,v2,v5,G(v4,v0),((q=I(v7,1n))===true?G(G(v4,v0),v0):q===false?(-1n):q),4n):q===false?0n:q);
const v11=((q=M(B(v6,1n),v0))===true?p22($,v2,v5,B(v4,1n),((q=M(B(v6,2n),v0))===true?B(v4,2n):q===false?(-1n):q),8n):q===false?0n:q);
const v12=((q=M(B(v7,1n),v1))===true?p22($,v2,v5,B(v4,v0),((q=M(B(v7,2n),v1))===true?B(B(v4,v0),v0):q===false?(-1n):q),16n):q===false?0n:q);
return ((q=((q=((q=((q=_v(v9,"int"))===false?false:E(q,_v(v10,"int"))))===false?false:E(q,_v(v11,"int"))))===false?false:E(q,_v(v12,"int"))))===true?B(B(B(B(((q=v8)===true?1n:q===false?0n:q),v9),v10),v11),v12):q===false?O([v8,v9,v10,v11,v12]):q);
}

function p39($,v0,v1,v2,v3,v4,v5,v6){
C($,30);
let q,w;
const v7=p46($,v2,v3,v4,v5);
return ((q=((q=((q=M(v7,0n))===true?true:L(q,P(v7,v0))))===true?true:L(q,U($,v1,v7))))===true?null:q===false?D((q=new T(),q.position=D((w=new T(),w.player=v4,w.boxes=p9($,Z($,p6($,v1,v6),O([v7]))),w)),q.pushed=true,q)):q);
}

function p40($,v0,v1,v2,v3,v4,v5,v6,v7){
C($,36);
let q,w;
const v8=p46($,v2,v3,v4,v5);
return ((q=((q=((q=M(v8,0n))===true?true:L(q,P(v8,v0))))===true?true:L(q,U($,v1,v8))))===true?null:q===false?D((q=new T(),q.player=v4,q.boxes=((w=v7)===true?p8($,p6($,v1,v6),v8):w===false?p9($,Z($,p6($,v1,v6),O([v8]))):K(w)),q.pushed=true,q)):q);
}

function p41($,v0,v1,v2,v3,v4){
C($,49);
let q;
const v5=A(v0,"width");
const v6=A(v0,"height");
const v7=p46($,v5,v6,A(A(v1,"pos"),"player"),v3);
const v8=J($,v2,v3);
return ((q=((q=M(v7,0n))===true?true:L(q,P(v7,A(v0,"walls")))))===true?D((q=new T(),q.ok=false,q.pos=A(v1,"pos"),q.pushes=A(v1,"pushes"),q.idx=A(v1,"idx"),q.sorted=A(v1,"sorted"),q.reason=B(B("move ",_y("string",v4))," walks into a wall or a blocked box"),q.at=A(v1,"idx"),q)):q===false?p42($,v0,v1,v7,v3,v8,v4):q);
}

function p42($,v0,v1,v2,v3,v4,v5){
C($,55);
let q,w;
const v6=p10($,A(A(v1,"pos"),"boxes"),v2);
return ((q=M(v6,0n))===true?((q=v4)===true?D((q=new T(),q.ok=false,q.pos=A(v1,"pos"),q.pushes=A(v1,"pushes"),q.idx=A(v1,"idx"),q.sorted=A(v1,"sorted"),q.reason=B(B("move ",_y("string",v5))," is written as a push but moves no box"),q.at=A(v1,"idx"),q)):q===false?D((q=new T(),q.ok=true,q.pos=D((w=new T(),w.player=v2,w.boxes=A(A(v1,"pos"),"boxes"),w)),q.pushes=A(v1,"pushes"),q.idx=B(A(v1,"idx"),1n),q.sorted=A(v1,"sorted"),q.reason="",q.at=0n,q)):K(q)):q===false?p43($,v0,v1,v2,v3,v6,v4,v5):q);
}

function p43($,v0,v1,v2,v3,v4,v5,v6){
C($,77);
let q,w;
const v7=p40($,A(v0,"walls"),A(A(v1,"pos"),"boxes"),A(v0,"width"),A(v0,"height"),v2,v3,v4,A(v1,"sorted"));
return ((q=F($,v7,null))===true?D((q=new T(),q.ok=false,q.pos=A(v1,"pos"),q.pushes=A(v1,"pushes"),q.idx=A(v1,"idx"),q.sorted=A(v1,"sorted"),q.reason=B(B("move ",_y("string",v6))," walks into a wall or a blocked box"),q.at=A(v1,"idx"),q)):q===false?((q=R(v5))===true?D((q=new T(),q.ok=false,q.pos=A(v1,"pos"),q.pushes=A(v1,"pushes"),q.idx=A(v1,"idx"),q.sorted=A(v1,"sorted"),q.reason=B(B("move ",_y("string",v6))," pushes a box but is written as a walk"),q.at=A(v1,"idx"),q)):q===false?D((q=new T(),q.ok=true,q.pos=D((w=new T(),w.player=A(v7,"player"),w.boxes=A(v7,"boxes"),w)),q.pushes=B(A(v1,"pushes"),1n),q.idx=B(A(v1,"idx"),1n),q.sorted=true,q.reason="",q.at=0n,q)):q):q);
}

function p44($,v0,v1,v2){
C($,65);
let q;
const v3=_1(v2,"lower");
const v4=B(A(v1,"idx"),1n);
return ((q=R(U($,["l","u","r","d"],v3)))===true?D((q=new T(),q.ok=false,q.pos=A(v1,"pos"),q.pushes=A(v1,"pushes"),q.idx=A(v1,"idx"),q.sorted=A(v1,"sorted"),q.reason=B(B("move ",_y("string",v4))," is not a LURD letter"),q.at=A(v1,"idx"),q)):q===false?((q=p21($,A(v0,"goals"),A(A(v1,"pos"),"boxes")))===true?D((q=new T(),q.ok=false,q.pos=A(v1,"pos"),q.pushes=A(v1,"pushes"),q.idx=A(v1,"idx"),q.sorted=A(v1,"sorted"),q.reason=B(B("move ",_y("string",v4))," comes after the level is solved"),q.at=A(v1,"idx"),q)):q===false?p41($,v0,v1,v2,v3,v4):q):q);
}

function p45($,v0){
C($,88);
let q;
const v1=_B(v0);
const v4=_J($,v0,0n,(v2,v3)=>((q=I(_B(v3),v2))===true?_B(v3):q===false?v2:q),256);
const v5=(q=new T(),q.walls=[],q.goals=[],q.boxes=[],q.player=(-1n),q.err="",q.badChar="",q);
const v8=_J($,_D($,v1),v5,(v6,v7)=>((q=J($,A(v6,"err"),""))===true?v6:q===false?p15($,v6,P(v7,v0),v7,v4):q),256);
return ((q=F($,v1,0n))===true?(q=new T(),q.ok=false,q.err="empty",q.badChar="",q):q===false?((q=J($,A(v8,"err"),""))===true?D((q=new T(),q.ok=false,q.err=A(v8,"err"),q.badChar=A(v8,"badChar"),q)):q===false?((q=M(A(v8,"player"),0n))===true?(q=new T(),q.ok=false,q.err="no_player",q.badChar="",q):q===false?((q=((q=F($,_B(A(v8,"boxes")),0n))===true?true:L(q,J($,_B(A(v8,"boxes")),_B(A(v8,"goals"))))))===true?(q=new T(),q.ok=false,q.err="box_goal_mismatch",q.badChar="",q):q===false?p20($,v4,v1,v8):q):q):q):q);
}

function entry45(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p45($, ...args.map(v => _d($, v))))); }
export { entry45 as parseLevel };

function p46($,v0,v1,v2,v3){
C($,74);
let q;
const v4=$c(v2,v0);
const v5=((q=S(v2,0n))===true?N(v2,v0):q===false?W(X(Math.floor,"floor",N(V(v2),V(v0)))):q);
const v6=((q=F($,v3,"l"))===true?G(v4,1n):q===false?((q=F($,v3,"r"))===true?B(v4,1n):q===false?v4:q):q);
const v7=((q=((q=F($,v3,"l"))===true?true:L(q,F($,v3,"r"))))===true?v5:q===false?((q=F($,v3,"u"))===true?G(v5,1n):q===false?B(v5,1n):q):q);
return ((q=((q=((q=((q=M(v6,0n))===true?true:L(q,M(v7,0n))))===true?true:L(q,S(v6,v0))))===true?true:L(q,S(v7,v1))))===true?(-1n):q===false?B(H(v7,v0),v6):q);
}

function entry46(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p46($, ...args.map(v => _d($, v))))); }
export { entry46 as neighbor };

function p47($,v0,v1,v2,v3,v4,v5){
C($,101);
let q;
const v6=H(v0,v1);
const v7=_B(v5);
return ((q=R(((q=((q=((q=((q=I(v0,0n))===false?false:E(q,I(v1,0n))))===false?false:E(q,S(_B(v2),v6))))===false?false:E(q,S(v4,0n))))===false?false:E(q,M(v4,v6)))))===true?((q=p21($,v3,v5))===true?1n:q===false?0n:q):q===false?((q=((q=F($,v7,6n))===false?false:E(q,F($,_B(v3),6n))))===true?p28($,v0,v1,v2,v3,v4,P(0n,v5),P(1n,v5),P(2n,v5),P(3n,v5),P(4n,v5),P(5n,v5)):q===false?((q=((q=F($,v7,4n))===false?false:E(q,F($,_B(v3),4n))))===true?p27($,v0,v1,v2,v3,v4,P(0n,v5),P(1n,v5),P(2n,v5),P(3n,v5)):q===false?p38($,v0,v1,v2,v3,v4,v5):q):q):q);
}

function entry47(...args) { if(args.length !== 6) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p47($, ...args.map(v => _d($, v))))); }
export { entry47 as evalNode };

function p48($,v0,v1,v2,v3){
C($,27);
let q,w;
const v4=p10($,A(v1,"boxes"),v2);
return ((q=M(v4,0n))===true?D((q=new T(),q.position=D((w=new T(),w.player=v2,w.boxes=A(v1,"boxes"),w)),q.pushed=false,q)):q===false?p39($,A(v0,"walls"),A(v1,"boxes"),A(v0,"width"),A(v0,"height"),v2,v3,v4):q);
}

function p49($,v0,v1,v2){
C($,24);
let q;
const v3=p46($,A(v0,"width"),A(v0,"height"),A(v1,"player"),v2);
return ((q=((q=M(v3,0n))===true?true:L(q,P(v3,A(v0,"walls")))))===true?null:q===false?p48($,v0,v1,v3,v2):q);
}

function entry49(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p49($, ...args.map(v => _d($, v))))); }
export { entry49 as step };

function p50($,v0,v1){
C($,6);
return p21($,A(v0,"goals"),A(v1,"boxes"));
}

function entry50(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p50($, ...args.map(v => _d($, v))))); }
export { entry50 as isSolved };

function p51($,v0,v1){
C($,6);
let q;
return ((q=v1)===true?_1(v0,"upper"):q===false?v0:K(q));
}

function entry51(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p51($, ...args.map(v => _d($, v))))); }
export { entry51 as letter };

function p52($,v0){
C($,6);
return _B(_4($,v0,"[^A-Z]",""));
}

function entry52(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p52($, ...args.map(v => _d($, v))))); }
export { entry52 as countPushes };

function p53($,v0,v1,v2,v3,v4,v5){
C($,23);
let q;
const v6=D((q=new T(),q.ok=true,q.pos=v1,q.pushes=v2,q.idx=v3,q.sorted=v4,q.reason="",q.at=0n,q));
return _J($,_3($,v5,""),v6,(v7,v8)=>((q=R(A(v7,"ok")))===true?v7:q===false?p44($,v0,v7,v8):q),2048);
}

function entry53(...args) { if(args.length !== 6) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p53($, ...args.map(v => _d($, v))))); }
export { entry53 as replayChunk };

function p54($,v0,v1){
C($,40);
let q;
const v2=p53($,v0,A(v0,"start"),0n,0n,false,v1);
return ((q=R(A(v2,"ok")))===true?D((q=new T(),q.ok=false,q.reason=A(v2,"reason"),q.at=A(v2,"at"),q)):q===false?((q=R(p21($,A(v0,"goals"),A(A(v2,"pos"),"boxes"))))===true?D((q=new T(),q.ok=false,q.reason="the moves do not solve the level",q.at=_B(v1),q)):q===false?D((q=new T(),q.ok=true,q.moves=_B(v1),q.pushes=A(v2,"pushes"),q.position=A(v2,"pos"),q)):q):q);
}

function entry54(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p54($, ...args.map(v => _d($, v))))); }
export { entry54 as replay };

function p55($,v0){
C($,6);
return B(B("sokoban/",v0),"/scores");
}

function entry55(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p55($, ...args.map(v => _d($, v))))); }
export { entry55 as scoresPath };

function p56($,v0,v1){
C($,8);
return B(B(B("sokoban/",v0),"/scores/"),v1);
}

function entry56(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p56($, ...args.map(v => _d($, v))))); }
export { entry56 as scorePath };

function p57($,v0,v1,v2,v3,v4){
C($,24);
return B(B(B(B(B(B(B(B(B(B("sokoban/",v0),"/"),v1),"/"),v2),"-"),p5($,v3)),"-"),p5($,v4)),".txt");
}

function entry57(...args) { if(args.length !== 5) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p57($, ...args.map(v => _d($, v))))); }
export { entry57 as objectPath };

function p58($,v0,v1,v2,v3,v4,v5){
C($,29);
let q,w,u;
const v6=p57($,v0,v1,v2,v3,v4);
return D((q=new T(),q.score=D((w=new T(),w.path=p56($,v1,v0),w.data=D((u=new T(),u.uid=v0,u.level=v1,u.moves=v3,u.pushes=v4,u.solve=v2,u.object=v6,u)),w)),q.upload=D((w=new T(),w.path=v6,w.text=v5,w.contentType="text/plain",w.customMetadata=D((u=new T(),u.level=v1,u.moves=p5($,v3),u.pushes=p5($,v4),u)),w)),q));
}

function entry58(...args) { if(args.length !== 6) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p58($, ...args.map(v => _d($, v))))); }
export { entry58 as buildSolveWrites };

function p59($,v0,v1,v2,v3){
C($,10);
return p58($,v0,v1,v2,_B(v3),p52($,v3),v3);
}

function entry59(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p59($, ...args.map(v => _d($, v))))); }
export { entry59 as solveWrites };

function p60($,v0,v1){
C($,23);
let q,w;
return ((q=F($,v0,null))===true?true:q===false?((q=M(A(v1,"moves"),A(v0,"moves")))===true?true:L(q,((w=F($,A(v1,"moves"),A(v0,"moves")))===false?false:E(w,M(A(v1,"pushes"),A(v0,"pushes")))))):q);
}

function entry60(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p60($, ...args.map(v => _d($, v))))); }
export { entry60 as improves };

function p61($,v0,v1,v2,v3,v4,v5){
C($,45);
let q;
const v6=((q=M(v0,v3))===true?(-1n):q===false?((q=I(v0,v3))===true?1n:q===false?0n:q):q);
const v7=((q=M(v1,v4))===true?(-1n):q===false?((q=I(v1,v4))===true?1n:q===false?0n:q):q);
const v8=((q=M(v2,v5))===true?(-1n):q===false?((q=I(v2,v5))===true?1n:q===false?0n:q):q);
return ((q=J($,v6,0n))===true?v6:q===false?((q=J($,v7,0n))===true?v7:q===false?v8:q):q);
}

function entry61(...args) { if(args.length !== 6) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p61($, ...args.map(v => _d($, v))))); }
export { entry61 as compareRankKey };

function p62($,v0,v1,v2){
C($,102);
let q,w;
const v3=p57($,A(v0,"uid"),A(v0,"level"),A(v0,"solve"),A(v0,"moves"),A(v0,"pushes"));
const v4=((q=J($,v2,null))===false?false:E(q,((w=((w=J($,_U(v2,"level",null),A(v0,"level")))===true?true:L(w,J($,_U(v2,"moves",null),p5($,A(v0,"moves"))))))===true?true:L(w,J($,_U(v2,"pushes",null),p5($,A(v0,"pushes")))))));
return ((q=R(A(v1,"ok")))===true?D((q=new T(),q.ok=false,q.reason=A(v1,"reason"),q)):q===false?((q=J($,A(v1,"moves"),A(v0,"moves")))===true?D((q=new T(),q.ok=false,q.reason=B(B(B("claims ",p5($,A(v0,"moves")))," moves, the list has "),p5($,A(v1,"moves"))),q)):q===false?((q=J($,A(v1,"pushes"),A(v0,"pushes")))===true?D((q=new T(),q.ok=false,q.reason=B(B(B("claims ",p5($,A(v0,"pushes")))," pushes, the list has "),p5($,A(v1,"pushes"))),q)):q===false?((q=J($,A(v0,"object"),v3))===true?(q=new T(),q.ok=false,q.reason="names an object that is not its own",q):q===false?((q=v4)===true?(q=new T(),q.ok=false,q.reason="object metadata does not match the claim",q):q===false?(q=new T(),q.ok=true,q):q):q):q):q):q);
}

function entry62(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p62($, ...args.map(v => _d($, v))))); }
export { entry62 as verifyReplayResult };

function p63($,v0,v1,v2,v3){
C($,26);
let q;
return ((q=F($,v0,null))===true?D((q=new T(),q.ok=false,q.reason=B(B("level ",A(v1,"level"))," does not exist"),q)):q===false?((q=F($,v2,null))===true?(q=new T(),q.ok=false,q.reason="no move list",q):q===false?p62($,v1,p54($,v0,v2),v3):q):q);
}

function entry63(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000); return _e($, _c(p63($, ...args.map(v => _d($, v))))); }
export { entry63 as verifyEntry };
