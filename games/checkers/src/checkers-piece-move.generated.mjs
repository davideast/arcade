// GENERATED from games/checkers/policies/checkers-piece-move.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAn as E,fEq as F,fIn as U,fIx as P,fOr as L,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0,v1,v2,v3,v4){
C($,66);
let q,w,u,z;
const v5=F($,v4,"host");
const v6=P(v2,v0);
return ((q=((q=((q=U($,((q=v5)===true?["d","D"]:q===false?["l","L"]:q),v6))===false?false:E(q,F($,P(v3,v0),""))))===false?false:E(q,F($,P(v2,v1),""))))===false?false:E(q,((w=F($,P(v3,v1),v6))===true?true:L(w,((u=((u=F($,v6,((u=v5)===true?"d":u===false?"l":u)))===false?false:E(u,F($,P(v3,v1),((z=v5)===true?"D":z===false?"L":z)))))===false?false:E(u,U($,((z=v5)===true?["b8","d8","f8","h8"]:z===false?["a1","c1","e1","g1"]:z),v3)))))));
}

function entry0(...args) { if(args.length !== 5) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as checkersPieceMove };
