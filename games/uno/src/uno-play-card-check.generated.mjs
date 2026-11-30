// GENERATED from games/uno/policies/uno-play-card-check.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fEq as F,fGe as S,fIx as P,fMem as A,fMod as $c,fMul as H,fNg as $b,fOr as L,isOp as _v,methodSize as _T,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0,v1,v2,v3){
C($,140);
let q,w;
const v4=((q=_v(v0,"string"))===false?false:E(q,S(_T(v0),2n)));
const v5=((q=v4)===true?P(0n,v0):q===false?"":q);
const v6=((q=v4)===true?P(1n,v0):q===false?"":q);
const v7=F($,v5,"x");
const v8=_T(A(v1,"players"));
const v9=F($,P(A(v1,"turn"),A(v2,"counts")),0n);
const v10=((q=((q=F($,v6,"s"))===true?true:L(q,((w=F($,v6,"r"))===false?false:E(w,F($,v8,2n))))))===true?2n:q===false?1n:q);
const v11=$c(B($c(B(A(v1,"turn"),H(A(v2,"direction"),v10)),v8),v8),v8);
return ((q=((q=((q=((q=((q=((q=((q=((q=v4)===false?false:E(q,((w=((w=v7)===true?true:L(w,F($,v5,A(v1,"color")))))===true?true:L(w,F($,v6,A(v1,"value")))))))===false?false:E(q,F($,A(v2,"color"),((w=v7)===true?A(v2,"color"):w===false?v5:w)))))===false?false:E(q,F($,A(v2,"value"),v6))))===false?false:E(q,F($,A(v2,"direction"),((w=F($,v6,"r"))===true?$b(A(v1,"direction")):w===false?A(v1,"direction"):w)))))===false?false:E(q,F($,A(v2,"turn"),((w=v9)===true?A(v1,"turn"):w===false?v11:w)))))===false?false:E(q,F($,A(v2,"pending"),((w=F($,v6,"d"))===true?2n:w===false?((w=F($,v6,"+"))===true?4n:w===false?0n:w):w)))))===false?false:E(q,F($,A(v2,"status"),((w=v9)===true?"won":w===false?"playing":w)))))===false?false:E(q,F($,A(v2,"winner"),((w=v9)===true?v3:w===false?"":w))));
}

function entry0(...args) { if(args.length !== 4) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as unoPlayCardCheck };
