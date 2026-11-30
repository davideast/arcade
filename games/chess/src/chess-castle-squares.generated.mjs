// GENERATED from games/chess/policies/chess-castle-squares.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fEq as F,fMl as O,fOr as L,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0,v1,v2,v3,v4){
C($,50);
let q,w,u;
const v5=((q=F($,v1,"w"))===true?"1":q===false?"8":q);
return ((q=((q=F($,v0,B(v1,"k")))===false?false:E(q,F($,v2,B("e",v5)))))===false?false:E(q,((w=((w=F($,v3,B("g",v5)))===false?false:E(w,F($,v4,O([B("f",v5),B("h",v5)])))))===true?true:L(w,((u=F($,v3,B("c",v5)))===false?false:E(u,F($,v4,O([B("a",v5),B("d",v5)]))))))));
}

function entry0(...args) { if(args.length !== 5) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as chessCastleSquares };
