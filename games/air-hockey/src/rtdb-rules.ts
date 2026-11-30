/**
 * Air hockey's Realtime Database rules, wired to predicates lowered from
 * `policies/air-hockey-rtdb-*.policy` (`AIR_HOCKEY_RTDB_LOWERED`).
 *
 * Keeps leaf `.isNumber()`/`.isString()` child validators and the 7
 * `$other: { ".validate": false }` closed-schema guards (`keys().hasOnly()`
 * is a lowering residual because `compilePolicy().rtdb()` does not expose
 * `allowClosedSchema`).
 *
 * `compatRtdbExpr()` preserves the exact standard RTDB AST while wrapping any
 * `&&` chain directly inside `||` in parentheses so vendored
 * `pyric@0.1.0-alpha.24` (whose `RtdbExpr.ohm` puts `&&` and `||` in one flat
 * left-associative `Logical` rule) evaluates lowered predicates identically to
 * production Firebase RTDB.
 */
import {
  all,
  defineRtdbRules,
  deny,
  expr,
  newDataIs,
  rtdbRules,
  type Expr,
  type PathDef,
} from 'pyric/rules';
import { AIR_HOCKEY_RTDB_LOWERED } from './air-hockey-rtdb-lowered.generated.ts';

type FieldType = 'Number' | 'String' | 'Boolean';
type RtdbNodeKey = keyof typeof AIR_HOCKEY_RTDB_LOWERED;

interface Token {
  kind: 'ws' | 'open' | 'close' | 'or' | 'and' | 'qmark' | 'colon' | 'comma' | 'op' | 'atom';
  text: string;
}

const REGEX_BEFORE = new Set(['start', 'open', 'or', 'and', 'qmark', 'colon', 'comma', 'op']);

function tokenizeRtdb(raw: string): Token[] {
  const tokens: Token[] = [];
  let prev = 'start';
  let i = 0;
  while (i < raw.length) {
    const ch = raw[i];
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      let j = i + 1;
      while (j < raw.length && (raw[j] === ' ' || raw[j] === '\t' || raw[j] === '\n' || raw[j] === '\r')) j++;
      tokens.push({ kind: 'ws', text: raw.slice(i, j) });
      i = j;
      continue;
    }
    if (ch === "'" || ch === '"') {
      let j = i + 1;
      while (j < raw.length) {
        if (raw[j] === '\\') { j += 2; continue; }
        if (raw[j] === ch) { j++; break; }
        j++;
      }
      tokens.push({ kind: 'atom', text: raw.slice(i, j) });
      prev = 'atom';
      i = j;
      continue;
    }
    if (ch === '/' && REGEX_BEFORE.has(prev)) {
      let j = i + 1;
      let inClass = false;
      while (j < raw.length) {
        const rc = raw[j];
        if (rc === '\\') { j += 2; continue; }
        if (rc === '[') { inClass = true; j++; continue; }
        if (rc === ']') { inClass = false; j++; continue; }
        if (rc === '/' && !inClass) { j++; break; }
        j++;
      }
      while (j < raw.length && /[a-z]/i.test(raw[j])) j++;
      tokens.push({ kind: 'atom', text: raw.slice(i, j) });
      prev = 'atom';
      i = j;
      continue;
    }
    if (ch === '(' || ch === '[') {
      tokens.push({ kind: 'open', text: ch });
      prev = 'open';
      i++;
      continue;
    }
    if (ch === ')' || ch === ']') {
      tokens.push({ kind: 'close', text: ch });
      prev = 'close';
      i++;
      continue;
    }
    if (ch === '|' && raw[i + 1] === '|') {
      tokens.push({ kind: 'or', text: '||' });
      prev = 'or';
      i += 2;
      continue;
    }
    if (ch === '&' && raw[i + 1] === '&') {
      tokens.push({ kind: 'and', text: '&&' });
      prev = 'and';
      i += 2;
      continue;
    }
    if (ch === '?') { tokens.push({ kind: 'qmark', text: '?' }); prev = 'qmark'; i++; continue; }
    if (ch === ':') { tokens.push({ kind: 'colon', text: ':' }); prev = 'colon'; i++; continue; }
    if (ch === ',') { tokens.push({ kind: 'comma', text: ',' }); prev = 'comma'; i++; continue; }
    const three = raw.slice(i, i + 3);
    if (three === '===' || three === '!==') {
      tokens.push({ kind: 'op', text: three });
      prev = 'op';
      i += 3;
      continue;
    }
    const two = raw.slice(i, i + 2);
    if (two === '==' || two === '!=' || two === '<=' || two === '>=') {
      tokens.push({ kind: 'op', text: two });
      prev = 'op';
      i += 2;
      continue;
    }
    if ('<>+-*/%!'.includes(ch)) {
      tokens.push({ kind: 'op', text: ch });
      prev = 'op';
      i++;
      continue;
    }
    let j = i + 1;
    while (
      j < raw.length
      && !' \t\n\r\'"()[]|&?:,=<>+-*/%!'.includes(raw[j])
    ) {
      j++;
    }
    tokens.push({ kind: 'atom', text: raw.slice(i, j) });
    prev = 'atom';
    i = j;
  }
  return tokens;
}

