// GENERATED from games/uno/policies/uno-deal-top-matches.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAn as E,fEq as F,fGe as S,fIx as P,isOp as _v,methodSize as _T,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0,v1,v2){
C($,29);
let q;
const v3=((q=_v(v0,"string"))===false?false:E(q,S(_T(v0),2n)));
const v4=((q=v3)===true?P(0n,v0):q===false?"":q);
const v5=((q=v3)===true?P(1n,v0):q===false?"":q);
return ((q=((q=v3)===false?false:E(q,F($,v1,v4))))===false?false:E(q,F($,v2,v5)));
}

function entry0(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as unoDealTopMatches };
