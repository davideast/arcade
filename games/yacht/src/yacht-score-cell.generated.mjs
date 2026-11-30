// GENERATED from games/yacht/policies/yacht-score-cell.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAn as E,fEq as F,fIx as P,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0,v1,v2,v3,v4){
C($,16);
let q;
return ((q=F($,P(v3,P(v2,v0)),(-1n)))===false?false:E(q,F($,P(v3,P(v2,v1)),v4)));
}

function entry0(...args) { if(args.length !== 5) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as yachtScoreCell };