function wrapTrimmed(text: string): string {
  const lead = text.match(/^\s*/)?.[0] ?? '';
  const trail = text.match(/\s*$/)?.[0] ?? '';
  const core = text.slice(lead.length, text.length - trail.length);
  return core.length === 0 ? text : `${lead}(${core})${trail}`;
}

function rewriteSeq(tokens: Token[], start: number, end: number): string {
  // Split top-level comma lists (e.g. function arguments, array literals).
  const commaSplits: number[] = [];
  let depth = 0;
  for (let i = start; i < end; i++) {
    const k = tokens[i].kind;
    if (k === 'open') depth++;
    else if (k === 'close') depth--;
    else if (depth === 0 && k === 'comma') commaSplits.push(i);
  }
  if (commaSplits.length > 0) {
    let out = '';
    let pos = start;
    for (const c of commaSplits) {
      out += rewriteTernary(tokens, pos, c) + tokens[c].text;
      pos = c + 1;
    }
    return out + rewriteTernary(tokens, pos, end);
  }
  return rewriteTernary(tokens, start, end);
}

function rewriteTernary(tokens: Token[], start: number, end: number): string {
  let depth = 0;
  let qIdx = -1;
  let qDepth = 0;
  for (let i = start; i < end; i++) {
    const k = tokens[i].kind;
    if (k === 'open') depth++;
    else if (k === 'close') depth--;
    else if (depth === 0) {
      if (k === 'qmark') {
        if (qIdx === -1) qIdx = i;
        else qDepth++;
      } else if (k === 'colon' && qIdx !== -1) {
        if (qDepth === 0) {
          return (
            rewriteOr(tokens, start, qIdx)
            + '?'
            + rewriteTernary(tokens, qIdx + 1, i)
            + ':'
            + rewriteTernary(tokens, i + 1, end)
          );
        }
        qDepth--;
      }
    }
  }
  return rewriteOr(tokens, start, end);
}

function rewriteOr(tokens: Token[], start: number, end: number): string {
  const orSplits: number[] = [];
  let depth = 0;
  for (let i = start; i < end; i++) {
    const k = tokens[i].kind;
    if (k === 'open') depth++;
    else if (k === 'close') depth--;
    else if (depth === 0 && k === 'or') orSplits.push(i);
  }
  if (orSplits.length === 0) return renderFlat(tokens, start, end);
  const parts: string[] = [];
  let pos = start;
  for (const idx of [...orSplits, end]) {
    let hasTopAnd = false;
    let d = 0;
    for (let j = pos; j < idx; j++) {
      const k = tokens[j].kind;
      if (k === 'open') d++;
      else if (k === 'close') d--;
      else if (d === 0 && k === 'and') { hasTopAnd = true; break; }
    }
    const rendered = renderFlat(tokens, pos, idx);
    parts.push(hasTopAnd ? wrapTrimmed(rendered) : rendered);
    pos = idx + 1;
  }
  return parts.join('||');
}

