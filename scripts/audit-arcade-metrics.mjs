#!/usr/bin/env bun
/**
 * Wave 4A read-only metrics, bundle, static-shape, hot-step benchmark, LOC,
 * lowering, and Firestore/Storage/RTDB AST EXPRESSION_BUDGET audit script.
 *
 * Strictly read-only by default (writes NO repository files):
 *   bun scripts/audit-arcade-metrics.mjs              # full run + summary stdout
 *   bun scripts/audit-arcade-metrics.mjs --json       # full JSON payload stdout
 *   bun scripts/audit-arcade-metrics.mjs --no-bench   # skip hot-step loops
 *   bun scripts/audit-arcade-metrics.mjs --write      # write out/audit-bundle-budget.md
 *   bun scripts/audit-arcade-metrics.mjs --out <path> # write Markdown to <path>
 *
 * Critical Rule (R5): Bundle size and hot-step latency are measured and
 * reported objectively against out/baseline.json with NO extra numeric
 * pass/fail thresholds beyond the four explicit contract gates:
 *   1. EXPRESSION_BUDGET < 1000 (0 warnings, every rule/block < 1000, 0 compileLimitViolations)
 *   2. Strictly 1x shared @pyric/rules runtime copy in app/dist
 *   3. 0 compilePolicy / compiler leakage in app/dist
 *   4. 0 server-sidecar / firestore.rules / RTDB leakage in app/dist
 * (Plus exact output-parity assertions on the three hot-step benchmarks and
 * disk cross-checks against out/baseline.json and games/<game>/out/lowering-report.json.)
 */

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { firestoreRules } from 'pyric/rules';
import {
  compileLimitViolations,
  lintFirestoreRules,
  parseToAST,
} from 'pyric/rules/internal';
import { checkRtdbRules, compileRtdbRules } from 'pyric/rules/internal/rtdb';
import { parseStorageRules } from 'pyric/storage';
import { initializeSandbox } from 'pyric/sandbox';
import { FieldValue, getFirestore } from 'pyric-admin/firestore';

import {
  EXPRESSION_LIMIT,
  estimateExpressionCosts,
} from '../node_modules/pyric/dist/rules/linter/expression-cost.js';
import {
  buildCallGraph,
  collectAllRules,
  collectDeclaredFunctions,
  countFunctionCallSites,
} from '../node_modules/pyric/dist/rules/linter/ast-utils.js';
import { countDocumentAccessCalls } from '../node_modules/pyric/dist/rules/grammar/document-access-count.js';

import { mulberry32 } from '../packages/harness/src/index.ts';
import { createdMatch, joinedMatch } from '../packages/turn-net/src/transitions.ts';

import {
  RACK as POOL_RACK,
  simulate as poolSimulate,
  validShot as poolValidShot,
} from '../games/pool/src/physics.ts';
import {
  initialWorld as ahInitialWorld,
  step as ahStep,
  winner as ahWinner,
} from '../games/air-hockey/src/physics.ts';
import { autopilot as ahAutopilot } from '../games/air-hockey/src/autopilot.ts';
import {
  applyMove as chessApplyMove,
  inCheck as chessInCheck,
  initialPosition as chessInitialPosition,
  legalMoves as chessLegalMoves,
  squareName as chessSquareName,
  squareOf as chessSquareOf,
} from '../games/chess/src/chess.ts';
import {
  counts as revCounts,
  legalMoves as revLegalMoves,
} from '../games/reversi/src/reversi.ts';
import {
  fromMap as revFromMap,
  matchPath as revMatchPath,
  moveUpdate as revMoveUpdate,
  passUpdate as revPassUpdate,
  positionOf as revPositionOf,
  reversi as revGame,
  squareOfKey as revSquareOfKey,
  toMap as revToMap,
} from '../games/reversi/src/logic.ts';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..');
const DEFAULT_REPORT_PATH = 'out/audit-bundle-budget.md';
const EXPECTED_RUNTIME_IMPORT = '@games/turn-net/policy-runtime';
const SHARED_RUNTIME_MJS = 'packages/turn-net/src/arcade-shared-runtime.generated.mjs';
const SHARED_RUNTIME_DMTS = 'packages/turn-net/src/arcade-shared-runtime.generated.d.mts';
const DEFAULT_POLICY_ENTRY =
  '/usr/local/google/home/deast/repos/davideast/pyric-wt/goal-p2-policy-perf/packages/rules/dist/policy/index.js';
const ARRAY_INDEX_KEY_RE = /^(?:0|[1-9]\d{0,9})$/;

const COMPILER_LEAKAGE_TOKENS = [
  'compilePolicy',
  'compileBoundedModule',
  'compileFunction',
  'emitSharedRuntime',
  'emitSharedRuntimeDeclarations',
  'emitStandaloneModule',
  'emitStandaloneDeclarations',
  'provePolicy',
  'verifySplitEnforcement',
  'createPolicyGuard',
  'instantiateStandaloneModule',
  'emitStorageModule',
  'emitFirestoreModule',
  'emitRtdbModule',
  'emitRtdbFunctionPredicate',
  'compileStorageProjections',
  'lowerStorage',
  'lowerFirestore',
  'lowerRtdbExpression',
  'composeStorage',
  'composeFirestore',
  'interpretModule',
  'parsePolicyIR',
  'checkPolicyIR',
  'evaluateCheckedTransition',
  'PolicyDeniedError',
  'PolicyPayloadTooLargeError',
  'pyric-wt',
  'dist/policy',
  'goal-p2-policy-perf',
  'compile-arcade-policies',
  'firestore.rules',
  'storage.modules.rules',
  'database.rules.json',
  "rules_version = '2",
  'detectPolicyKind',
  'checkExpressionLimit',
  'toDiagnosticJsonValue',
];

const RTDB_LEAKAGE_MARKERS = [
  'AIR_HOCKEY_RTDB_LOWERED',
  'air-hockey-rtdb-frame',
  'air-hockey-rtdb-meta',
  'air-hockey-rtdb-paddle',
  'air-hockey-rtdb-presence',
  'newData.child(',
  '.isNumber()',
  'parent().child(',
];

const SOKOBAN_BFS_EXPORTS = [
  'evalNode4',
  'evalNode6',
  'evalNode',
  'evalNode4P',
  'evalNode6PB',
  'evalNode6PO',
];

// ---------------------------------------------------------------------------
// CLI argument parsing
// ---------------------------------------------------------------------------

function parseArgs(argv) {
  let json = false;
  let noBench = false;
  let write = false;
  let outPath = null;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--json') {
      json = true;
    } else if (arg === '--no-bench') {
      noBench = true;
    } else if (arg === '--write') {
      write = true;
    } else if (arg === '--out') {
      if (i + 1 >= argv.length) {
        throw new Error('--out requires a file path argument.');
      }
      outPath = argv[++i];
      write = true;
    } else if (arg.startsWith('--out=')) {
      outPath = arg.slice('--out='.length);
      if (!outPath) throw new Error('--out= requires a non-empty file path.');
      write = true;
    } else if (arg === '--help' || arg === '-h') {
      console.log(
        'Usage: bun scripts/audit-arcade-metrics.mjs [--json] [--no-bench] [--write] [--out <path>]',
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown CLI flag: ${arg}`);
    }
  }

  return {
    json,
    noBench,
    write,
    outPath: write ? outPath ?? DEFAULT_REPORT_PATH : null,
  };
}

// ---------------------------------------------------------------------------
// Generic helpers (pure / read-only)
// ---------------------------------------------------------------------------

function round(val, digits = 4) {
  return Number(val.toFixed(digits));
}

function fmtInt(n) {
  return Number(n).toLocaleString('en-US');
}

function fmtSignedInt(n) {
  if (n > 0) return `+${fmtInt(n)}`;
  if (n < 0) return `-${fmtInt(Math.abs(n))}`;
  return '0';
}

function fmtPct(delta, base, digits = 2) {
  if (base === 0) return '0.00%';
  const pct = (delta / base) * 100;
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct.toFixed(digits)}%`;
}

function fmtDeltaIntPct(curr, base) {
  const d = curr - base;
  return `${fmtSignedInt(d)} (${fmtPct(d, base)})`;
}

function sha256Buf(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

function sha256Text(str) {
  return createHash('sha256').update(str, 'utf8').digest('hex');
}

function countLfBytes(buf) {
  let count = 0;
  for (let i = 0; i < buf.length; i++) {
    if (buf[i] === 0x0a) count++;
  }
  return count;
}

function hasTrailingLf(buf) {
  return buf.length === 0 || buf[buf.length - 1] === 0x0a;
}

function readRepoBuf(relPath) {
  return fs.readFileSync(path.join(REPO_ROOT, relPath));
}

function readRepoText(relPath) {
  return fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
}

function statRepoFile(relPath) {
  const buf = readRepoBuf(relPath);
  return {
    path: relPath,
    bytes: buf.length,
    lines: countLfBytes(buf),
    trailingLf: hasTrailingLf(buf),
    sha256: sha256Buf(buf),
  };
}

function bunGzipLen(buf, level) {
  return Bun.gzipSync(buf, { level }).length;
}

function runGit(args) {
  const res = spawnSync('git', args, {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
  if (res.status !== 0) {
    throw new Error(`git ${args.join(' ')} failed (${res.status}): ${res.stderr}`);
  }
  return res.stdout;
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function countSubstring(haystack, needle) {
  if (!needle) return 0;
  let count = 0;
  let pos = 0;
  while (true) {
    const idx = haystack.indexOf(needle, pos);
    if (idx === -1) break;
    count++;
    pos = idx + needle.length;
  }
  return count;
}

function countMatches(text, regex) {
  if (!regex) return 0;
  const m = text.match(regex);
  return m ? m.length : 0;
}

/** Decode single- or double-quoted JS string literal token content into raw string value. */
function decodeJsStringContent(raw) {
  let out = '';
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch !== '\\' || i + 1 >= raw.length) {
      out += ch;
      continue;
    }
    const nxt = raw[++i];
    switch (nxt) {
      case 'n': out += '\n'; break;
      case 'r': out += '\r'; break;
      case 't': out += '\t'; break;
      case 'b': out += '\b'; break;
      case 'f': out += '\f'; break;
      case 'v': out += '\v'; break;
      case '0': out += '\0'; break;
      case '\\': out += '\\'; break;
      case "'": out += "'"; break;
      case '"': out += '"'; break;
      case 'x': {
        const hex = raw.slice(i + 1, i + 3);
        if (/^[0-9a-fA-F]{2}$/.test(hex)) {
          out += String.fromCharCode(parseInt(hex, 16));
          i += 2;
        } else {
          out += nxt;
        }
        break;
      }
      case 'u': {
        if (raw[i + 1] === '{') {
          const end = raw.indexOf('}', i + 2);
          if (end !== -1) {
            const hex = raw.slice(i + 2, end);
            if (/^[0-9a-fA-F]+$/.test(hex)) {
              out += String.fromCodePoint(parseInt(hex, 16));
              i = end;
              break;
            }
          }
        }
        const hex = raw.slice(i + 1, i + 5);
        if (/^[0-9a-fA-F]{4}$/.test(hex)) {
          out += String.fromCharCode(parseInt(hex, 16));
          i += 4;
        } else {
          out += nxt;
        }
        break;
      }
      default:
        out += nxt;
    }
  }
  return out;
}

/**
 * Collect exact frequency map of single- and double-quoted string literals
 * from JS source text (skipping line/block comments).
 */
function collectQuotedStringCounts(source) {
  const counts = new Map();
  let i = 0;
  const n = source.length;
  while (i < n) {
    const ch = source.charCodeAt(i);
    if (ch === 34 || ch === 39) {
      const start = i + 1;
      i++;
      while (i < n) {
        const c = source.charCodeAt(i);
        if (c === 92 && i + 1 < n) {
          i += 2;
          continue;
        }
        if (c === ch) break;
        i++;
      }
      const raw = source.slice(start, i);
      const val = raw.includes('\\') ? decodeJsStringContent(raw) : raw;
      counts.set(val, (counts.get(val) ?? 0) + 1);
      i++;
      continue;
    }
    if (ch === 47 && i + 1 < n) {
      const nxt = source.charCodeAt(i + 1);
      if (nxt === 47) {
        i += 2;
        while (i < n && source.charCodeAt(i) !== 10) i++;
        continue;
      }
      if (nxt === 42) {
        i += 2;
        while (i + 1 < n && !(source.charCodeAt(i) === 42 && source.charCodeAt(i + 1) === 47)) i++;
        i = i + 1 < n ? i + 2 : n;
        continue;
      }
    }
    i++;
  }
  return counts;
}

/** Strip JS single/double quoted strings and comments without merging tokens. */
function stripJsStringsAndComments(source) {
  const out = [];
  let i = 0;
  const n = source.length;
  while (i < n) {
    const ch = source.charCodeAt(i);
    if (ch === 34 || ch === 39) {
      const quote = source[i];
      i++;
      while (i < n) {
        const c = source.charCodeAt(i);
        i++;
        if (c === 92 && i < n) {
          i++;
          continue;
        }
        if (c === ch) break;
      }
      out.push(quote, quote);
      continue;
    }
    if (ch === 47 && i + 1 < n && source.charCodeAt(i + 1) === 47) {
      i += 2;
      while (i < n && source.charCodeAt(i) !== 10) i++;
      out.push(' ');
      continue;
    }
    if (ch === 47 && i + 1 < n && source.charCodeAt(i + 1) === 42) {
      i += 2;
      while (i + 1 < n && !(source.charCodeAt(i) === 42 && source.charCodeAt(i + 1) === 47)) i++;
      i = i + 1 < n ? i + 2 : n;
      out.push(' ');
      continue;
    }
    out.push(source[i]);
    i++;
  }
  return out.join('');
}

/** Recursively list files matching optional predicate under a small repo subtree. */
function listFilesRecursive(absDir, pred = () => true) {
  if (!fs.existsSync(absDir)) return [];
  const results = [];
  const stack = [absDir];
  while (stack.length > 0) {
    const dir = stack.pop();
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const ent of entries) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (ent.name === 'node_modules' || ent.name === 'dist' || ent.name === '.git') continue;
        stack.push(full);
      } else if (ent.isFile() && pred(full, ent.name)) {
        results.push(full);
      }
    }
  }
  results.sort();
  return results;
}

/** Probe Node node:zlib level 6 & 9 sizes read-only (graceful null fallback if node missing). */
function measureNodeGzipBatch(relPaths) {
  const probe =
    "const fs=require('fs'),z=require('zlib');const out={};for(const p of JSON.parse(process.argv[1])){const b=fs.readFileSync(p);out[p]={gz6:z.gzipSync(b,{level:6}).length,gz9:z.gzipSync(b,{level:9}).length};}process.stdout.write(JSON.stringify({nodeVersion:process.version,files:out}));";
  const res = spawnSync('node', ['-e', probe, JSON.stringify(relPaths)], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
  });
  if (res.error || res.status !== 0) {
    return { available: false, nodeVersion: null, files: {} };
  }
  try {
    const parsed = JSON.parse(res.stdout);
    return { available: true, nodeVersion: parsed.nodeVersion, files: parsed.files };
  } catch {
    return { available: false, nodeVersion: null, files: {} };
  }
}

/** Compute timing summary with explicit documented median & nearest-rank p95 formulas. */
function summarizeTimings(samples) {
  const n = samples.length;
  const sorted = samples.slice().sort((a, b) => a - b);
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const median =
    n % 2 === 0 ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : sorted[(n - 1) / 2];
  const p95Idx = Math.min(n - 1, Math.ceil(0.95 * n) - 1);
  return {
    iterations: n,
    minMs: round(sorted[0], 4),
    medianMs: round(median, 4),
    meanMs: round(sum / n, 4),
    p95Ms: round(sorted[p95Idx], 4),
    maxMs: round(sorted[n - 1], 4),
  };
}

function compareTimings(post, base) {
  return {
    post,
    baseline: base,
    medianDeltaMs: round(post.medianMs - base.medianMs, 4),
    medianRatio: round(post.medianMs / base.medianMs, 3),
    meanDeltaMs: round(post.meanMs - base.meanMs, 4),
    meanRatio: round(post.meanMs / base.meanMs, 3),
    p95DeltaMs: round(post.p95Ms - base.p95Ms, 4),
    p95Ratio: round(post.p95Ms / base.p95Ms, 3),
    minRatio: round(post.minMs / base.minMs, 3),
    maxRatio: round(post.maxMs / base.maxMs, 3),
  };
}

// ---------------------------------------------------------------------------
// Section 1: Bundle & Shared Runtime Inventory
// ---------------------------------------------------------------------------

function auditBundle(baseline) {
  const distDir = path.join(REPO_ROOT, 'app/dist');
  const assetsDir = path.join(distDir, 'assets');
  if (!fs.existsSync(assetsDir)) {
    throw new Error(`Missing production assets directory: ${assetsDir}`);
  }

  const assetNames = fs
    .readdirSync(assetsDir, { withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => d.name)
    .sort();

  const relPaths = [
    ...assetNames.map((name) => `app/dist/assets/${name}`),
    'app/dist/index.html',
    SHARED_RUNTIME_MJS,
  ].filter((rel) => fs.existsSync(path.join(REPO_ROOT, rel)));

  const nodeZlib = measureNodeGzipBatch(relPaths);

  const measureAsset = (relPath, filename) => {
    const buf = readRepoBuf(relPath);
    const nz = nodeZlib.files[relPath] ?? null;
    return {
      filename,
      path: relPath,
      lines: countLfBytes(buf),
      rawBytes: buf.length,
      bunGzip9Bytes: bunGzipLen(buf, 9),
      bunGzip6Bytes: bunGzipLen(buf, 6),
      nodeGzip9Bytes: nz ? nz.gz9 : null,
      nodeGzip6Bytes: nz ? nz.gz6 : null,
      viteDisplayKb: nz ? round(nz.gz6 / 1000, 2) : null,
      sha256: sha256Buf(buf),
    };
  };

  const jsAssets = [];
  const nonJsAssets = [];
  for (const name of assetNames) {
    const item = measureAsset(`app/dist/assets/${name}`, name);
    if (name.endsWith('.js')) jsAssets.push(item);
    else nonJsAssets.push(item);
  }

  const indexHtmlPath = 'app/dist/index.html';
  const indexHtml = fs.existsSync(path.join(REPO_ROOT, indexHtmlPath))
    ? { ...measureAsset(indexHtmlPath, 'index.html'), inBaselineJson: false }
    : null;

  const totalJsRawBytes = jsAssets.reduce((s, a) => s + a.rawBytes, 0);
  const totalJsBunGzip9Bytes = jsAssets.reduce((s, a) => s + a.bunGzip9Bytes, 0);
  const totalNonJsRawBytes = nonJsAssets.reduce((s, a) => s + a.rawBytes, 0);
  const totalNonJsBunGzip9Bytes = nonJsAssets.reduce((s, a) => s + a.bunGzip9Bytes, 0);

  const baseNonJsMap = new Map(baseline.bundle.nonJsAssets.map((a) => [a.filename, a]));
  const nonJsIdenticalToBaseline =
    nonJsAssets.length === baseline.bundle.nonJsAssets.length &&
    nonJsAssets.every((a) => {
      const b = baseNonJsMap.get(a.filename);
      return b && a.rawBytes === b.rawBytes && a.bunGzip9Bytes === b.gzipBytes;
    });

  // Shared runtime details
  const rtAsset = measureAsset(SHARED_RUNTIME_MJS, path.basename(SHARED_RUNTIME_MJS));
  const rtSrc = readRepoText(SHARED_RUNTIME_MJS);
  const exportBlockMatch = /\bexport\s*\{([^}]+)\}\s*;?\s*$/.exec(rtSrc);
  const rtExports = exportBlockMatch
    ? exportBlockMatch[1]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => {
          const parts = s.split(/\s+as\s+/);
          return parts[parts.length - 1];
        })
    : [];
  const rtDmts = statRepoFile(SHARED_RUNTIME_DMTS);

  return {
    singleJsChunk: jsAssets.length === 1,
    nodeZlibAvailable: nodeZlib.available,
    nodeVersion: nodeZlib.nodeVersion,
    jsAssets,
    nonJsAssets,
    indexHtml,
    totals: {
      totalJsRawBytes,
      totalJsBunGzip9Bytes,
      totalNonJsRawBytes,
      totalNonJsBunGzip9Bytes,
      baselineJsFilename: baseline.bundle.jsAssets[0]?.filename ?? null,
      baselineJsRawBytes: baseline.bundle.totalJsRawBytes,
      baselineJsGzip9Bytes: baseline.bundle.totalJsGzipBytes,
      baselineNonJsRawBytes: baseline.bundle.totalNonJsRawBytes,
      baselineNonJsGzip9Bytes: baseline.bundle.totalNonJsGzipBytes,
      deltaJsRawBytes: totalJsRawBytes - baseline.bundle.totalJsRawBytes,
      deltaJsRawPct: round(
        ((totalJsRawBytes - baseline.bundle.totalJsRawBytes) / baseline.bundle.totalJsRawBytes) * 100,
        2,
      ),
      deltaJsGzip9Bytes: totalJsBunGzip9Bytes - baseline.bundle.totalJsGzipBytes,
      deltaJsGzip9Pct: round(
        ((totalJsBunGzip9Bytes - baseline.bundle.totalJsGzipBytes) /
          baseline.bundle.totalJsGzipBytes) *
          100,
        2,
      ),
      nonJsIdenticalToBaseline,
    },
    sharedRuntime: {
      ...rtAsset,
      exportCount: rtExports.length,
      declaration: rtDmts,
    },
  };
}

// ---------------------------------------------------------------------------
// Section 2: Load lowering-report.json & Independent Disk Static-Shape Audit
// ---------------------------------------------------------------------------

/** Locate the first non-comment, non-blank import line (skipping line-1 `// GENERATED`). */
function findImportHeader(source) {
  const lines = source.split('\n');
  for (let idx = 0; idx < lines.length; idx++) {
    const trimmed = lines[idx].trim();
    if (trimmed === '' || trimmed.startsWith('//')) continue;
    if (trimmed.startsWith('import{') || trimmed.startsWith('import {')) {
      const fromMatch = /\bfrom\s+["']([^"']+)["']/.exec(trimmed);
      return {
        found: true,
        lineNumber: idx + 1,
        line: trimmed,
        specifier: fromMatch ? fromMatch[1] : null,
        body: lines.slice(idx + 1).join('\n'),
      };
    }
    return { found: false, lineNumber: idx + 1, line: trimmed, specifier: null, body: source };
  }
  return { found: false, lineNumber: 0, line: '', specifier: null, body: source };
}

function extractImportAlias(importLine, exportName) {
  const aliased = new RegExp(`\\b${escapeRegExp(exportName)}\\s+as\\s+([A-Za-z0-9_$]+)\\b`).exec(
    importLine,
  );
  if (aliased) return aliased[1];
  const bare = new RegExp(`(?<![A-Za-z0-9_$])${escapeRegExp(exportName)}(?![A-Za-z0-9_$])`).test(
    importLine,
  );
  return bare ? exportName : null;
}

/** Skip a quoted string literal starting at source[pos] (returns index after closing quote). */
function skipString(source, pos) {
  const quote = source.charCodeAt(pos);
  let i = pos + 1;
  const n = source.length;
  while (i < n) {
    const c = source.charCodeAt(i);
    if (c === 92 && i + 1 < n) {
      i += 2;
      continue;
    }
    if (c === quote) return i + 1;
    i++;
  }
  return n;
}

