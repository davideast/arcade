// GENERATED from games/uno/policies/uno-played-create-check.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fEq as F,fIx as P,fMem as A,fMul as H,fOr as L,methodSize as _T,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0,v1,v2,v3){
C($,49);
let q,w;
return ((q=((q=((q=((q=F($,v3,A(v0,"host")))===false?false:E(q,F($,A(v0,"status"),"dealing"))))===false?false:E(q,F($,A(v1,"status"),"playing"))))===false?false:E(q,F($,v2,H(_T(A(v0,"players")),7n)))))===true?true:L(q,((w=((w=((w=F($,A(v1,"lastAction"),"play"))===false?false:E(w,F($,A(v1,"lastCard"),v2))))===false?false:E(w,F($,P(A(v0,"turn"),A(v0,"players")),v3))))===false?false:E(w,F($,A(v1,"moveCount"),B(A(v0,"moveCount"),1n))))));
}

function entry0(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as unoPlayedCreateCheck };
