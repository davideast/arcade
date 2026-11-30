// GENERATED from games/yacht/policies/yacht-totals-moved.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fEq as F,fGe as S,fIx as P,fOr as L,methodSize as _T,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0,v1,v2,v3){
C($,74);
let q,w;
return ((q=((q=((q=((q=((q=F($,_T(v1),_T(v0)))===false?false:E(q,F($,P(v2,v1),B(P(v2,v0),v3)))))===false?false:E(q,((w=F($,0n,v2))===true?true:L(w,F($,P(0n,v1),P(0n,v0)))))))===false?false:E(q,((w=F($,1n,v2))===true?true:L(w,F($,P(1n,v1),P(1n,v0)))))))===false?false:E(q,((w=((w=S(2n,_T(v0)))===true?true:L(w,F($,2n,v2))))===true?true:L(w,F($,P(2n,v1),P(2n,v0)))))))===false?false:E(q,((w=((w=S(3n,_T(v0)))===true?true:L(w,F($,3n,v2))))===true?true:L(w,F($,P(3n,v1),P(3n,v0))))));
}

function entry0(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as yachtTotalsMoved };
