// GENERATED from games/uno/policies/uno.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{append as _K,conv as _y,createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fCf as V,fCi as W,fEq as F,fExp as Y,fGe as S,fGt as I,fIn as U,fIx as P,fLe as Q,fLt as M,fM as T,fM1 as X,fMem as A,fMkSp as $h,fMl as O,fMnan as $d,fMod as $c,fMul as H,fNb as K,fNe as J,fNg as $b,fNt as R,fOr as L,fRec as D,fRegSp as $i,fSub as G,fail as _N,fold as _J,range as _D,read as _c,replaceAt as _C,size as _B,slice as _t,tick as C,traverse as _I} from "@games/turn-net/policy-runtime";

function _S0(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,t,u,v,w,x,y,z,A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,W,X,Y,Z,_0,_1,_2,_3,_4,_5,_6,_7,_8,_9,_10){this["card-r0"]=a;this["card-r1"]=b;this["card-r2"]=c;this["card-r3"]=d;this["card-r4"]=e;this["card-r5"]=f;this["card-r6"]=g;this["card-r7"]=h;this["card-r8"]=i;this["card-r9"]=j;this["card-rs"]=k;this["card-rr"]=l;this["card-rd"]=m;this["wild4-r"]=n;this["wild-r"]=o;this["card-o0"]=p;this["card-o1"]=q;this["card-o2"]=r;this["card-o3"]=s;this["card-o4"]=t;this["card-o5"]=u;this["card-o6"]=v;this["card-o7"]=w;this["card-o8"]=x;this["card-o9"]=y;this["card-os"]=z;this["card-or"]=A;this["card-od"]=B;this["wild4-o"]=C;this["wild-o"]=D;this["card-p0"]=E;this["card-p1"]=F;this["card-p2"]=G;this["card-p3"]=H;this["card-p4"]=I;this["card-p5"]=J;this["card-p6"]=K;this["card-p7"]=L;this["card-p8"]=M;this["card-p9"]=N;this["card-ps"]=O;this["card-pr"]=P;this["card-pd"]=Q;this["wild4-p"]=R;this["wild-p"]=S;this["card-g0"]=T;this["card-g1"]=U;this["card-g2"]=V;this["card-g3"]=W;this["card-g4"]=X;this["card-g5"]=Y;this["card-g6"]=Z;this["card-g7"]=_0;this["card-g8"]=_1;this["card-g9"]=_2;this["card-gs"]=_3;this["card-gr"]=_4;this["card-gd"]=_5;this["wild4-g"]=_6;this["wild-g"]=_7;this["card-back"]=_8;this["card-xw"]=_9;this["card-x+"]=_10}
function _E0(s,v,d){const n=d+1;return{"card-r0":Y(s,v["card-r0"],n),"card-r1":Y(s,v["card-r1"],n),"card-r2":Y(s,v["card-r2"],n),"card-r3":Y(s,v["card-r3"],n),"card-r4":Y(s,v["card-r4"],n),"card-r5":Y(s,v["card-r5"],n),"card-r6":Y(s,v["card-r6"],n),"card-r7":Y(s,v["card-r7"],n),"card-r8":Y(s,v["card-r8"],n),"card-r9":Y(s,v["card-r9"],n),"card-rs":Y(s,v["card-rs"],n),"card-rr":Y(s,v["card-rr"],n),"card-rd":Y(s,v["card-rd"],n),"wild4-r":Y(s,v["wild4-r"],n),"wild-r":Y(s,v["wild-r"],n),"card-o0":Y(s,v["card-o0"],n),"card-o1":Y(s,v["card-o1"],n),"card-o2":Y(s,v["card-o2"],n),"card-o3":Y(s,v["card-o3"],n),"card-o4":Y(s,v["card-o4"],n),"card-o5":Y(s,v["card-o5"],n),"card-o6":Y(s,v["card-o6"],n),"card-o7":Y(s,v["card-o7"],n),"card-o8":Y(s,v["card-o8"],n),"card-o9":Y(s,v["card-o9"],n),"card-os":Y(s,v["card-os"],n),"card-or":Y(s,v["card-or"],n),"card-od":Y(s,v["card-od"],n),"wild4-o":Y(s,v["wild4-o"],n),"wild-o":Y(s,v["wild-o"],n),"card-p0":Y(s,v["card-p0"],n),"card-p1":Y(s,v["card-p1"],n),"card-p2":Y(s,v["card-p2"],n),"card-p3":Y(s,v["card-p3"],n),"card-p4":Y(s,v["card-p4"],n),"card-p5":Y(s,v["card-p5"],n),"card-p6":Y(s,v["card-p6"],n),"card-p7":Y(s,v["card-p7"],n),"card-p8":Y(s,v["card-p8"],n),"card-p9":Y(s,v["card-p9"],n),"card-ps":Y(s,v["card-ps"],n),"card-pr":Y(s,v["card-pr"],n),"card-pd":Y(s,v["card-pd"],n),"wild4-p":Y(s,v["wild4-p"],n),"wild-p":Y(s,v["wild-p"],n),"card-g0":Y(s,v["card-g0"],n),"card-g1":Y(s,v["card-g1"],n),"card-g2":Y(s,v["card-g2"],n),"card-g3":Y(s,v["card-g3"],n),"card-g4":Y(s,v["card-g4"],n),"card-g5":Y(s,v["card-g5"],n),"card-g6":Y(s,v["card-g6"],n),"card-g7":Y(s,v["card-g7"],n),"card-g8":Y(s,v["card-g8"],n),"card-g9":Y(s,v["card-g9"],n),"card-gs":Y(s,v["card-gs"],n),"card-gr":Y(s,v["card-gr"],n),"card-gd":Y(s,v["card-gd"],n),"wild4-g":Y(s,v["wild4-g"],n),"wild-g":Y(s,v["wild-g"],n),"card-back":Y(s,v["card-back"],n),"card-xw":Y(s,v["card-xw"],n),"card-x+":Y(s,v["card-x+"],n)}}
_S0.prototype=$h(_E0);
const _sp=$i([_S0]);

