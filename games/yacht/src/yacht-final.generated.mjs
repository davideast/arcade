// GENERATED from games/yacht/policies/yacht-final.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAn as E,fEq as F,fGe as S,fGt as I,fIx as P,fLe as Q,fLt as M,fOr as L,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0,v1,v2,v3){
C($,146);
let q,w;
const v4=((q=((q=((q=((q=I(1n,v1))===false?false:E(q,M(1n,v2))))===false?false:E(q,F($,P(1n,v0),P(v1,v0)))))===true?true:L(q,((w=((w=I(2n,v1))===false?false:E(w,M(2n,v2))))===false?false:E(w,F($,P(2n,v0),P(v1,v0)))))))===true?true:L(q,((w=((w=I(3n,v1))===false?false:E(w,M(3n,v2))))===false?false:E(w,F($,P(3n,v0),P(v1,v0))))));
return ((q=((q=((q=((q=((q=((q=((q=((q=S(v1,0n))===false?false:E(q,M(v1,v2))))===false?false:E(q,((w=S(0n,v1))===true?true:L(w,M(P(0n,v0),P(v1,v0)))))))===false?false:E(q,((w=S(1n,v1))===true?true:L(w,M(P(1n,v0),P(v1,v0)))))))===false?false:E(q,((w=S(2n,v1))===true?true:L(w,M(P(2n,v0),P(v1,v0)))))))===false?false:E(q,((w=((w=Q(1n,v1))===true?true:L(w,S(1n,v2))))===true?true:L(w,Q(P(1n,v0),P(v1,v0)))))))===false?false:E(q,((w=((w=Q(2n,v1))===true?true:L(w,S(2n,v2))))===true?true:L(w,Q(P(2n,v0),P(v1,v0)))))))===false?false:E(q,((w=((w=Q(3n,v1))===true?true:L(w,S(3n,v2))))===true?true:L(w,Q(P(3n,v0),P(v1,v0)))))))===false?false:E(q,F($,v3,((w=v4)===true?"draw":w===false?"won":w))));
}

function entry0(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as yachtFinal };
