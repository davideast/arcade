// GENERATED from games/battleship/policies/battleship-fleet-valid.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fEq as F,fGe as S,fIn as U,fIx as P,fLe as Q,fMl as O,fMod as $c,fMul as H,isOp as _v,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0,v1,v2){
C($,304);
let q,w;
const v3=P(0n,v0);
const v4=P(1n,v0);
const v5=P(2n,v0);
const v6=P(3n,v0);
const v7=P(4n,v0);
const v8=((q=F($,P(0n,v1),"h"))===true?1n:q===false?10n:q);
const v9=((q=F($,P(1n,v1),"h"))===true?1n:q===false?10n:q);
const v10=((q=F($,P(2n,v1),"h"))===true?1n:q===false?10n:q);
const v11=((q=F($,P(3n,v1),"h"))===true?1n:q===false?10n:q);
const v12=((q=F($,P(4n,v1),"h"))===true?1n:q===false?10n:q);
return ((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=((q=_v(v3,"int"))===false?false:E(q,S(v3,0n))))===false?false:E(q,Q(v3,99n))))===false?false:E(q,U($,["h","v"],P(0n,v1)))))===false?false:E(q,((w=F($,P(0n,v1),"h"))===true?Q(B($c(v3,10n),4n),9n):w===false?Q(B(v3,40n),99n):w))))===false?false:E(q,_v(v4,"int"))))===false?false:E(q,S(v4,0n))))===false?false:E(q,Q(v4,99n))))===false?false:E(q,U($,["h","v"],P(1n,v1)))))===false?false:E(q,((w=F($,P(1n,v1),"h"))===true?Q(B($c(v4,10n),3n),9n):w===false?Q(B(v4,30n),99n):w))))===false?false:E(q,_v(v5,"int"))))===false?false:E(q,S(v5,0n))))===false?false:E(q,Q(v5,99n))))===false?false:E(q,U($,["h","v"],P(2n,v1)))))===false?false:E(q,((w=F($,P(2n,v1),"h"))===true?Q(B($c(v5,10n),2n),9n):w===false?Q(B(v5,20n),99n):w))))===false?false:E(q,_v(v6,"int"))))===false?false:E(q,S(v6,0n))))===false?false:E(q,Q(v6,99n))))===false?false:E(q,U($,["h","v"],P(3n,v1)))))===false?false:E(q,((w=F($,P(3n,v1),"h"))===true?Q(B($c(v6,10n),2n),9n):w===false?Q(B(v6,20n),99n):w))))===false?false:E(q,_v(v7,"int"))))===false?false:E(q,S(v7,0n))))===false?false:E(q,Q(v7,99n))))===false?false:E(q,U($,["h","v"],P(4n,v1)))))===false?false:E(q,((w=F($,P(4n,v1),"h"))===true?Q(B($c(v7,10n),1n),9n):w===false?Q(B(v7,10n),99n):w))))===false?false:E(q,F($,v2,O([v3,B(v3,v8),B(v3,H(2n,v8)),B(v3,H(3n,v8)),B(v3,H(4n,v8)),v4,B(v4,v9),B(v4,H(2n,v9)),B(v4,H(3n,v9)),v5,B(v5,v10),B(v5,H(2n,v10)),v6,B(v6,v11),B(v6,H(2n,v11)),v7,B(v7,v12)]))));
}

function entry0(...args) { if(args.length !== 3) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as bsFleetValid };
