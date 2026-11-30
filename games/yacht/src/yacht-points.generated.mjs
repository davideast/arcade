// GENERATED from games/yacht/policies/yacht-points.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fAdd as B,fAn as E,fEq as F,fGe as S,fIn as U,fIx as P,fM as T,fMl as O,fMul as H,fSub as G,listMethod as _6,listToSet as _5,methodSize as _T,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0,v1){
C($,160);
let q;
const v2=(q=new T(),q.ones=1n,q.twos=2n,q.threes=3n,q.fours=4n,q.fives=5n,q.sixes=6n,q);
const v3=B(B(B(B(P(0n,v1),P(1n,v1)),P(2n,v1)),P(3n,v1)),P(4n,v1));
return ((q=U($,v2,v0))===true?H(P(v0,v2),G(5n,_T(_6($,v1,"removeAll",O([P(v0,v2)]))))):q===false?((q=F($,v0,"fullHouse"))===true?((q=((q=F($,_T(_5($,v1)),2n))===false?false:E(q,U($,[2n,3n],G(5n,_T(_6($,v1,"removeAll",O([P(0n,v1)]))))))))===true?v3:q===false?0n:q):q===false?((q=F($,v0,"fourKind"))===true?((q=S(G(5n,_T(_6($,v1,"removeAll",O([P(0n,v1)])))),4n))===true?H(4n,P(0n,v1)):q===false?((q=S(G(5n,_T(_6($,v1,"removeAll",O([P(1n,v1)])))),4n))===true?H(4n,P(1n,v1)):q===false?0n:q):q):q===false?((q=F($,v0,"littleStraight"))===true?((q=F($,_5($,v1),_5($,[1n,2n,3n,4n,5n])))===true?30n:q===false?0n:q):q===false?((q=F($,v0,"bigStraight"))===true?((q=F($,_5($,v1),_5($,[2n,3n,4n,5n,6n])))===true?30n:q===false?0n:q):q===false?((q=F($,v0,"choice"))===true?v3:q===false?((q=((q=F($,v0,"yacht"))===false?false:E(q,F($,_T(_5($,v1)),1n))))===true?50n:q===false?0n:q):q):q):q):q):q):q);
}

function entry0(...args) { if(args.length !== 2) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as yachtPoints };
