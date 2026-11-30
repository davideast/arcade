// GENERATED from games/yacht/policies/yacht-start-scores.policy by scripts/compile-arcade-policies.mjs. Do not edit.
import{createBudget as _a,data as _d,exportVal as _e,fEq as F,fM as T,read as _c,tick as C} from "@games/turn-net/policy-runtime";

function p0($,v0){
C($,34);
let q;
const v1=(q=new T(),q.ones=(-1n),q.twos=(-1n),q.threes=(-1n),q.fours=(-1n),q.fives=(-1n),q.sixes=(-1n),q.fullHouse=(-1n),q.fourKind=(-1n),q.littleStraight=(-1n),q.bigStraight=(-1n),q.choice=(-1n),q.yacht=(-1n),q);
return ((q=F($,v0,2n))===true?(q=new T(),q.s0=v1,q.s1=v1,q):q===false?((q=F($,v0,3n))===true?(q=new T(),q.s0=v1,q.s1=v1,q.s2=v1,q):q===false?(q=new T(),q.s0=v1,q.s1=v1,q.s2=v1,q.s3=v1,q):q):q);
}

function entry0(...args) { if(args.length !== 1) throw new Error("Invalid argument count"); const $ = _a(32768); return _e($, _c(p0($, ...args.map(v => _d($, v))))); }
export { entry0 as yachtStartScores };