function renderFlat(tokens: Token[], start: number, end: number): string {
  let out = '';
  let i = start;
  while (i < end) {
    if (tokens[i].kind === 'open') {
      let depth = 1;
      let j = i + 1;
      while (j < end && depth > 0) {
        if (tokens[j].kind === 'open') depth++;
        else if (tokens[j].kind === 'close') depth--;
        j++;
      }
      if (depth === 0) {
        out += tokens[i].text + rewriteSeq(tokens, i + 1, j - 1) + tokens[j - 1].text;
        i = j;
        continue;
      }
    }
    out += tokens[i].text;
    i++;
  }
  return out;
}

/** Parenthesize `&&` runs directly inside `||` without altering the standard RTDB AST. */
export function compatRtdbExpr(raw: string): string {
  const tokens = tokenizeRtdb(raw);
  return rewriteSeq(tokens, 0, tokens.length);
}

function lowered<N extends RtdbNodeKey>(
  node: N,
  ...keys: Array<keyof (typeof AIR_HOCKEY_RTDB_LOWERED)[N]['predicates']>
): Expr {
  const preds = AIR_HOCKEY_RTDB_LOWERED[node].predicates as Record<string, string>;
  const exprs = keys.map((k) => expr(compatRtdbExpr(preds[String(k)])));
  return exprs.length === 1 ? exprs[0] : all(...exprs);
}

/** Typed children, and no others (`$other: false` pairs with `keys().hasOnly()` residuals). */
function only(fields: Record<string, FieldType>): Record<string, PathDef> {
  const children: Record<string, PathDef> = {};
  for (const [name, type] of Object.entries(fields)) children[`/${name}`] = { validate: newDataIs(type) };
  children['/$other'] = { validate: deny() };
  return children;
}

const xy = only({ x: 'Number', y: 'Number' });

export const airHockeyRtdbDefinition = defineRtdbRules({
  paths: {
    '/': { read: deny(), write: deny() },
    '/airhockey/$matchId/$host': {
      read: lowered('read', 'auth_present', 'caller_is_player'),
      children: {
        '/meta': {
          write: lowered('meta', 'auth_present', 'no_delete', 'valid_transition'),
          validate: lowered('meta', 'required_fields', 'guest_non_empty', 'guest_not_host', 'status_enum', 'winner_enum'),
          children: only({ guest: 'String', status: 'String', winner: 'String' }),
        },
        '/frame': {
          write: lowered('frame', 'auth_present', 'caller_is_host', 'no_delete', 'match_playing'),
          validate: lowered(
            'frame',
            'puck_required',
            'puck_x_bounds',
            'puck_y_bounds',
            'puck_vx_bounds',
            'puck_vy_bounds',
            'puck_speed_cap',
            'puck_tick_monotonic',
            'host_mallet_required',
            'host_mallet_bounds',
            'guest_mallet_required',
            'guest_mallet_bounds',
          ),
          children: {
            '/puck': { children: only({ x: 'Number', y: 'Number', vx: 'Number', vy: 'Number', t: 'Number' }) },
            '/host': { children: xy },
            '/guest': { children: xy },
            '/$other': { validate: deny() },
          },
        },
        '/guestMallet': {
          write: lowered('guestMallet', 'auth_present', 'caller_is_guest', 'no_delete', 'match_playing'),
          validate: lowered('guestMallet', 'mallet_required', 'mallet_bounds'),
          children: xy,
        },
        '/score': {
          write: lowered('score', 'auth_present', 'caller_is_host', 'no_delete', 'match_playing'),
          validate: lowered('score', 'score_required', 'score_bounds', 'score_step', 'score_closes_at_win'),
          children: only({ host: 'Number', guest: 'Number' }),
        },
        '/presence/$side': {
          write: lowered('presence', 'no_delete', 'match_playing', 'caller_matches_side'),
          validate: lowered('presence', 'value_is_bool'),
        },
      },
    },
  },
});

export const airHockeyRtdbRules = rtdbRules(airHockeyRtdbDefinition);
