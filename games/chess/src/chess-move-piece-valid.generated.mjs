// GENERATED from games/chess/policies/chess-move-piece-valid.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fEq as F,fGe as S,fIn as U,fIx as P,fNe as J,fOr as L,isOp as _v,methodSize as _T,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0,v1,v2,v3,v4){
C($,87);
let q,w,u,z;
return ((q=((q=((q=((q=((q=_v(v0,"string"))===false?false:E(q,S(_T(v0),1n))))===false?false:E(q,F($,P(0n,v0),v2))))===false?false:E(q,((w=F($,v1,""))===true?true:L(w,((u=((u=_v(v1,"string"))===false?false:E(u,S(_T(v1),1n))))===false?false:E(u,J($,P(0n,v1),v2))))))))===false?false:E(q,((w=F($,v1,""))===true?true:L(w,((u=((u=_v(v1,"string"))===false?false:E(u,S(_T(v1),2n))))===false?false:E(u,J($,P(1n,v1),"k"))))))))===false?false:E(q,((w=F($,v4,""))===true?true:L(w,((u=((u=((u=((u=F($,v0,B(v2,"p")))===false?false:E(u,U($,["q","r","b","n"],v4))))===false?false:E(u,_v(v3,"string"))))===false?false:E(u,S(_T(v3),2n))))===false?false:E(u,F($,P(1n,v3),((z=F($,v2,"w"))===true?"8":z===false?"1":z))))))));
}

function entry0(...args) { if(args.length !== 5) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as chessMovePieceValid };