function p0($,v0){
C($,8);
let q;
return _y("string",((q=F($,v0,0n))===true?0n:q===false?v0:q));
}

function p1($,v0,v1){
C($,16);
let q;
return ((q=((q=$d(v0))===true?true:L(q,$d(v1))))===true?B(v0,v1):q===false?((q=Q(v0,v1))===true?v0:q===false?v1:q):q);
}

function p2($,v0,v1){
C($,10);
let q;
return ((q=((q=$d(v0))===false?false:E(q,$d(v1))))===true?true:L(q,F($,v0,v1)));
}

function p3($,v0,v1){
C($,26);
let q;
const v2=_B(v0);
return ((q=J($,v2,_B(v1)))===true?false:q===false?((q=Q(v2,256n))===true?_I($,"all",_D($,v2),v3=>p2($,P(v3,v0),P(v3,v1)),256):q===false?F($,v0,v1):q):q);
}

function p4($,v0,v1,v2,v3){
C($,13);
const v4=$c(B(v0,H(v1,v2)),v3);
return $c(B(v4,v3),v3);
}

function p5($,v0,v1){
C($,12);
return O([H(v0,16n),B(16n,H(v1,24n)),16n,24n]);
}

function p6($,v0){
C($,28);
const v1=["1","2","3","4","5","6","7","8","9","s","r","d"];
return _K($,O([B(v0,"0")]),_I($,"flatMap",v1,v2=>O([B(v0,v2),B(v0,v2)]),12),25);
}

function p7($,v0,v1,v2){
C($,17);
let q;
return ((q=F($,v1,v2))===true?v0:q===false?_C($,_C($,v0,v1,P(v2,v0)),v2,P(v1,v0)):q);
}

function p8($,v0,v1,v2){
C($,17);
const v3=G(107n,v1);
const v4=W(X(Math.floor,"floor",H(V(v2),V(B(v3,1n)))));
return p7($,v0,v3,v4);
}

function p9($,v0,v1,v2){
C($,9);
let q,w;
return D((q=new T(),q.type="set",q.path=B(v0,p0($,v1)),q.data=D((w=new T(),w.card=v2,w)),q));
}

