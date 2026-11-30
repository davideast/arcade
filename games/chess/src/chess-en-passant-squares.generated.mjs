// GENERATED from games/chess/policies/chess-en-passant-squares.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fEq as F,fGe as S,fIx as P,fMl as O,isOp as _v,methodSize as _T,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0,v1,v2,v3,v4,v5){
C($,37);
let q;
return ((q=((q=((q=((q=((q=((q=F($,v0,B(v1,"p")))===false?false:E(q,F($,v3,v5))))===false?false:E(q,_v(v3,"string"))))===false?false:E(q,S(_T(v3),1n))))===false?false:E(q,_v(v2,"string"))))===false?false:E(q,S(_T(v2),2n))))===false?false:E(q,F($,v4,O([B(P(0n,v3),P(1n,v2))]))));
}

function entry0(...args) { if(args.length !== 6) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as chessEnPassantSquares };
