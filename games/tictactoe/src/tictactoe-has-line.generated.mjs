// GENERATED from games/tictactoe/policies/tictactoe-has-line.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAn as E,fEq as F,fIx as P,fOr as L,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0,v1){
C($,144);
let q,w;
return ((q=((q=((q=((q=((q=((q=((q=((q=((q=F($,P("c0r0",v0),v1))===false?false:E(q,F($,P("c1r0",v0),v1))))===false?false:E(q,F($,P("c2r0",v0),v1))))===true?true:L(q,((w=((w=F($,P("c0r1",v0),v1))===false?false:E(w,F($,P("c1r1",v0),v1))))===false?false:E(w,F($,P("c2r1",v0),v1))))))===true?true:L(q,((w=((w=F($,P("c0r2",v0),v1))===false?false:E(w,F($,P("c1r2",v0),v1))))===false?false:E(w,F($,P("c2r2",v0),v1))))))===true?true:L(q,((w=((w=F($,P("c0r0",v0),v1))===false?false:E(w,F($,P("c0r1",v0),v1))))===false?false:E(w,F($,P("c0r2",v0),v1))))))===true?true:L(q,((w=((w=F($,P("c1r0",v0),v1))===false?false:E(w,F($,P("c1r1",v0),v1))))===false?false:E(w,F($,P("c1r2",v0),v1))))))===true?true:L(q,((w=((w=F($,P("c2r0",v0),v1))===false?false:E(w,F($,P("c2r1",v0),v1))))===false?false:E(w,F($,P("c2r2",v0),v1))))))===true?true:L(q,((w=((w=F($,P("c0r0",v0),v1))===false?false:E(w,F($,P("c1r1",v0),v1))))===false?false:E(w,F($,P("c2r2",v0),v1))))))===true?true:L(q,((w=((w=F($,P("c2r0",v0),v1))===false?false:E(w,F($,P("c1r1",v0),v1))))===false?false:E(w,F($,P("c0r2",v0),v1)))));
}

function entry0(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as ticTacToeHasLine };