/** Extract `_S<n>` canonical constructor definitions & property key names. */
function parseShapeConstructors(body) {
  const ctors = [];
  const re = /\bfunction (_S\d+)\(([^)]*)\)\{([^}]*)\}/g;
  let m;
  while ((m = re.exec(body)) !== null) {
    const name = m[1];
    const params = m[2]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const ctorBody = m[3];
    const keys = [];
    const propRe = /\bthis(?:\.([A-Za-z_$][A-Za-z0-9_$]*)|\[(["'])((?:\\.|[^\\])*?)\2\])\s*=/g;
    let pm;
    while ((pm = propRe.exec(ctorBody)) !== null) {
      keys.push(pm[1] ?? decodeJsStringContent(pm[3]));
    }
    ctors.push({
      name,
      paramCount: params.length,
      keyCount: keys.length,
      keys,
    });
  }
  return ctors;
}

/**
 * Extract every `new <fMAlias>()` allocation and its exact property key list
 * (handling both `(q=new T(),q.k=...,q)` and bare `new T()` empty `{}` map literals).
 */
function parseFastRecordSites(body, fMAlias) {
  if (!fMAlias) return [];
  const sites = [];
  const needle = `new ${fMAlias}()`;
  const n = body.length;
  let i = 0;

  while (i < n) {
    const ch = body.charCodeAt(i);
    if (ch === 34 || ch === 39) {
      i = skipString(body, i);
      continue;
    }
    if (ch === 47 && i + 1 < n && body.charCodeAt(i + 1) === 47) {
      i += 2;
      while (i < n && body.charCodeAt(i) !== 10) i++;
      continue;
    }
    if (ch === 47 && i + 1 < n && body.charCodeAt(i + 1) === 42) {
      i += 2;
      while (i + 1 < n && !(body.charCodeAt(i) === 42 && body.charCodeAt(i + 1) === 47)) i++;
      i = i + 1 < n ? i + 2 : n;
      continue;
    }

    if (body.startsWith(needle, i)) {
      const prev = i > 0 ? body[i - 1] : '';
      if (!/[A-Za-z0-9_$.]/.test(prev)) {
        // Check if immediately preceded by `(<var>=`
        const prefixSlice = body.slice(Math.max(0, i - 24), i);
        const assignMatch = /\(([A-Za-z_$][A-Za-z0-9_$]*)\s*=\s*$/.exec(prefixSlice);
        if (assignMatch && body[i + needle.length] === ',') {
          const tempVar = assignMatch[1];
          const keys = [];
          let j = i + needle.length + 1;
          let depthParen = 0;
          let depthBracket = 0;
          let depthBrace = 0;
          let atSegmentStart = true;

          while (j < n) {
            const cj = body.charCodeAt(j);
            if (cj === 34 || cj === 39) {
              j = skipString(body, j);
              atSegmentStart = false;
              continue;
            }
            if (depthParen === 0 && depthBracket === 0 && depthBrace === 0) {
              if (cj === 41) break; // closing `)` of `(q=new T(),...,q)`
              if (cj === 44) {
                atSegmentStart = true;
                j++;
                continue;
              }
              if (atSegmentStart) {
                while (j < n && (body[j] === ' ' || body[j] === '\t')) j++;
                if (body.startsWith(tempVar, j)) {
                  const afterVar = j + tempVar.length;
                  if (body[afterVar] === '.') {
                    const km = /^([A-Za-z_$][A-Za-z0-9_$]*)\s*=/.exec(body.slice(afterVar + 1));
                    if (km) keys.push(km[1]);
                  } else if (body[afterVar] === '[' && (body[afterVar + 1] === '"' || body[afterVar + 1] === "'")) {
                    const strEnd = skipString(body, afterVar + 1);
                    if (body[strEnd] === ']' && body[strEnd + 1] === '=') {
                      keys.push(decodeJsStringContent(body.slice(afterVar + 2, strEnd - 1)));
                    }
                  }
                }
                atSegmentStart = false;
              }
            }
            if (cj === 40) depthParen++;
            else if (cj === 41) depthParen--;
            else if (cj === 91) depthBracket++;
            else if (cj === 93) depthBracket--;
            else if (cj === 123) depthBrace++;
            else if (cj === 125) depthBrace--;
            j++;
          }
          sites.push({ keyCount: keys.length, keys, bareEmpty: false });
        } else {
          sites.push({ keyCount: 0, keys: [], bareEmpty: true });
        }
        i += needle.length;
        continue;
      }
    }
    i++;
  }
  return sites;
}

/**
 * Extract every `<mrAlias>([ ... ])` dynamic fallback site and inspect every top-level key
 * to verify whether it matches ARRAY_INDEX_KEY_RE.
 */
function parseDynamicRecordSites(body, mrAlias) {
  if (!mrAlias) return [];
  const sites = [];
  const needle = `${mrAlias}([`;
  const n = body.length;
  let i = 0;

  while (i < n) {
    const ch = body.charCodeAt(i);
    if (ch === 34 || ch === 39) {
      i = skipString(body, i);
      continue;
    }
    if (ch === 47 && i + 1 < n && body.charCodeAt(i + 1) === 47) {
      i += 2;
      while (i < n && body.charCodeAt(i) !== 10) i++;
      continue;
    }
    if (ch === 47 && i + 1 < n && body.charCodeAt(i + 1) === 42) {
      i += 2;
      while (i + 1 < n && !(body.charCodeAt(i) === 42 && body.charCodeAt(i + 1) === 47)) i++;
      i = i + 1 < n ? i + 2 : n;
      continue;
    }
    if (body.startsWith(needle, i)) {
      const prev = i > 0 ? body[i - 1] : '';
      if (!/[A-Za-z0-9_$.]/.test(prev)) {
        // Walk inside the outer `[ ... ]` starting right after `[`
        let j = i + needle.length;
        let depthBracket = 1;
        let depthParen = 0;
        let depthBrace = 0;
        const keys = [];
        let nonStaticKeys = 0;

        while (j < n && depthBracket > 0) {
          const cj = body.charCodeAt(j);
          if (cj === 34 || cj === 39) {
            j = skipString(body, j);
            continue;
          }
          if (depthBracket === 1 && depthParen === 0 && depthBrace === 0 && cj === 91) {
            // Start of a top-level `[key, val]` pair
            let k = j + 1;
            while (k < n && (body[k] === ' ' || body[k] === '\t')) k++;
            if (body[k] === '"' || body[k] === "'") {
              const endStr = skipString(body, k);
              keys.push(decodeJsStringContent(body.slice(k + 1, endStr - 1)));
            } else {
              nonStaticKeys++;
            }
          }
          if (cj === 91) depthBracket++;
          else if (cj === 93) depthBracket--;
          else if (cj === 40) depthParen++;
          else if (cj === 41) depthParen--;
          else if (cj === 123) depthBrace++;
          else if (cj === 125) depthBrace--;
          j++;
        }

        const numericKeys = keys.filter((k) => ARRAY_INDEX_KEY_RE.test(k));
        sites.push({
          keyCount: keys.length + nonStaticKeys,
          staticKeyCount: keys.length,
          nonStaticKeys,
          numericIndexKeyCount: numericKeys.length,
          hasNumericIndexKey: numericKeys.length > 0,
          allKeysNumericIndex: nonStaticKeys === 0 && keys.length > 0 && numericKeys.length === keys.length,
          firstKeys: keys.slice(0, 4),
          lastKeys: keys.length > 4 ? keys.slice(-2) : [],
        });
        i += needle.length;
        continue;
      }
    }
    i++;
  }
  return sites;
}

/** Extract balanced `{...}` function body for `function <fnName>(...)`. */
function extractFunctionBody(source, fnName) {
  const re = new RegExp(`\\bfunction\\s+${escapeRegExp(fnName)}\\s*\\([^)]*\\)\\s*\\{`);
  const m = re.exec(source);
  if (!m) return null;
  let i = m.index + m[0].length;
  let depth = 1;
  const n = source.length;
  while (i < n && depth > 0) {
    const c = source.charCodeAt(i);
    if (c === 34 || c === 39) {
      i = skipString(source, i);
      continue;
    }
    if (c === 123) depth++;
    else if (c === 125) depth--;
    i++;
  }
  return source.slice(m.index + m[0].length, i - 1);
}

function inspectSokobanBfsEvaluators(relPath) {
  const src = readRepoText(relPath);
  const hdr = findImportHeader(src);
  const fMAlias = extractImportAlias(hdr.line, 'fM');
  const mrAlias = extractImportAlias(hdr.line, 'makeRecord');
  const fRecAlias = extractImportAlias(hdr.line, 'fRec');

  const countIn = (code) => {
    const cleaned = stripJsStringsAndComments(code);
    return {
      staticShapeAllocs: countMatches(cleaned, /\bnew _S\d+\(/g),
      fastRecordAllocs: fMAlias
        ? countMatches(cleaned, new RegExp(`\\bnew ${escapeRegExp(fMAlias)}\\(\\)`, 'g'))
        : 0,
      dynamicRecordFallbacks: mrAlias
        ? countMatches(
            cleaned,
            new RegExp(`(?<![A-Za-z0-9_$.])${escapeRegExp(mrAlias)}\\(\\[`, 'g'),
          )
        : 0,
      fallibleRecordWraps: fRecAlias
        ? countMatches(
            cleaned,
            new RegExp(`(?<![A-Za-z0-9_$.])${escapeRegExp(fRecAlias)}\\(`, 'g'),
          )
        : 0,
    };
  };

  const results = [];
  for (const exportName of SOKOBAN_BFS_EXPORTS) {
    const expMatch = new RegExp(
      `export\\s*\\{\\s*(entry\\d+)\\s+as\\s+${escapeRegExp(exportName)}\\s*\\}`,
    ).exec(hdr.body);
    if (!expMatch) {
      results.push({ exportName, found: false });
      continue;
    }
    const entryName = expMatch[1];
    const entryBody = extractFunctionBody(hdr.body, entryName) ?? '';
    const implMatch = /\b(p\d+)\(\$/.exec(entryBody);
    const implName = implMatch ? implMatch[1] : null;
    const implBody = implName ? extractFunctionBody(hdr.body, implName) ?? '' : '';
    const direct = countIn(implBody);

    // Transitive call walk over p<n> helpers
    const visited = new Set(implName ? [implName] : []);
    const queue = implName ? [implName] : [];
    const transitive = {
      staticShapeAllocs: 0,
      fastRecordAllocs: 0,
      dynamicRecordFallbacks: 0,
      fallibleRecordWraps: 0,
    };
    while (queue.length > 0) {
      const fn = queue.shift();
      const b = extractFunctionBody(hdr.body, fn) ?? '';
      const c = countIn(b);
      transitive.staticShapeAllocs += c.staticShapeAllocs;
      transitive.fastRecordAllocs += c.fastRecordAllocs;
      transitive.dynamicRecordFallbacks += c.dynamicRecordFallbacks;
      transitive.fallibleRecordWraps += c.fallibleRecordWraps;
      const cleaned = stripJsStringsAndComments(b);
      for (const cm of cleaned.matchAll(/\b(p\d+)\(\$/g)) {
        if (!visited.has(cm[1])) {
          visited.add(cm[1]);
          queue.push(cm[1]);
        }
      }
    }

    results.push({
      exportName,
      found: true,
      entryName,
      implName,
      reachableHelpers: [...visited].sort(),
      direct,
      transitive,
    });
  }
  return results;
}

function summarizeKeyHistogram(fastSites) {
  const byCount = new Map();
  const bySignature = new Map();
  let maxKeys = 0;
  let bareEmptyCount = 0;
  for (const s of fastSites) {
    if (s.keyCount > maxKeys) maxKeys = s.keyCount;
    if (s.bareEmpty) bareEmptyCount++;
    byCount.set(s.keyCount, (byCount.get(s.keyCount) ?? 0) + 1);
    const sig = s.keys.length === 0 ? '{}' : `[${s.keys.join(',')}]`;
    bySignature.set(sig, (bySignature.get(sig) ?? 0) + 1);
  }
  const keyCountHistogram = Object.fromEntries(
    [...byCount.entries()].sort((a, b) => b[0] - a[0]),
  );
  const topSignatures = [...bySignature.entries()]
    .sort((a, b) => {
      const lenA = a[0] === '{}' ? 0 : a[0].split(',').length;
      const lenB = b[0] === '{}' ? 0 : b[0].split(',').length;
      if (lenB !== lenA) return lenB - lenA;
      return b[1] - a[1];
    })
    .map(([signature, count]) => ({ signature, count }));
  return { maxKeys, bareEmptyCount, keyCountHistogram, topSignatures };
}

function auditReportsAndShapes(gameOrder) {
  const perGameReports = [];
  const allEntries = [];
  const mismatches = [];

  for (const game of gameOrder) {
    const reportPath = `games/${game}/out/lowering-report.json`;
    const report = JSON.parse(readRepoText(reportPath));
    if (report.schemaVersion !== 1) {
      mismatches.push(`${reportPath}: expected schemaVersion 1, got ${report.schemaVersion}`);
    }
    if (report.sharedRuntimeImport !== EXPECTED_RUNTIME_IMPORT) {
      mismatches.push(
        `${reportPath}: unexpected sharedRuntimeImport ${report.sharedRuntimeImport}`,
      );
    }

    const gameEntries = [];
    for (const entry of report.entries) {
      const mjsPath = entry.js.output;
      const buf = readRepoBuf(mjsPath);
      const src = buf.toString('utf8');
      const diskRawBytes = buf.length;
      const diskBunGzip9Bytes = bunGzipLen(buf, 9);
      const diskLines = countLfBytes(buf);

      if (diskRawBytes !== entry.js.rawBytes) {
        mismatches.push(
          `${mjsPath}: rawBytes mismatch disk=${diskRawBytes} report=${entry.js.rawBytes}`,
        );
      }
      if (diskBunGzip9Bytes !== entry.js.gzipBytes) {
        mismatches.push(
          `${mjsPath}: gzipBytes mismatch disk=${diskBunGzip9Bytes} report=${entry.js.gzipBytes}`,
        );
      }
      if (entry.js.runtimeImport !== EXPECTED_RUNTIME_IMPORT) {
        mismatches.push(
          `${mjsPath}: runtimeImport mismatch ${entry.js.runtimeImport}`,
        );
      }

      const hdr = findImportHeader(src);
      if (!hdr.found || hdr.specifier !== EXPECTED_RUNTIME_IMPORT) {
        mismatches.push(
          `${mjsPath}: line ${hdr.lineNumber} import header mismatch (${hdr.specifier})`,
        );
      }

      const aliases = {
        fM: extractImportAlias(hdr.line, 'fM'),
        makeRecord: extractImportAlias(hdr.line, 'makeRecord'),
        fRec: extractImportAlias(hdr.line, 'fRec'),
        fMkSp: extractImportAlias(hdr.line, 'fMkSp'),
        fRegSp: extractImportAlias(hdr.line, 'fRegSp'),
      };

      const cleaned = stripJsStringsAndComments(hdr.body);
      const diskShapes = {
        shapeConstructors: countMatches(cleaned, /\bfunction _S\d+\(/g),
        staticShapeAllocs: countMatches(cleaned, /\bnew _S\d+\(/g),
        fastRecordAllocs: aliases.fM
          ? countMatches(cleaned, new RegExp(`\\bnew ${escapeRegExp(aliases.fM)}\\(\\)`, 'g'))
          : 0,
        dynamicRecordFallbacks: aliases.makeRecord
          ? countMatches(
              cleaned,
              new RegExp(`(?<![A-Za-z0-9_$.])${escapeRegExp(aliases.makeRecord)}\\(\\[`, 'g'),
            )
          : 0,
        fallibleRecordWraps: aliases.fRec
          ? countMatches(
              cleaned,
              new RegExp(`(?<![A-Za-z0-9_$.])${escapeRegExp(aliases.fRec)}\\(`, 'g'),
            )
          : 0,
      };

      for (const key of Object.keys(diskShapes)) {
        if (diskShapes[key] !== entry.js.shapes[key]) {
          mismatches.push(
            `${mjsPath}: shape.${key} mismatch disk=${diskShapes[key]} report=${entry.js.shapes[key]}`,
          );
        }
      }

      const ctors = parseShapeConstructors(hdr.body);
      const fastSites = parseFastRecordSites(hdr.body, aliases.fM);
      const dynSites = parseDynamicRecordSites(hdr.body, aliases.makeRecord);

      if (ctors.length !== diskShapes.shapeConstructors) {
        mismatches.push(
          `${mjsPath}: parsed ctors=${ctors.length} !== ${diskShapes.shapeConstructors}`,
        );
      }
      if (fastSites.length !== diskShapes.fastRecordAllocs) {
        mismatches.push(
          `${mjsPath}: parsed fastSites=${fastSites.length} !== ${diskShapes.fastRecordAllocs}`,
        );
      }
      if (dynSites.length !== diskShapes.dynamicRecordFallbacks) {
        mismatches.push(
          `${mjsPath}: parsed dynSites=${dynSites.length} !== ${diskShapes.dynamicRecordFallbacks}`,
        );
      }

      const rec = {
        game,
        id: entry.id,
        kind: entry.kind,
        irKind: entry.irKind,
        source: entry.source,
        sourceChars: entry.sourceChars,
        expressionLimit: entry.expressionLimit,
        mjsPath,
        dmtsPath: entry.js.declarationOutput,
        exports: entry.js.exports,
        traceMode: entry.js.traceMode,
        rawBytes: diskRawBytes,
        bunGzip9Bytes: diskBunGzip9Bytes,
        lines: diskLines,
        importLineNumber: hdr.lineNumber,
        runtimeImport: hdr.specifier,
        aliases,
        shapes: diskShapes,
        shapeCtors: ctors,
        fastHistogram: summarizeKeyHistogram(fastSites),
        dynamicSites: dynSites,
        lowerings: entry.lowerings,
      };
      gameEntries.push(rec);
      allEntries.push(rec);
    }

    perGameReports.push({
      game,
      reportPath,
      schemaVersion: report.schemaVersion,
      outputsCount: report.outputs.length,
      totals: report.totals,
      entries: gameEntries,
    });
  }

  const sumGroup = (list) => ({
    count: list.length,
    rawBytes: list.reduce((s, e) => s + e.rawBytes, 0),
    bunGzip9Bytes: list.reduce((s, e) => s + e.bunGzip9Bytes, 0),
    lines: list.reduce((s, e) => s + e.lines, 0),
    exports: list.reduce((s, e) => s + e.exports.length, 0),
    shapeConstructors: list.reduce((s, e) => s + e.shapes.shapeConstructors, 0),
    staticShapeAllocs: list.reduce((s, e) => s + e.shapes.staticShapeAllocs, 0),
    fastRecordAllocs: list.reduce((s, e) => s + e.shapes.fastRecordAllocs, 0),
    dynamicRecordFallbacks: list.reduce((s, e) => s + e.shapes.dynamicRecordFallbacks, 0),
    fallibleRecordWraps: list.reduce((s, e) => s + e.shapes.fallibleRecordWraps, 0),
  });

  const browserEntries = allEntries.filter((e) => e.kind === 'boundedModule');
  const policySidecars = allEntries.filter((e) => e.kind === 'policy');
  const functionSidecars = allEntries.filter((e) => e.kind === 'function');
  const allSidecars = allEntries.filter((e) => e.kind !== 'boundedModule');

  const allDynamicSites = [];
  for (const e of allEntries) {
    for (let idx = 0; idx < e.dynamicSites.length; idx++) {
      allDynamicSites.push({
        game: e.game,
        id: e.id,
        kind: e.kind,
        isBrowser: e.kind === 'boundedModule',
        mjsPath: e.mjsPath,
        siteIndex: idx,
        ...e.dynamicSites[idx],
      });
    }
  }

  const summarizeSourceCharsByKind = (irKind) => {
    const subset = allEntries
      .filter((e) => e.irKind === irKind)
      .slice()
      .sort((a, b) => b.sourceChars.significant - a.sourceChars.significant);
    return {
      irKind,
      count: subset.length,
      limit: subset[0]?.sourceChars.limit ?? 0,
      rawLimit: subset[0]?.sourceChars.rawLimit ?? 0,
      totalRaw: subset.reduce((s, e) => s + e.sourceChars.raw, 0),
      totalSignificant: subset.reduce((s, e) => s + e.sourceChars.significant, 0),
      top3: subset.slice(0, 3).map((e) => ({
        game: e.game,
        id: e.id,
        source: e.source,
        significant: e.sourceChars.significant,
        raw: e.sourceChars.raw,
        utilizationPct: e.sourceChars.utilizationPct,
      })),
      min: subset.length
        ? {
            game: subset[subset.length - 1].game,
            id: subset[subset.length - 1].id,
            source: subset[subset.length - 1].source,
            significant: subset[subset.length - 1].sourceChars.significant,
            raw: subset[subset.length - 1].sourceChars.raw,
            utilizationPct: subset[subset.length - 1].sourceChars.utilizationPct,
          }
        : null,
    };
  };

  const sokobanBfs = inspectSokobanBfsEvaluators('games/sokoban/src/sokoban.generated.mjs');

  const importLineNumbers = [...new Set(allEntries.map((e) => e.importLineNumber))].sort(
    (a, b) => a - b,
  );

  return {
    schemaAndDiskCheckOk: mismatches.length === 0,
    mismatches,
    importLineNumbers,
    allUseSharedRuntime: allEntries.every((e) => e.runtimeImport === EXPECTED_RUNTIME_IMPORT),
    perGameReports,
    allEntries,
    groups: {
      browser: sumGroup(browserEntries),
      policySidecars: sumGroup(policySidecars),
      functionSidecars: sumGroup(functionSidecars),
      allSidecars: sumGroup(allSidecars),
      all: sumGroup(allEntries),
    },
    browserModules: browserEntries,
    sidecarsWithShapes: allSidecars.filter(
      (e) =>
        e.shapes.shapeConstructors > 0 ||
        e.shapes.fastRecordAllocs > 0 ||
        e.shapes.dynamicRecordFallbacks > 0 ||
        e.shapes.fallibleRecordWraps > 0,
    ),
    allDynamicSites,
    allDynamicSitesNumericIndex:
      allDynamicSites.length > 0 && allDynamicSites.every((s) => s.allKeysNumericIndex),
    sourceCharsByKind: {
      module: summarizeSourceCharsByKind('module'),
      transition: summarizeSourceCharsByKind('transition'),
      function: summarizeSourceCharsByKind('function'),
    },
    sokobanBfs,
    rtdbGeneratedTs: statRepoFile('games/air-hockey/src/air-hockey-rtdb-lowered.generated.ts'),
  };
}

// ---------------------------------------------------------------------------
// Section 3: Shared-Runtime Dedup, Production Import Graph & Leakage Audit
// ---------------------------------------------------------------------------

function auditImportsAndLeakage(bundle, shapes) {
  const jsAsset = bundle.jsAssets[0];
  const bundleSrc = readRepoText(jsAsset.path);
  const rtSrc = readRepoText(SHARED_RUNTIME_MJS);

  // 1. Scan all .ts/.tsx/.mts under games/*/src, packages/*/src, app/src
  const scanDirs = [
    path.join(REPO_ROOT, 'app/src'),
    ...fs
      .readdirSync(path.join(REPO_ROOT, 'packages'), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => path.join(REPO_ROOT, 'packages', d.name, 'src')),
    ...fs
      .readdirSync(path.join(REPO_ROOT, 'games'), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => path.join(REPO_ROOT, 'games', d.name, 'src')),
  ];

  const sourceFiles = [];
  for (const dir of scanDirs) {
    sourceFiles.push(
      ...listFilesRecursive(
        dir,
        (_full, name) => /\.(?:ts|tsx|mts)$/.test(name) && !name.endsWith('.d.ts') && !name.endsWith('.d.mts'),
      ),
    );
  }

  const browserMjsSet = new Set(shapes.browserModules.map((e) => e.mjsPath));
  const sidecarMjsSet = new Set(
    shapes.allEntries.filter((e) => e.kind !== 'boundedModule').map((e) => e.mjsPath),
  );

  const prodGeneratedEdges = [];
  const testGeneratedEdges = [];
  const prodImportersByModule = new Map();
  const prodRtdbRulesImporters = [];

  const importRe =
    /(?:import|export)\s+(?:type\s+)?[\s\S]*?\bfrom\s+["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)/g;

  for (const absFile of sourceFiles) {
    const relFile = path.relative(REPO_ROOT, absFile);
    const isTest = /\.(?:test|spec)\.(?:ts|tsx|mts)$/.test(relFile);
    const text = fs.readFileSync(absFile, 'utf8');
    let m;
    importRe.lastIndex = 0;
    while ((m = importRe.exec(text)) !== null) {
      const spec = m[1] ?? m[2];
      if (!spec) continue;
      if (spec.includes('rtdb-rules') && !isTest) {
        prodRtdbRulesImporters.push({ from: relFile, specifier: spec });
      }
      if (!spec.includes('.generated')) continue;
      const resolved = spec.startsWith('.')
        ? path.relative(REPO_ROOT, path.resolve(path.dirname(absFile), spec))
        : spec;
      const edge = { from: relFile, to: resolved, specifier: spec };
      if (isTest) {
        testGeneratedEdges.push(edge);
      } else {
        prodGeneratedEdges.push(edge);
        if (!prodImportersByModule.has(resolved)) prodImportersByModule.set(resolved, []);
        prodImportersByModule.get(resolved).push(path.basename(relFile));
      }
    }
  }

  const browserProdEdges = prodGeneratedEdges.filter((e) => browserMjsSet.has(e.to));
  const toolingOnlyEdges = prodGeneratedEdges.filter(
    (e) =>
      e.from === 'games/air-hockey/src/rtdb-rules.ts' &&
      e.to === 'games/air-hockey/src/air-hockey-rtdb-lowered.generated.ts',
  );
  const sidecarProdEdges = prodGeneratedEdges.filter((e) => sidecarMjsSet.has(e.to));
  const unexpectedProdEdges = prodGeneratedEdges.filter(
    (e) =>
      !browserMjsSet.has(e.to) &&
      !(
        e.from === 'games/air-hockey/src/rtdb-rules.ts' &&
        e.to === 'games/air-hockey/src/air-hockey-rtdb-lowered.generated.ts'
      ),
  );

  // 2. Structural sentinels (normalizing quotes & whitespace)
  const rtNorm = rtSrc.replace(/'/g, '"').replace(/\s+/g, '');
  const bundleNorm = bundleSrc.replace(/'/g, '"').replace(/\s+/g, '');
  const structuralDefs = [
    { label: 'Symbol("pyric.val")', normNeedle: 'Symbol("pyric.val")' },
    { label: 'Symbol("pyric.rec")', normNeedle: 'Symbol("pyric.rec")' },
    { label: '-(1n<<63n)', normNeedle: '-(1n<<63n)' },
    { label: '0123456789ABCDEF', normNeedle: '0123456789ABCDEF' },
  ];
  const structuralSentinels = structuralDefs.map((d) => {
    const rtCount = countSubstring(rtNorm, d.normNeedle);
    const bundleCount = countSubstring(bundleNorm, d.normNeedle);
    return {
      label: d.label,
      runtimeCount: rtCount,
      bundleCount,
      ok: rtCount === 1 && bundleCount === 1,
    };
  });

function countExactQuotedLiteral(haystack, value) {
  const dq = JSON.stringify(value);
  const sq =
    "'" +
    value
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r')
      .replace(/\t/g, '\\t') +
    "'";
  let total = 0;
  for (const tok of [dq, sq]) {
    let pos = 0;
    while (true) {
      const idx = haystack.indexOf(tok, pos);
      if (idx === -1) break;
      // Ensure opening quote is not preceded by an odd run of backslashes.
      let bs = 0;
      for (let k = idx - 1; k >= 0 && haystack.charCodeAt(k) === 92; k--) bs++;
      if (bs % 2 === 0) total++;
      pos = idx + tok.length;
    }
  }
  return total;
}

  // 3. Full lexed explicit fail|limit|Error('...') message literals from shared runtime
  const rtQuotedCounts = collectQuotedStringCounts(rtSrc);

  const errLiteralSet = new Set();
  const errCallRe = /\b(?:fail|limit|Error)\(\s*(['"])((?:\\.|[^'"])*?)\1\s*\)/g;
  let em;
  while ((em = errCallRe.exec(rtSrc)) !== null) {
    errLiteralSet.add(decodeJsStringContent(em[2]));
  }

  const retainedSingle = [];
  const shakenSingle = [];
  const multiOk = [];
  const multiExceeded = [];
  const knownCollisions = [];
  const unexpectedSingle = [];

  for (const msg of [...errLiteralSet].sort()) {
    const rtCount = countExactQuotedLiteral(rtSrc, msg);
    const bundleCount = countExactQuotedLiteral(bundleSrc, msg);
    const bareCount = countSubstring(bundleSrc, msg);
    const row = { message: msg, runtimeCount: rtCount, bundleQuotedCount: bundleCount, bundleBareCount: bareCount };

    if (msg === 'Illegal group reference') {
      // Extract verbatim surrounding bundle snippets for every bare occurrence
      const contexts = [];
      let pos = 0;
      while (true) {
        const idx = bundleSrc.indexOf(msg, pos);
        if (idx === -1) break;
        const start = Math.max(0, idx - 22);
        const end = Math.min(bundleSrc.length, idx + msg.length + 34);
        contexts.push(bundleSrc.slice(start, end));
        pos = idx + msg.length;
      }
      knownCollisions.push({
        ...row,
        contexts,
        re2jsVerified: rtCount === 1 && bundleCount === 2 && bareCount === 3,
      });
    } else if (rtCount === 1) {
      if (bundleCount === 1) retainedSingle.push(row);
      else if (bundleCount === 0) shakenSingle.push(row);
      else unexpectedSingle.push(row);
    } else if (rtCount > 1) {
      if (bundleCount <= rtCount) multiOk.push(row);
      else multiExceeded.push(row);
    }
  }

  const runtimeDedupOk =
    shapes.allUseSharedRuntime &&
    structuralSentinels.every((s) => s.ok) &&
    retainedSingle.length > 0 &&
    unexpectedSingle.length === 0 &&
    multiExceeded.length === 0 &&
    knownCollisions.every((k) => k.re2jsVerified);

  // 4. Compiler leakage tokens (38 tokens, bare substring)
  const compilerHits = [];
  for (const tok of COMPILER_LEAKAGE_TOKENS) {
    const hits = countSubstring(bundleSrc, tok);
    if (hits > 0) compilerHits.push({ token: tok, hits });
  }

  // 5. Server-sidecar leakage (4 dynamic families)
  // Family A: unique transition requirement names (matched quoted to avoid bare SDK "authenticated")
  const reqNames = new Set();
  let totalIncludedReqRows = 0;
  for (const e of shapes.allEntries) {
    for (const low of e.lowerings) {
      if (Array.isArray(low.rows)) {
        for (const r of low.rows) {
          if (r.included) {
            totalIncludedReqRows++;
            reqNames.add(r.requirement);
          }
        }
      }
    }
  }
  const reqHits = [];
  const reqBareFalsePositives = [];
  for (const name of [...reqNames].sort()) {
    const qHits = countExactQuotedLiteral(bundleSrc, name);
    if (qHits > 0) reqHits.push({ name, quotedHits: qHits });
    const bHits = countSubstring(bundleSrc, name);
    if (qHits === 0 && bHits > 0) reqBareFalsePositives.push({ name, bareHits: bHits });
  }

  // Family B: unique function-sidecar export names (bare & quoted)
  const fnExports = new Set();
  for (const e of shapes.allEntries) {
    if (e.kind === 'function') {
      for (const ex of e.exports) fnExports.add(ex);
    }
  }
  const fnExportHits = [];
  for (const ex of [...fnExports].sort()) {
    const bareHits = countSubstring(bundleSrc, ex);
    const quotedHits = countExactQuotedLiteral(bundleSrc, ex);
    if (bareHits > 0 || quotedHits > 0) fnExportHits.push({ name: ex, bareHits, quotedHits });
  }

  // Family C: unique >=8-char underscore string literals in 77 sidecars absent from 12 browser modules & shared runtime
  const allowedLiterals = new Set(rtQuotedCounts.keys());
  for (const e of shapes.browserModules) {
    const qs = collectQuotedStringCounts(readRepoText(e.mjsPath));
    for (const k of qs.keys()) allowedLiterals.add(k);
  }
  const sidecarUnderscoreLiterals = new Set();
  const identLitRe = /^[a-z][a-z0-9_]{7,}$/;
  for (const e of shapes.allEntries) {
    if (e.kind === 'boundedModule') continue;
    const qs = collectQuotedStringCounts(readRepoText(e.mjsPath));
    for (const k of qs.keys()) {
      if (k.includes('_') && identLitRe.test(k) && !allowedLiterals.has(k)) {
        sidecarUnderscoreLiterals.add(k);
      }
    }
  }
  const underscoreHits = [];
  for (const lit of [...sidecarUnderscoreLiterals].sort()) {
    const qHits = countExactQuotedLiteral(bundleSrc, lit);
    if (qHits > 0) underscoreHits.push({ literal: lit, quotedHits: qHits });
  }

  // Family D: 8 RTDB markers
  const rtdbHits = [];
  for (const mk of RTDB_LEAKAGE_MARKERS) {
    const hits = countSubstring(bundleSrc, mk);
    if (hits > 0) rtdbHits.push({ marker: mk, hits });
  }

  const sidecarLeakageOk =
    sidecarProdEdges.length === 0 &&
    unexpectedProdEdges.length === 0 &&
    prodRtdbRulesImporters.length === 0 &&
    reqHits.length === 0 &&
    fnExportHits.length === 0 &&
    underscoreHits.length === 0 &&
    rtdbHits.length === 0;

  return {
    importGraph: {
      scannedFiles: sourceFiles.length,
      browserModuleCount: browserMjsSet.size,
      browserModulesImportedCount: new Set(browserProdEdges.map((e) => e.to)).size,
      prodGeneratedEdgeCount: prodGeneratedEdges.length,
      browserProdEdgeCount: browserProdEdges.length,
      toolingOnlyEdgeCount: toolingOnlyEdges.length,
      toolingOnlyEdges,
      sidecarProdEdgeCount: sidecarProdEdges.length,
      unexpectedProdEdgeCount: unexpectedProdEdges.length,
      prodRtdbRulesImporterCount: prodRtdbRulesImporters.length,
      testGeneratedEdgeCount: testGeneratedEdges.length,
      importersByModule: Object.fromEntries(
        [...prodImportersByModule.entries()]
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([k, v]) => [k, [...new Set(v)].sort()]),
      ),
    },
    sharedRuntimeCopies: runtimeDedupOk ? 1 : -1,
    runtimeDedupOk,
    structuralSentinels,
    errorLiterals: {
      totalLexed: errLiteralSet.size,
      retainedSingleCount: retainedSingle.length,
      shakenSingleCount: shakenSingle.length,
      multiOkCount: multiOk.length,
      multiExceededCount: multiExceeded.length,
      unexpectedSingleCount: unexpectedSingle.length,
      knownCollisionCount: knownCollisions.length,
      shakenSingleMessages: shakenSingle.map((r) => r.message),
      sampleRetainedSingle: retainedSingle.slice(0, 12),
      multiOkSample: multiOk.slice(0, 12),
      multiExceeded,
      unexpectedSingle,
      knownCollisions,
    },
    compilerLeakage: {
      checkedCount: COMPILER_LEAKAGE_TOKENS.length,
      hitCount: compilerHits.length,
      hits: compilerHits,
      ok: compilerHits.length === 0,
    },
    sidecarLeakage: {
      ok: sidecarLeakageOk,
      transitionRequirements: {
        totalIncludedRows: totalIncludedReqRows,
        uniqueChecked: reqNames.size,
        quotedHitCount: reqHits.length,
        hits: reqHits,
        bareSubstringFalsePositives: reqBareFalsePositives,
      },
      functionExports: {
        uniqueChecked: fnExports.size,
        hitCount: fnExportHits.length,
        hits: fnExportHits,
      },
      uniqueUnderscoreLiterals: {
        uniqueChecked: sidecarUnderscoreLiterals.size,
        quotedHitCount: underscoreHits.length,
        hits: underscoreHits,
      },
      rtdbMarkers: {
        checkedCount: RTDB_LEAKAGE_MARKERS.length,
        hitCount: rtdbHits.length,
        hits: rtdbHits,
      },
    },
  };
}

// ---------------------------------------------------------------------------
// Section 4: Quiescent Hot-Step Latency Benchmarks (exact baseline parity)
// ---------------------------------------------------------------------------

function runPoolBenchmark(poolBase) {
  const shot = poolBase.shot;
  const warmup = poolBase.warmup;
  const iterations = poolBase.timing.iterations;
  const ref = poolBase.reference;

  const isValid = poolValidShot(shot);
  const checkParity = (res) => {
    const ballsExact =
      res.balls.length === ref.balls.length &&
      res.balls.every((v, i) => Object.is(v, ref.balls[i]));
    const pottedExact =
      res.newlyPotted.length === ref.newlyPotted.length &&
      res.newlyPotted.every((v, i) => Object.is(v, ref.newlyPotted[i]));
    return {
      validShotMatch: isValid === poolBase.validShot,
      framesCountMatch: res.frames.length === ref.framesCount,
      newlyPottedMatch: pottedExact,
      scratchMatch: res.scratch === ref.scratch,
      ballsMatch: ballsExact,
      actualFramesCount: res.frames.length,
      actualScratch: res.scratch,
      actualNewlyPotted: res.newlyPotted,
      actualBallsLen: res.balls.length,
      ok:
        isValid === poolBase.validShot &&
        res.frames.length === ref.framesCount &&
        pottedExact &&
        res.scratch === ref.scratch &&
        ballsExact,
    };
  };

  let lastRes = null;
  for (let i = 0; i < warmup; i++) {
    lastRes = poolSimulate(POOL_RACK, [], shot);
  }
  const samples = [];
  for (let i = 0; i < iterations; i++) {
    const t0 = performance.now();
    lastRes = poolSimulate(POOL_RACK, [], shot);
    samples.push(performance.now() - t0);
  }

  const parity = checkParity(lastRes);
  return {
    description: poolBase.description,
    shot,
    warmup,
    parity,
    ...compareTimings(summarizeTimings(samples), poolBase.timing),
  };
}

function deepObjectIs(a, b) {
  if (Object.is(a, b)) return true;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (let i = 0; i < ka.length; i++) {
    if (ka[i] !== kb[i]) return false;
    if (!deepObjectIs(a[ka[i]], b[kb[i]])) return false;
  }
  return true;
}

function runAirHockeyBenchmark(ahBase) {
  const ticks = ahBase.ticks;
  const seed = ahBase.seed;
  const warmup = ahBase.warmup;
  const itBoth = ahBase.stepAndAutopilot.iterations;
  const itStep = ahBase.stepOnly.iterations;
  const ref = ahBase.reference;

  const preHost = new Array(ticks);
  const preGuest = new Array(ticks);

  const runBoth = (captureInputs) => {
    let r = seed;
    const random = () => (r = (r * 16807) % 2147483647) / 2147483647;
    let world = ahInitialWorld();
    let plan = { host: { aim: 0, guard: 48 }, guest: { aim: 0, guard: 48 } };
    let goals = 0;
    for (let i = 0; i < ticks; i++) {
      if (ahWinner(world.score)) world = ahInitialWorld();
      if (i % 60 === 0) {
        plan = {
          host: { aim: random() * 2 - 1, guard: random() < 0.5 ? 8 : 88 },
          guest: { aim: random() * 2 - 1, guard: random() < 0.5 ? 8 : 88 },
        };
      }
      const hIn = ahAutopilot('host', world, plan.host);
      const gIn = ahAutopilot('guest', world, plan.guest);
      if (captureInputs) {
        preHost[i] = hIn;
        preGuest[i] = gIn;
      }
      const s = ahStep(world, hIn, gIn);
      world = s.world;
      if (s.goal) goals++;
    }
    return { world, goals };
  };

  const runStepOnly = () => {
    let world = ahInitialWorld();
    let goals = 0;
    for (let i = 0; i < ticks; i++) {
      if (ahWinner(world.score)) world = ahInitialWorld();
      const s = ahStep(world, preHost[i], preGuest[i]);
      world = s.world;
      if (s.goal) goals++;
    }
    return { world, goals };
  };

  // Capture deterministic autopilot targets once, then run warmup + timed loops
  const captured = runBoth(true);
  const check = (out) => {
    const digest = sha256Text(JSON.stringify(out.world));
    const worldExact = deepObjectIs(out.world, ref.finalWorld);
    return {
      goals: out.goals,
      goalsMatch: out.goals === ref.goals,
      sha256: digest,
      sha256Match: digest === ref.finalWorldJsonSha256,
      worldExact,
      ok: out.goals === ref.goals && digest === ref.finalWorldJsonSha256 && worldExact,
    };
  };

  let lastBoth = captured;
  for (let i = 0; i < warmup; i++) lastBoth = runBoth(false);
  const bothSamples = [];
  for (let i = 0; i < itBoth; i++) {
    const t0 = performance.now();
    lastBoth = runBoth(false);
    bothSamples.push(performance.now() - t0);
  }

  let lastStep = null;
  for (let i = 0; i < warmup; i++) lastStep = runStepOnly();
  const stepSamples = [];
  for (let i = 0; i < itStep; i++) {
    const t0 = performance.now();
    lastStep = runStepOnly();
    stepSamples.push(performance.now() - t0);
  }

  const parityBoth = check(lastBoth);
  const parityStep = check(lastStep);

  return {
    description: ahBase.description,
    ticks,
    seed,
    warmup,
    parity: {
      stepAndAutopilot: parityBoth,
      stepOnly: parityStep,
      ok: parityBoth.ok && parityStep.ok,
    },
    stepAndAutopilot: compareTimings(summarizeTimings(bothSamples), ahBase.stepAndAutopilot),
    stepOnly: compareTimings(summarizeTimings(stepSamples), ahBase.stepOnly),
  };
}

function runChessBenchmark(chessBase) {
  const playSeq = (seq) =>
    seq.reduce(
      (p, [f, t]) => chessApplyMove(p, { from: chessSquareOf(f), to: chessSquareOf(t) }),
      chessInitialPosition(),
    );

  const positions = {
    posStarting: chessInitialPosition(),
    posMidgameCheck: playSeq([
      ['e2', 'e4'],
      ['e7', 'e5'],
      ['g1', 'f3'],
      ['b8', 'c6'],
      ['f1', 'c4'],
      ['f8', 'c5'],
      ['c2', 'c3'],
      ['g8', 'f6'],
      ['d2', 'd4'],
      ['e5', 'd4'],
      ['c3', 'd4'],
      ['c5', 'b4'],
    ]),
    posCastlingEnPassant: playSeq([
      ['e2', 'e4'],
      ['b7', 'b6'],
      ['e4', 'e5'],
      ['c8', 'b7'],
      ['g1', 'f3'],
      ['e7', 'e6'],
      ['f1', 'e2'],
      ['g8', 'e7'],
      ['b1', 'c3'],
      ['b8', 'c6'],
      ['d2', 'd4'],
      ['a7', 'a6'],
      ['c1', 'f4'],
      ['h7', 'h6'],
      ['d1', 'd2'],
      ['f7', 'f5'],
    ]),
  };

  const formatMoves = (moves) =>
    moves
      .map((m) => `${chessSquareName(m.from)}->${chessSquareName(m.to)}${m.promotion ?? ''}`)
      .sort();

  const callsPerPos = chessBase.callsPerPositionPerBatch;
  const warmupBatches = chessBase.warmupBatches;
  const combinedIters = chessBase.combinedBatchTiming.iterations;
  const posKeys = ['posStarting', 'posMidgameCheck', 'posCastlingEnPassant'];

  // Verify parity on each position
  const posParity = {};
  for (const key of posKeys) {
    const pos = positions[key];
    const ref = chessBase.positions[key];
    const moves = chessLegalMoves(pos);
    const formatted = formatMoves(moves);
    const digest = sha256Text(formatted.join(','));
    const actualInCheck = chessInCheck(pos);
    const moveSet = new Set(formatted);
    const verifiedPresent = (ref.verifiedMovesPresent ?? []).every((mv) => moveSet.has(mv));
    posParity[key] = {
      moveCount: moves.length,
      moveCountMatch: moves.length === ref.moveCount,
      inCheck: actualInCheck,
      inCheckMatch: actualInCheck === ref.inCheck,
      enPassant: pos.enPassant,
      enPassantMatch: pos.enPassant === ref.enPassant,
      verifiedMovesPresentOk: verifiedPresent,
      movesSha256: digest,
      movesSha256Match: digest === ref.movesSha256,
      ok:
        moves.length === ref.moveCount &&
        actualInCheck === ref.inCheck &&
        pos.enPassant === ref.enPassant &&
        verifiedPresent &&
        digest === ref.movesSha256,
    };
  }

  // Combined 3 x 500 = 1,500 calls/batch
  let sink = 0;
  const runCombinedBatch = () => {
    for (const key of posKeys) {
      const pos = positions[key];
      for (let c = 0; c < callsPerPos; c++) {
        sink += chessLegalMoves(pos).length;
      }
    }
  };
  for (let w = 0; w < warmupBatches; w++) runCombinedBatch();
  const combinedSamples = [];
  for (let i = 0; i < combinedIters; i++) {
    const t0 = performance.now();
    runCombinedBatch();
    combinedSamples.push(performance.now() - t0);
  }

  // Per-position 500 calls/batch
  const perPosition = {};
  for (const key of posKeys) {
    const pos = positions[key];
    const ref = chessBase.positions[key];
    const iters = ref.batchTiming.iterations;
    for (let w = 0; w < warmupBatches; w++) {
      for (let c = 0; c < callsPerPos; c++) sink += chessLegalMoves(pos).length;
    }
    const samples = [];
    for (let i = 0; i < iters; i++) {
      const t0 = performance.now();
      for (let c = 0; c < callsPerPos; c++) sink += chessLegalMoves(pos).length;
      samples.push(performance.now() - t0);
    }
    perPosition[key] = {
      parity: posParity[key],
      batchTiming: compareTimings(summarizeTimings(samples), ref.batchTiming),
    };
  }

  return {
    description: chessBase.description,
    callsPerPositionPerBatch: callsPerPos,
    warmupBatches,
    sinkCheck: sink,
    parityOk: posKeys.every((k) => posParity[k].ok),
    combinedBatchTiming: compareTimings(
      summarizeTimings(combinedSamples),
      chessBase.combinedBatchTiming,
    ),
    positions: perPosition,
  };
}

function runAllBenchmarks(baseline) {
  const loadAvgBefore = os.loadavg().map((v) => round(v, 2));
  const pool = runPoolBenchmark(baseline.hotStepBenchmarks.pool);
  const airHockey = runAirHockeyBenchmark(baseline.hotStepBenchmarks.airHockey);
  const chess = runChessBenchmark(baseline.hotStepBenchmarks.chess);
  const loadAvgAfter = os.loadavg().map((v) => round(v, 2));

  return {
    clock: 'performance.now() (ms, rounded to 4 decimals)',
    medianFormula: 'even n: (sorted[n/2 - 1] + sorted[n/2]) / 2; odd n: sorted[(n - 1) / 2]',
    p95Formula: 'nearest-rank: sorted[Math.min(n - 1, Math.ceil(0.95 * n) - 1)]',
    loadAvgBefore,
    loadAvgAfter,
    parityOk: pool.parity.ok && airHockey.parity.ok && chess.parityOk,
    pool,
    airHockey,
    chess,
  };
}

// ---------------------------------------------------------------------------
// Section 5: LOC & Lowering Breakdown
// ---------------------------------------------------------------------------

function auditLocAndLowering(baseline, shapes) {
  const gameOrder = Object.keys(baseline.loc.perGame);
  const perFile = [];
  const perGame = [];
  let missingTrailingLfBaselineMapped = 0;

  const measureGroup = (game, group, baseEntry) => {
    const curr = statRepoFile(baseEntry.path);
    if (!curr.trailingLf) missingTrailingLfBaselineMapped++;
    const rec = {
      game,
      group,
      path: baseEntry.path,
      baseLines: baseEntry.lines,
      baseBytes: baseEntry.bytes,
      currLines: curr.lines,
      currBytes: curr.bytes,
      deltaLines: curr.lines - baseEntry.lines,
      deltaBytes: curr.bytes - baseEntry.bytes,
      trailingLf: curr.trailingLf,
    };
    perFile.push(rec);
    return rec;
  };

  let sumLogic = 0;
  let sumHelper = 0;
  let sumRtdb = 0;
  let sumRules = 0;

  let totPolicyCount = 0;
  let totPolicyLines = 0;
  let totPolicyBytes = 0;
  let totConfigLines = 0;
  let totConfigBytes = 0;
  let totGenMjsCount = 0;
  let totGenMjsLines = 0;
  let totGenMjsBytes = 0;
  let totGenDmtsCount = 0;
  let totGenDmtsLines = 0;
  let totGenDmtsBytes = 0;
  let totGenRulesCount = 0;
  let totGenRulesLines = 0;
  let totGenRulesBytes = 0;
  let totGenTsCount = 0;
  let totGenTsLines = 0;
  let totGenTsBytes = 0;
  let totParityLines = 0;
  let totParityBytes = 0;
  let totTapeCount = 0;
  let totTapeBytes = 0;
  const tapesWithoutTrailingLf = [];

  for (const game of gameOrder) {
    const bg = baseline.loc.perGame[game];
    const logicRec = measureGroup(game, 'logic', bg.files.logic);
    const helperRecs = bg.files.helpers.map((f) => measureGroup(game, 'helper', f));
    const rtdbRecs = bg.files.rtdb.map((f) => measureGroup(game, 'rtdb', f));
    const rulesRecs = bg.files.rules.map((f) => measureGroup(game, 'rules', f));

    const currLogicLines = logicRec.currLines;
    const currHelperLines = helperRecs.reduce((s, r) => s + r.currLines, 0);
    const currRtdbLines = rtdbRecs.reduce((s, r) => s + r.currLines, 0);
    const currPureTsLines = currLogicLines + currHelperLines + currRtdbLines;
    const currRulesLines = rulesRecs.reduce((s, r) => s + r.currLines, 0);

    sumLogic += currLogicLines;
    sumHelper += currHelperLines;
    sumRtdb += currRtdbLines;
    sumRules += currRulesLines;

    const gameDir = path.join(REPO_ROOT, 'games', game);
    const policyFiles = listFilesRecursive(path.join(gameDir, 'policies'), (_f, n) =>
      n.endsWith('.policy'),
    ).map((f) => statRepoFile(path.relative(REPO_ROOT, f)));
    const configStat = statRepoFile(`games/${game}/policy.config.mjs`);
    const genMjsFiles = listFilesRecursive(path.join(gameDir, 'src'), (_f, n) =>
      n.endsWith('.generated.mjs'),
    ).map((f) => statRepoFile(path.relative(REPO_ROOT, f)));
    const genDmtsFiles = listFilesRecursive(path.join(gameDir, 'src'), (_f, n) =>
      n.endsWith('.generated.d.mts'),
    ).map((f) => statRepoFile(path.relative(REPO_ROOT, f)));
    const genRulesFiles = fs
      .readdirSync(gameDir, { withFileTypes: true })
      .filter((d) => d.isFile() && d.name.endsWith('.generated.rules'))
      .map((d) => statRepoFile(`games/${game}/${d.name}`))
      .sort((a, b) => a.path.localeCompare(b.path));
    const genTsFiles = listFilesRecursive(path.join(gameDir, 'src'), (_f, n) =>
      n.endsWith('.generated.ts'),
    ).map((f) => statRepoFile(path.relative(REPO_ROOT, f)));
    const parityStat = statRepoFile(`games/${game}/src/policy-parity.test.ts`);
    const tapeFiles = listFilesRecursive(path.join(gameDir, 'src'), (_f, n) =>
      n.endsWith('-golden-tape.json'),
    ).map((f) => statRepoFile(path.relative(REPO_ROOT, f)));

    for (const t of tapeFiles) {
      if (!t.trailingLf) tapesWithoutTrailingLf.push(t.path);
    }

    const reportEntry = shapes.perGameReports.find((r) => r.game === game);
    const peakSigPct = reportEntry
      ? Math.max(...reportEntry.entries.map((e) => e.sourceChars.utilizationPct))
      : 0;
    const totalSigChars = reportEntry
      ? reportEntry.entries.reduce((s, e) => s + e.sourceChars.significant, 0)
      : 0;

    const sumL = (arr) => arr.reduce((s, f) => s + f.lines, 0);
    const sumB = (arr) => arr.reduce((s, f) => s + f.bytes, 0);

    const gPolicy = { count: policyFiles.length, lines: sumL(policyFiles), bytes: sumB(policyFiles), totalSigChars, peakSigPct };
    const gGenMjs = { count: genMjsFiles.length, lines: sumL(genMjsFiles), bytes: sumB(genMjsFiles) };
    const gGenDmts = { count: genDmtsFiles.length, lines: sumL(genDmtsFiles), bytes: sumB(genDmtsFiles) };
    const gGenRules = {
      count: genRulesFiles.length,
      lines: sumL(genRulesFiles),
      bytes: sumB(genRulesFiles),
      files: genRulesFiles.map((f) => ({ path: f.path, lines: f.lines, bytes: f.bytes })),
    };
    const gGenTs = {
      count: genTsFiles.length,
      lines: sumL(genTsFiles),
      bytes: sumB(genTsFiles),
      files: genTsFiles.map((f) => ({ path: f.path, lines: f.lines, bytes: f.bytes })),
    };
    const gTapes = { count: tapeFiles.length, bytes: sumB(tapeFiles) };

    totPolicyCount += gPolicy.count;
    totPolicyLines += gPolicy.lines;
    totPolicyBytes += gPolicy.bytes;
    totConfigLines += configStat.lines;
    totConfigBytes += configStat.bytes;
    totGenMjsCount += gGenMjs.count;
    totGenMjsLines += gGenMjs.lines;
    totGenMjsBytes += gGenMjs.bytes;
    totGenDmtsCount += gGenDmts.count;
    totGenDmtsLines += gGenDmts.lines;
    totGenDmtsBytes += gGenDmts.bytes;
    totGenRulesCount += gGenRules.count;
    totGenRulesLines += gGenRules.lines;
    totGenRulesBytes += gGenRules.bytes;
    totGenTsCount += gGenTs.count;
    totGenTsLines += gGenTs.lines;
    totGenTsBytes += gGenTs.bytes;
    totParityLines += parityStat.lines;
    totParityBytes += parityStat.bytes;
    totTapeCount += gTapes.count;
    totTapeBytes += gTapes.bytes;

    perGame.push({
      game,
      basePureTsLines: bg.pureTsTotalLines,
      currPureTsLines,
      deltaPureTsLines: currPureTsLines - bg.pureTsTotalLines,
      baseLogicLines: bg.logicLines,
      currLogicLines,
      baseHelperLines: bg.helperLines,
      currHelperLines,
      baseRtdbLines: bg.rtdbRulesLines,
      currRtdbLines,
      baseRulesLines: bg.rulesLines,
      currRulesLines,
      deltaRulesLines: currRulesLines - bg.rulesLines,
      policies: gPolicy,
      config: { lines: configStat.lines, bytes: configStat.bytes },
      generatedMjs: gGenMjs,
      generatedDmts: gGenDmts,
      generatedRules: gGenRules,
      generatedTs: gGenTs,
      parityTest: { lines: parityStat.lines, bytes: parityStat.bytes },
      goldenTapes: gTapes,
    });
  }

  // 6 baseline rulesArtifacts
  const rulesArtifacts = [];
  for (const [key, b] of Object.entries(baseline.rulesArtifacts)) {
    const curr = statRepoFile(b.path);
    rulesArtifacts.push({
      key,
      path: b.path,
      baseLines: b.lines,
      baseBytes: b.bytes,
      currLines: curr.lines,
      currBytes: curr.bytes,
      deltaLines: curr.lines - b.lines,
      deltaBytes: curr.bytes - b.bytes,
      sha256: curr.sha256,
    });
  }

  const sharedRuntimeMjsStat = statRepoFile(SHARED_RUNTIME_MJS);
  const sharedRuntimeDmtsStat = statRepoFile(SHARED_RUNTIME_DMTS);
  const managedCompilerOutputs =
    totGenMjsCount +
    totGenDmtsCount +
    totGenRulesCount +
    totGenTsCount +
    2 + // shared runtime .mjs + .d.mts
    gameOrder.length; // lowering-report.json

  // Aggregate lowering counts & enumerate all compiler residuals dynamically
  const loweringTotals = {
    firestoreReqs: { total: 0, lowered: 0, residual: 0, incompleteDerive: 0 },
    firestoreFns: { total: 0, lowered: 0, residual: 0 },
    storageReqs: { total: 0, lowered: 0, residual: 0, incompleteDerive: 0 },
    rtdbReqs: { total: 0, lowered: 0, residual: 0, incompleteDerive: 0 },
    rtdbFns: { total: 0, lowered: 0, residual: 0 },
    maxTargetUnits: 0,
  };
  const perGameLowering = [];
  const compilerResiduals = [];

  for (const rep of shapes.perGameReports) {
    const t = rep.totals;
    for (const k of ['total', 'lowered', 'residual', 'incompleteDerive']) {
      loweringTotals.firestoreReqs[k] += t.requirements.firestore[k];
      loweringTotals.storageReqs[k] += t.requirements.storage[k];
      loweringTotals.rtdbReqs[k] += t.requirements.rtdb[k];
    }
    for (const k of ['total', 'lowered', 'residual']) {
      loweringTotals.firestoreFns[k] += t.functionLowerings.firestore[k];
      loweringTotals.rtdbFns[k] += t.functionLowerings.rtdb[k];
    }
    if (t.maxTargetUnits > loweringTotals.maxTargetUnits) {
      loweringTotals.maxTargetUnits = t.maxTargetUnits;
    }

    perGameLowering.push({
      game: rep.game,
      entries: t.entries,
      boundedModules: t.boundedModules,
      functions: t.functions,
      policies: t.policies,
      jsRawBytes: t.jsRawBytes,
      jsGzipBytes: t.jsGzipBytes,
      shapeConstructors: t.shapeConstructors,
      staticShapeAllocs: t.staticShapeAllocs,
      fastRecordAllocs: t.fastRecordAllocs,
      dynamicRecordFallbacks: t.dynamicRecordFallbacks,
      fallibleRecordWraps: t.fallibleRecordWraps,
      firestoreReqs: t.requirements.firestore,
      firestoreFns: t.functionLowerings.firestore,
      storageReqs: t.requirements.storage,
      rtdbReqs: t.requirements.rtdb,
      maxTargetUnits: t.maxTargetUnits,
    });

    for (const e of rep.entries) {
      for (const low of e.lowerings) {
        if (low.kind === 'function' && !low.lowerable) {
          compilerResiduals.push({
            game: rep.game,
            entryId: e.id,
            target: low.target,
            kind: 'function',
            exportName: low.exportName,
            diagnosticCodes: low.diagnosticCodes,
            reason: low.reason,
          });
        } else if (Array.isArray(low.rows)) {
          for (const row of low.rows) {
            if (row.included && !row.lowered) {
              compilerResiduals.push({
                game: rep.game,
                entryId: e.id,
                target: low.target,
                kind: 'policy',
                nodeKey: low.nodeKey ?? null,
                transitionName: low.transitionName,
                requirement: row.requirement,
                enforcement: row.enforcement,
                sourceUnits: row.sourceUnits,
                diagnosticCodes: row.diagnosticCodes,
                reason: row.reason,
              });
            }
          }
        }
      }
    }
  }

  return {
    countingMethod: baseline.loc.countingMethod,
    missingTrailingLfBaselineMapped,
    tapesWithoutTrailingLf,
    perFile,
    perGame,
    totals: {
      baseLogicTsLines: baseline.loc.totals.logicTsLines,
      currLogicTsLines: sumLogic,
      deltaLogicTsLines: sumLogic - baseline.loc.totals.logicTsLines,
      baseHelperTsLines: baseline.loc.totals.helperTsLines,
      currHelperTsLines: sumHelper,
      deltaHelperTsLines: sumHelper - baseline.loc.totals.helperTsLines,
      baseRtdbRulesTsLines: baseline.loc.totals.rtdbRulesTsLines,
      currRtdbRulesTsLines: sumRtdb,
      deltaRtdbRulesTsLines: sumRtdb - baseline.loc.totals.rtdbRulesTsLines,
      basePureTsTotalLines: baseline.loc.totals.pureTsTotalLines,
      currPureTsTotalLines: sumLogic + sumHelper + sumRtdb,
      deltaPureTsTotalLines: sumLogic + sumHelper + sumRtdb - baseline.loc.totals.pureTsTotalLines,
      handWrittenGameRulesFiles: baseline.loc.totals.handWrittenGameRulesFiles,
      baseHandWrittenGameRulesLines: baseline.loc.totals.handWrittenGameRulesLines,
      currHandWrittenGameRulesLines: sumRules,
      deltaHandWrittenGameRulesLines: sumRules - baseline.loc.totals.handWrittenGameRulesLines,
      policies: { count: totPolicyCount, lines: totPolicyLines, bytes: totPolicyBytes },
      configs: { count: gameOrder.length, lines: totConfigLines, bytes: totConfigBytes },
      generatedMjs: { count: totGenMjsCount, lines: totGenMjsLines, bytes: totGenMjsBytes },
      generatedDmts: { count: totGenDmtsCount, lines: totGenDmtsLines, bytes: totGenDmtsBytes },
      generatedRules: { count: totGenRulesCount, lines: totGenRulesLines, bytes: totGenRulesBytes },
      generatedTs: { count: totGenTsCount, lines: totGenTsLines, bytes: totGenTsBytes },
      sharedRuntimeMjs: { lines: sharedRuntimeMjsStat.lines, bytes: sharedRuntimeMjsStat.bytes },
      sharedRuntimeDmts: { lines: sharedRuntimeDmtsStat.lines, bytes: sharedRuntimeDmtsStat.bytes },
      loweringReports: gameOrder.length,
      managedCompilerOutputs,
      parityTests: { count: gameOrder.length, lines: totParityLines, bytes: totParityBytes },
      goldenTapes: { count: totTapeCount, bytes: totTapeBytes },
    },
    rulesArtifacts,
    lowering: {
      totals: loweringTotals,
      perGame: perGameLowering,
      compilerResiduals,
    },
  };
}

// ---------------------------------------------------------------------------
// Section 6: Direct AST EXPRESSION_BUDGET, tools/lint-rules.ts & Reversi Sentinels
// ---------------------------------------------------------------------------

function shortMatchPath(fullPath) {
  const prefix = '/databases/{database}/documents';
  if (fullPath.startsWith(prefix)) {
    const rest = fullPath.slice(prefix.length);
    return rest === '' ? '/' : rest;
  }
  return fullPath;
}

function analyzeFirestoreAst(source) {
  const ast = parseToAST(source);
  const lintRes = lintFirestoreRules(source);
  const violations = compileLimitViolations(ast);
  const costs = estimateExpressionCosts(ast);
  const allFns = collectDeclaredFunctions(ast);
  const fnMap = new Map(allFns.map((f) => [f.name, f]));
  const fnNames = new Set(fnMap.keys());
  const callGraph = buildCallGraph(allFns);
  const allRules = collectAllRules(ast.service.match);

  const nonInfoWarnings = lintRes.warnings.filter((w) => w.severity !== 'info');
  const infoWarnings = lintRes.warnings.filter((w) => w.severity === 'info');
  const exprLibInfo = infoWarnings.filter((w) => w.rule === 'EXPRESSION_LIBRARY_CALLS');
  const budgetWarnings = lintRes.warnings.filter((w) => w.rule === 'EXPRESSION_BUDGET');

  const blockMap = new Map();
  const ensureBlock = (fullPath) => {
    if (!blockMap.has(fullPath)) {
      blockMap.set(fullPath, {
        blockPath: fullPath,
        shortPath: shortMatchPath(fullPath),
        ruleCount: 0,
        maxGrantCost: 0,
        maxDenyCost: 0,
        maxGetCallCount: 0,
        maxLetBindings: 0,
        maxLetBindingsFunction: null,
        infoCount: 0,
      });
    }
    return blockMap.get(fullPath);
  };

  const ruleIdxToMatchPath = new Map();
  for (const r of costs.rules) {
    const fullPath = r.matchPath ?? r.blockPath;
    ruleIdxToMatchPath.set(r.ruleIndex, fullPath);
    const b = ensureBlock(fullPath);
    b.ruleCount++;
    if (r.grantCost !== null && r.grantCost > b.maxGrantCost) {
      b.maxGrantCost = r.grantCost;
    }
  }
  for (const bl of costs.blocks) {
    const b = ensureBlock(bl.matchPath ?? bl.blockPath);
    if (bl.denyCost > b.maxDenyCost) {
      b.maxDenyCost = bl.denyCost;
    }
  }

  for (let i = 0; i < allRules.length; i++) {
    const r = allRules[i];
    const fullPath = ruleIdxToMatchPath.get(i) ?? r.path;
    const b = ensureBlock(fullPath);
    const gets = countDocumentAccessCalls(r.rule.condition, fnMap);
    if (gets > b.maxGetCallCount) b.maxGetCallCount = gets;

    // Transitive reachable functions for maxLetBindings within this match block
    const direct = countFunctionCallSites(r.rule.condition, fnNames);
    const visited = new Set(direct.keys());
    const queue = [...visited];
    while (queue.length > 0) {
      const fnName = queue.shift();
      const fn = fnMap.get(fnName);
      if (fn && fn.lets.length > b.maxLetBindings) {
        b.maxLetBindings = fn.lets.length;
        b.maxLetBindingsFunction = fn.name;
      }
      for (const callee of callGraph.get(fnName) ?? []) {
        if (!visited.has(callee)) {
          visited.add(callee);
          queue.push(callee);
        }
      }
    }
  }

  for (const w of exprLibInfo) {
    const ri = w.location?.ruleIndex;
    const fullPath =
      typeof ri === 'number' && ruleIdxToMatchPath.has(ri)
        ? ruleIdxToMatchPath.get(ri)
        : w.location?.matchPath;
    if (fullPath && blockMap.has(fullPath)) {
      blockMap.get(fullPath).infoCount++;
    }
  }

  const blocks = [...blockMap.values()];
  const infoSumByBlock = blocks.reduce((s, b) => s + b.infoCount, 0);
  const maxGrantCost = Math.max(0, ...blocks.map((b) => b.maxGrantCost));
  const maxDenyCost = Math.max(0, ...blocks.map((b) => b.maxDenyCost));
  const maxGrantBlock = blocks.find((b) => b.maxGrantCost === maxGrantCost)?.shortPath ?? null;
  const maxDenyBlock = blocks.find((b) => b.maxDenyCost === maxDenyCost)?.shortPath ?? null;

  return {
    metrics: lintRes.metrics,
    uniqueFunctionCount: fnMap.size,
    declaredFunctionCount: allFns.length,
    allowRuleCount: costs.rules.length,
    methodBlockCount: costs.blocks.length,
    matchBlockCount: blocks.length,
    maxGrantCost,
    maxGrantBlock,
    maxDenyCost,
    maxDenyBlock,
    compileLimitViolationsCount: violations.length,
    compileLimitViolations: violations,
    budgetWarningCount: budgetWarnings.length,
    nonInfoWarningCount: nonInfoWarnings.length,
    nonInfoWarnings,
    infoCount: infoWarnings.length,
    expressionLibraryCallsInfoCount: exprLibInfo.length,
    infoSumReconciled: infoSumByBlock === exprLibInfo.length,
    infoSumByBlock,
    blocks,
  };
}

/** Build the 3 exact sentinel cases from games/reversi/src/rules.test.ts:495-561. */
function buildReversiRandomGameWrite(seed, write) {
  const random = mulberry32(seed);
  let doc = joinedMatch(createdMatch(revGame, 'host-uid'), 'guest-uid');
  while (doc.status === 'playing') {
    const moves = revLegalMoves(revPositionOf(doc.board, doc.currentTurn));
    const move = moves.length === 0 ? null : moves[Math.floor(random() * moves.length)];
    if (doc.moveCount + 1 === write && move !== null) return { doc, sq: move };
    doc = { ...doc, ...(move === null ? revPassUpdate(doc) : revMoveUpdate(doc, move)) };
  }
  throw new Error(`Reversi sentinel: seed ${seed} has no move at write ${write}`);
}

async function seedReversiDocs(rulesSrc, defs) {
  const sandbox = initializeSandbox();
  getFirestore(sandbox.withAuth({ uid: 'admin', token: { admin: true } })).setRules(rulesSrc);
  const hostDb = getFirestore(sandbox.withAuth({ uid: 'host-uid' }));
  const guestDb = getFirestore(sandbox.withAuth({ uid: 'guest-uid' }));
  const seeded = [];
  for (const d of defs) {
    const matchDocPath = revMatchPath(d.id);
    const fresh = { ...createdMatch(revGame, 'host-uid'), createdAt: FieldValue.serverTimestamp() };
    const b1 = hostDb.batch();
    b1.set(hostDb.doc(matchDocPath), fresh);
    await b1.commit();
    const stored1 = sandbox.admin.getDocument(matchDocPath);
    const joined = joinedMatch(stored1, 'guest-uid');
    const b2 = guestDb.batch();
    b2.update(guestDb.doc(matchDocPath), { guest: joined.guest, status: joined.status });
    await b2.commit();
    const map = revToMap(d.board);
    sandbox.admin.setDocument(matchDocPath, {
      ...sandbox.admin.getDocument(matchDocPath),
      board: map,
      prevBoard: map,
      counts: revCounts(d.board),
      currentTurn: d.seat,
      moveCount: d.moveCount,
    });
    seeded.push({
      path: matchDocPath,
      doc: JSON.parse(JSON.stringify(sandbox.admin.getDocument(matchDocPath))),
    });
  }
  return seeded;
}

function measureReversiBatch(rulesSrc, seededList, defs) {
  const simCases = defs.map((d, i) => {
    const { path: matchDocPath, doc } = seededList[i];
    const after = { ...doc, ...revMoveUpdate(doc, d.sq) };
    return {
      description: d.label,
      expectation: 'ALLOW',
      method: 'update',
      path: matchDocPath,
      auth: { uid: doc.currentTurn === 'host' ? 'host-uid' : 'guest-uid' },
      resource: doc,
      data: after,
    };
  });
  const res = firestoreRules(rulesSrc).simulate(simCases).cases;
  return res.map((c) => ({
    decision: c.decision,
    cost: c.trace.flatMap((t) => t.expressionTrace ?? []).filter((e) => !e.skipped).length,
  }));
}

async function runReversiSentinels(baseRulesSrc, currRulesSrc) {
  const worst = buildReversiRandomGameWrite(8, 54);
  const next = buildReversiRandomGameWrite(33, 44);
  const c3Board = Array(64).fill('');
  for (const k of [
    '34', '35', '36', '37', '44', '55', '66', '77',
    '43', '53', '63', '73', '42', '32', '22', '23', '24',
  ]) {
    c3Board[revSquareOfKey(k)] = 'l';
  }
  for (const k of ['38', '88', '83', '51', '31', '11', '13', '15']) {
    c3Board[revSquareOfKey(k)] = 'd';
  }

  const defs = [
    {
      label: 'seed 8 write 54',
      id: 'budget8',
      board: revFromMap(worst.doc.board),
      seat: worst.doc.currentTurn,
      moveCount: worst.doc.moveCount,
      sq: worst.sq,
      cap: 678,
      productionRange: '797..802',
    },
    {
      label: 'seed 33 write 44',
      id: 'budget33',
      board: revFromMap(next.doc.board),
      seat: next.doc.currentTurn,
      moveCount: next.doc.moveCount,
      sq: next.sq,
      cap: 678,
      productionRange: '782..787',
    },
    {
      label: 'c3 in eight directions',
      id: 'budget-c3',
      board: c3Board,
      seat: 'host',
      moveCount: 20,
      sq: revSquareOfKey('33'),
      cap: 677,
      productionRange: '767..772',
    },
  ];

  const baseSeeds = await seedReversiDocs(baseRulesSrc, defs);
  const baseResults = measureReversiBatch(baseRulesSrc, baseSeeds, defs);
  const currSeeds = await seedReversiDocs(currRulesSrc, defs);
  const currResults = measureReversiBatch(currRulesSrc, currSeeds, defs);
  const cases = defs.map((d, i) => {
    const baseRes = baseResults[i];
    const currRes = currResults[i];
    return {
      label: d.label,
      cap: d.cap,
      productionRange: d.productionRange,
      baselineDecision: baseRes.decision,
      baselineCost: baseRes.cost,
      currentDecision: currRes.decision,
      currentCost: currRes.cost,
      delta: currRes.cost - baseRes.cost,
      ok:
        baseRes.decision === 'ALLOW' &&
        currRes.decision === 'ALLOW' &&
        currRes.cost <= d.cap,
    };
  });
  return {
    ok: cases.every((c) => c.ok),
    cases,
  };
}

async function auditRulesAndBudget(baseline, policyEntryPath) {
  const baseCommit = baseline.commit;
  const baseFsSrc = runGit(['show', `${baseCommit}:app/firestore.rules`]);
  const currFsSrc = readRepoText('app/firestore.rules');

  const baseAst = analyzeFirestoreAst(baseFsSrc);
  const currAst = analyzeFirestoreAst(currFsSrc);

  // Merge per-match-block comparison sorted by current maxGrantCost desc
  const baseByShort = new Map(baseAst.blocks.map((b) => [b.shortPath, b]));
  const blockComparison = currAst.blocks
    .slice()
    .sort((a, b) => {
      if (b.maxGrantCost !== a.maxGrantCost) return b.maxGrantCost - a.maxGrantCost;
      if (b.maxDenyCost !== a.maxDenyCost) return b.maxDenyCost - a.maxDenyCost;
      return a.shortPath.localeCompare(b.shortPath);
    })
    .map((c) => {
      const b = baseByShort.get(c.shortPath);
      return {
        shortPath: c.shortPath,
        blockPath: c.blockPath,
        baseRules: b?.ruleCount ?? 0,
        currRules: c.ruleCount,
        baseGrantCost: b?.maxGrantCost ?? 0,
        currGrantCost: c.maxGrantCost,
        deltaGrantCost: c.maxGrantCost - (b?.maxGrantCost ?? 0),
        baseDenyCost: b?.maxDenyCost ?? 0,
        currDenyCost: c.maxDenyCost,
        deltaDenyCost: c.maxDenyCost - (b?.maxDenyCost ?? 0),
        baseMaxGets: b?.maxGetCallCount ?? 0,
        currMaxGets: c.maxGetCallCount,
        deltaMaxGets: c.maxGetCallCount - (b?.maxGetCallCount ?? 0),
        baseMaxLets: b?.maxLetBindings ?? 0,
        baseMaxLetsFn: b?.maxLetBindingsFunction ?? null,
        currMaxLets: c.maxLetBindings,
        currMaxLetsFn: c.maxLetBindingsFunction ?? null,
        baseInfoCount: b?.infoCount ?? 0,
        currInfoCount: c.infoCount,
        deltaInfoCount: c.infoCount - (b?.infoCount ?? 0),
      };
    });

  // Read-only run of `bun tools/lint-rules.ts` (NOT `bun run lint`, which calls `rules:resolve`)
  const lintProc = spawnSync('bun', ['tools/lint-rules.ts'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 4 * 1024 * 1024,
  });
  const lintLines = lintProc.stdout
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const budgetLine = lintLines.find((l) => l.startsWith('EXPRESSION_BUDGET:')) ?? null;
  const storageLine = lintLines.find((l) => l.startsWith('app/storage.rules:')) ?? null;
  const lintInfoLines = lintLines.filter((l) => l.startsWith('info EXPRESSION_LIBRARY_CALLS'));

  // Inspect tools/lint-rules.ts line 16 vs linter.js template directly from disk
  const lintToolLines = readRepoText('tools/lint-rules.ts').split('\n');
  const lintToolLine16 = (lintToolLines[15] ?? '').trim();
  const linterJsSrc = readRepoText('node_modules/pyric/dist/rules/linter/linter.js');
  const linterTemplateMatch = /can evaluate up to ~[^`]+/.exec(linterJsSrc);

  // Storage parse check
  const storageSrc = readRepoText('app/storage.rules');
  let storageParses = false;
  let storageVersion = null;
  let storageError = null;
  try {
    const parsedStorage = parseStorageRules(storageSrc);
    storageParses = true;
    storageVersion = parsedStorage?._version ?? parsedStorage?.version ?? null;
  } catch (err) {
    storageError = err instanceof Error ? err.message : String(err);
  }
  const storageFnCount = countMatches(storageSrc, /\bfunction\s+[A-Za-z_][A-Za-z0-9_]*\s*\(/g);
  const storageFirestoreGetCount = countMatches(storageSrc, /\bfirestore\.get\s*\(/g);

  // RTDB parse/check (read-only)
  const rtdbJsonText = readRepoText('app/database.rules.json');
  const rtdbJson = JSON.parse(rtdbJsonText);
  const rtdbCheck = checkRtdbRules(() => compileRtdbRules(rtdbJson));
  const rtdbCheckProc = spawnSync('bun', ['tools/rtdb-rules.ts', '--check'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });

  // Optional offline compiler deploy-rejection helpers (../internal/index.js & ../internal/rtdb.js)
  let offlineDeployChecks = {
    available: false,
    rulesSourceRejection: null,
    rtdbRulesSourceRejection: null,
  };
  const internalDir = path.resolve(path.dirname(policyEntryPath), '../internal');
  const internalIndexPath = path.join(internalDir, 'index.js');
  const internalRtdbPath = path.join(internalDir, 'rtdb.js');
  if (fs.existsSync(internalIndexPath) && fs.existsSync(internalRtdbPath)) {
    try {
      const fsInternal = await import(pathToFileURL(internalIndexPath).href);
      const rtdbInternal = await import(pathToFileURL(internalRtdbPath).href);
      offlineDeployChecks = {
        available: true,
        rulesSourceRejection:
          typeof fsInternal.rulesSourceRejection === 'function'
            ? fsInternal.rulesSourceRejection(currFsSrc)
            : null,
        rtdbRulesSourceRejection:
          typeof rtdbInternal.rtdbRulesSourceRejection === 'function'
            ? rtdbInternal.rtdbRulesSourceRejection(rtdbJson)
            : null,
      };
    } catch {
      offlineDeployChecks = {
        available: false,
        rulesSourceRejection: null,
        rtdbRulesSourceRejection: null,
      };
    }
  }

  // Live 3 Reversi runtime cost sentinels (baseline 66e14d4 vs current)
  const reversiSentinels = await runReversiSentinels(baseFsSrc, currFsSrc);

  const budgetGateOk =
    currAst.budgetWarningCount === 0 &&
    currAst.compileLimitViolationsCount === 0 &&
    currAst.nonInfoWarningCount === 0 &&
    currAst.maxGrantCost < EXPRESSION_LIMIT &&
    currAst.maxDenyCost < EXPRESSION_LIMIT &&
    currAst.infoSumReconciled &&
    baseAst.infoSumReconciled &&
    lintProc.status === 0 &&
    storageParses &&
    rtdbCheck.ok &&
    rtdbCheckProc.status === 0 &&
    reversiSentinels.ok &&
    offlineDeployChecks.rulesSourceRejection === null &&
    offlineDeployChecks.rtdbRulesSourceRejection === null;

  return {
    expressionLimit: EXPRESSION_LIMIT,
    budgetGateOk,
    baselineCommit: baseCommit,
    baseline: baseAst,
    current: currAst,
    blockComparison,
    lintTool: {
      exitCode: lintProc.status,
      budgetLine,
      storageLine,
      infoLineCount: lintInfoLines.length,
      line16Source: lintToolLine16,
      regexMatchesLinterTemplate: /~(\d+) expression nodes/.test(
        '~818 expressions for a request it grants',
      ),
      linterTemplateSnippet: linterTemplateMatch ? linterTemplateMatch[0] : null,
      staleRegexDetected: lintToolLine16.includes('expression nodes'),
    },
    storage: {
      parses: storageParses,
      version: storageVersion,
      error: storageError,
      functionCount: storageFnCount,
      syntacticFirestoreGetCount: storageFirestoreGetCount,
    },
    rtdb: {
      checkOk: rtdbCheck.ok,
      errorCount: (rtdbCheck.errors ?? []).length,
      warnings: (rtdbCheck.warnings ?? []).map((w) => ({
        code: w.code ?? w.rule ?? 'WARNING',
        path: w.path ?? w.location?.path ?? null,
        rule: w.rule ?? null,
        message: w.message,
      })),
      cliCheckExitCode: rtdbCheckProc.status,
      cliCheckStdout: rtdbCheckProc.stdout.trim(),
    },
    offlineDeployChecks,
    reversiSentinels,
  };
}

// ---------------------------------------------------------------------------
// Markdown renderer (strictly derived from live measured payload!)
// ---------------------------------------------------------------------------

function renderMarkdownReport(data) {
  const { meta, gates, bundle, shapes, dedup, benchmarks, loc, rules, artifacts } = data;
  const js = bundle.jsAssets[0];
  const bt = bundle.totals;
  const rt = bundle.sharedRuntime;
  const lines = [];

  const push = (...ls) => lines.push(...ls);

  push('# Wave 4A Audit — Bundle Size, Shared-Runtime Dedup, Static Shapes, Hot-Step Latency, LOC & `EXPRESSION_BUDGET`');
  push('');
  push(`- **Generated (UTC):** \`${meta.generatedAt}\``);
  push(`- **Generator Command:** \`bun scripts/audit-arcade-metrics.mjs --write\` (strictly read-only over \`games/\`, \`packages/\`, \`app/\`, \`tools/\`, and \`out/baseline.json\`)`);
  push(`- **Branch / Base Commit:** \`${meta.branch}\` off \`${meta.headShort}\` (\`${meta.headFull}\`)`);
  push(`- **Baseline Snapshot:** \`out/baseline.json\` (\`schemaVersion: ${meta.baselineSchemaVersion}\`, captured \`${meta.baselineCapturedAt}\`, commit \`${meta.baselineCommit}\`, SHA-256 \`${artifacts['out/baseline.json'].sha256.slice(0, 12)}…\`)`);
  push(`- **Offline Compiler (read-only):** \`${meta.compilerEntry}\` (\`HEAD ${meta.compilerHead}\`, tree \`${meta.compilerTree}\` == \`${meta.compilerUpstreamAlias}\`)`);
  push(`- **Host / Runtime:** Bun \`${meta.bunVersion}\` (JSC)${bundle.nodeVersion ? ` / Node \`${bundle.nodeVersion}\` (zlib reference probe only)` : ''}, \`${meta.platform}/${meta.arch}\`, ${meta.cpuCount} CPUs (\`${meta.cpuModel}\`)`);
  push('');
  push('---');
  push('');

  // §1. Executive Summary & Gate Check
  push('## 1. Executive Summary & Gate Check');
  push('');
  push(`> **Critical Rule (R5 — No Invented Thresholds):** Bundle size and hot-step latency values are measured and recorded **objectively** against \`out/baseline.json\` with **zero extra numeric pass/fail thresholds** beyond the four explicit contract gates below (plus exact deterministic output-parity assertions on the three hot-step benchmarks and byte/shape cross-checks against \`games/*/out/lowering-report.json\`).`);
  push('');
  push('| # | Contract Gate / Integrity Check | Requirement | Measured Value | Verdict |');
  push('|---:|---|---|---|:-:|');
  push(`| 1 | **\`EXPRESSION_BUDGET\` (Firestore AST + lint)** | \`< ${rules.expressionLimit}\` across all rules/blocks, \`0\` warnings, \`0\` compile-limit violations | Direct AST: max grant **\`${rules.current.maxGrantCost}\`** (\`${rules.current.maxGrantBlock}\`, ${rules.expressionLimit - rules.current.maxGrantCost} spare), max deny **\`${rules.current.maxDenyCost}\`** (\`${rules.current.maxDenyBlock}\`, ${rules.expressionLimit - rules.current.maxDenyCost} spare), \`${rules.current.budgetWarningCount}\` warnings, \`${rules.current.compileLimitViolationsCount}\` compile-limit violations; \`tools/lint-rules.ts\`: \`${rules.lintTool.budgetLine}\` *(see §6.2 regex caveat)* | **${gates.expressionBudget ? 'PASS' : 'FAIL'}** |`);
  push(`| 2 | **Shared \`@pyric/rules\` runtime dedup** | Strictly **\`1×\`** copy in \`app/dist\` | **\`${dedup.sharedRuntimeCopies}×\`** in \`${js.filename}\` (${shapes.allEntries.length}/${shapes.allEntries.length} \`.generated.mjs\` use \`${EXPECTED_RUNTIME_IMPORT}\`; 4/4 structural sentinels \`1×\`; ${dedup.errorLiterals.retainedSingleCount} retained single-occ error literals \`1×\`, ${dedup.errorLiterals.shakenSingleCount} tree-shaken \`0×\`, ${dedup.errorLiterals.multiOkCount} multi-occ \`bundle <= rt\`, 1 verified \`re2js\` collision) | **${gates.sharedRuntimeSingleCopy ? 'PASS' : 'FAIL'}** |`);
  push(`| 3 | **Compiler / \`compilePolicy\` leakage** | **\`0\`** hits in \`app/dist\` | **\`${dedup.compilerLeakage.hitCount} / ${dedup.compilerLeakage.checkedCount}\`** compiler tokens in \`${js.filename}\` | **${gates.zeroCompilerLeakage ? 'PASS' : 'FAIL'}** |`);
  push(`| 4 | **Server-sidecar / rules / RTDB leakage** | **\`0\`** hits in \`app/dist\` | **\`0 / ${dedup.sidecarLeakage.transitionRequirements.uniqueChecked}\`** quoted transition requirements, **\`0 / ${dedup.sidecarLeakage.functionExports.uniqueChecked}\`** function-sidecar exports, **\`0 / ${dedup.sidecarLeakage.uniqueUnderscoreLiterals.uniqueChecked}\`** quoted unique underscore literals, **\`0 / ${dedup.sidecarLeakage.rtdbMarkers.checkedCount}\`** RTDB markers, **\`${dedup.importGraph.sidecarProdEdgeCount}\`** non-test sidecar imports | **${gates.zeroSidecarLeakage ? 'PASS' : 'FAIL'}** |`);
  if (benchmarks) {
    push(`| 5 | **Hot-step benchmark output parity** | 100% exact match vs \`out/baseline.json\` | \`pool\` (\`${benchmarks.pool.parity.actualFramesCount}\` frames + 32 ints), \`airHockey\` (\`goals=${benchmarks.airHockey.parity.stepAndAutopilot.goals}\`, SHA \`${benchmarks.airHockey.parity.stepAndAutopilot.sha256.slice(0, 8)}…\` on both variants), \`chess\` (3/3 move counts & sorted CSV SHA-256) | **${gates.benchmarkParity ? 'PASS' : 'FAIL'}** |`);
  } else {
    push('| 5 | **Hot-step benchmark output parity** | 100% exact match vs \`out/baseline.json\` | *Skipped (`--no-bench`)* | **SKIP** |');
  }
  push(`| 6 | **Lowering-report disk cross-check** | 10/10 \`schemaVersion=1\`, exact bytes & 5 shape counters | \`${shapes.allEntries.length}/${shapes.allEntries.length}\` entries matched disk raw, Bun gz9, and independent shape parses (\`${shapes.mismatches.length}\` mismatches); \`${loc.totals.managedCompilerOutputs}\` managed outputs reconciled | **${gates.loweringReportParity ? 'PASS' : 'FAIL'}** |`);
  push(`| 7 | **Storage / RTDB / Reversi live sentinels** | Storage parses, RTDB clean, 3 Reversi sentinels \`<= cap\` | Storage v${rules.storage.version ?? '?'} parses; RTDB \`ok=${rules.rtdb.checkOk}\` (${rules.rtdb.errorCount} errors, ${rules.rtdb.warnings.length} root warnings); Reversi \`${rules.reversiSentinels.cases.map((c) => c.currentCost).join('/')}\` \`<=\` \`${rules.reversiSentinels.cases.map((c) => c.cap).join('/')}\` | **${rules.storage.parses && rules.rtdb.checkOk && rules.reversiSentinels.ok ? 'PASS' : 'FAIL'}** |`);
  push('');
  push(`**Overall Gate Verdict:** **\`${gates.allPassed ? 'PASS' : 'FAIL'}\`** (${Object.values(gates).filter((v) => v === false).length} failures).`);
  push('');
  push('**Objective Metric Highlights (R5 — informational, no extra threshold):**');
  push(`- **JS Bundle (\`${js.filename}\`):** \`${fmtInt(bt.baselineJsRawBytes)} B\` → **\`${fmtInt(bt.totalJsRawBytes)} B\`** raw (\`${fmtDeltaIntPct(bt.totalJsRawBytes, bt.baselineJsRawBytes)}\`); Bun gz9 \`${fmtInt(bt.baselineJsGzip9Bytes)} B\` → **\`${fmtInt(bt.totalJsBunGzip9Bytes)} B\`** (\`${fmtDeltaIntPct(bt.totalJsBunGzip9Bytes, bt.baselineJsGzip9Bytes)}\`)${js.nodeGzip6Bytes !== null ? `; Node gz6 \`${fmtInt(js.nodeGzip6Bytes)} B\` (\`${js.viteDisplayKb.toFixed(2)} kB\` Vite banner)` : ''}.`);
  push(`- **Static Shapes (all ${shapes.groups.all.count} modules / ${shapes.groups.browser.count} browser):** \`${shapes.groups.all.shapeConstructors}\` \`_S<n>\` constructors (\`${shapes.groups.browser.shapeConstructors}\` browser: \`checkers\`, \`chess\`, \`uno\`), \`${shapes.groups.all.fastRecordAllocs}\` fast \`new T()\` (\`${shapes.groups.browser.fastRecordAllocs}\` browser), \`${shapes.groups.all.dynamicRecordFallbacks}\` \`makeRecord\` (\`_o([\`) fallbacks (\`${shapes.groups.browser.dynamicRecordFallbacks}\` browser — **100% numeric-string keys** matching \`ARRAY_INDEX_KEY_RE\`), \`${shapes.groups.browser.fallibleRecordWraps}\` \`fRec\` (\`D(\`) wraps.`);
  if (benchmarks) {
    push(`- **Hot-Step Medians (vs. \`66e14d4\` pure TS):** \`pool\` break shot \`${benchmarks.pool.baseline.medianMs} → ${benchmarks.pool.post.medianMs} ms\` (**\`${benchmarks.pool.medianRatio}×\`**); \`airHockey\` 1,000-tick \`stepAndAutopilot\` \`${benchmarks.airHockey.stepAndAutopilot.baseline.medianMs} → ${benchmarks.airHockey.stepAndAutopilot.post.medianMs} ms\` (**\`${benchmarks.airHockey.stepAndAutopilot.medianRatio}×\`**), \`stepOnly\` \`${benchmarks.airHockey.stepOnly.baseline.medianMs} → ${benchmarks.airHockey.stepOnly.post.medianMs} ms\` (**\`${benchmarks.airHockey.stepOnly.medianRatio}×\`**); \`chess\` combined 1,500-call batch \`${benchmarks.chess.combinedBatchTiming.baseline.medianMs} → ${benchmarks.chess.combinedBatchTiming.post.medianMs} ms\` (**\`${benchmarks.chess.combinedBatchTiming.medianRatio}×\`**).`);
  }
  push(`- **LOC & Lowering:** Baseline-mapped pure TS \`${fmtInt(loc.totals.basePureTsTotalLines)} → ${fmtInt(loc.totals.currPureTsTotalLines)} L\` (\`${fmtDeltaIntPct(loc.totals.currPureTsTotalLines, loc.totals.basePureTsTotalLines)}\`); hand-written game \`.rules\` \`${fmtInt(loc.totals.baseHandWrittenGameRulesLines)} → ${fmtInt(loc.totals.currHandWrittenGameRulesLines)} L\` (\`${fmtDeltaIntPct(loc.totals.currHandWrittenGameRulesLines, loc.totals.baseHandWrittenGameRulesLines)}\`); authored \`.policy\` \`${loc.totals.policies.count}\` files / \`${fmtInt(loc.totals.policies.lines)} L\` / \`${fmtInt(loc.totals.policies.bytes)} B\`; lowered Firestore \`${loc.lowering.totals.firestoreReqs.lowered}/${loc.lowering.totals.firestoreReqs.total}\` + \`${loc.lowering.totals.firestoreFns.lowered}/${loc.lowering.totals.firestoreFns.total}\` fn, Storage \`${loc.lowering.totals.storageReqs.lowered}/${loc.lowering.totals.storageReqs.total}\`, RTDB \`${loc.lowering.totals.rtdbReqs.lowered}/${loc.lowering.totals.rtdbReqs.total}\` (\`${loc.lowering.totals.rtdbReqs.residual}\` \`keys().hasOnly()\` compiler residuals).`);
  push(`- **Peak Firestore AST Cost:** \`maxGrant\` \`${rules.baseline.maxGrantCost} → ${rules.current.maxGrantCost}\` (\`${fmtSignedInt(rules.current.maxGrantCost - rules.baseline.maxGrantCost)}\`), \`maxDeny\` \`${rules.baseline.maxDenyCost} → ${rules.current.maxDenyCost}\` (\`${fmtSignedInt(rules.current.maxDenyCost - rules.baseline.maxDenyCost)}\`), \`EXPRESSION_LIBRARY_CALLS\` info count \`${rules.baseline.expressionLibraryCallsInfoCount} → ${rules.current.expressionLibraryCallsInfoCount}\` (\`${fmtSignedInt(rules.current.expressionLibraryCallsInfoCount - rules.baseline.expressionLibraryCallsInfoCount)}\`).`);
  push('');
  push('---');
  push('');

  // §2. Production Bundle & Shared-Runtime Deduplication
  push('## 2. Production Bundle (`app/dist`) & Shared-Runtime Deduplication vs. `out/baseline.json`');
  push('');
  push('### 2.1 Dynamic `app/dist/` Asset Inventory & Zlib Reconciliation');
  push('');
  push(`\`app/dist/assets/\` was scanned dynamically (single JS chunk asserted: \`${bundle.jsAssets.length}\` JS file, \`${bundle.nonJsAssets.length}\` non-JS assets, plus \`app/dist/index.html\`). Both \`out/baseline.json\` (\`gzipLevel: 9\`) and \`games/*/out/lowering-report.json\` measure gzip under **Bun \`${meta.bunVersion}\` \`gzipSync(buf, { level: 9 })\`**, so Bun gz9 is the apples-to-apples metric (confirmed by exact byte-for-byte match across all ${bundle.nonJsAssets.length} unchanged non-JS assets: \`${fmtInt(bt.totalNonJsRawBytes)} B\` raw / \`${fmtInt(bt.totalNonJsBunGzip9Bytes)} B\` Bun gz9, \`identical=${bt.nonJsIdenticalToBaseline}\`).`);
  push('');
  if (js.nodeGzip6Bytes !== null) {
    push(`**Zlib engine note (Vite banner reconciliation):** Vite \`6.4.3\` runs under \`node\` and prints **Node \`node:zlib\` default level 6** divided by \`1,000\` (decimal kB). On \`${js.filename}\`: Bun gz9 = **\`${fmtInt(js.bunGzip9Bytes)} B\`**, Node gz9 = \`${fmtInt(js.nodeGzip9Bytes)} B\`, Node gz6 = **\`${fmtInt(js.nodeGzip6Bytes)} B\`** (**\`${js.viteDisplayKb.toFixed(2)} kB\`** — matches Vite's CLI printout to the hundredth), and Bun gz6 = \`${fmtInt(js.bunGzip6Bytes)} B\`.`);
    push('');
  }
  push('| File (`app/dist/...`) | Raw (B) | Bun gz9 (B) | Bun gz6 (B) | Node gz9 (B) | Node gz6 (B) | Vite kB | SHA-256 (prefix) |');
  push('|---|---:|---:|---:|---:|---:|---:|---|');
  for (const a of [...bundle.jsAssets, ...bundle.nonJsAssets, ...(bundle.indexHtml ? [bundle.indexHtml] : [])]) {
    const rel = a.path.replace(/^app\/dist\//, '');
    const ng9 = a.nodeGzip9Bytes !== null ? fmtInt(a.nodeGzip9Bytes) : 'n/a';
    const ng6 = a.nodeGzip6Bytes !== null ? fmtInt(a.nodeGzip6Bytes) : 'n/a';
    const vk = a.viteDisplayKb !== null ? `${a.viteDisplayKb.toFixed(2)} kB` : 'n/a';
    const note = rel === 'index.html' ? ' *(absent from `baseline.json`)*' : '';
    push(`| \`${rel}\`${note} | ${fmtInt(a.rawBytes)} | ${fmtInt(a.bunGzip9Bytes)} | ${fmtInt(a.bunGzip6Bytes)} | ${ng9} | ${ng6} | ${vk} | \`${a.sha256.slice(0, 12)}…\` |`);
  }
  push('');
  push('| Bundle Slice | Baseline (`66e14d4`) Raw / Bun gz9 | Post-Rewrite Raw / Bun gz9 | Delta Raw | Delta Bun gz9 |');
  push('|---|---:|---:|---:|---:|');
  push(`| **JS chunk** (\`${bt.baselineJsFilename}\` → \`${js.filename}\`) | \`${fmtInt(bt.baselineJsRawBytes)} / ${fmtInt(bt.baselineJsGzip9Bytes)} B\` | **\`${fmtInt(bt.totalJsRawBytes)} / ${fmtInt(bt.totalJsBunGzip9Bytes)} B\`** | **\`${fmtDeltaIntPct(bt.totalJsRawBytes, bt.baselineJsRawBytes)}\`** | **\`${fmtDeltaIntPct(bt.totalJsBunGzip9Bytes, bt.baselineJsGzip9Bytes)}\`** |`);
  push(`| **Non-JS assets (${bundle.nonJsAssets.length} files)** | \`${fmtInt(bt.baselineNonJsRawBytes)} / ${fmtInt(bt.baselineNonJsGzip9Bytes)} B\` | \`${fmtInt(bt.totalNonJsRawBytes)} / ${fmtInt(bt.totalNonJsBunGzip9Bytes)} B\` | \`${fmtDeltaIntPct(bt.totalNonJsRawBytes, bt.baselineNonJsRawBytes)}\` | \`${fmtDeltaIntPct(bt.totalNonJsBunGzip9Bytes, bt.baselineNonJsGzip9Bytes)}\` |`);
  if (bundle.indexHtml) {
    push(`| **\`app/dist/index.html\`** | *(not recorded in \`out/baseline.json\`)* | \`${fmtInt(bundle.indexHtml.rawBytes)} / ${fmtInt(bundle.indexHtml.bunGzip9Bytes)} B\` | — | — |`);
  }
  push('');
  push(`- **Cited Wave 3 Iter 1 → Iter 2 delta (\`sub_orch_w3/handoff.md\` §2.5, historical context):** Iter 1 built \`index-FsJ6o1qi.js\` (\`2,913,805 B\` raw / \`704,122 B\` gz9); adding the pure-\`.policy\` packed Sokoban BFS evaluators (\`evalNode4P\`, \`evalNode6PB\`, \`evalNode6PO\`, \`L3-11\`) added \`${fmtSignedInt(bt.totalJsRawBytes - 2913805)} B\` (\`${fmtPct(bt.totalJsRawBytes - 2913805, 2913805)}\`) raw / \`${fmtSignedInt(bt.totalJsBunGzip9Bytes - 704122)} B\` (\`${fmtPct(bt.totalJsBunGzip9Bytes - 704122, 704122)}\`) Bun gz9 to reach \`${js.filename}\`.`);
  push('');

  // 2.2 Compiled Policy Input Breakdown vs. Tree-Shaken Sidecars & EB Comparison
  const combinedBrowserRaw = rt.rawBytes + shapes.groups.browser.rawBytes;
  const combinedBrowserGz = rt.bunGzip9Bytes + shapes.groups.browser.bunGzip9Bytes;
  push('### 2.2 Hoisted Shared Runtime & Browser Modules vs. Tree-Shaken Sidecars');
  push('');
  push('| Policy JS Category | Files | Exports | Raw (B) | Sum of Individual Bun gz9 (B) | Shipped in `app/dist`? |');
  push('|---|---:|---:|---:|---:|:-:|');
  push(`| Shared runtime (\`${SHARED_RUNTIME_MJS}\`) | 1 | ${rt.exportCount} | ${fmtInt(rt.rawBytes)} | ${fmtInt(rt.bunGzip9Bytes)} | **Yes (1× hoisted)** |`);
  push(`| Browser \`boundedModule\` (\`*.generated.mjs\`) | ${shapes.groups.browser.count} | ${shapes.groups.browser.exports} | ${fmtInt(shapes.groups.browser.rawBytes)} | ${fmtInt(shapes.groups.browser.bunGzip9Bytes)} | **Yes** |`);
  push(`| **Subtotal — Vite policy JS input (runtime + 12 browser)** | **${shapes.groups.browser.count + 1}** | **${rt.exportCount + shapes.groups.browser.exports}** | **${fmtInt(combinedBrowserRaw)}** | **${fmtInt(combinedBrowserGz)}** | **Yes** |`);
  push(`| Transition \`policy\` sidecars (\`*.generated.mjs\`) | ${shapes.groups.policySidecars.count} | ${shapes.groups.policySidecars.exports} | ${fmtInt(shapes.groups.policySidecars.rawBytes)} | ${fmtInt(shapes.groups.policySidecars.bunGzip9Bytes)} | No (tree-shaken) |`);
  push(`| Pure \`function\` sidecars (\`*.generated.mjs\`) | ${shapes.groups.functionSidecars.count} | ${shapes.groups.functionSidecars.exports} | ${fmtInt(shapes.groups.functionSidecars.rawBytes)} | ${fmtInt(shapes.groups.functionSidecars.bunGzip9Bytes)} | No (tree-shaken) |`);
  push(`| **Subtotal — Tree-shaken server-only sidecars** | **${shapes.groups.allSidecars.count}** | **${shapes.groups.allSidecars.exports}** | **${fmtInt(shapes.groups.allSidecars.rawBytes)}** | **${fmtInt(shapes.groups.allSidecars.bunGzip9Bytes)}** | **No** |`);
  push(`| RTDB lowered TS sidecar (\`air-hockey-rtdb-lowered.generated.ts\`) | 1 | 1 | ${fmtInt(shapes.rtdbGeneratedTs.bytes)} | — | No (tooling-only) |`);
  push(`| **All compiled \`.generated.mjs\` (excl. runtime)** | **${shapes.groups.all.count}** | **${shapes.groups.all.exports}** | **${fmtInt(shapes.groups.all.rawBytes)}** | **${fmtInt(shapes.groups.all.bunGzip9Bytes)}** | 12 yes / 77 no |`);
  push('');
  push(`- **Shared runtime declaration:** \`${SHARED_RUNTIME_DMTS}\` is \`${fmtInt(rt.declaration.lines)} L / ${fmtInt(rt.declaration.bytes)} B\` (compile-time types only, zero bundle cost). Shared runtime gzip under alternate settings: Bun gz6 = \`${fmtInt(rt.bunGzip6Bytes)} B\`${rt.nodeGzip9Bytes !== null ? `, Node gz9 = \`${fmtInt(rt.nodeGzip9Bytes)} B\`, Node gz6 = \`${fmtInt(rt.nodeGzip6Bytes)} B\`` : ''}.`);
  push(`- **Why net JS bundle growth (\`+${fmtInt(bt.deltaJsRawBytes)} B\` raw / \`+${fmtInt(bt.deltaJsGzip9Bytes)} B\` gz9) is smaller than the \`${fmtInt(combinedBrowserRaw)} B\` raw policy input:** Vite/esbuild minifies and tree-shakes dead exports (including ${dedup.errorLiterals.shakenSingleCount} unused single-occurrence error branches in the shared runtime) and replaces the original hand-written pure-TS game logic bodies inside \`games/*/src/\`.`);
  push(`- **Elevator Brawl comparison (\`GAP-LOG-ELEVATOR-BRAWL.md\` \`0096bef\`, L47/L59, historical Node reference):** Elevator Brawl's 7 browser/sync modules + hoisted runtime totaled \`354,438 B\` raw / \`77,539 B\` gzip (runtime \`76,374 B\` raw / \`20,562 B\` gzip, 103 exports). Arcade's 12 browser modules across 10 games + hoisted runtime total **\`${fmtInt(combinedBrowserRaw)} B\` raw / \`${fmtInt(combinedBrowserGz)} B\` Bun gz9** (runtime \`${fmtInt(rt.rawBytes)} B\` raw / \`${fmtInt(rt.bunGzip9Bytes)} B\` Bun gz9, ${rt.exportCount} exports) — **\`${fmtDeltaIntPct(combinedBrowserRaw, 354438)}\` raw / \`${fmtDeltaIntPct(combinedBrowserGz, 77539)}\` gzip** vs. Elevator Brawl, using bare workspace alias \`${EXPECTED_RUNTIME_IMPORT}\` (solving \`EF-EB-10\`). Without hoisting, duplicating \`${fmtInt(rt.rawBytes)} B\` across 12 browser modules would have added \`${fmtInt(rt.rawBytes * 11)} B\` (\`~${(rt.rawBytes * 11 / 1024).toFixed(1)} KiB\`) of redundant raw runtime code.`);
  push('');

  // 2.3 Shared-Runtime Deduplication & Zero-Leakage Evidence
  push('### 2.3 Shared-Runtime Single-Copy & Zero-Leakage Evidence');
  push('');
  push(`- **Import header check:** All **\`${shapes.allEntries.length} / ${shapes.allEntries.length}\`** \`.generated.mjs\` files (including all **\`${shapes.browserModules.length} / ${shapes.browserModules.length}\`** browser \`boundedModule\` files) import strictly \`${EXPECTED_RUNTIME_IMPORT}\` on line \`${shapes.importLineNumbers.join(', ')}\` (line 1 is the \`// GENERATED ...\` banner).`);
  push(`- **Static non-test import graph (\`${dedup.importGraph.scannedFiles}\` \`.ts/.tsx/.mts\` files scanned under \`app/src\`, \`packages/*/src\`, \`games/*/src\`):** **\`${dedup.importGraph.browserProdEdgeCount}\`** production browser edges targeting strictly all **\`${dedup.importGraph.browserModulesImportedCount} / ${dedup.importGraph.browserModuleCount}\`** \`boundedModule\` files, **\`${dedup.importGraph.toolingOnlyEdgeCount}\`** tooling-only edge (\`games/air-hockey/src/rtdb-rules.ts\` → \`games/air-hockey/src/air-hockey-rtdb-lowered.generated.ts\`, with **\`${dedup.importGraph.prodRtdbRulesImporterCount}\`** non-test imports of \`rtdb-rules.ts\`), **\`${dedup.importGraph.sidecarProdEdgeCount}\`** non-test imports of the ${shapes.groups.allSidecars.count} server sidecars, and **\`${dedup.importGraph.testGeneratedEdgeCount}\`** \`*.test.ts\` import edges.`);
  push('');
  push('| Structural Sentinel (quote/whitespace normalized) | Runtime Count | Bundle Count | Status |');
  push('|---|---:|---:|:-:|');
  for (const s of dedup.structuralSentinels) {
    push(`| \`${s.label}\` | ${s.runtimeCount} | **${s.bundleCount}** | ${s.ok ? 'PASS (`1×`)' : 'FAIL'} |`);
  }
  push('');
  push(`- **Lexed explicit \`fail|limit|Error('...')\` runtime literals (\`${dedup.errorLiterals.totalLexed}\` unique quoted literals in \`${SHARED_RUNTIME_MJS}\`):**`);
  push(`  - Retained single-occurrence (\`rt=1, bundle=1\`): **\`${dedup.errorLiterals.retainedSingleCount}\`** (unexpected \`bundle > 1\`: **\`${dedup.errorLiterals.unexpectedSingleCount}\`**).`);
  push(`  - Tree-shaken single-occurrence (\`rt=1, bundle=0\`): **\`${dedup.errorLiterals.shakenSingleCount}\`** (${dedup.errorLiterals.shakenSingleMessages.map((m) => `\`"${m}"\``).join(', ')}).`);
  push(`  - Multi-occurrence (\`rt > 1, bundle <= rt\`): **\`${dedup.errorLiterals.multiOkCount}\`** (exceeded \`bundle > rt\`: **\`${dedup.errorLiterals.multiExceededCount}\`**).`);
  for (const col of dedup.errorLiterals.knownCollisions) {
    push(`  - Known external-library collision (\`re2js\`): \`"${col.message}"\` — \`rt=${col.runtimeCount}\`, \`bundle=${col.bundleQuotedCount}\` exact quoted / \`${col.bundleBareCount}\` bare substring (verified contexts: ${col.contexts.map((c) => `\`${c.replace(/`/g, "'")}\``).join(' | ')}).`);
  }
  push('');
  push('| Leakage Check Family | Checked Markers | Matching Strategy | Hits in `' + js.filename + '` | Status |');
  push('|---|---:|---|---:|:-:|');
  push(`| Compiler & rules-path tokens | ${dedup.compilerLeakage.checkedCount} | Bare substring | **${dedup.compilerLeakage.hitCount}** | **${dedup.compilerLeakage.ok ? 'PASS' : 'FAIL'}** |`);
  push(`| Transition requirement names (${dedup.sidecarLeakage.transitionRequirements.totalIncludedRows} included rows) | ${dedup.sidecarLeakage.transitionRequirements.uniqueChecked} | Exact quoted literal | **${dedup.sidecarLeakage.transitionRequirements.quotedHitCount}** | **${dedup.sidecarLeakage.transitionRequirements.quotedHitCount === 0 ? 'PASS' : 'FAIL'}** |`);
  push(`| Pure \`function\`-sidecar export names | ${dedup.sidecarLeakage.functionExports.uniqueChecked} | Bare & quoted | **${dedup.sidecarLeakage.functionExports.hitCount}** | **${dedup.sidecarLeakage.functionExports.hitCount === 0 ? 'PASS' : 'FAIL'}** |`);
  push(`| Unique \`>= 8\`-char underscore literals in ${shapes.groups.allSidecars.count} sidecars | ${dedup.sidecarLeakage.uniqueUnderscoreLiterals.uniqueChecked} | Exact quoted literal | **${dedup.sidecarLeakage.uniqueUnderscoreLiterals.quotedHitCount}** | **${dedup.sidecarLeakage.uniqueUnderscoreLiterals.quotedHitCount === 0 ? 'PASS' : 'FAIL'}** |`);
  push(`| RTDB generated markers | ${dedup.sidecarLeakage.rtdbMarkers.checkedCount} | Bare substring | **${dedup.sidecarLeakage.rtdbMarkers.hitCount}** | **${dedup.sidecarLeakage.rtdbMarkers.hitCount === 0 ? 'PASS' : 'FAIL'}** |`);
  push('');
  if (dedup.sidecarLeakage.transitionRequirements.bareSubstringFalsePositives.length > 0) {
    const fps = dedup.sidecarLeakage.transitionRequirements.bareSubstringFalsePositives
      .map((f) => `\`"${f.name}"\` (${f.bareHits} bare hits, 0 exact quoted)`)
      .join(', ');
    push(`*False-positive guard note:* Bare substring matching on transition requirement names is intentionally replaced by exact quoted-string lexing to exclude unrelated SDK identifier substrings (${fps}).`);
    push('');
  }
  push('---');
  push('');

  // §3. Three-Tier Static-Shape Allocation Coverage
  push('## 3. Three-Tier Static-Shape Allocation Coverage (`*.generated.mjs`, All 10 Games)');
  push('');
  push('`@pyric/rules` (`emit-shapes.js:6-8`, `emit-analyze.js:9,37-49`) emits record literals across three tiers, dynamically verified here by skipping line 1 (`// GENERATED ...`), extracting per-module import aliases from line 2 (`fM as T`, `makeRecord as _o`, `fRec as D`), and cross-checking all 5 counters against `games/*/out/lowering-report.json`:');
  push('');
  push('1. **Tier 1 — Static shape constructor (`_S<n>`, `20 <= keys <= 64`, static non-index keys):** `function _S0(...)` with frozen export prototype `fMkSp` / `fRegSp`, allocated via `new _S0(...)`.');
  push('2. **Tier 2 — Fast-mode null-prototype record (`new T()` / `new _M()`, `keys < 20` or `> 64`, static non-index keys):** `(q=new T(),q.k=...,q)` (or bare `new T()` for empty `{}` literals); avoids dictionary mode in V8/JSC below `MIN_SHAPE_KEYS = 20`.');
  push('3. **Tier 3 — Dynamic record fallback (`makeRecord([` / `_o([`):** triggered when `canEmitStaticRecord` rejects a key — e.g. dynamic keys, forbidden keys, or numeric array-index keys matching `ARRAY_INDEX_KEY_RE = /^(?:0|[1-9]\\d{0,9})$/`.');
  push('4. **Fallible record wrap (`fRec(` / `D(`):** scans `for (const k in o)` for `RuleError` when any field value expression is conservatively flagged `mayFail`.');
  push('');
  push('### 3.1 Shipped Browser Modules (`12` `boundedModule` files)');
  push('');
  push('| # | Module (`games/...`) | Prod TS Importer(s) | Exp | Raw B | Bun gz9 B | Sig / 131,072 (%) | `_S<n>` Ctor / Alloc | `new T()` Fast (max keys) | `_o([` Dyn | `D(` Fallible |');
  push('|---:|---|---|---:|---:|---:|---:|---|---|---:|---:|');
  shapes.browserModules.forEach((m, idx) => {
    const importers = (dedup.importGraph.importersByModule[m.mjsPath] ?? []).join(', ');
    const sLabel =
      m.shapeCtors.length > 0
        ? m.shapeCtors.map((c) => `\`${c.name}(${c.keyCount})\``).join(', ') + ` (${m.shapes.staticShapeAllocs})`
        : '0';
    const bareNote =
      m.fastHistogram.bareEmptyCount > 0 ? `; ${m.fastHistogram.bareEmptyCount} bare \`{}\`` : '';
    const fastLabel = `${m.shapes.fastRecordAllocs} (max ${m.fastHistogram.maxKeys}${bareNote})`;
    push(`| ${idx + 1} | \`${m.mjsPath.replace(/^games\//, '')}\` | ${importers} | ${m.exports.length} | ${fmtInt(m.rawBytes)} | ${fmtInt(m.bunGzip9Bytes)} | ${fmtInt(m.sourceChars.significant)} (${m.sourceChars.utilizationPct.toFixed(2)}%) | ${sLabel} | ${fastLabel} | ${m.shapes.dynamicRecordFallbacks} | ${m.shapes.fallibleRecordWraps} |`);
  });
  const bg = shapes.groups.browser;
  const maxBrowserSigPct = Math.max(...shapes.browserModules.map((m) => m.sourceChars.utilizationPct));
  const browserNonDynAllocs = bg.staticShapeAllocs + bg.fastRecordAllocs;
  const fRecPct = browserNonDynAllocs > 0 ? ((bg.fallibleRecordWraps / browserNonDynAllocs) * 100).toFixed(1) : '0.0';
  push(`| **Σ** | **${bg.count} browser modules** | **${dedup.importGraph.browserProdEdgeCount} prod edges** | **${bg.exports}** | **${fmtInt(bg.rawBytes)}** | **${fmtInt(bg.bunGzip9Bytes)}** | **max ${maxBrowserSigPct.toFixed(2)}%** | **${bg.shapeConstructors} / ${bg.staticShapeAllocs}** | **${bg.fastRecordAllocs}** | **${bg.dynamicRecordFallbacks}** | **${bg.fallibleRecordWraps}** (${fRecPct}%) |`);
  push('');
  push('### 3.2 Tree-Shaken Server Sidecars (`77` files: `55` `policy` + `22` `function`) & Grand Totals');
  push('');
  push('| Category | Files | Raw B | Bun gz9 B | `_S<n>` Ctor / Alloc | `new T()` Fast | `_o([` Dyn | `D(` Fallible |');
  push('|---|---:|---:|---:|---:|---:|---:|---:|');
  for (const [label, g] of [
    ['Shipped browser (`boundedModule`)', shapes.groups.browser],
    ['Test-only `policy` sidecars', shapes.groups.policySidecars],
    ['Test-only `function` sidecars', shapes.groups.functionSidecars],
    ['Subtotal — all sidecars', shapes.groups.allSidecars],
    ['**Grand Total (all `.generated.mjs`)**', shapes.groups.all],
  ]) {
    push(`| ${label} | ${g.count} | ${fmtInt(g.rawBytes)} | ${fmtInt(g.bunGzip9Bytes)} | ${g.shapeConstructors} / ${g.staticShapeAllocs} | ${g.fastRecordAllocs} | ${g.dynamicRecordFallbacks} | ${g.fallibleRecordWraps} |`);
  }
  push('');
  push(`*Non-zero shape sidecars (${shapes.sidecarsWithShapes.length} of ${shapes.groups.allSidecars.count}):* ` +
    shapes.sidecarsWithShapes
      .map((s) => {
        const parts = [];
        if (s.shapeCtors.length) parts.push(s.shapeCtors.map((c) => `${c.name}(${c.keyCount})`).join(','));
        if (s.shapes.fastRecordAllocs) parts.push(`${s.shapes.fastRecordAllocs} \`new T()\``);
        if (s.shapes.dynamicRecordFallbacks) parts.push(`${s.shapes.dynamicRecordFallbacks} \`_o([\``);
        return `\`${s.id}\` (${s.kind}: ${parts.join(', ')})`;
      })
      .join('; ') + '.');
  push('');

  // 3.3 Dynamic fallback verification table (all 11/11 sites)
  push(`### 3.3 Complete \`makeRecord\` (\`_o([\`) Fallback Audit (${shapes.allDynamicSites.length} / ${shapes.allDynamicSites.length} Numeric-String Keys)`);
  push('');
  push(`Every single dynamic fallback site across all ${shapes.allEntries.length} generated modules satisfies \`allKeysNumericIndex === true\` (**\`${shapes.allDynamicSites.filter((s) => s.allKeysNumericIndex).length} / ${shapes.allDynamicSites.length}\`**, \`0\` truly dynamic computed keys):`);
  push('');
  push('| # | Module | Scope | Keys | Sample Keys | All Match `ARRAY_INDEX_KEY_RE`? |');
  push('|---:|---|---|---:|---|:-:|');
  shapes.allDynamicSites.forEach((s, i) => {
    const sample =
      s.lastKeys.length > 0
        ? `${s.firstKeys.map((k) => `'${k}'`).join(', ')}, …, ${s.lastKeys.map((k) => `'${k}'`).join(', ')}`
        : s.firstKeys.map((k) => `'${k}'`).join(', ');
    push(`| ${i + 1} | \`${s.mjsPath.replace(/^games\//, '')}\` | ${s.isBrowser ? 'Browser' : `Sidecar (${s.kind})`} | ${s.keyCount} | ${sample} | ${s.allKeysNumericIndex ? 'Yes' : 'NO'} |`);
  });
  push('');

  // 3.4 Game-by-game dedicated callouts (pool, air-hockey, checkers, chess, uno, reversi, yacht, sokoban BFS)
  const findMod = (id) => shapes.allEntries.find((e) => e.id === id);
  const poolPhys = findMod('pool-physics');
  const ahPhys = findMod('air-hockey-physics');
  const checkersMod = findMod('checkers-logic');
  const chessMod = findMod('chess-logic');
  const unoMod = findMod('uno');
  const revMod = findMod('reversi-logic');
  const yachtMod = findMod('yacht');
  const sokoMod = findMod('sokoban');

  const fmtSigs = (mod) =>
    mod.fastHistogram.topSignatures.map((t) => `${t.count}× \`${t.signature}\``).join(', ');

  push('### 3.4 Dedicated Game & Physics Shape Callouts');
  push('');
  if (poolPhys) {
    push(`- **\`pool\` physics (\`pool-physics.generated.mjs\`):** \`0\` \`_S<n>\`, **\`0\` \`_o([\`**, **\`${poolPhys.shapes.fastRecordAllocs}\` fast \`new T()\`** (max **${poolPhys.fastHistogram.maxKeys}** keys \`< 20\` threshold), \`${poolPhys.shapes.fallibleRecordWraps}\` \`D(\` wraps (\`${((poolPhys.shapes.fallibleRecordWraps / poolPhys.shapes.fastRecordAllocs) * 100).toFixed(1)}%\`). Record layouts: ${fmtSigs(poolPhys)}.`);
  }
  if (ahPhys) {
    push(`- **\`air-hockey\` physics (\`air-hockey-physics.generated.mjs\`):** \`0\` \`_S<n>\`, **\`0\` \`_o([\`**, **\`${ahPhys.shapes.fastRecordAllocs}\` fast \`new T()\`** (max **${ahPhys.fastHistogram.maxKeys}** keys \`< 20\` threshold), \`${ahPhys.shapes.fallibleRecordWraps}\` \`D(\` wraps (\`${((ahPhys.shapes.fallibleRecordWraps / ahPhys.shapes.fastRecordAllocs) * 100).toFixed(1)}%\`). Record layouts: ${fmtSigs(ahPhys)}.`);
  }
  if (checkersMod) {
    const c0 = checkersMod.shapeCtors[0];
    push(`- **\`checkers\` (\`checkers-logic.generated.mjs\`):** Browser emits \`1× ${c0.name}(${c0.keyCount})\` (\`${c0.keys.slice(0, 4).join(', ')}, …, ${c0.keys.slice(-3).join(', ')}\`), \`${checkersMod.shapes.fastRecordAllocs}\` \`new T()\` (max ${checkersMod.fastHistogram.maxKeys}), \`0\` \`_o([\`, \`${checkersMod.shapes.fallibleRecordWraps}\` \`D(\`; two test-only sidecars (\`checkers-create\`, \`checkers-single-hop\`) add \`2× _S0(32)\`.`);
  }
  if (chessMod) {
    const c0 = chessMod.shapeCtors[0];
    push(`- **\`chess\` (\`chess-logic.generated.mjs\`):** Browser emits \`1× ${c0.name}(${c0.keyCount})\` (\`${c0.keys.slice(0, 4).join(', ')}, …, ${c0.keys.slice(-3).join(', ')}\`), \`${chessMod.shapes.fastRecordAllocs}\` \`new T()\` (max ${chessMod.fastHistogram.maxKeys}), \`0\` \`_o([\`, \`${chessMod.shapes.fallibleRecordWraps}\` \`D(\`; test-only sidecar \`chess-create\` adds \`1× _S0(64)\`.`);
  }
  if (unoMod) {
    const c0 = unoMod.shapeCtors[0];
    push(`- **\`uno\` (\`uno.generated.mjs\`):** Browser emits \`1× ${c0.name}(${c0.keyCount})\` (\`${c0.keys.slice(0, 3).join(', ')}, …, ${c0.keys.slice(-3).join(', ')}\`), \`${unoMod.shapes.fastRecordAllocs}\` \`new T()\` (max ${unoMod.fastHistogram.maxKeys}), \`0\` \`_o([\`, \`${unoMod.shapes.fallibleRecordWraps}\` \`D(\`. Zero sidecar allocations.`);
  }
  if (revMod) {
    push(`- **\`reversi\` (\`reversi-logic.generated.mjs\`):** \`0\` \`_S<n>\`, \`${revMod.shapes.fastRecordAllocs}\` \`new T()\` (max ${revMod.fastHistogram.maxKeys}), **\`${revMod.shapes.dynamicRecordFallbacks}\` \`_o([\`** (64-key \`'11'..'88'\` board map disqualified from \`_S0(64)\` solely by \`ARRAY_INDEX_KEY_RE\`), \`${revMod.shapes.fallibleRecordWraps}\` \`D(\`; sidecar \`reversi-create\` has the matching 64-key \`'81'..'18'\` initial board fallback.`);
  }
  if (yachtMod) {
    push(`- **\`yacht\` (\`yacht.generated.mjs\`):** \`0\` \`_S<n>\`, \`${yachtMod.shapes.fastRecordAllocs}\` \`new T()\` (max ${yachtMod.fastHistogram.maxKeys}, including **${yachtMod.fastHistogram.bareEmptyCount}** bare \`new T()\` empty \`{}\` literals), **\`${yachtMod.shapes.dynamicRecordFallbacks}\` \`_o([\`** (\`'0'..'3'\` seat maps for 1–4 players), \`${yachtMod.shapes.fallibleRecordWraps}\` \`D(\`; sidecar \`yacht-empty-nonces\` adds \`3\` \`_o([\` (\`'0'..'3'\`).`);
  }
  if (sokoMod) {
    push(`- **\`sokoban\` *(post-Wave 3 Iter 2)* (\`sokoban.generated.mjs\`):** \`${fmtInt(sokoMod.rawBytes)} B\` raw / \`${fmtInt(sokoMod.bunGzip9Bytes)} B\` gz9, \`${sokoMod.lines} L\`, \`${sokoMod.exports.length}\` exports, **\`0\` \`_o([\`**, \`${sokoMod.shapes.fastRecordAllocs}\` \`new T()\` (max ${sokoMod.fastHistogram.maxKeys}), \`${sokoMod.shapes.fallibleRecordWraps}\` \`D(\` (both \`sokoban\` \`_o([\` fallbacks live strictly in test-only sidecar \`sokoban-score.generated.mjs\` for \`'1'..'7'\` level minima tables). Live verification of all 6 BFS hot-path evaluators:`);
    push('');
    push('| Export | Impl | Direct `new T()` / `_o([` / `D(` | Transitive `new T()` / `_o([` / `D(` | Reachable Helpers |');
    push('|---|---|---:|---:|---|');
    for (const b of shapes.sokobanBfs) {
      if (!b.found) {
        push(`| \`${b.exportName}\` | *(missing)* | — | — | — |`);
      } else {
        push(`| \`${b.exportName}\` | \`${b.entryName} → ${b.implName}\` | ${b.direct.fastRecordAllocs} / ${b.direct.dynamicRecordFallbacks} / ${b.direct.fallibleRecordWraps} | ${b.transitive.fastRecordAllocs} / ${b.transitive.dynamicRecordFallbacks} / ${b.transitive.fallibleRecordWraps} | ${b.reachableHelpers.map((h) => `\`${h}\``).join(', ')} |`);
      }
    }
  }
  push('');

  // 3.5 Significant-char utilization across all 89 .policy files
  push('### 3.5 Significant-Character Budget Utilization (All `89` `.policy` Files)');
  push('');
  push('| IR Kind | Entries | Sig Cap (`rawCap`) | Total Sig Chars | Top 3 Highest Utilization | Minimum Utilization |');
  push('|---|---:|---:|---:|---|---|');
  for (const kindKey of ['module', 'transition', 'function']) {
    const sc = shapes.sourceCharsByKind[kindKey];
    const topStr = sc.top3
      .map((t) => `\`${t.id}\` ${fmtInt(t.significant)} (**${t.utilizationPct.toFixed(2)}%**)`)
      .join('; ');
    const minStr = sc.min
      ? `\`${sc.min.id}\` ${fmtInt(sc.min.significant)} (${sc.min.utilizationPct.toFixed(2)}%)`
      : '—';
    push(`| \`${sc.irKind}\` | ${sc.count} | ${fmtInt(sc.limit)} (${fmtInt(sc.rawLimit)}) | ${fmtInt(sc.totalSignificant)} | ${topStr} | ${minStr} |`);
  }
  push('');
  push('---');
  push('');

  // §4. Quiescent Hot-Step Latency Benchmarks
  push('## 4. Quiescent Hot-Step Latency Benchmarks vs. `out/baseline.json`');
  push('');
  if (!benchmarks) {
    push('*Skipped via `--no-bench`.*');
    push('');
  } else {
    push(`- **Host load average (\`os.loadavg()\`):** pre-run \`[${benchmarks.loadAvgBefore.join(', ')}]\`, post-run \`[${benchmarks.loadAvgAfter.join(', ')}]\` (uncontended, solo Bun \`${meta.bunVersion}\` process on ${meta.cpuCount} CPUs).`);
    push(`- **Clock & percentile formulas:** \`${benchmarks.clock}\`; \`medianMs\`: \`${benchmarks.medianFormula}\`; \`p95Ms\`: \`${benchmarks.p95Formula}\` (index \`18\` of \`20\` for \`pool\`/\`chess\`, index \`47\` of \`50\` for \`airHockey\`).`);
    push('- **R5 reminder:** Latency ratios below are objective measurements; **only** exact output-parity against `out/baseline.json` is gated (`parityOk = ' + benchmarks.parityOk + '`).');
    push('');

    push('### 4.1 Exact Output-Parity Verification');
    push('');
    push('| Benchmark | Reference Target (`out/baseline.json`) | Live Verification Result | Match |');
    push('|---|---|---|:-:|');
    push(`| \`pool\` break shot | \`validShot=true\`, \`frames=249\`, \`newlyPotted=[]\`, \`scratch=false\`, 32 exact ints | \`frames=${benchmarks.pool.parity.actualFramesCount}\`, \`newlyPotted=[]\`, \`scratch=${benchmarks.pool.parity.actualScratch}\`, 32/32 \`Object.is\` exact | **${benchmarks.pool.parity.ok ? 'EXACT' : 'MISMATCH'}** |`);
    push(`| \`airHockey\` (\`stepAndAutopilot\`) | \`goals=1\`, \`finalWorldJsonSha256\` | \`goals=${benchmarks.airHockey.parity.stepAndAutopilot.goals}\`, SHA-256 \`${benchmarks.airHockey.parity.stepAndAutopilot.sha256.slice(0, 16)}…\` (deep \`Object.is\`: \`${benchmarks.airHockey.parity.stepAndAutopilot.worldExact}\`) | **${benchmarks.airHockey.parity.stepAndAutopilot.ok ? 'EXACT' : 'MISMATCH'}** |`);
    push(`| \`airHockey\` (\`stepOnly\`) | \`goals=1\`, \`finalWorldJsonSha256\` | \`goals=${benchmarks.airHockey.parity.stepOnly.goals}\`, SHA-256 \`${benchmarks.airHockey.parity.stepOnly.sha256.slice(0, 16)}…\` (deep \`Object.is\`: \`${benchmarks.airHockey.parity.stepOnly.worldExact}\`) | **${benchmarks.airHockey.parity.stepOnly.ok ? 'EXACT' : 'MISMATCH'}** |`);
    for (const pk of ['posStarting', 'posMidgameCheck', 'posCastlingEnPassant']) {
      const pp = benchmarks.chess.positions[pk].parity;
      const extra = pk === 'posCastlingEnPassant' ? ', `e1->g1`/`e1->c1`/`e5->f6` present' : '';
      push(`| \`chess\` \`${pk}\` | sorted \`"from->to[promo]"\` CSV SHA-256 | \`moves=${pp.moveCount}\`, \`inCheck=${pp.inCheck}\`, \`ep=${pp.enPassant}\`${extra}, SHA-256 \`${pp.movesSha256.slice(0, 16)}…\` | **${pp.ok ? 'EXACT' : 'MISMATCH'}** |`);
    }
    push('');

    push('### 4.2 Latency Table — Post-Rewrite vs. Baseline (`66e14d4`, ms)');
    push('');
    push('| Benchmark (warmup / iters) | Metric | `min` | `median` | `mean` | `p95` | `max` |');
    push('|---|---|---:|---:|---:|---:|---:|');
    const fmtSignedMs = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(4)}`;
    const emitBenchRows = (label, cmp) => {
      push(`| **${label}** | Baseline | ${cmp.baseline.minMs.toFixed(4)} | ${cmp.baseline.medianMs.toFixed(4)} | ${cmp.baseline.meanMs.toFixed(4)} | ${cmp.baseline.p95Ms.toFixed(4)} | ${cmp.baseline.maxMs.toFixed(4)} |`);
      push(`| | Post-rewrite | ${cmp.post.minMs.toFixed(4)} | **${cmp.post.medianMs.toFixed(4)}** | ${cmp.post.meanMs.toFixed(4)} | ${cmp.post.p95Ms.toFixed(4)} | ${cmp.post.maxMs.toFixed(4)} |`);
      push(`| | Δ (ms) / Factor | ${cmp.minRatio.toFixed(2)}× | **${fmtSignedMs(cmp.medianDeltaMs)} (${cmp.medianRatio.toFixed(2)}×)** | ${fmtSignedMs(cmp.meanDeltaMs)} (${cmp.meanRatio.toFixed(2)}×) | ${fmtSignedMs(cmp.p95DeltaMs)} (${cmp.p95Ratio.toFixed(2)}×) | ${cmp.maxRatio.toFixed(2)}× |`);
    };
    emitBenchRows(`pool break shot (${benchmarks.pool.warmup}w / ${benchmarks.pool.post.iterations}i)`, benchmarks.pool);
    emitBenchRows(`airHockey stepAndAutopilot (${benchmarks.airHockey.warmup}w / ${benchmarks.airHockey.stepAndAutopilot.post.iterations}i × 1,000 ticks)`, benchmarks.airHockey.stepAndAutopilot);
    emitBenchRows(`airHockey stepOnly (${benchmarks.airHockey.warmup}w / ${benchmarks.airHockey.stepOnly.post.iterations}i × 1,000 ticks)`, benchmarks.airHockey.stepOnly);
    emitBenchRows(`chess combined (${benchmarks.chess.warmupBatches}w / ${benchmarks.chess.combinedBatchTiming.post.iterations}i × 1,500 calls)`, benchmarks.chess.combinedBatchTiming);
    emitBenchRows(`chess posStarting (${benchmarks.chess.warmupBatches}w / ${benchmarks.chess.positions.posStarting.batchTiming.post.iterations}i × 500 calls)`, benchmarks.chess.positions.posStarting.batchTiming);
    emitBenchRows(`chess posMidgameCheck (${benchmarks.chess.warmupBatches}w / ${benchmarks.chess.positions.posMidgameCheck.batchTiming.post.iterations}i × 500 calls)`, benchmarks.chess.positions.posMidgameCheck.batchTiming);
    emitBenchRows(`chess posCastlingEnPassant (${benchmarks.chess.warmupBatches}w / ${benchmarks.chess.positions.posCastlingEnPassant.batchTiming.post.iterations}i × 500 calls)`, benchmarks.chess.positions.posCastlingEnPassant.batchTiming);
    push('');

    // Derived per-call / per-tick breakdown (strictly derived from live measured values!)
    const poolPerFrameUs = (benchmarks.pool.post.medianMs * 1000) / benchmarks.pool.parity.actualFramesCount;
    const ahBothPerTickUs = (benchmarks.airHockey.stepAndAutopilot.post.medianMs * 1000) / benchmarks.airHockey.ticks;
    const ahStepPerTickUs = (benchmarks.airHockey.stepOnly.post.medianMs * 1000) / benchmarks.airHockey.ticks;
    const ahAutoShareMs = benchmarks.airHockey.stepAndAutopilot.post.medianMs - benchmarks.airHockey.stepOnly.post.medianMs;
    const chessPerCallUs = (benchmarks.chess.combinedBatchTiming.post.medianMs * 1000) / (benchmarks.chess.callsPerPositionPerBatch * 3);
    const chessBasePerCallUs = (benchmarks.chess.combinedBatchTiming.baseline.medianMs * 1000) / (benchmarks.chess.callsPerPositionPerBatch * 3);
    push('### 4.3 Derived Per-Step / Frame-Budget Context');
    push('');
    push(`- **\`pool\` break shot:** \`${benchmarks.pool.post.medianMs.toFixed(4)} ms\` median for a full ${benchmarks.pool.parity.actualFramesCount}-frame break shot (\`${poolPerFrameUs.toFixed(1)} µs/frame\`; computed once per shot when the player strikes, not every render frame).`);
    push(`- **\`air-hockey\` 1,000 ticks (60 Hz = 16.67 s of game time):** \`stepAndAutopilot\` median \`${benchmarks.airHockey.stepAndAutopilot.post.medianMs.toFixed(4)} ms\` (\`${ahBothPerTickUs.toFixed(2)} µs/tick\`), \`stepOnly\` median \`${benchmarks.airHockey.stepOnly.post.medianMs.toFixed(4)} ms\` (\`${ahStepPerTickUs.toFixed(2)} µs/tick\`); derived \`2× autopilot()\` share ≈ \`${ahAutoShareMs.toFixed(4)} ms\` per 1,000 ticks (\`${((ahAutoShareMs / benchmarks.airHockey.stepAndAutopilot.post.medianMs) * 100).toFixed(1)}%\` of combined median). Even combined, 1 physics tick consumes \`${((ahBothPerTickUs / 16666.7) * 100).toFixed(2)}%\` of a 16.67 ms 60 Hz frame.`);
    push(`- **\`chess\` \`legalMoves()\`:** Combined median \`${benchmarks.chess.combinedBatchTiming.post.medianMs.toFixed(4)} ms\` / 1,500 calls = **\`${chessPerCallUs.toFixed(1)} µs/call\`** (vs. baseline \`${chessBasePerCallUs.toFixed(1)} µs/call\`). Note \`games/chess/src/chess.ts\` is imported directly (not the lobby \`() => []\` stub at \`games/chess/src/logic.ts:147\`).`);
    push('');
  }

  push('### 4.4 Supplementary Cited Telemetry: Sokoban BFS Optimization (Wave 3 Iter 2 — Not Re-Run in Lane 4A)');
  push('');
  push('*Clearly labeled non-4A citation from `sub_orch_w3/handoff.md` (§2.1, §3) and `w3_worker_2/handoff.md` (`L3-11`); the ~45 s full Microban 7 BFS is intentionally not re-executed inside `scripts/audit-arcade-metrics.mjs` to keep the audit crisp:*');
  push('');
  push('- **Microban 7 workload (`7×8 = 56`, 6 boxes):** `3,774,130` expanded nodes, `4,240,908` `seen` entries, `1,851,091` pushes, `9,722,019` walks, `3,523,406` blocked (`92.8%` of `200,000` sampled states have `<= 1` push: `53.8%` 0-push, `39.0%` 1-push).');
  push('- **Interleaved 3-round raw micro-benchmark (`100%` parity on `5,000` states):** Wave 3 Iter 1 `evalNode6` (`V0`, 11 args) `3.72–4.13 µs/call` → Iter 2 `evalNode6PB` (7 `BigInt32` args, interior walls) **`2.25 µs/call`** (`-45.5%`, `1.84×`) → Iter 2 `evalNode6PO` (5 `BigInt32` args, solid-perimeter open-interior room, zero `walls`/`goals` WeakMap, zero `fIx`, zero HeapBigInt) **`1.40 µs/call`** (**`-66.0%`**, **`2.95×`**).');
  push('- **End-to-end `games/sokoban/src/logic.test.ts:51` (`60,000 ms` test cap):** Pure TS baseline (`66e14d4`, `out/gaps/lane-1e.md:55`) **`29.37 s`** (`29,374 ms`) → Wave 3 Iter 1 solo `55.08–55.19 s`, full 26-suite **`63.51 s` (Rev1) / `71.69 s` (W1) FAIL** → Wave 3 Iter 2 solo **`42.81 s`** (`1.46×` base), 3-file `games/sokoban/` **`43.14 s`**, uncontended full 26-suite **`45.40 s` (W2) – `48.15 s` (Rev2) PASS `< 60 s`** (`1.55×–1.64×` base; cross-suite GC penalty reduced from `+8.42..16.50 s` to `+2.26..2.58 s`).');
  push('');
  push('---');
  push('');

  // §5. Before / After LOC & Lowered vs. Residual Counts
  push('## 5. Before / After LOC & Lowered vs. Residual Counts (All 10 Games + Shared/Merged Rules)');
  push('');
  push(`Counting method (matching \`out/baseline.json:147\`): **\`${loc.countingMethod}\`** (raw \`0x0A\` byte count). Trailing-LF check across all 21 baseline-mapped TS files and 11 baseline-mapped hand-written \`.rules\` files: **\`${loc.missingTrailingLfBaselineMapped}\` missing trailing LF**.`);
  push('');
  push('### 5.1 Per-Game Apples-to-Apples LOC & New Policy/Generated Footprint');
  push('');
  push('| Game | Base TS | Post TS | Δ TS | Base `.rules` | Post `.rules` | Δ `.rules` | `.policy` (N / L / B) | Peak Sig % | `config` L | `.gen.mjs` (N / L) | `.gen.d.mts` (N / L) | `.gen.rules` (N / L) | `.gen.ts` L | Parity Test L |');
  push('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
  for (const g of loc.perGame) {
    const genTsCol = g.generatedTs.count > 0 ? String(g.generatedTs.lines) : '—';
    push(`| \`${g.game}\` | ${fmtInt(g.basePureTsLines)} | ${fmtInt(g.currPureTsLines)} | ${fmtSignedInt(g.deltaPureTsLines)} | ${fmtInt(g.baseRulesLines)} | ${fmtInt(g.currRulesLines)} | ${fmtSignedInt(g.deltaRulesLines)} | ${g.policies.count} / ${fmtInt(g.policies.lines)} / ${fmtInt(g.policies.bytes)} | ${g.policies.peakSigPct.toFixed(2)}% | ${g.config.lines} | ${g.generatedMjs.count} / ${fmtInt(g.generatedMjs.lines)} | ${g.generatedDmts.count} / ${fmtInt(g.generatedDmts.lines)} | ${g.generatedRules.count} / ${g.generatedRules.lines} | ${genTsCol} | ${fmtInt(g.parityTest.lines)} |`);
  }
  const lt = loc.totals;
  const overallPeakSig = Math.max(...loc.perGame.map((g) => g.policies.peakSigPct));
  push(`| **Totals** | **${fmtInt(lt.basePureTsTotalLines)}** | **${fmtInt(lt.currPureTsTotalLines)}** | **${fmtDeltaIntPct(lt.currPureTsTotalLines, lt.basePureTsTotalLines)}** | **${fmtInt(lt.baseHandWrittenGameRulesLines)}** | **${fmtInt(lt.currHandWrittenGameRulesLines)}** | **${fmtDeltaIntPct(lt.currHandWrittenGameRulesLines, lt.baseHandWrittenGameRulesLines)}** | **${lt.policies.count} / ${fmtInt(lt.policies.lines)} / ${fmtInt(lt.policies.bytes)}** | **${overallPeakSig.toFixed(2)}%** | **${fmtInt(lt.configs.lines)}** | **${lt.generatedMjs.count} / ${fmtInt(lt.generatedMjs.lines)}** | **${lt.generatedDmts.count} / ${fmtInt(lt.generatedDmts.lines)}** | **${lt.generatedRules.count} / ${fmtInt(lt.generatedRules.lines)}** | **${lt.generatedTs.lines}** | **${fmtInt(lt.parityTests.lines)}** |`);
  push('');
  push(`- **Pure TS sub-groups:** \`logic.ts\` (10 files): \`${fmtInt(lt.baseLogicTsLines)} → ${fmtInt(lt.currLogicTsLines)} L\` (\`${fmtDeltaIntPct(lt.currLogicTsLines, lt.baseLogicTsLines)}\`); helper TS (10 files incl. \`yacht/src/sha256.ts\` \`62 L\`): \`${fmtInt(lt.baseHelperTsLines)} → ${fmtInt(lt.currHelperTsLines)} L\` (\`${fmtDeltaIntPct(lt.currHelperTsLines, lt.baseHelperTsLines)}\`); \`rtdb-rules.ts\` (1 file): \`${fmtInt(lt.baseRtdbRulesTsLines)} → ${fmtInt(lt.currRtdbRulesTsLines)} L\` (\`${fmtDeltaIntPct(lt.currRtdbRulesTsLines, lt.baseRtdbRulesTsLines)}\`).`);
  push(`- **Why thin TS wrappers grew \`+${fmtInt(lt.deltaPureTsTotalLines)} L\` while \`.rules\` shrank \`${fmtInt(lt.deltaHandWrittenGameRulesLines)} L\`:** Core algorithm helpers shrank substantially (\`pool/src/physics.ts\` \`238 → 119\`, \`chess/src/chess.ts\` \`199 → 101\`, \`air-hockey/src/physics.ts\` \`238 → 142\`, \`yacht/src/scoring.ts\` \`86 → 58\`), while wrapper \`logic.ts\` files grew to add strict boundary sanitization required by \`@pyric/rules\` (\`undefined\`-key stripping, non-plain Firestore \`Timestamp\` projection, \`4096\` string/list chunking/caps, \`256\` \`range()\` guards, typed adapters over \`unknown\` \`.d.mts\` stubs), plus \`sokoban/src/sokoban.ts\` (\`188 → 492 L\`, incl. Wave 3 Iter 2 packed-BFS adapter) and \`air-hockey/src/rtdb-rules.ts\` (\`224 → 329 L\`, \`compatRtdbExpr()\` for vendored \`alpha.24\` \`RtdbExpr.ohm\` precedence).`);
  push(`- **Managed compiler output reconciliation (\`policies:check\`):** \`${lt.generatedMjs.count}\` \`.generated.mjs\` + \`${lt.generatedDmts.count}\` \`.generated.d.mts\` + \`${lt.generatedRules.count}\` \`.generated.rules\` (\`${fmtInt(lt.generatedRules.bytes)} B\`) + \`${lt.generatedTs.count}\` \`.generated.ts\` (\`${fmtInt(lt.generatedTs.bytes)} B\`) + \`2\` shared runtime (\`arcade-shared-runtime.generated.mjs\` \`${fmtInt(lt.sharedRuntimeMjs.lines)} L / ${fmtInt(lt.sharedRuntimeMjs.bytes)} B\`, \`.d.mts\` \`${fmtInt(lt.sharedRuntimeDmts.lines)} L / ${fmtInt(lt.sharedRuntimeDmts.bytes)} B\`) + \`${lt.loweringReports}\` \`lowering-report.json\` = **\`${lt.managedCompilerOutputs}\` managed outputs**.`);
  push(`- **Test fixtures excluded from authored LOC:** \`${lt.goldenTapes.count}\` \`*-golden-tape.json\` files totaling \`${fmtInt(lt.goldenTapes.bytes)} B\` (${loc.tapesWithoutTrailingLf.length} compact single-line JSON files without trailing LF: ${loc.tapesWithoutTrailingLf.map((p) => `\`${path.basename(p)}\``).join(', ')}).`);
  push('');

  push('### 5.2 Exact 21 Baseline Pure TS & 11 Hand-Written `.rules` Per-File Diff');
  push('');
  push('| Game | Group | File | Baseline L / B | Post-Rewrite L / B | Δ L | Δ B |');
  push('|---|---|---|---:|---:|---:|---:|');
  for (const f of loc.perFile) {
    push(`| \`${f.game}\` | \`${f.group}\` | \`${f.path}\` | ${fmtInt(f.baseLines)} / ${fmtInt(f.baseBytes)} | ${fmtInt(f.currLines)} / ${fmtInt(f.currBytes)} | ${fmtSignedInt(f.deltaLines)} | ${fmtSignedInt(f.deltaBytes)} |`);
  }
  push('');

  push('### 5.3 Shared & Merged `rulesArtifacts` vs. `out/baseline.json`');
  push('');
  push('| Artifact | Baseline (`66e14d4`) L / B | Post-Rewrite L / B | Δ L | Δ B |');
  push('|---|---:|---:|---:|---:|');
  for (const r of loc.rulesArtifacts) {
    push(`| \`${r.path}\` | ${fmtInt(r.baseLines)} / ${fmtInt(r.baseBytes)} | ${fmtInt(r.currLines)} / ${fmtInt(r.currBytes)} | ${fmtDeltaIntPct(r.currLines, r.baseLines)} | ${fmtDeltaIntPct(r.currBytes, r.baseBytes)} |`);
  }
  push('');

  push('### 5.4 Three-Way Lowered vs. Compiler-Residual vs. Thin-Wrapper-Residual Matrix');
  push('');
  const lwt = loc.lowering.totals;
  const totalPolicyRows = lwt.firestoreReqs.total + lwt.storageReqs.total + lwt.rtdbReqs.total;
  const totalPolicyLowered = lwt.firestoreReqs.lowered + lwt.storageReqs.lowered + lwt.rtdbReqs.lowered;
  const totalPolicyResidual = lwt.firestoreReqs.residual + lwt.storageReqs.residual + lwt.rtdbReqs.residual;
  push('| Game | Entries (`bm/fn/pol`) | FS Reqs | FS `compileFunction` | Storage Reqs | RTDB Reqs | Max TU |');
  push('|---|---:|---:|---:|---:|---:|---:|');
  for (const g of loc.lowering.perGame) {
    const rtdbStr =
      g.rtdbReqs.residual > 0
        ? `${g.rtdbReqs.lowered}/${g.rtdbReqs.total} (**${g.rtdbReqs.residual} res**)`
        : `${g.rtdbReqs.lowered}/${g.rtdbReqs.total}`;
    push(`| \`${g.game}\` | ${g.entries} (${g.boundedModules}/${g.functions}/${g.policies}) | ${g.firestoreReqs.lowered}/${g.firestoreReqs.total} | ${g.firestoreFns.lowered}/${g.firestoreFns.total} | ${g.storageReqs.lowered}/${g.storageReqs.total} | ${rtdbStr} | ${g.maxTargetUnits} |`);
  }
  push(`| **Total** | **${shapes.groups.all.count} (${shapes.groups.browser.count}/${shapes.groups.functionSidecars.count}/${shapes.groups.policySidecars.count})** | **${lwt.firestoreReqs.lowered}/${lwt.firestoreReqs.total}** | **${lwt.firestoreFns.lowered}/${lwt.firestoreFns.total}** | **${lwt.storageReqs.lowered}/${lwt.storageReqs.total}** | **${lwt.rtdbReqs.lowered}/${lwt.rtdbReqs.total} (${lwt.rtdbReqs.residual} res)** | **${lwt.maxTargetUnits}** |`);
  push('');
  push(`*(All \`incompleteDerive\` counts = **\`${lwt.firestoreReqs.incompleteDerive + lwt.storageReqs.incompleteDerive + lwt.rtdbReqs.incompleteDerive}\`**; \`rtdbFns\` = \`${lwt.rtdbFns.lowered}/${lwt.rtdbFns.total}\`; combined policy requirements: **\`${totalPolicyLowered} / ${totalPolicyRows}\`** lowered + **\`${lwt.firestoreFns.lowered} / ${lwt.firestoreFns.total}\`** pure functions = **\`${totalPolicyLowered + lwt.firestoreFns.lowered} / ${totalPolicyRows + lwt.firestoreFns.total}\`** lowered, **\`${totalPolicyResidual}\`** compiler residuals.)*`);
  push('');
  push(`**A. Compiler Residuals (${loc.lowering.compilerResiduals.length} total — 100% RTDB \`keys().hasOnly()\` / \`LG-EB-02\`):**`);
  push('');
  push('| # | Entry (`nodeKey`) | Requirement | Source Units | Enforcement | Diagnostic & Reason |');
  push('|---:|---|---|---:|---|---|');
  loc.lowering.compilerResiduals.forEach((r, i) => {
    push(`| ${i + 1} | \`${r.entryId}\` (\`${r.nodeKey}\`) | \`${r.requirement}\` | ${r.sourceUnits} | \`${r.enforcement}\` | \`${r.diagnosticCodes.join(',')}\`: ${r.reason} |`);
  });
  push('');
  push('*All 7 RTDB `keys().hasOnly()` residuals are enforced structurally via companion `$other: { ".validate": false }` rules in `games/air-hockey/src/rtdb-rules.ts` (because `compilePolicy().rtdb()` does not expose `allowClosedSchema: true`).*');
  push('');
  push('**B. Intentional Hand-Written Thin-Wrapper / Host-Seam Residuals (retained outside `.policy`):**');
  push('');
  push('- **`games/yacht/yacht.rules` & `games/yacht/src/sha256.ts` (`62 L`):** Hard blocker `hashing.sha256(...).toHexString().replace(\'[C-F]\', \'\')` absent from `@pyric/rules`, plus `fairness.commitmentMatches`, `turns.isSeatTurn`, `request.time`, `string(seat)`, dynamic-key `.diff()`, and client `randomHex` entropy seam.');
  push('- **`packages/turn-net/rematch.rules` (`47 L`, byte-identical to `66e14d4`):** Kept on stdlib `lobby/validRematch` per R4. Wave 3 read-only probe (`out/gaps/lane-3.md` §2): **`7 / 10`** lowered as authored (`7 / 9` `rematchCreate` with `2` irreducible `!exists` / `existsAfter` residuals; `0 / 1` `newMatchOrRematch` due to stdlib `lobby/validRematch` + `pathLiteral`, `1 / 1` or `6 / 6` only if inlining stdlib and raising `get()` calls).');
  push('- **`app/storage.modules.rules` (`59 L`):** Delegates 7 lowered clauses to `sokobanStoragePolicy(uid, level)`; retains stdlib `storage/objects.matchesDocument(...)`, `meta.moves == string(score.moves)`, and `meta.pushes == string(score.pushes)` (`string()` rejected in transition policies; root wrapper needed because `STORAGE_DIRECT_FUNCTIONS` is empty in `pyric-local-7.tgz`).');
  push('- **`games/sokoban/sokoban.rules` (`28 L`):** Retains `string(d.moves)` / `string(d.pushes)` canonical object path check and `d.createdAt == request.time`.');
  push('- **`games/air-hockey/src/autopilot.ts` (`36 L`):** Keeps 2 `Math.hypot` host calls (1-ULP parity vs `math.sqrt(dx*dx + dy*dy)`), plus `games/air-hockey/src/rtdb-rules.ts` keeps 7 `$other: false` closed-schema rules and `compatRtdbExpr()` for vendored `alpha.24` `RtdbExpr.ohm` precedence.');
  push('- **`games/reversi/reversi.rules` (`122 L`) & remaining 7 game `.rules` wrappers:** Retain Firebase stdlib `lobby`/`lifecycle`/`results`/`turns`, `request.time`, cross-doc `exists`/`existsAfter`, `string()`/`int()`, `.diff()`, and `reversiRays()`/`reversiRun()` slice lookups (keeping Reversi runtime sentinels `<= 678/678/677`).');
  push('');
  push('---');
  push('');

  // §6. EXPRESSION_BUDGET Comparison
  push('## 6. `EXPRESSION_BUDGET` Comparison (All 17 Match Blocks, `tools/lint-rules.ts` Regex Catch & Live Reversi Sentinels)');
  push('');
  push('### 6.1 Global Firestore AST Metrics (`66e14d4` vs. Post-Rewrite `app/firestore.rules`)');
  push('');
  const bm = rules.baseline.metrics;
  const cm = rules.current.metrics;
  push('| Metric (`lintFirestoreRules` + direct AST) | Baseline (`' + rules.baselineCommit + '`) | Post-Rewrite | Delta | Cap / Gate |');
  push('|---|---:|---:|---:|---|');
  push(`| \`sourceSize\` (bytes) | ${fmtInt(bm.sourceSize)} | ${fmtInt(cm.sourceSize)} | ${fmtDeltaIntPct(cm.sourceSize, bm.sourceSize)} | 262,144 B (256 KiB; \`${((cm.sourceSize / 262144) * 100).toFixed(1)}%\`) |`);
  push(`| \`functionCount\` (unique) | ${bm.functionCount} (${rules.baseline.uniqueFunctionCount}) | ${cm.functionCount} (${rules.current.uniqueFunctionCount}) | ${fmtSignedInt(cm.functionCount - bm.functionCount)} | 0 shadowed |`);
  push(`| \`allowRuleCount\` (\`methodBlocks\` / \`matchBlocks\`) | ${rules.baseline.allowRuleCount} (${rules.baseline.methodBlockCount} / ${rules.baseline.matchBlockCount}) | ${rules.current.allowRuleCount} (${rules.current.methodBlockCount} / ${rules.current.matchBlockCount}) | ${fmtSignedInt(rules.current.allowRuleCount - rules.baseline.allowRuleCount)} | — |`);
  push(`| **\`maxEstimatedExpressions\` (peak \`grantCost\`)** | **${rules.baseline.maxGrantCost}** (\`${rules.baseline.maxGrantBlock}\`) | **${rules.current.maxGrantCost}** (\`${rules.current.maxGrantBlock}\`) | **${fmtSignedInt(rules.current.maxGrantCost - rules.baseline.maxGrantCost)}** | **\`< ${rules.expressionLimit}\`** (${rules.expressionLimit - rules.current.maxGrantCost} spare) |`);
  push(`| **Peak \`denyCost\`** | **${rules.baseline.maxDenyCost}** (\`${rules.baseline.maxDenyBlock}\`) | **${rules.current.maxDenyCost}** (\`${rules.current.maxDenyBlock}\`) | **${fmtSignedInt(rules.current.maxDenyCost - rules.baseline.maxDenyCost)}** | **\`< ${rules.expressionLimit}\`** (${rules.expressionLimit - rules.current.maxDenyCost} spare) |`);
  push(`| \`maxChainDepth\` (\`op\`) | ${bm.maxChainDepth} (\`${bm.maxChainOp}\`) | ${cm.maxChainDepth} (\`${cm.maxChainOp}\`) | ${fmtSignedInt(cm.maxChainDepth - bm.maxChainDepth)} | 98 operands |`);
  push(`| \`maxLetBindings\` (function) | ${bm.maxLetBindings} (\`${bm.maxLetBindingsFunction}\`) | ${cm.maxLetBindings} (\`${cm.maxLetBindingsFunction}\`) | ${fmtSignedInt(cm.maxLetBindings - bm.maxLetBindings)} | 10 per fn |`);
  push(`| \`maxCallDepth\` | ${bm.maxCallDepth} | ${cm.maxCallDepth} | ${fmtSignedInt(cm.maxCallDepth - bm.maxCallDepth)} | <= 20 |`);
  push(`| \`getCallCount\` (max per rule) | ${bm.getCallCount} | ${cm.getCallCount} | ${fmtSignedInt(cm.getCallCount - bm.getCallCount)} | <= 10 |`);
  push(`| \`compileLimitViolations\` | ${rules.baseline.compileLimitViolationsCount} | ${rules.current.compileLimitViolationsCount} | 0 | **\`=== 0\`** |`);
  push(`| Non-info warnings / errors | ${rules.baseline.nonInfoWarningCount} | ${rules.current.nonInfoWarningCount} | 0 | **\`=== 0\`** |`);
  push(`| \`info: EXPRESSION_LIBRARY_CALLS\` | ${rules.baseline.expressionLibraryCallsInfoCount} | ${rules.current.expressionLibraryCallsInfoCount} | ${fmtSignedInt(rules.current.expressionLibraryCallsInfoCount - rules.baseline.expressionLibraryCallsInfoCount)} | Informational (reconciled: \`${rules.baseline.infoSumByBlock}→${rules.current.infoSumByBlock}\`) |`);
  push('');

  push('### 6.2 Per-Match-Block `EXPRESSION_BUDGET` Table (All 17 Match Blocks)');
  push('');
  push('| Match Block (under `/databases/{database}/documents`) | Rules | Grant `66e14d4 → curr` (Δ) | Deny `66e14d4 → curr` (Δ) | Max Gets | Max Let (curr fn) | `info` `66e14d4 → curr` |');
  push('|---|---:|---:|---:|---:|---:|---:|');
  for (const b of rules.blockComparison) {
    const letFn = b.currMaxLetsFn ? ` (\`${b.currMaxLetsFn}\`)` : '';
    push(`| \`${b.shortPath}\` | ${b.currRules} | ${b.baseGrantCost} → **${b.currGrantCost}** (${fmtSignedInt(b.deltaGrantCost)}) | ${b.baseDenyCost} → **${b.currDenyCost}** (${fmtSignedInt(b.deltaDenyCost)}) | ${b.baseMaxGets} → ${b.currMaxGets} | ${b.baseMaxLets} → ${b.currMaxLets}${letFn} | ${b.baseInfoCount} → ${b.currInfoCount} |`);
  }
  push(`| **Total / Peak (17 blocks)** | **${rules.current.allowRuleCount}** | **${rules.baseline.maxGrantCost} → ${rules.current.maxGrantCost}** (${fmtSignedInt(rules.current.maxGrantCost - rules.baseline.maxGrantCost)}) | **${rules.baseline.maxDenyCost} → ${rules.current.maxDenyCost}** (${fmtSignedInt(rules.current.maxDenyCost - rules.baseline.maxDenyCost)}) | **${bm.getCallCount} → ${cm.getCallCount}** | **${bm.maxLetBindings} → ${cm.maxLetBindings}** | **${rules.baseline.infoSumByBlock} → ${rules.current.infoSumByBlock}** |`);
  push('');
  push(`- **Live \`bun tools/lint-rules.ts\` output (read-only, exit \`${rules.lintTool.exitCode}\`):** \`${rules.lintTool.budgetLine}\`; \`${rules.lintTool.storageLine}\`; \`${rules.lintTool.infoLineCount}\` \`info EXPRESSION_LIBRARY_CALLS\` lines.`);
  push(`- **\`tools/lint-rules.ts:16\` dual-masking catch (cross-ref \`L1B-05\` / \`L3-10\`):** Line 16 executes \`${rules.lintTool.line16Source}\`. Because \`node_modules/pyric/dist/rules/linter/linter.js\` emits \`EXPRESSION_BUDGET\` only when \`grantCost >= ${rules.expressionLimit}\` **and** formats the message as \`${rules.lintTool.linterTemplateSnippet ?? '~<N> expressions'}\` (matching \`expression nodes\`: \`${rules.lintTool.regexMatchesLinterTemplate}\`), \`tools/lint-rules.ts\` always reports \`largest estimate ~0 of 1000\` — even if a rule exceeded \`1000\`! All per-block numbers above therefore bypass \`tools/lint-rules.ts\` via direct \`estimateExpressionCosts(ast)\`. *(Note: \`tools/lint-rules.ts\` is intentionally untouched in Lane 4A per exclusive write ownership.)*`);
  push('');

  push('### 6.3 Storage & RTDB Rules Validation Summary');
  push('');
  push(`- **Cloud Storage (\`app/storage.rules\`):** \`parseStorageRules()\` = **\`${rules.storage.parses ? 'OK' : 'FAIL'}\`** (\`version: "${rules.storage.version}"\`, \`${rules.storage.functionCount}\` functions, \`${rules.storage.syntacticFirestoreGetCount}\` syntactic \`firestore.get(\` calls). *(No \`lintStorageRules\` exists in vendored \`pyric@0.1.0-alpha.24\`.)*`);
  push(`- **Realtime Database (\`app/database.rules.json\`):** \`checkRtdbRules(() => compileRtdbRules(json))\` = **\`ok: ${rules.rtdb.checkOk}\`** (\`${rules.rtdb.errorCount}\` errors, \`${rules.rtdb.warnings.length}\` warnings: ${rules.rtdb.warnings.map((w) => `\`${w.code}:${w.path ?? '/'}${w.rule ? `:${w.rule}` : ''}\``).join(', ')}); \`bun tools/rtdb-rules.ts --check\` exited \`${rules.rtdb.cliCheckExitCode}\` (\`${rules.rtdb.cliCheckStdout}\`).`);
  if (rules.offlineDeployChecks.available) {
    push(`- **Offline deploy-rejection checks (\`${meta.compilerUpstreamAlias}\` sibling \`dist/internal/\`):** \`rulesSourceRejection(app/firestore.rules) = ${JSON.stringify(rules.offlineDeployChecks.rulesSourceRejection)}\`, \`rtdbRulesSourceRejection(app/database.rules.json) = ${JSON.stringify(rules.offlineDeployChecks.rtdbRulesSourceRejection)}\`.`);
  }
  push('');

  push('### 6.4 Live-Executed Reversi Runtime Cost Sentinels (`games/reversi/src/rules.test.ts:507-566`)');
  push('');
  push('Executed live against both `git show ' + rules.baselineCommit + ':app/firestore.rules` and current `app/firestore.rules` using `firestoreRules(rules).simulate(...)` (counting non-skipped `expressionTrace` entries):');
  push('');
  push('| Sentinel Case | Prod Measured Range | Cap (`<=`) | Baseline (`' + rules.baselineCommit + '`) | Post-Rewrite | Δ | Decision | Status |');
  push('|---|---|---:|---:|---:|---:|:-:|:-:|');
  for (const c of rules.reversiSentinels.cases) {
    push(`| \`${c.label}\` | ${c.productionRange} | ${c.cap} | ${c.baselineCost} | **${c.currentCost}** | ${fmtSignedInt(c.delta)} | ${c.baselineDecision} / ${c.currentDecision} | **${c.ok ? 'PASS' : 'FAIL'}** |`);
  }
  push('');
  push('---');
  push('');

  push('## Appendix A. Verified Read-Only Artifact SHA-256 Snapshot');
  push('');
  push('| Artifact | Lines | Bytes | SHA-256 |');
  push('|---|---:|---:|---|');
  for (const [p, st] of Object.entries(artifacts)) {
    push(`| \`${p}\` | ${fmtInt(st.lines)} | ${fmtInt(st.bytes)} | \`${st.sha256}\` |`);
  }
  push('');

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Main entrypoint
// ---------------------------------------------------------------------------

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const baseline = JSON.parse(readRepoText('out/baseline.json'));
  const policyEntryPath = process.env.PYRIC_RULES_POLICY_ENTRY || DEFAULT_POLICY_ENTRY;
  const gameOrder = Object.keys(baseline.loc.perGame);

  const headShort = runGit(['rev-parse', '--short', 'HEAD']).trim();
  const headFull = runGit(['rev-parse', 'HEAD']).trim();
  const branch = runGit(['rev-parse', '--abbrev-ref', 'HEAD']).trim();

  const bundle = auditBundle(baseline);
  const shapes = auditReportsAndShapes(gameOrder);
  const dedup = auditImportsAndLeakage(bundle, shapes);
  const loc = auditLocAndLowering(baseline, shapes);
  const rules = await auditRulesAndBudget(baseline, policyEntryPath);
  const benchmarks = opts.noBench ? null : runAllBenchmarks(baseline);

  const artifactPaths = [
    'app/storage.modules.rules',
    'app/firestore.rules',
    'app/storage.rules',
    'app/database.rules.json',
    'packages/turn-net/rematch.rules',
    bundle.jsAssets[0].path,
    'out/baseline.json',
    SHARED_RUNTIME_MJS,
  ];
  const artifacts = Object.fromEntries(
    artifactPaths.map((p) => [p, statRepoFile(p)]),
  );

  const gates = {
    singleJsChunk: bundle.singleJsChunk,
    expressionBudget: rules.budgetGateOk,
    sharedRuntimeSingleCopy: dedup.runtimeDedupOk && dedup.sharedRuntimeCopies === 1,
    zeroCompilerLeakage: dedup.compilerLeakage.ok,
    zeroSidecarLeakage: dedup.sidecarLeakage.ok,
    loweringReportParity: shapes.schemaAndDiskCheckOk && shapes.allDynamicSitesNumericIndex,
    benchmarkParity: benchmarks ? benchmarks.parityOk : true,
  };
  gates.allPassed = Object.values(gates).every(Boolean);

  const cpus = os.cpus();
  const payload = {
    schemaVersion: 1,
    meta: {
      generatedAt: new Date().toISOString(),
      branch,
      headShort,
      headFull,
      bunVersion: Bun.version,
      platform: os.platform(),
      arch: os.arch(),
      cpuCount: cpus.length,
      cpuModel: cpus[0]?.model ?? 'unknown',
      compilerEntry: policyEntryPath,
      compilerHead: baseline.compilerHead,
      compilerTree: baseline.compilerTree,
      compilerUpstreamAlias: baseline.compilerUpstreamAlias,
      baselineSchemaVersion: baseline.schemaVersion,
      baselineCapturedAt: baseline.capturedAt,
      baselineCommit: baseline.commit,
      benchmarksRun: !opts.noBench,
    },
    gates,
    bundle,
    dedup,
    shapes: {
      schemaAndDiskCheckOk: shapes.schemaAndDiskCheckOk,
      mismatches: shapes.mismatches,
      importLineNumbers: shapes.importLineNumbers,
      allUseSharedRuntime: shapes.allUseSharedRuntime,
      groups: shapes.groups,
      browserModules: shapes.browserModules.map((m) => ({
        game: m.game,
        id: m.id,
        mjsPath: m.mjsPath,
        exportsCount: m.exports.length,
        rawBytes: m.rawBytes,
        bunGzip9Bytes: m.bunGzip9Bytes,
        lines: m.lines,
        sourceChars: m.sourceChars,
        importLineNumber: m.importLineNumber,
        aliases: m.aliases,
        shapes: m.shapes,
        shapeCtors: m.shapeCtors.map((c) => ({
          name: c.name,
          paramCount: c.paramCount,
          keyCount: c.keyCount,
          sampleKeys: [...c.keys.slice(0, 4), '...', ...c.keys.slice(-3)],
        })),
        fastHistogram: m.fastHistogram,
        dynamicSites: m.dynamicSites,
      })),
      sidecarsWithShapes: shapes.sidecarsWithShapes.map((s) => ({
        game: s.game,
        id: s.id,
        kind: s.kind,
        mjsPath: s.mjsPath,
        shapes: s.shapes,
        shapeCtors: s.shapeCtors.map((c) => ({ name: c.name, keyCount: c.keyCount })),
        dynamicSites: s.dynamicSites,
      })),
      allDynamicSites: shapes.allDynamicSites,
      allDynamicSitesNumericIndex: shapes.allDynamicSitesNumericIndex,
      sourceCharsByKind: shapes.sourceCharsByKind,
      sokobanBfs: shapes.sokobanBfs,
      rtdbGeneratedTs: shapes.rtdbGeneratedTs,
    },
    benchmarks,
    loc,
    rules,
    artifacts,
  };

  if (opts.write && opts.outPath) {
    const targetAbs = path.isAbsolute(opts.outPath)
      ? opts.outPath
      : path.resolve(REPO_ROOT, opts.outPath);
    fs.mkdirSync(path.dirname(targetAbs), { recursive: true });
    // Render using full shapes (with complete shapeCtors keys for §3.4)
    const md = renderMarkdownReport({ ...payload, shapes });
    fs.writeFileSync(targetAbs, md, 'utf8');
  }

  if (opts.json) {
    process.stdout.write(JSON.stringify(payload, null, 2) + '\n');
  } else {
    const js = bundle.jsAssets[0];
    const bt = bundle.totals;
    console.log(
      `audit-arcade-metrics: ${gates.allPassed ? 'PASS' : 'FAIL'} (branch=${branch} base=${headShort} bun=${Bun.version})`,
    );
    console.log(
      `  [Gate 1] EXPRESSION_BUDGET: ${gates.expressionBudget ? 'PASS' : 'FAIL'} — AST maxGrant=${rules.current.maxGrantCost} (${rules.current.maxGrantBlock}) / maxDeny=${rules.current.maxDenyCost} (${rules.current.maxDenyBlock}) < ${rules.expressionLimit}, violations=${rules.current.compileLimitViolationsCount}, info=${rules.baseline.expressionLibraryCallsInfoCount}->${rules.current.expressionLibraryCallsInfoCount}, reversi=${rules.reversiSentinels.cases.map((c) => c.currentCost).join('/')}`,
    );
    console.log(
      `  [Gate 2] Shared runtime dedup: ${gates.sharedRuntimeSingleCopy ? 'PASS' : 'FAIL'} — copies=${dedup.sharedRuntimeCopies}x, sentinels=4/4, errLiterals=${dedup.errorLiterals.retainedSingleCount} retained / ${dedup.errorLiterals.shakenSingleCount} shaken / ${dedup.errorLiterals.multiOkCount} multi / ${dedup.errorLiterals.knownCollisionCount} re2js`,
    );
    console.log(
      `  [Gate 3] Compiler leakage: ${gates.zeroCompilerLeakage ? 'PASS' : 'FAIL'} — ${dedup.compilerLeakage.hitCount}/${dedup.compilerLeakage.checkedCount} hits`,
    );
    console.log(
      `  [Gate 4] Sidecar leakage: ${gates.zeroSidecarLeakage ? 'PASS' : 'FAIL'} — reqs=${dedup.sidecarLeakage.transitionRequirements.quotedHitCount}/${dedup.sidecarLeakage.transitionRequirements.uniqueChecked}, fnExports=${dedup.sidecarLeakage.functionExports.hitCount}/${dedup.sidecarLeakage.functionExports.uniqueChecked}, underLit=${dedup.sidecarLeakage.uniqueUnderscoreLiterals.quotedHitCount}/${dedup.sidecarLeakage.uniqueUnderscoreLiterals.uniqueChecked}, rtdb=${dedup.sidecarLeakage.rtdbMarkers.hitCount}/${dedup.sidecarLeakage.rtdbMarkers.checkedCount}, prodSidecarEdges=${dedup.importGraph.sidecarProdEdgeCount}`,
    );
    console.log(
      `  [Bundle] ${js.filename}: ${bt.baselineJsRawBytes}->${bt.totalJsRawBytes} B (${fmtDeltaIntPct(bt.totalJsRawBytes, bt.baselineJsRawBytes)}) raw | Bun gz9 ${bt.baselineJsGzip9Bytes}->${bt.totalJsBunGzip9Bytes} B (${fmtDeltaIntPct(bt.totalJsBunGzip9Bytes, bt.baselineJsGzip9Bytes)})${js.viteDisplayKb !== null ? ` | Vite Node gz6 ${js.nodeGzip6Bytes} B (${js.viteDisplayKb.toFixed(2)} kB)` : ''}`,
    );
    console.log(
      `  [Shapes] all=${shapes.groups.all.count} (browser=${shapes.groups.browser.count}): _S=${shapes.groups.all.shapeConstructors} (${shapes.groups.browser.shapeConstructors} browser), fast=${shapes.groups.all.fastRecordAllocs} (${shapes.groups.browser.fastRecordAllocs} browser), dyn=${shapes.groups.all.dynamicRecordFallbacks} (${shapes.groups.browser.dynamicRecordFallbacks} browser, allNumeric=${shapes.allDynamicSitesNumericIndex}), fRec=${shapes.groups.browser.fallibleRecordWraps}`,
    );
    console.log(
      `  [LOC] TS ${loc.totals.basePureTsTotalLines}->${loc.totals.currPureTsTotalLines} L (${fmtDeltaIntPct(loc.totals.currPureTsTotalLines, loc.totals.basePureTsTotalLines)}) | .rules ${loc.totals.baseHandWrittenGameRulesLines}->${loc.totals.currHandWrittenGameRulesLines} L (${fmtDeltaIntPct(loc.totals.currHandWrittenGameRulesLines, loc.totals.baseHandWrittenGameRulesLines)}) | .policy ${loc.totals.policies.count}/${loc.totals.policies.lines} L | managed=${loc.totals.managedCompilerOutputs}`,
    );
    console.log(
      `  [Lowering] fs=${loc.lowering.totals.firestoreReqs.lowered}/${loc.lowering.totals.firestoreReqs.total} fn=${loc.lowering.totals.firestoreFns.lowered}/${loc.lowering.totals.firestoreFns.total} st=${loc.lowering.totals.storageReqs.lowered}/${loc.lowering.totals.storageReqs.total} rtdb=${loc.lowering.totals.rtdbReqs.lowered}/${loc.lowering.totals.rtdbReqs.total} (res=${loc.lowering.totals.rtdbReqs.residual})`,
    );
    if (benchmarks) {
      console.log(
        `  [Bench] parity=${benchmarks.parityOk ? 'EXACT' : 'FAIL'} load=${benchmarks.loadAvgBefore.join(',')}->${benchmarks.loadAvgAfter.join(',')}`,
      );
      console.log(
        `    pool: ${benchmarks.pool.baseline.medianMs}->${benchmarks.pool.post.medianMs} ms median (${benchmarks.pool.medianRatio}x, p95 ${benchmarks.pool.post.p95Ms} ms)`,
      );
      console.log(
        `    airHockey stepAndAutopilot: ${benchmarks.airHockey.stepAndAutopilot.baseline.medianMs}->${benchmarks.airHockey.stepAndAutopilot.post.medianMs} ms median (${benchmarks.airHockey.stepAndAutopilot.medianRatio}x, p95 ${benchmarks.airHockey.stepAndAutopilot.post.p95Ms} ms)`,
      );
      console.log(
        `    airHockey stepOnly: ${benchmarks.airHockey.stepOnly.baseline.medianMs}->${benchmarks.airHockey.stepOnly.post.medianMs} ms median (${benchmarks.airHockey.stepOnly.medianRatio}x, p95 ${benchmarks.airHockey.stepOnly.post.p95Ms} ms)`,
      );
      console.log(
        `    chess combined (1500/batch): ${benchmarks.chess.combinedBatchTiming.baseline.medianMs}->${benchmarks.chess.combinedBatchTiming.post.medianMs} ms median (${benchmarks.chess.combinedBatchTiming.medianRatio}x, p95 ${benchmarks.chess.combinedBatchTiming.post.p95Ms} ms)`,
      );
    } else {
      console.log('  [Bench] SKIPPED (--no-bench)');
    }
    if (opts.write && opts.outPath) {
      console.log(`  [Write] Wrote Markdown report to ${opts.outPath}`);
    }
    if (!gates.allPassed) {
      console.error('Failed gates:', JSON.stringify(gates, null, 2));
      if (shapes.mismatches.length > 0) console.error('Shape mismatches:', shapes.mismatches);
      if (dedup.errorLiterals.unexpectedSingle.length > 0) {
        console.error('Unexpected single error literals:', dedup.errorLiterals.unexpectedSingle);
      }
      if (dedup.errorLiterals.multiExceeded.length > 0) {
        console.error('Multi exceeded error literals:', dedup.errorLiterals.multiExceeded);
      }
    }
  }

  process.exit(gates.allPassed ? 0 : 1);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.stack ?? err.message : String(err));
  process.exit(1);
});