function p10($,v0,v1,v2){
C($,9);
let q,w;
return D((q=new T(),q.type="set",q.path=B(v0,p0($,v1)),q.data=D((w=new T(),w.uid=v2,w)),q));
}

function p11($,v0,v1,v2,v3,v4,v5,v6,v7,v8,v9,v10,v11,v12,v13){
C($,16);
let q;
return D((q=new T(),q.host=v0,q.players=v1,q.counts=v2,q.status=v3,q.turn=v4,q.direction=v5,q.color=v6,q.value=v7,q.pending=v8,q.drawIndex=v9,q.lastCard=v10,q.lastAction=v11,q.moveCount=v12,q.winner=v13,q));
}

function p12($,v0,v1,v2,v3){
C($,10);
let q;
return ((q=v2)===true?_K($,v0,O([O([v1,v3])]),14):q===false?v0:K(q));
}

function p13($,v0,v1){
C($,139);
const v2=p12($,[],"host",J($,A(v0,"host"),A(v1,"host")),A(v1,"host"));
const v3=p12($,v2,"players",J($,A(v0,"players"),A(v1,"players")),A(v1,"players"));
const v4=p12($,v3,"counts",R(p3($,A(v0,"counts"),A(v1,"counts"))),A(v1,"counts"));
const v5=p12($,v4,"status",J($,A(v0,"status"),A(v1,"status")),A(v1,"status"));
const v6=p12($,v5,"turn",R(p2($,A(v0,"turn"),A(v1,"turn"))),A(v1,"turn"));
const v7=p12($,v6,"direction",R(p2($,A(v0,"direction"),A(v1,"direction"))),A(v1,"direction"));
const v8=p12($,v7,"color",J($,A(v0,"color"),A(v1,"color")),A(v1,"color"));
const v9=p12($,v8,"value",J($,A(v0,"value"),A(v1,"value")),A(v1,"value"));
const v10=p12($,v9,"pending",R(p2($,A(v0,"pending"),A(v1,"pending"))),A(v1,"pending"));
const v11=p12($,v10,"drawIndex",R(p2($,A(v0,"drawIndex"),A(v1,"drawIndex"))),A(v1,"drawIndex"));
const v12=p12($,v11,"lastCard",R(p2($,A(v0,"lastCard"),A(v1,"lastCard"))),A(v1,"lastCard"));
const v13=p12($,v12,"lastAction",true,A(v1,"lastAction"));
const v14=p12($,v13,"moveCount",true,A(v1,"moveCount"));
return p12($,v14,"winner",J($,A(v0,"winner"),A(v1,"winner")),A(v1,"winner"));
}

function p14($,v0,v1){
C($,32);
let q;
const v3=_I($,"count",v0,v2=>Q(v2,v1),256);
const v4=((q=F($,v3,0n))===true?[]:q===false?_t($,v0,0n,v3):q);
const v5=((q=S(v3,_B(v0)))===true?[]:q===false?_t($,v0,v3,_B(v0)):q);
return _K($,_K($,v4,O([v1]),256),v5,256);
}

function p15($){
C($,6);
return ["r","o","p","g"];
}

function entry15(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p15($, ...args.map(v => _d($, v))))); }
export { entry15 as colors };

function p16($){
C($,6);
let q;
return (q=new T(),q.r="Red",q.o="Orange",q.p="Purple",q.g="Green",q);
}

function entry16(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p16($, ...args.map(v => _d($, v))))); }
export { entry16 as colorNames };

function p17($){
C($,2);
return 108n;
}

function entry17(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p17($, ...args.map(v => _d($, v))))); }
export { entry17 as deckSize };

function p18($){
C($,2);
return 7n;
}

function entry18(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p18($, ...args.map(v => _d($, v))))); }
export { entry18 as handSize };

function p19($){
C($,2);
return 4n;
}

function entry19(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p19($, ...args.map(v => _d($, v))))); }
export { entry19 as maxPlayers };

function p20($){
C($,2);
return "uno";
}

function entry20(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p20($, ...args.map(v => _d($, v))))); }
export { entry20 as collection };

