// GENERATED declarations from games/air-hockey/policies/air-hockey-rtdb-guest-mallet.policy by scripts/compile-arcade-policies.mjs. Do not edit.
// Generated TypeScript declarations (.d.mts) for standalone @pyric/rules policy module.

export interface PolicySpan {
  line: number;
  col: number;
  location: string;
}

export interface EvaluatedBindingTrace {
  name: string;
  scope: 'derive' | 'require';
  value?: unknown;
  error?: string;
  span?: PolicySpan;
}

export interface SubExpressionTrace {
  source: string;
  kind: string;
  value?: unknown;
  error?: string;
}

export interface PolicyFailureTrace {
  requirement: string;
  span: PolicySpan;
  source: string;
  outcome: 'false' | 'eval-error' | 'resource-limit';
  fatal: boolean;
  bindings: EvaluatedBindingTrace[];
  failingSubExpression: SubExpressionTrace;
  expressionUnitsUsed: number;
  expressionLimit: number;
}

export interface PolicyTransitionInput {
  before: unknown;
  after: unknown;
  input?: unknown;
}

export type PolicyVerdict =
  | { ok: true }
  | {
      ok: false;
      requirement: string;
      location: string;
      reason: string;
      fatal?: true;
      trace?: PolicyFailureTrace;
    };

export declare function judge(transition: PolicyTransitionInput): PolicyVerdict;
