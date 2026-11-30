// GENERATED from games/reversi/policies/reversi-placement-check.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAn as E,fEq as F,fIx as P,methodSize as _T,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0,v1,v2,v3,v4,v5){
C($,21);
let q;
return ((q=((q=((q=F($,_T(v4),8n))===false?false:E(q,F($,P(v2,v0),""))))===false?false:E(q,F($,P(v2,v1),v3))))===false?false:E(q,F($,v5,v0)));
}

function entry0(...args) { if(args.length !== 6) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as reversiPlacementCheck };