function p21($,v0){
C($,11);
let q;
return ((q=F($,_B(v0),0n))===true?"":q===false?_t($,v0,0n,1n):q);
}

function entry21(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p21($, ...args.map(v => _d($, v))))); }
export { entry21 as colorOf };

function p22($,v0){
C($,12);
let q;
return ((q=Q(_B(v0),1n))===true?"":q===false?_t($,v0,1n,_B(v0)):q);
}

function entry22(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p22($, ...args.map(v => _d($, v))))); }
export { entry22 as valueOf };

function p23($,v0){
C($,5);
return F($,p21($,v0),"x");
}

function entry23(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p23($, ...args.map(v => _d($, v))))); }
export { entry23 as isWild };

function p24($){
C($,17);
const v1=_I($,"flatMap",p15($),v0=>p6($,v0),4);
const v2=["xw","x+","xw","x+","xw","x+","xw","x+"];
return _K($,v1,v2,108);
}

function entry24(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p24($, ...args.map(v => _d($, v))))); }
export { entry24 as fullDeck };

function p25($,v0){
C($,11);
return _J($,_D($,107n),p24($),(v1,v2)=>p8($,v1,v2,P(v2,v0)),107);
}

function entry25(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p25($, ...args.map(v => _d($, v))))); }
export { entry25 as shuffleDeck };

function p26($,v0,v1,v2){
C($,13);
let q;
return ((q=((q=p23($,v0))===true?true:L(q,F($,p21($,v0),v1))))===true?true:L(q,F($,p22($,v0),v2)));
}

function entry26(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p26($, ...args.map(v => _d($, v))))); }
export { entry26 as canPlay };

function p27($,v0,v1){
C($,26);
let q;
return ((q=((q=F($,v0,"xw"))===false?false:E(q,J($,v1,""))))===true?B("wild-",v1):q===false?((q=((q=F($,v0,"x+"))===false?false:E(q,J($,v1,""))))===true?B("wild4-",v1):q===false?B("card-",v0):q):q);
}

function entry27(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p27($, ...args.map(v => _d($, v))))); }
export { entry27 as frameFor };

function p28($){
C($,191);
return D(new _S0(p5($,0n,0n),p5($,1n,0n),p5($,2n,0n),p5($,3n,0n),p5($,4n,0n),p5($,5n,0n),p5($,0n,4n),p5($,1n,4n),p5($,2n,4n),p5($,3n,4n),p5($,5n,4n),p5($,0n,8n),p5($,1n,8n),p5($,3n,8n),p5($,5n,8n),p5($,0n,1n),p5($,1n,1n),p5($,2n,1n),p5($,3n,1n),p5($,4n,1n),p5($,5n,1n),p5($,0n,5n),p5($,1n,5n),p5($,2n,5n),p5($,3n,5n),p5($,5n,5n),p5($,0n,9n),p5($,1n,9n),p5($,3n,9n),p5($,5n,9n),p5($,0n,2n),p5($,1n,2n),p5($,2n,2n),p5($,3n,2n),p5($,4n,2n),p5($,5n,2n),p5($,0n,6n),p5($,1n,6n),p5($,2n,6n),p5($,3n,6n),p5($,5n,6n),p5($,0n,10n),p5($,1n,10n),p5($,3n,10n),p5($,5n,10n),p5($,0n,3n),p5($,1n,3n),p5($,2n,3n),p5($,3n,3n),p5($,4n,3n),p5($,5n,3n),p5($,0n,7n),p5($,1n,7n),p5($,2n,7n),p5($,3n,7n),p5($,5n,7n),p5($,0n,11n),p5($,1n,11n),p5($,3n,11n),p5($,5n,11n),p5($,4n,4n),p5($,4n,6n),p5($,4n,7n)));
}

function entry28(...args) { if(args.length !== 0) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p28($, ...args.map(v => _d($, v))))); }
export { entry28 as cardFrames };

function p29($,v0){
C($,6);
return B(B(p20($),"/"),v0);
}

function entry29(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p29($, ...args.map(v => _d($, v))))); }
export { entry29 as matchPath };

