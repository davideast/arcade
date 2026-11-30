// GENERATED from games/reversi/policies/reversi-result.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fEq as F,fGt as I,fLt as M,fMem as A,fNe as J,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0){
C($,52);
let q,w;
const v1=A(v0,"counts");
return ((q=F($,A(v0,"status"),"playing"))===true?((q=F($,A(v0,"winner"),""))===false?false:E(q,M(B(A(v1,"d"),A(v1,"l")),64n))):q===false?((q=F($,A(v0,"status"),"draw"))===true?((q=F($,A(v0,"winner"),""))===false?false:E(q,F($,A(v1,"d"),A(v1,"l")))):q===false?((q=J($,A(v1,"d"),A(v1,"l")))===false?false:E(q,F($,A(v0,"winner"),((w=I(A(v1,"d"),A(v1,"l")))===true?"host":w===false?"guest":w)))):q):q);
}

function entry0(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as reversiResult };
