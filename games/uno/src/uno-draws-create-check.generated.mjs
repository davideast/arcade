// GENERATED from games/uno/policies/uno-draws-create-check.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAn as E,fEq as F,fGe as S,fIx as P,fLt as M,fMem as A,fMod as $c,fMul as H,fOr as L,methodSize as _T,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0,v1,v2,v3,v4){
C($,64);
let q,w;
const v5=_T(A(v0,"players"));
return ((q=((q=((q=((q=((q=((q=F($,v3,A(v0,"host")))===false?false:E(q,F($,A(v0,"status"),"dealing"))))===false?false:E(q,F($,A(v1,"status"),"playing"))))===false?false:E(q,S(v2,0n))))===false?false:E(q,M(v2,H(v5,7n)))))===false?false:E(q,F($,v4,P($c(v2,v5),A(v0,"players"))))))===true?true:L(q,((w=((w=((w=((w=F($,A(v1,"lastAction"),"draw"))===false?false:E(w,F($,P(A(v0,"turn"),A(v0,"players")),v3))))===false?false:E(w,F($,v4,v3))))===false?false:E(w,S(v2,A(v0,"drawIndex")))))===false?false:E(w,M(v2,A(v1,"drawIndex"))))));
}

function entry0(...args) { if(args.length !== 5) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as unoDrawsCreateCheck };
