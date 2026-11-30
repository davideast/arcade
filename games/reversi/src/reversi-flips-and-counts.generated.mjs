// GENERATED from games/reversi/policies/reversi-flips-and-counts.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fEq as F,fGt as I,fIx as P,fSub as G,methodSize as _T,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0,v1,v2,v3,v4,v5){
C($,37);
let q;
return ((q=((q=((q=((q=I(v1,0n))===false?false:E(q,F($,v0,B(v1,1n)))))===false?false:E(q,F($,_T(v2),2n))))===false?false:E(q,F($,P(v4,v2),B(P(v4,v3),v0)))))===false?false:E(q,F($,P(v5,v2),G(B(P(v5,v3),1n),v0))));
}

function entry0(...args) { if(args.length !== 6) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as reversiFlipsAndCounts };