function p30($,v0){
C($,18);
return p11($,v0,O([v0]),[0n],"waiting",0n,1n,"","",0n,0n,(-1n),"create",0n,"");
}

function entry30(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p30($, ...args.map(v => _d($, v))))); }
export { entry30 as createdMatch };

function p31($,v0,v1,v2,v3,v4){
C($,31);
let q,w;
return ((q=((q=((q=J($,v1,"waiting"))===true?true:L(q,U($,v2,v4))))===true?true:L(q,S(_B(v2),4n))))===true?_N("That table is full or already started."):q===false?O([D((q=new T(),q.type="update",q.path=p29($,v0),q.data=D((w=new T(),w.players=_K($,v2,O([v4]),4),w.counts=_K($,v3,[0n],4096),w.lastAction="join",w)),q))]):q);
}

function entry31(...args) { if(args.length !== 5) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p31($, ...args.map(v => _d($, v))))); }
export { entry31 as joinOps };

function p32($,v0,v1){
C($,15);
let q,w;
return ((q=M(v1,2n))===true?_N("Uno needs at least two players."):q===false?O([D((q=new T(),q.type="update",q.path=p29($,v0),q.data=(w=new T(),w.status="dealing",w.lastAction="start",w),q))]):q);
}

function entry32(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p32($, ...args.map(v => _d($, v))))); }
export { entry32 as startOps };

function p33($,v0,v1,v2){
C($,17);
const v3=B(p29($,v0),"/deck/");
return _I($,"map",_D($,_B(v1)),v4=>p9($,v3,B(v2,v4),P(v4,v1)),256);
}

function entry33(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p33($, ...args.map(v => _d($, v))))); }
export { entry33 as deckOpsChunk };

function p34($,v0,v1,v2,v3){
C($,60);
let q,w;
const v4=_B(v2);
const v5=H(v4,7n);
const v6=P(v5,v3);
const v7=p29($,v0);
const v8=B(v7,"/draws/");
const v10=_I($,"map",_D($,v5),v9=>p10($,v8,v9,P($c(v9,v4),v2)),256);
const v11=D((q=new T(),q.type="set",q.path=B(B(v7,"/played/"),p0($,v5)),q.data=D((w=new T(),w.by=v1,w)),q));
const v13=D((q=new T(),q.type="update",q.path=v7,q.data=D((w=new T(),w.status="playing",w.counts=_I($,"map",v2,v12=>7n,256),w.turn=0n,w.direction=1n,w.color=p21($,v6),w.value=p22($,v6),w.pending=0n,w.drawIndex=B(v5,1n),w.lastCard=v5,w.lastAction="deal",w)),q));
return _K($,v10,O([v11,v13]),258);
}

function entry34(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p34($, ...args.map(v => _d($, v))))); }
export { entry34 as dealOps };

function p35($,v0,v1,v2,v3){
C($,117);
let q,w;
const v4=((q=F($,A(v0,"turn"),0n))===true?0n:q===false?W(A(v0,"turn")):q);
const v5=p22($,v2);
const v6=_B(A(v0,"players"));
const v7=((q=F($,A(v0,"direction"),0n))===true?0n:q===false?A(v0,"direction"):q);
const v8=((q=F($,v5,"r"))===true?$b(v7):q===false?A(v0,"direction"):q);
const v9=((q=((q=F($,v5,"s"))===true?true:L(q,((w=F($,v5,"r"))===false?false:E(w,F($,v6,2n))))))===true?2n:q===false?1n:q);
const v10=G(P(v4,A(v0,"counts")),1n);
const v11=_C($,A(v0,"counts"),v4,v10);
const v12=F($,v10,0n);
const v13=((q=v12)===true?A(v0,"turn"):q===false?p4($,v4,v8,v9,v6):q);
const v14=((q=p23($,v2))===true?v3:q===false?p21($,v2):q);
const v15=((q=F($,v5,"d"))===true?2n:q===false?((q=F($,v5,"+"))===true?4n:q===false?0n:q):q);
const v16=((q=v12)===true?"won":q===false?"playing":q);
const v17=((q=v12)===true?P(v4,A(v0,"players")):q===false?"":q);
return p11($,A(v0,"host"),A(v0,"players"),v11,v16,v13,v8,v14,v5,v15,A(v0,"drawIndex"),v1,"play",B(A(v0,"moveCount"),1n),v17);
}

