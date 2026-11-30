// GENERATED from games/yacht/policies/yacht-empty-nonces.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fEq as F,makeRecord as _o,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0){
C($,21);
let q;
return ((q=F($,v0,2n))===true?_o([["0",""],["1",""]]):q===false?((q=F($,v0,3n))===true?_o([["0",""],["1",""],["2",""]]):q===false?_o([["0",""],["1",""],["2",""],["3",""]]):q):q);
}

function entry0(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as yachtEmptyNonces };
