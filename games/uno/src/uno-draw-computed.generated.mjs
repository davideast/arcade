// GENERATED from games/uno/policies/uno-draw-computed.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fEq as F,fGe as S,fGt as I,fIx as P,fLe as Q,fMem as A,fMod as $c,fMul as H,fOr as L,fSub as G,methodSize as _T,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0,v1){
C($,137);
let q,w;
const v2=((q=I(A(v0,"pending"),0n))===true?A(v0,"pending"):q===false?1n:q);
const v3=((q=Q(B(A(v0,"drawIndex"),v2),108n))===true?v2:q===false?G(108n,A(v0,"drawIndex")):q);
const v4=A(v0,"counts");
const v5=A(v1,"counts");
const v6=A(v0,"turn");
const v7=_T(A(v0,"players"));
return ((q=((q=((q=((q=((q=((q=((q=((q=F($,A(v1,"lastAction"),((q=I(v3,0n))===true?"draw":q===false?"pass":q)))===false?false:E(q,F($,A(v1,"drawIndex"),B(A(v0,"drawIndex"),v3)))))===false?false:E(q,F($,_T(v5),_T(v4)))))===false?false:E(q,F($,P(v6,v5),B(P(v6,v4),v3)))))===false?false:E(q,((w=F($,0n,v6))===true?true:L(w,F($,P(0n,v5),P(0n,v4)))))))===false?false:E(q,((w=F($,1n,v6))===true?true:L(w,F($,P(1n,v5),P(1n,v4)))))))===false?false:E(q,((w=((w=S(2n,_T(v4)))===true?true:L(w,F($,2n,v6))))===true?true:L(w,F($,P(2n,v5),P(2n,v4)))))))===false?false:E(q,((w=((w=S(3n,_T(v4)))===true?true:L(w,F($,3n,v6))))===true?true:L(w,F($,P(3n,v5),P(3n,v4)))))))===false?false:E(q,F($,A(v1,"turn"),$c(B($c(B(v6,H(A(v0,"direction"),1n)),v7),v7),v7))));
}

function entry0(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as unoDrawComputed };