function p36($,v0,v1,v2,v3){
C($,32);
let q;
return ((q=I(A(v0,"pending"),0n))===true?_N("Draw your penalty cards first."):q===false?((q=R(p26($,v2,A(v0,"color"),A(v0,"value"))))===true?_N("That card does not match."):q===false?((q=((q=p23($,v2))===false?false:E(q,F($,v3,""))))===true?_N("Choose a color for the wild."):q===false?p35($,v0,v1,v2,v3):q):q):q);
}

function entry36(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p36($, ...args.map(v => _d($, v))))); }
export { entry36 as afterPlay };

function p37($,v0,v1,v2,v3,v4){
C($,35);
let q,w,u;
const v5=p36($,v1,v2,v3,v4);
const v6=((q=F($,A(v1,"turn"),0n))===true?0n:q===false?W(A(v1,"turn")):q);
const v7=p29($,v0);
return D((q=new T(),q.setOp=D((w=new T(),w.type="set",w.path=B(B(v7,"/played/"),p0($,v2)),w.data=D((u=new T(),u.by=P(v6,A(v1,"players")),u)),w)),q.updatePath=v7,q.updateEntries=p13($,v1,v5),q));
}

function entry37(...args) { if(args.length !== 5) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p37($, ...args.map(v => _d($, v))))); }
export { entry37 as playOpsPlan };

function p38($,v0){
C($,83);
let q;
const v1=((q=I(A(v0,"pending"),0n))===true?A(v0,"pending"):q===false?1n:q);
const v2=p1($,v1,G(108n,A(v0,"drawIndex")));
const v3=((q=F($,A(v0,"turn"),0n))===true?0n:q===false?W(A(v0,"turn")):q);
const v4=((q=F($,A(v0,"direction"),0n))===true?0n:q===false?W(A(v0,"direction")):q);
const v5=_C($,A(v0,"counts"),v3,B(P(v3,A(v0,"counts")),v2));
return p11($,A(v0,"host"),A(v0,"players"),v5,A(v0,"status"),p4($,v3,v4,1n,_B(A(v0,"players"))),A(v0,"direction"),A(v0,"color"),A(v0,"value"),0n,B(A(v0,"drawIndex"),v2),A(v0,"lastCard"),((q=I(v2,0n))===true?"draw":q===false?"pass":q),B(A(v0,"moveCount"),1n),A(v0,"winner"));
}

function entry38(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p38($, ...args.map(v => _d($, v))))); }
export { entry38 as afterDraw };

function p39($,v0,v1){
C($,49);
let q;
const v2=p38($,v1);
const v3=((q=F($,A(v1,"turn"),0n))===true?0n:q===false?W(A(v1,"turn")):q);
const v4=P(v3,A(v1,"players"));
const v5=G(A(v2,"drawIndex"),A(v1,"drawIndex"));
const v6=((q=I(v5,0n))===true?W(v5):q===false?0n:q);
const v7=p29($,v0);
const v8=B(v7,"/draws/");
const v10=_I($,"map",_D($,v6),v9=>p10($,v8,B(A(v1,"drawIndex"),v9),v4),256);
return D((q=new T(),q.setOps=v10,q.updatePath=v7,q.updateEntries=p13($,v1,v2),q));
}

function entry39(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p39($, ...args.map(v => _d($, v))))); }
export { entry39 as drawOpsPlan };

function p40($,v0,v1,v2){
C($,25);
let q;
const v5=_I($,"map",_I($,"select",v0,v4=>((q=F($,P(1n,v4),v2))===false?false:E(q,R(U($,v1,P(0n,v4))))),256),v3=>P(0n,v3),256);
return _J($,v5,[],(v6,v7)=>p14($,v6,v7),256);
}

function entry40(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(1000000,_sp); return _e($, _c(p40($, ...args.map(v => _d($, v))))); }
export { entry40 as handIndexes };
