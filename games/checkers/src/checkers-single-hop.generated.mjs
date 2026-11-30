// GENERATED from games/checkers/policies/checkers-single-hop.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fEq as F,fExp as Y,fIn as U,fIx as P,fMkSp as $h,fMul as H,fRegSp as $i,fSub as G,methodSize as _T,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function _S0(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,t,u,v,w,x,y,z,A,B,C,D,E,F){this.b8=a;this.d8=b;this.f8=c;this.h8=d;this.a7=e;this.c7=f;this.e7=g;this.g7=h;this.b6=i;this.d6=j;this.f6=k;this.h6=l;this.a5=m;this.c5=n;this.e5=o;this.g5=p;this.b4=q;this.d4=r;this.f4=s;this.h4=t;this.a3=u;this.c3=v;this.e3=w;this.g3=x;this.b2=y;this.d2=z;this.f2=A;this.h2=B;this.a1=C;this.c1=D;this.e1=E;this.g1=F}
function _E0(s,v,d){const n=d+1;return{b8:Y(s,v.b8,n),d8:Y(s,v.d8,n),f8:Y(s,v.f8,n),h8:Y(s,v.h8,n),a7:Y(s,v.a7,n),c7:Y(s,v.c7,n),e7:Y(s,v.e7,n),g7:Y(s,v.g7,n),b6:Y(s,v.b6,n),d6:Y(s,v.d6,n),f6:Y(s,v.f6,n),h6:Y(s,v.h6,n),a5:Y(s,v.a5,n),c5:Y(s,v.c5,n),e5:Y(s,v.e5,n),g5:Y(s,v.g5,n),b4:Y(s,v.b4,n),d4:Y(s,v.d4,n),f4:Y(s,v.f4,n),h4:Y(s,v.h4,n),a3:Y(s,v.a3,n),c3:Y(s,v.c3,n),e3:Y(s,v.e3,n),g3:Y(s,v.g3,n),b2:Y(s,v.b2,n),d2:Y(s,v.d2,n),f2:Y(s,v.f2,n),h2:Y(s,v.h2,n),a1:Y(s,v.a1,n),c1:Y(s,v.c1,n),e1:Y(s,v.e1,n),g1:Y(s,v.g1,n)}}
_S0.prototype=$h(_E0);
const _sp=$i([_S0]);

function p0($,v0,v1,v2){
C($,100);
let q,w;
const v3=new _S0(82n,84n,86n,88n,71n,73n,75n,77n,62n,64n,66n,68n,51n,53n,55n,57n,42n,44n,46n,48n,31n,33n,35n,37n,22n,24n,26n,28n,11n,13n,15n,17n);
return ((q=((q=U($,v3,v0))===false?false:E(q,U($,v3,v1))))===false?false:E(q,((w=F($,_T(v2),0n))===true?U($,[(-11n),(-9n),9n,11n],G(P(v1,v3),P(v0,v3))):w===false?((w=((w=((w=U($,[(-22n),(-18n),18n,22n],G(P(v1,v3),P(v0,v3))))===false?false:E(w,F($,_T(v2),1n))))===false?false:E(w,U($,v3,P(0n,v2)))))===false?false:E(w,F($,H(P(P(0n,v2),v3),2n),B(P(v0,v3),P(v1,v3))))):w)));
}

function entry0(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(32768,_sp); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as checkersSingleHop };
