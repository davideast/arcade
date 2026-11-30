#!/usr/bin/env bun
/**
 * Offline `@pyric/rules` policy compiler harness for Arcade.
 *
 * Discovers `games/<name>/policy.config.mjs` in ASCII sorted order and emits:
 *   - Shared runtime: `packages/turn-net/src/arcade-shared-runtime.generated.{mjs,d.mts}`
 *   - Browser/JS modules + sibling `.d.mts` declarations via `runtimeImport`
 *   - Merged Firestore / Storage `2+modules` `.rules` files (line 1: `rules_version = '2+modules';`)
 *   - Merged RTDB lowered predicate `.ts` files
 *   - Deterministic per-game `games/<name>/out/lowering-report.json` (zero timestamps/host paths)
 *
 * Usage:
 *   bun scripts/compile-arcade-policies.mjs [--only <game>] [--check]
 *
 * Environment:
 *   PYRIC_RULES_POLICY_ENTRY — path to offline `@pyric/rules` `dist/policy/index.js`
 */
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const GAMES_ROOT = path.join(ROOT, 'games');
const DEFAULT_RULES_ENTRY =
  '/usr/local/google/home/deast/repos/davideast/pyric-wt/goal-p2-policy-perf/packages/rules/dist/policy/index.js';
const DEFAULT_RUNTIME_IMPORT = '@games/turn-net/policy-runtime';
const SHARED_RUNTIME_MJS_REL = 'packages/turn-net/src/arcade-shared-runtime.generated.mjs';
const SHARED_RUNTIME_DMTS_REL = 'packages/turn-net/src/arcade-shared-runtime.generated.d.mts';

const SOURCE_LIMITS = {
  module: 131072,
  transition: 32768,
  function: 16384,
};
const RAW_SOURCE_MULTIPLIER = 4;
const DEFAULT_EXPRESSION_LIMITS = {
  boundedModule: 1_000_000,
  function: 32768,
  policy: 32768,
};
const VALID_KINDS = new Set(['boundedModule', 'function', 'policy']);
const VALID_TRACE_MODES = new Set(['full', 'compact', 'none']);
const VALID_LOWER_MODES = new Set(['mixed', 'complete']);
const VALID_PREDICATE_MODES = new Set(['numeric', 'any']);
const VALID_IDENT = /^[A-Za-z_][A-Za-z0-9_]*$/;
const RULES_VERSION_PREFIX = /^rules_version = '2\+modules';\r?\n+/;

function cmpAscii(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function ensureTrailingNewline(text) {
  return text.endsWith('\n') ? text : `${text}\n`;
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function asArray(val) {
  if (val === undefined || val === null) return [];
  return Array.isArray(val) ? val : [val];
}

function normalizeOnlyValue(raw) {
  const stripped = raw.trim().replace(/^games\//, '').replace(/\/+$/, '');
  if (!stripped || stripped.includes('/') || stripped.includes('\\') || stripped === '.' || stripped === '..') {
    throw new Error(`Invalid --only game name: ${JSON.stringify(raw)}`);
  }
  return stripped;
}

function parseArgs(argv) {
  let only = null;
  let sawOnly = false;
  let check = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--check') {
      check = true;
      continue;
    }
    if (arg === '--only') {
      if (sawOnly) {
        throw new Error('Duplicate --only flag is not allowed.');
      }
      const next = argv[i + 1];
      if (!next || next.startsWith('-')) {
        throw new Error('--only requires a non-empty <game> argument.');
      }
      only = normalizeOnlyValue(next);
      sawOnly = true;
      i++;
      continue;
    }
    if (arg.startsWith('--only=')) {
      if (sawOnly) {
        throw new Error('Duplicate --only flag is not allowed.');
      }
      const val = arg.slice('--only='.length);
      if (!val) {
        throw new Error('--only= requires a non-empty <game> argument.');
      }
      only = normalizeOnlyValue(val);
      sawOnly = true;
      continue;
    }
    throw new Error(`Unknown CLI argument: ${arg}. Usage: compile-arcade-policies.mjs [--only <game>] [--check]`);
  }

  return { only, check };
}

/**
 * Exact significant-character counter mirroring `@pyric/rules` `dist/policy/ir.js:287-350`.
 */
function measureSignificantSourceChars(source) {
  let count = 0;
  let prevSep = true;
  let i = 0;
  const n = source.length;
  while (i < n) {
    const ch = source.charCodeAt(i);
    // Single- or double-quoted string literal (count verbatim).
    if (ch === 34 || ch === 39) {
      prevSep = false;
      count++;
      i++;
      while (i < n) {
        const c = source.charCodeAt(i);
        count++;
        i++;
        if (c === 92 && i < n) {
          count++;
          i++;
          continue;
        }
        if (c === ch) break;
      }
      continue;
    }
    // Line comment `// ...`
    if (ch === 47 && i + 1 < n && source.charCodeAt(i + 1) === 47) {
      i += 2;
      while (i < n && source.charCodeAt(i) !== 10) i++;
      if (!prevSep) {
        count++;
        prevSep = true;
      }
      continue;
    }
    // Block comment `/* ... */`
    if (ch === 47 && i + 1 < n && source.charCodeAt(i + 1) === 42) {
      i += 2;
      while (i + 1 < n && !(source.charCodeAt(i) === 42 && source.charCodeAt(i + 1) === 47)) i++;
      i = i + 1 < n ? i + 2 : n;
      if (!prevSep) {
        count++;
        prevSep = true;
      }
      continue;
    }
    // ASCII whitespace or Unicode whitespace separator.
    if (
      ch === 32 ||
      ch === 9 ||
      ch === 10 ||
      ch === 13 ||
      ch === 12 ||
      ch === 11 ||
      (ch > 127 && /\s/.test(source[i]))
    ) {
      i++;
      if (!prevSep) {
        count++;
        prevSep = true;
      }
      continue;
    }
    count++;
    prevSep = false;
    i++;
  }
  return prevSep && count > 0 ? count - 1 : count;
}

/** Strip JS string literals (`"`, `'`) and comments (`//`, `/* ... *\/`) without merging tokens. */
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

function countMatches(text, regex) {
  if (!regex) return 0;
  const matches = text.match(regex);
  return matches ? matches.length : 0;
}

/**
 * Exact 5-counter record-shape analysis for emitted `@pyric/rules` JS modules.
 * Distinguishes fast `_S<n>` shapes, fast null-proto `new T()`/`new _M()`,
 * slow dynamic `_o([` / `$.makeRecord([` fallbacks, and fallible-value wrappers `D(` / `fRec(`.
 */
function countRecordShapes(rawModuleSource, runtimeImport) {
  let body;
  let fMAlias = null;
  let mrAlias = null;
  let fRecAlias = null;
  const isShared = runtimeImport !== null;

  if (isShared) {
    const nl = rawModuleSource.indexOf('\n');
    const firstLine = nl === -1 ? rawModuleSource : rawModuleSource.slice(0, nl);
    if (firstLine.startsWith('import{') || firstLine.startsWith('import {')) {
      fMAlias = /\bfM as ([A-Za-z0-9_$]+)\b/.exec(firstLine)?.[1] ?? (/\bfM\b/.test(firstLine) ? 'fM' : null);
      mrAlias =
        /\bmakeRecord as ([A-Za-z0-9_$]+)\b/.exec(firstLine)?.[1] ??
        (/\bmakeRecord\b/.test(firstLine) ? 'makeRecord' : null);
      fRecAlias =
        /\bfRec as ([A-Za-z0-9_$]+)\b/.exec(firstLine)?.[1] ?? (/\bfRec\b/.test(firstLine) ? 'fRec' : null);
      body = nl === -1 ? '' : rawModuleSource.slice(nl + 1);
    } else {
      body = rawModuleSource;
    }
  } else {
    // Standalone modules embed compact `boundedRuntime` before the first `\n\n`.
    const sep = rawModuleSource.indexOf('\n\n');
    body = sep === -1 ? '' : rawModuleSource.slice(sep + 2);
  }

  const cleaned = stripJsStringsAndComments(body);

  const shapeConstructors = countMatches(cleaned, /\bfunction _S\d+\(/g);
  const staticShapeAllocs = countMatches(cleaned, /\bnew _S\d+\(/g);
  const fastRecordAllocs = isShared
    ? countMatches(cleaned, fMAlias ? new RegExp(`\\bnew ${escapeRegExp(fMAlias)}\\(\\)`, 'g') : null)
    : countMatches(cleaned, /\bnew _M\(\)/g);
  const dynamicRecordFallbacks = isShared
    ? countMatches(cleaned, mrAlias ? new RegExp(`(?<![A-Za-z0-9_$.])${escapeRegExp(mrAlias)}\\(\\[`, 'g') : null)
    : countMatches(cleaned, /\$\.makeRecord\(\[/g);
  const fallibleRecordWraps = isShared
    ? countMatches(cleaned, fRecAlias ? new RegExp(`(?<![A-Za-z0-9_$.])${escapeRegExp(fRecAlias)}\\(`, 'g') : null)
    : countMatches(cleaned, /(?<![A-Za-z0-9_$.])fRec\(/g);

  return {
    shapeConstructors,
    staticShapeAllocs,
    fastRecordAllocs,
    dynamicRecordFallbacks,
    fallibleRecordWraps,
  };
}

function resolveConfinedPath(gameDir, rawRelPath, fieldName) {
  if (typeof rawRelPath !== 'string' || rawRelPath.trim() === '') {
    throw new Error(`${fieldName} must be a non-empty game-relative string path.`);
  }
  if (path.isAbsolute(rawRelPath)) {
    throw new Error(`${fieldName} must be game-relative, got absolute path: ${rawRelPath}`);
  }
  const absPath = path.resolve(gameDir, rawRelPath);
  const relFromGame = path.relative(gameDir, absPath);
  if (!relFromGame || relFromGame === '.' || relFromGame.startsWith('..') || path.isAbsolute(relFromGame)) {
    throw new Error(`${fieldName} escapes game directory (${toPosix(path.relative(ROOT, gameDir))}): ${rawRelPath}`);
  }
  return {
    absPath,
    relPath: toPosix(path.relative(ROOT, absPath)),
    gameRelPath: toPosix(relFromGame),
  };
}

function validateIdentifier(name, label) {
  if (typeof name !== 'string' || !VALID_IDENT.test(name)) {
    throw new Error(`${label} must match ${VALID_IDENT}, got: ${JSON.stringify(name)}`);
  }
}

function validateParams(params, label) {
  if (params === undefined) return [];
  if (!Array.isArray(params)) {
    throw new Error(`${label} must be an array of identifiers.`);
  }
  const seen = new Set();
  for (const p of params) {
    validateIdentifier(p, `${label} item`);
    if (seen.has(p)) {
      throw new Error(`Duplicate parameter ${JSON.stringify(p)} in ${label}.`);
    }
    seen.add(p);
  }
  return [...params];
}

function resolveRequirementSelection(rows, includeRequirements, excludeRequirements, label) {
  const known = new Set(rows.map((r) => r.requirement));
  let selected = new Set(known);

  if (includeRequirements !== undefined) {
    if (!Array.isArray(includeRequirements)) {
      throw new Error(`${label}.includeRequirements must be an array of strings.`);
    }
    for (const name of includeRequirements) {
      if (typeof name !== 'string' || !known.has(name)) {
        throw new Error(`${label}.includeRequirements references unknown requirement ${JSON.stringify(name)}.`);
      }
    }
    selected = new Set(includeRequirements);
  }

  if (excludeRequirements !== undefined) {
    if (!Array.isArray(excludeRequirements)) {
      throw new Error(`${label}.excludeRequirements must be an array of strings.`);
    }
    for (const name of excludeRequirements) {
      if (typeof name !== 'string' || !known.has(name)) {
        throw new Error(`${label}.excludeRequirements references unknown requirement ${JSON.stringify(name)}.`);
      }
      selected.delete(name);
    }
  }

  return selected;
}

function validateBindingsObject(bindings, label) {
  if (!bindings || typeof bindings !== 'object' || Array.isArray(bindings)) {
    throw new Error(`${label}.bindings must be a plain object.`);
  }
}

function validateExpressionLimit(entry) {
  const fallback = DEFAULT_EXPRESSION_LIMITS[entry.kind];
  if (entry.expressionLimit === undefined) return fallback;
  if (!Number.isSafeInteger(entry.expressionLimit) || entry.expressionLimit < 1) {
    throw new Error(`expressionLimit must be a positive safe integer, got: ${entry.expressionLimit}`);
  }
  return entry.expressionLimit;
}

function resolveRuntimeImport(entry) {
  if (entry.runtimeImport === undefined) return DEFAULT_RUNTIME_IMPORT;
  if (entry.runtimeImport === null) return null;
  if (typeof entry.runtimeImport === 'string' && entry.runtimeImport.trim() !== '') {
    return entry.runtimeImport;
  }
  throw new Error(`runtimeImport must be a non-empty string or null, got: ${JSON.stringify(entry.runtimeImport)}`);
}

function resolveDeclRelPath(outJs, outDecl) {
  if (outDecl !== undefined) return outDecl;
  if (typeof outJs === 'string' && outJs.endsWith('.mjs')) {
    return outJs.replace(/\.mjs$/, '.d.mts');
  }
  throw new Error(`outDecl is required when outJs does not end in ".mjs" (got ${JSON.stringify(outJs)}).`);
}

function computeSourceChars(source, irKind) {
  const raw = source.length;
  const significant = measureSignificantSourceChars(source);
  const limit = SOURCE_LIMITS[irKind];
  const rawLimit = limit * RAW_SOURCE_MULTIPLIER;
  const utilizationPct = Math.round((significant / limit) * 10000) / 100;
  return { raw, significant, limit, rawLimit, utilizationPct };
}

function firstDiffLine(a, b) {
  const linesA = a.split('\n');
  const linesB = b.split('\n');
  const limit = Math.max(linesA.length, linesB.length);
  for (let i = 0; i < limit; i++) {
    if (linesA[i] !== linesB[i]) return i + 1;
  }
  return 1;
}

function atomicWriteUtf8(absPath, content) {
  mkdirSync(path.dirname(absPath), { recursive: true });
  const tmpPath = `${absPath}.tmp.${process.pid}`;
  let renamed = false;
  try {
    writeFileSync(tmpPath, content, 'utf8');
    renameSync(tmpPath, absPath);
    renamed = true;
  } finally {
    if (!renamed && existsSync(tmpPath)) {
      try {
        unlinkSync(tmpPath);
      } catch {
        // Best-effort cleanup of temp file.
      }
    }
  }
}

function flushOrCheck(plannedFiles, checkMode, onlyGame) {
  if (checkMode) {
    const drifts = [];
    for (const file of plannedFiles) {
      if (!existsSync(file.absPath)) {
        drifts.push(`DRIFT (missing): ${file.relPath}`);
        continue;
      }
      const disk = readFileSync(file.absPath, 'utf8');
      if (disk !== file.content) {
        const line = firstDiffLine(disk, file.content);
        const diskBytes = Buffer.byteLength(disk, 'utf8');
        const genBytes = Buffer.byteLength(file.content, 'utf8');
        drifts.push(
          `DRIFT (modified): ${file.relPath} (first diff at line ${line}, disk ${diskBytes} B vs generated ${genBytes} B)`,
        );
      }
    }
    if (drifts.length > 0) {
      for (const msg of drifts) console.error(msg);
      const hint = onlyGame
        ? `bun scripts/compile-arcade-policies.mjs --only ${onlyGame}`
        : 'bun run policies:build';
      console.error(`Policy check failed (${drifts.length} file(s) drifted). Run: ${hint}`);
      return { ok: false, drifts: drifts.length, written: 0, unchanged: plannedFiles.length - drifts.length };
    }
    return { ok: true, drifts: 0, written: 0, unchanged: plannedFiles.length };
  }

  let written = 0;
  let unchanged = 0;
  for (const file of plannedFiles) {
    if (existsSync(file.absPath) && readFileSync(file.absPath, 'utf8') === file.content) {
      unchanged++;
      continue;
    }
    atomicWriteUtf8(file.absPath, file.content);
    written++;
  }
  return { ok: true, drifts: 0, written, unchanged };
}

function discoverGames() {
  if (!existsSync(GAMES_ROOT)) return [];
  const entries = readdirSync(GAMES_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort(cmpAscii);
  return entries.filter((name) => existsSync(path.join(GAMES_ROOT, name, 'policy.config.mjs')));
}

function getRulesAccumulator(map, resolved) {
  let acc = map.get(resolved.absPath);
  if (!acc) {
    acc = {
      absPath: resolved.absPath,
      relPath: resolved.relPath,
      exportNames: new Set(),
      blocks: [],
    };
    map.set(resolved.absPath, acc);
  }
  return acc;
}

function getRtdbAccumulator(map, resolved) {
  let acc = map.get(resolved.absPath);
  if (!acc) {
    acc = {
      absPath: resolved.absPath,
      relPath: resolved.relPath,
      exports: new Map(),
    };
    map.set(resolved.absPath, acc);
  }
  return acc;
}

function recordRtdbExport(acc, exportName, nodeKey, kind, payload) {
  const existing = acc.exports.get(exportName);
  if (!nodeKey) {
    if (existing) {
      throw new Error(`Duplicate RTDB exportName ${JSON.stringify(exportName)} in ${acc.relPath}.`);
    }
    acc.exports.set(exportName, { grouped: false, kind, value: payload });
    return;
  }
  if (typeof nodeKey !== 'string' || nodeKey.trim() === '') {
    throw new Error(`RTDB nodeKey for ${exportName} must be a non-empty string.`);
  }
  if (!existing) {
    const entries = new Map();
    entries.set(nodeKey, payload);
    acc.exports.set(exportName, { grouped: true, kind, entries });
    return;
  }
  if (!existing.grouped) {
    throw new Error(
      `Cannot mix grouped (nodeKey) and ungrouped RTDB declarations for exportName ${JSON.stringify(exportName)} in ${acc.relPath}.`,
    );
  }
  if (existing.kind !== kind) {
    throw new Error(
      `Cannot mix ${existing.kind} and ${kind} RTDB entries under grouped exportName ${JSON.stringify(exportName)} in ${acc.relPath}.`,
    );
  }
  if (existing.entries.has(nodeKey)) {
    throw new Error(
      `Duplicate RTDB nodeKey ${JSON.stringify(nodeKey)} under exportName ${JSON.stringify(exportName)} in ${acc.relPath}.`,
    );
  }
  existing.entries.set(nodeKey, payload);
}

function renderRtdbFile(acc) {
  const blocks = [];
  for (const [exportName, spec] of acc.exports.entries()) {
    let value;
    if (spec.grouped) {
      value = {};
      const keys = [...spec.entries.keys()].sort(cmpAscii);
      for (const k of keys) {
        value[k] = spec.entries.get(k);
      }
    } else {
      value = spec.value;
    }
    blocks.push(`export const ${exportName} = ${JSON.stringify(value, null, 2)} as const;`);
  }
  return `// GENERATED by scripts/compile-arcade-policies.mjs. Do not edit.\n\n${blocks.join('\n\n')}\n`;
}

function renderRulesFile(acc) {
  return (
    `rules_version = '2+modules';\n` +
    `// GENERATED by scripts/compile-arcade-policies.mjs. Do not edit.\n\n` +
    `${acc.blocks.join('\n\n')}\n`
  );
}

function createEmptyTotals() {
  return {
    entries: 0,
    boundedModules: 0,
    functions: 0,
    policies: 0,
    jsModules: 0,
    jsRawBytes: 0,
    jsGzipBytes: 0,
    shapeConstructors: 0,
    staticShapeAllocs: 0,
    fastRecordAllocs: 0,
    dynamicRecordFallbacks: 0,
    fallibleRecordWraps: 0,
    rulesOutputs: 0,
    rtdbOutputs: 0,
    requirements: {
      firestore: { total: 0, lowered: 0, residual: 0, incompleteDerive: 0 },
      storage: { total: 0, lowered: 0, residual: 0, incompleteDerive: 0 },
      rtdb: { total: 0, lowered: 0, residual: 0, incompleteDerive: 0 },
    },
    functionLowerings: {
      firestore: { total: 0, lowered: 0, residual: 0 },
      rtdb: { total: 0, lowered: 0, residual: 0 },
    },
    maxTargetUnits: 0,
  };
}

async function compileGame(gameName, compiler) {
  const { compileBoundedModule, compileFunction, compilePolicy } = compiler;
  const gameDir = path.join(GAMES_ROOT, gameName);
  const configAbs = path.join(gameDir, 'policy.config.mjs');
  const mod = await import(pathToFileURL(configAbs).href);
  const config = mod.default;

  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    throw new Error(`${toPosix(path.relative(ROOT, configAbs))}: default export must be a config object.`);
  }
  if (config.game !== gameName) {
    throw new Error(
      `${toPosix(path.relative(ROOT, configAbs))}: config.game (${JSON.stringify(config.game)}) must equal directory name (${JSON.stringify(gameName)}).`,
    );
  }
  if (!Array.isArray(config.entries)) {
    throw new Error(`${toPosix(path.relative(ROOT, configAbs))}: config.entries must be an array.`);
  }

  const planned = [];
  const outputRelSet = new Set();
  const seenJsPaths = new Set();
  const seenIds = new Set();
  const rulesAccumulators = new Map();
  const rtdbAccumulators = new Map();
  const reportEntries = [];
  const totals = createEmptyTotals();
  const errors = [];

  function registerJsOutput(entry, sourceRel, emitted, runtimeImport, traceMode) {
    const outJsResolved = resolveConfinedPath(gameDir, entry.outJs, 'outJs');
    const outDeclRaw = resolveDeclRelPath(entry.outJs, entry.outDecl);
    const outDeclResolved = resolveConfinedPath(gameDir, outDeclRaw, 'outDecl');

    if (outJsResolved.absPath === outDeclResolved.absPath) {
      throw new Error(`outJs and outDecl cannot resolve to the same file: ${outJsResolved.relPath}`);
    }
    if (seenJsPaths.has(outJsResolved.absPath)) {
      throw new Error(`Duplicate JS output path: ${outJsResolved.relPath}`);
    }
    if (seenJsPaths.has(outDeclResolved.absPath)) {
      throw new Error(`Duplicate declaration output path: ${outDeclResolved.relPath}`);
    }
    seenJsPaths.add(outJsResolved.absPath);
    seenJsPaths.add(outDeclResolved.absPath);

    const jsContent =
      `// GENERATED from ${sourceRel} by scripts/compile-arcade-policies.mjs. Do not edit.\n` +
      ensureTrailingNewline(emitted.moduleSource);
    const declContent =
      `// GENERATED declarations from ${sourceRel} by scripts/compile-arcade-policies.mjs. Do not edit.\n` +
      ensureTrailingNewline(emitted.declarationSource);

    const jsBuf = Buffer.from(jsContent, 'utf8');
    const rawBytes = jsBuf.length;
    const gzipBytes = gzipSync(jsBuf, { level: 9 }).length;
    const shapes = countRecordShapes(emitted.moduleSource, runtimeImport);

    planned.push({ absPath: outJsResolved.absPath, relPath: outJsResolved.relPath, content: jsContent });
    planned.push({ absPath: outDeclResolved.absPath, relPath: outDeclResolved.relPath, content: declContent });
    outputRelSet.add(outJsResolved.relPath);
    outputRelSet.add(outDeclResolved.relPath);

    totals.jsModules++;
    totals.jsRawBytes += rawBytes;
    totals.jsGzipBytes += gzipBytes;
    totals.shapeConstructors += shapes.shapeConstructors;
    totals.staticShapeAllocs += shapes.staticShapeAllocs;
    totals.fastRecordAllocs += shapes.fastRecordAllocs;
    totals.dynamicRecordFallbacks += shapes.dynamicRecordFallbacks;
    totals.fallibleRecordWraps += shapes.fallibleRecordWraps;

    return {
      output: outJsResolved.relPath,
      declarationOutput: outDeclResolved.relPath,
      runtimeImport,
      traceMode,
      rawBytes,
      gzipBytes,
      exports: [...(emitted.exports ?? [])],
      shapes,
    };
  }

  for (let idx = 0; idx < config.entries.length; idx++) {
    const entry = config.entries[idx];
    const label = `${gameName}.entries[${idx}]`;
    try {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
        throw new Error(`${label}: entry must be an object.`);
      }
      if (!VALID_KINDS.has(entry.kind)) {
        throw new Error(`${label}: invalid entry.kind ${JSON.stringify(entry.kind)}.`);
      }

      const sourceResolved = resolveConfinedPath(gameDir, entry.source, `${label}.source`);
      if (!existsSync(sourceResolved.absPath)) {
        throw new Error(`${label}: source file not found: ${sourceResolved.relPath}`);
      }
      const sourceText = readFileSync(sourceResolved.absPath, 'utf8');

      const id = entry.id ?? path.basename(entry.source, '.policy');
      if (typeof id !== 'string' || id.trim() === '') {
        throw new Error(`${label}: entry.id must be a non-empty string.`);
      }
      if (seenIds.has(id)) {
        throw new Error(`${label}: duplicate entry id ${JSON.stringify(id)}.`);
      }
      seenIds.add(id);

      const expressionLimit = validateExpressionLimit(entry);
      const irKind =
        entry.kind === 'boundedModule' ? 'module' : entry.kind === 'function' ? 'function' : 'transition';
      const sourceChars = computeSourceChars(sourceText, irKind);
      totals.entries++;

      if (entry.kind === 'boundedModule') {
        if (!entry.outJs) {
          throw new Error(`${label}: boundedModule requires outJs.`);
        }
        totals.boundedModules++;
        const runtimeImport = resolveRuntimeImport(entry);
        const opts = { expressionLimit };
        if (runtimeImport !== null) opts.runtimeImport = runtimeImport;
        const emitted = compileBoundedModule(sourceText, opts);
        const js = registerJsOutput(entry, sourceResolved.relPath, emitted, runtimeImport, 'full');
        reportEntries.push({
          id,
          source: sourceResolved.relPath,
          kind: 'boundedModule',
          irKind,
          expressionLimit,
          sourceChars,
          js,
          lowerings: [],
        });
        continue;
      }

      if (entry.kind === 'function') {
        totals.functions++;
        const fsTargets = asArray(entry.firestore);
        const rtdbTargets = asArray(entry.rtdb);
        if (!entry.outJs && fsTargets.length === 0 && rtdbTargets.length === 0 && !entry.probeOnly) {
          throw new Error(`${label}: function entry declares no outputs/targets (set probeOnly: true for no-output probe).`);
        }

        const compiled = compileFunction(sourceText, { expressionLimit });
        let js = null;
        if (entry.outJs) {
          const runtimeImport = resolveRuntimeImport(entry);
          const opts = runtimeImport !== null ? { runtimeImport } : {};
          const emitted = compiled.standaloneModule(opts);
          js = registerJsOutput(entry, sourceResolved.relPath, emitted, runtimeImport, 'full');
        }

        const lowerings = [];

        for (let tIdx = 0; tIdx < fsTargets.length; tIdx++) {
          const target = fsTargets[tIdx];
          const tLabel = `${label}.firestore[${tIdx}]`;
          if (!target || typeof target !== 'object' || Array.isArray(target)) {
            throw new Error(`${tLabel}: target must be an object.`);
          }
          const pl = compiled.placement();
          const outResolved =
            target.outRules !== undefined ? resolveConfinedPath(gameDir, target.outRules, `${tLabel}.outRules`) : null;
          let emitted = false;

          totals.functionLowerings.firestore.total++;
          if (pl.firestoreLowerable) totals.functionLowerings.firestore.lowered++;
          else totals.functionLowerings.firestore.residual++;

          if (typeof pl.cost?.targetUnits === 'number' && pl.cost.targetUnits > totals.maxTargetUnits) {
            totals.maxTargetUnits = pl.cost.targetUnits;
          }

          if (outResolved) {
            const acc = getRulesAccumulator(rulesAccumulators, outResolved);
            if (!pl.firestoreLowerable) {
              if (target.allowResidual === true) {
                acc.blocks.push(
                  `// Source: ${sourceResolved.relPath} (function ${pl.name}: not Firestore-lowerable; ${pl.reason})`,
                );
              } else {
                throw new Error(`${tLabel}: function ${pl.name} is not Firestore-lowerable: ${pl.reason}`);
              }
            } else {
              const rawRules = compiled.firestoreModule();
              if (!RULES_VERSION_PREFIX.test(rawRules)) {
                throw new Error(
                  `${tLabel}: compileFunction().firestoreModule() for ${pl.name} did not begin with "rules_version = '2+modules';".`,
                );
              }
              const stripped = rawRules.replace(RULES_VERSION_PREFIX, '').trim();
              validateIdentifier(pl.name, `${tLabel} function name`);
              if (acc.exportNames.has(pl.name)) {
                throw new Error(`Duplicate exported function ${JSON.stringify(pl.name)} in ${acc.relPath}.`);
              }
              for (const m of stripped.matchAll(/\bexport\s+function\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/g)) {
                const fnName = m[1];
                if (acc.exportNames.has(fnName)) {
                  throw new Error(`Duplicate exported function ${JSON.stringify(fnName)} in ${acc.relPath}.`);
                }
                acc.exportNames.add(fnName);
              }
              acc.exportNames.add(pl.name);
              acc.blocks.push(`// Source: ${sourceResolved.relPath} (function ${pl.name})\n${stripped}`);
              emitted = true;
            }
          }

          lowerings.push({
            target: 'firestore',
            kind: 'function',
            exportName: pl.name,
            outFile: outResolved ? outResolved.relPath : null,
            emitted,
            lowerable: pl.firestoreLowerable,
            reason: pl.reason,
            diagnosticCodes: (pl.diagnostics ?? []).map((d) => d.code),
            cost: {
              sourceUnits: pl.cost.sourceUnits,
              sourceLimit: pl.cost.sourceLimit,
              targetUnits: pl.cost.targetUnits,
              targetLimit: pl.cost.targetLimit,
              withinSourceBudget: pl.cost.withinSourceBudget,
              withinTargetBudget: pl.cost.withinTargetBudget,
              letUnits: pl.cost.letUnits,
              conditionUnits: pl.cost.conditionUnits,
            },
          });
        }

        for (let tIdx = 0; tIdx < rtdbTargets.length; tIdx++) {
          const target = rtdbTargets[tIdx];
          const tLabel = `${label}.rtdb[${tIdx}]`;
          if (!target || typeof target !== 'object' || Array.isArray(target)) {
            throw new Error(`${tLabel}: target must be an object.`);
          }
          validateIdentifier(target.exportName, `${tLabel}.exportName`);
          validateBindingsObject(target.bindings, tLabel);
          const predicateMode = target.predicateMode ?? 'numeric';
          if (!VALID_PREDICATE_MODES.has(predicateMode)) {
            throw new Error(`${tLabel}.predicateMode must be 'numeric' or 'any', got: ${JSON.stringify(predicateMode)}`);
          }
          const outResolved =
            target.outRtdbTs !== undefined
              ? resolveConfinedPath(gameDir, target.outRtdbTs, `${tLabel}.outRtdbTs`)
              : null;

          totals.functionLowerings.rtdb.total++;
          let lowerable = false;
          let predicate = null;
          let reason = 'Lowered to RTDB predicate';
          try {
            predicate =
              predicateMode === 'numeric'
                ? compiled.rtdbNumericPredicate(target.bindings)
                : compiled.rtdbPredicate(target.bindings);
            lowerable = typeof predicate === 'string';
          } catch (err) {
            reason = err instanceof Error ? err.message : String(err);
          }

          if (lowerable) totals.functionLowerings.rtdb.lowered++;
          else totals.functionLowerings.rtdb.residual++;

          let emitted = false;
          if (outResolved) {
            if (!lowerable) {
              if (target.allowResidual !== true) {
                throw new Error(`${tLabel}: RTDB function lowering failed for ${target.exportName}: ${reason}`);
              }
            } else {
              const acc = getRtdbAccumulator(rtdbAccumulators, outResolved);
              recordRtdbExport(acc, target.exportName, target.nodeKey ?? null, 'function', predicate);
              emitted = true;
            }
          }

          lowerings.push({
            target: 'rtdb',
            kind: 'function',
            predicateMode,
            exportName: target.exportName,
            nodeKey: target.nodeKey ?? null,
            outFile: outResolved ? outResolved.relPath : null,
            emitted,
            lowerable,
            predicateChars: lowerable ? predicate.length : 0,
            reason,
          });
        }

        reportEntries.push({
          id,
          source: sourceResolved.relPath,
          kind: 'function',
          irKind,
          expressionLimit,
          sourceChars,
          js,
          lowerings,
        });
        continue;
      }

      // entry.kind === 'policy'
      totals.policies++;
      const fsTargets = asArray(entry.firestore);
      const storageTargets = asArray(entry.storage);
      const rtdbTargets = asArray(entry.rtdb);
      if (
        !entry.outJs &&
        fsTargets.length === 0 &&
        storageTargets.length === 0 &&
        rtdbTargets.length === 0 &&
        !entry.probeOnly
      ) {
        throw new Error(`${label}: policy entry declares no outputs/targets (set probeOnly: true for no-output probe).`);
      }

      const traceMode = entry.traceMode ?? 'full';
      if (!VALID_TRACE_MODES.has(traceMode)) {
        throw new Error(`${label}.traceMode must be 'full' | 'compact' | 'none', got: ${JSON.stringify(traceMode)}`);
      }

      const compiled = compilePolicy(sourceText, { expressionLimit });
      const transitionName = compiled.ir.program.transition.name;
      let js = null;
      if (entry.outJs) {
        const runtimeImport = resolveRuntimeImport(entry);
        const opts = { traceMode };
        if (runtimeImport !== null) opts.runtimeImport = runtimeImport;
        const emitted = compiled.standaloneModule(opts);
        js = registerJsOutput(entry, sourceResolved.relPath, emitted, runtimeImport, traceMode);
      }

      const lowerings = [];

      const processRulesTargets = (targetKind, targets, expectedEnforcement) => {
        for (let tIdx = 0; tIdx < targets.length; tIdx++) {
          const target = targets[tIdx];
          const tLabel = `${label}.${targetKind}[${tIdx}]`;
          if (!target || typeof target !== 'object' || Array.isArray(target)) {
            throw new Error(`${tLabel}: target must be an object.`);
          }
          validateBindingsObject(target.bindings, tLabel);
          const mode = target.mode ?? 'mixed';
          if (!VALID_LOWER_MODES.has(mode)) {
            throw new Error(`${tLabel}.mode must be 'mixed' or 'complete', got: ${JSON.stringify(mode)}`);
          }
          const exportName = target.exportName ?? transitionName;
          validateIdentifier(exportName, `${tLabel}.exportName`);
          const params = validateParams(target.params, `${tLabel}.params`);
          const outResolved =
            target.outRules !== undefined ? resolveConfinedPath(gameDir, target.outRules, `${tLabel}.outRules`) : null;

          // Always pass explicit 'mixed' to prevent implicit throws before telemetry collection.
          const rawRows =
            targetKind === 'firestore'
              ? compiled.firestore(target.bindings, 'mixed')
              : compiled.storage(target.bindings, 'mixed');

          const selected = resolveRequirementSelection(
            rawRows,
            target.includeRequirements,
            target.excludeRequirements,
            tLabel,
          );

          const mappedRows = rawRows.map((row) => {
            const lowered = row.enforcement === expectedEnforcement && typeof row.predicate === 'string';
            const included = selected.has(row.requirement);
            const completeReason = row.completeReason ?? null;
            const targetUnits = typeof row.cost?.targetUnits === 'number' ? row.cost.targetUnits : null;
            return {
              rawPredicate: lowered ? row.predicate : null,
              report: {
                requirement: row.requirement,
                enforcement: row.enforcement,
                lowered,
                included,
                reason: row.reason,
                completeReason,
                diagnosticCodes: (row.diagnostics ?? []).map((d) => d.code),
                sourceUnits: row.cost?.sourceUnits ?? 0,
                targetUnits,
                withinTargetBudget: row.cost?.withinTargetBudget ?? null,
                predicateChars: lowered ? row.predicate.length : 0,
              },
            };
          });

          const includedRows = mappedRows.filter((r) => r.report.included);
          const loweredRows = includedRows.filter((r) => r.report.lowered);
          const residualRows = includedRows.filter((r) => !r.report.lowered);
          const incompleteDeriveRows = includedRows.filter(
            (r) => r.report.lowered && r.report.completeReason !== null,
          );

          if (mode === 'complete' && (residualRows.length > 0 || incompleteDeriveRows.length > 0)) {
            const details = [...residualRows, ...incompleteDeriveRows]
              .map((r) => `${r.report.requirement}: ${r.report.completeReason ?? r.report.reason}`)
              .join('; ');
            throw new Error(`${tLabel}: mode is 'complete' but requirements are residual/incomplete: ${details}`);
          }

          if (target.minLowered !== undefined) {
            if (!Number.isSafeInteger(target.minLowered) || target.minLowered < 0) {
              throw new Error(`${tLabel}.minLowered must be a non-negative safe integer.`);
            }
            if (loweredRows.length < target.minLowered) {
              throw new Error(
                `${tLabel}: lowered ${loweredRows.length} requirement(s), below minLowered=${target.minLowered}.`,
              );
            }
          }

          let maxTargetUnits = 0;
          for (const r of includedRows) {
            if (r.report.targetUnits !== null && r.report.targetUnits > maxTargetUnits) {
              maxTargetUnits = r.report.targetUnits;
            }
          }
          if (maxTargetUnits > totals.maxTargetUnits) {
            totals.maxTargetUnits = maxTargetUnits;
          }

          const bucket = totals.requirements[targetKind];
          bucket.total += includedRows.length;
          bucket.lowered += loweredRows.length;
          bucket.residual += residualRows.length;
          bucket.incompleteDerive += incompleteDeriveRows.length;

          let emitted = false;
          if (outResolved) {
            const acc = getRulesAccumulator(rulesAccumulators, outResolved);
            if (loweredRows.length === 0) {
              if (target.allowZeroLowered === true) {
                acc.blocks.push(
                  `// Source: ${sourceResolved.relPath} (transition ${transitionName}; lowered 0/${includedRows.length})\n` +
                    `// ${exportName}: 0/${includedRows.length} requirements lowered (standalone only)`,
                );
              } else {
                throw new Error(
                  `${tLabel}: 0/${includedRows.length} requirements lowered for ${exportName} (refusing to emit vacuous 'return true;'; set allowZeroLowered: true to omit).`,
                );
              }
            } else {
              if (acc.exportNames.has(exportName)) {
                throw new Error(`Duplicate exported function ${JSON.stringify(exportName)} in ${acc.relPath}.`);
              }
              acc.exportNames.add(exportName);

              // Wrap multi-row predicates in `(...)` so top-level `||` and `?:` never lose precedence.
              const body =
                loweredRows.length === 1
                  ? loweredRows[0].rawPredicate
                  : loweredRows.map((r) => `(${r.rawPredicate})`).join('\n    && ');

              const headerLines = [
                `// Source: ${sourceResolved.relPath} (transition ${transitionName}; lowered ${loweredRows.length}/${includedRows.length})`,
              ];
              if (residualRows.length > 0) {
                headerLines.push(
                  `// Residual (${targetKind}): ${residualRows.map((r) => r.report.requirement).join(', ')}`,
                );
              }
              acc.blocks.push(
                `${headerLines.join('\n')}\nexport function ${exportName}(${params.join(', ')}) {\n  return ${body};\n}`,
              );
              emitted = true;
            }
          }

          lowerings.push({
            target: targetKind,
            kind: 'policy',
            transitionName,
            exportName,
            nodeKey: null,
            params,
            mode,
            outFile: outResolved ? outResolved.relPath : null,
            emitted,
            total: includedRows.length,
            lowered: loweredRows.length,
            residual: residualRows.length,
            incompleteDerive: incompleteDeriveRows.length,
            maxTargetUnits,
            rows: mappedRows.map((r) => r.report),
          });
        }
      };

      processRulesTargets('firestore', fsTargets, 'standalone and database');
      processRulesTargets('storage', storageTargets, 'standalone and storage');

      for (let tIdx = 0; tIdx < rtdbTargets.length; tIdx++) {
        const target = rtdbTargets[tIdx];
        const tLabel = `${label}.rtdb[${tIdx}]`;
        if (!target || typeof target !== 'object' || Array.isArray(target)) {
          throw new Error(`${tLabel}: target must be an object.`);
        }
        validateIdentifier(target.exportName, `${tLabel}.exportName`);
        validateBindingsObject(target.bindings, tLabel);
        const mode = target.mode ?? 'mixed';
        if (!VALID_LOWER_MODES.has(mode)) {
          throw new Error(`${tLabel}.mode must be 'mixed' or 'complete', got: ${JSON.stringify(mode)}`);
        }
        const outResolved =
          target.outRtdbTs !== undefined
            ? resolveConfinedPath(gameDir, target.outRtdbTs, `${tLabel}.outRtdbTs`)
            : null;

        const rawRows = compiled.rtdb(target.bindings, 'mixed');
        const selected = resolveRequirementSelection(
          rawRows,
          target.includeRequirements,
          target.excludeRequirements,
          tLabel,
        );

        const mappedRows = rawRows.map((row) => {
          const lowered = row.enforcement === 'gateway and database' && typeof row.predicate === 'string';
          const included = selected.has(row.requirement);
          const completeReason = row.completeReason ?? null;
          const targetUnits = typeof row.cost?.targetUnits === 'number' ? row.cost.targetUnits : null;
          return {
            rawPredicate: lowered ? row.predicate : null,
            report: {
              requirement: row.requirement,
              enforcement: row.enforcement,
              lowered,
              included,
              reason: row.reason,
              completeReason,
              diagnosticCodes: (row.diagnostics ?? []).map((d) => d.code),
              sourceUnits: row.cost?.sourceUnits ?? 0,
              targetUnits,
              withinTargetBudget: row.cost?.withinTargetBudget ?? null,
              predicateChars: lowered ? row.predicate.length : 0,
            },
          };
        });

        const includedRows = mappedRows.filter((r) => r.report.included);
        const loweredRows = includedRows.filter((r) => r.report.lowered);
        const residualRows = includedRows.filter((r) => !r.report.lowered);
        const incompleteDeriveRows = includedRows.filter(
          (r) => r.report.lowered && r.report.completeReason !== null,
        );

        if (mode === 'complete' && (residualRows.length > 0 || incompleteDeriveRows.length > 0)) {
          const details = [...residualRows, ...incompleteDeriveRows]
            .map((r) => `${r.report.requirement}: ${r.report.completeReason ?? r.report.reason}`)
            .join('; ');
          throw new Error(`${tLabel}: mode is 'complete' but RTDB requirements are residual/incomplete: ${details}`);
        }

        if (target.minLowered !== undefined) {
          if (!Number.isSafeInteger(target.minLowered) || target.minLowered < 0) {
            throw new Error(`${tLabel}.minLowered must be a non-negative safe integer.`);
          }
          if (loweredRows.length < target.minLowered) {
            throw new Error(
              `${tLabel}: lowered ${loweredRows.length} RTDB requirement(s), below minLowered=${target.minLowered}.`,
            );
          }
        }

        let maxTargetUnits = 0;
        for (const r of includedRows) {
          if (r.report.targetUnits !== null && r.report.targetUnits > maxTargetUnits) {
            maxTargetUnits = r.report.targetUnits;
          }
        }
        if (maxTargetUnits > totals.maxTargetUnits) {
          totals.maxTargetUnits = maxTargetUnits;
        }

        const bucket = totals.requirements.rtdb;
        bucket.total += includedRows.length;
        bucket.lowered += loweredRows.length;
        bucket.residual += residualRows.length;
        bucket.incompleteDerive += incompleteDeriveRows.length;

        let emitted = false;
        if (outResolved) {
          if (loweredRows.length === 0 && target.allowZeroLowered !== true) {
            throw new Error(
              `${tLabel}: 0/${includedRows.length} RTDB requirements lowered for ${target.exportName} (set allowZeroLowered: true to emit empty predicates).`,
            );
          }
          const predicates = Object.fromEntries(loweredRows.map((r) => [r.report.requirement, r.rawPredicate]));
          const payload = {
            source: sourceResolved.relPath,
            total: includedRows.length,
            lowered: loweredRows.length,
            residual: residualRows.length,
            predicates,
          };
          const acc = getRtdbAccumulator(rtdbAccumulators, outResolved);
          recordRtdbExport(acc, target.exportName, target.nodeKey ?? null, 'policy', payload);
          emitted = true;
        }

        lowerings.push({
          target: 'rtdb',
          kind: 'policy',
          transitionName,
          exportName: target.exportName,
          nodeKey: target.nodeKey ?? null,
          params: [],
          mode,
          outFile: outResolved ? outResolved.relPath : null,
          emitted,
          total: includedRows.length,
          lowered: loweredRows.length,
          residual: residualRows.length,
          incompleteDerive: incompleteDeriveRows.length,
          maxTargetUnits,
          rows: mappedRows.map((r) => r.report),
        });
      }

      reportEntries.push({
        id,
        source: sourceResolved.relPath,
        kind: 'policy',
        irKind,
        expressionLimit,
        sourceChars,
        js,
        lowerings,
      });
    } catch (err) {
      errors.push(`${label}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  if (errors.length > 0) {
    return { gameName, ok: false, errors, planned: [], totals };
  }

  // Finalize merged `.rules` files in ASCII sorted path order.
  const sortedRules = [...rulesAccumulators.values()].sort((a, b) => cmpAscii(a.relPath, b.relPath));
  for (const acc of sortedRules) {
    planned.push({ absPath: acc.absPath, relPath: acc.relPath, content: renderRulesFile(acc) });
    outputRelSet.add(acc.relPath);
    totals.rulesOutputs++;
  }

  // Finalize merged RTDB `.ts` files in ASCII sorted path order.
  const sortedRtdb = [...rtdbAccumulators.values()].sort((a, b) => cmpAscii(a.relPath, b.relPath));
  for (const acc of sortedRtdb) {
    planned.push({ absPath: acc.absPath, relPath: acc.relPath, content: renderRtdbFile(acc) });
    outputRelSet.add(acc.relPath);
    totals.rtdbOutputs++;
  }

  const reportResolved = resolveConfinedPath(gameDir, 'out/lowering-report.json', 'lowering-report');
  const report = {
    schemaVersion: 1,
    game: gameName,
    sharedRuntimeImport: DEFAULT_RUNTIME_IMPORT,
    outputs: [...outputRelSet].sort(cmpAscii),
    totals,
    entries: reportEntries,
  };
  planned.push({
    absPath: reportResolved.absPath,
    relPath: reportResolved.relPath,
    content: `${JSON.stringify(report, null, 2)}\n`,
  });

  return { gameName, ok: true, errors: [], planned, totals };
}

async function main() {
  const tStart = performance.now();
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`ERROR: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }

  const compilerEntry = process.env.PYRIC_RULES_POLICY_ENTRY?.trim() || DEFAULT_RULES_ENTRY;
  if (!existsSync(compilerEntry)) {
    console.error(`ERROR: Offline @pyric/rules policy entry not found: ${compilerEntry}`);
    console.error('Set PYRIC_RULES_POLICY_ENTRY to the built packages/rules/dist/policy/index.js path.');
    process.exit(1);
  }

  const policyMod = await import(pathToFileURL(compilerEntry).href);
  const { emitSharedRuntime, compileBoundedModule, compileFunction, compilePolicy } = policyMod;
  for (const [name, fn] of Object.entries({
    emitSharedRuntime,
    compileBoundedModule,
    compileFunction,
    compilePolicy,
  })) {
    if (typeof fn !== 'function') {
      console.error(`ERROR: Offline compiler entry is missing required export "${name}": ${compilerEntry}`);
      process.exit(1);
    }
  }

  const discovered = discoverGames();
  let selectedGames = discovered;
  if (args.only !== null) {
    if (!discovered.includes(args.only)) {
      const list = discovered.length > 0 ? discovered.join(', ') : '(none)';
      console.error(`ERROR: Unknown game for --only: "${args.only}". Discovered games: ${list}`);
      process.exit(1);
    }
    selectedGames = [args.only];
  }

  const plannedFiles = [];
  const sharedMjsAbs = path.join(ROOT, SHARED_RUNTIME_MJS_REL);
  const sharedDmtsAbs = path.join(ROOT, SHARED_RUNTIME_DMTS_REL);
  const sharedExists = existsSync(sharedMjsAbs) && existsSync(sharedDmtsAbs);

  // Race-safe shared runtime handling:
  // - Full build / full --check: emit/verify both shared runtime files.
  // - --only <game> build: never touch shared runtime if both files already exist.
  // - --only <game> --check: never touch or verify shared runtime.
  const shouldIncludeSharedRuntime = args.only === null || (!args.check && !sharedExists);
  if (shouldIncludeSharedRuntime) {
    const shared = emitSharedRuntime();
    const mjsContent =
      `// GENERATED shared @pyric/rules policy runtime by scripts/compile-arcade-policies.mjs. Do not edit.\n` +
      ensureTrailingNewline(shared.moduleSource);
    const dmtsContent =
      `// GENERATED shared @pyric/rules policy runtime declarations by scripts/compile-arcade-policies.mjs. Do not edit.\n` +
      ensureTrailingNewline(shared.declarationSource);
    plannedFiles.push({ absPath: sharedMjsAbs, relPath: SHARED_RUNTIME_MJS_REL, content: mjsContent });
    plannedFiles.push({ absPath: sharedDmtsAbs, relPath: SHARED_RUNTIME_DMTS_REL, content: dmtsContent });
  }

  const allErrors = [];
  const gameSummaries = [];

  for (const gameName of selectedGames) {
    const tGame = performance.now();
    try {
      const result = await compileGame(gameName, {
        compileBoundedModule,
        compileFunction,
        compilePolicy,
      });
      const elapsedMs = Math.round((performance.now() - tGame) * 10) / 10;
      if (!result.ok) {
        allErrors.push(...result.errors);
        continue;
      }
      plannedFiles.push(...result.planned);
      const t = result.totals;
      gameSummaries.push(
        `  ${gameName}: ${t.entries} entries, ${t.jsModules} js (${t.jsRawBytes} B / ${t.jsGzipBytes} B gz), ` +
          `fs=${t.requirements.firestore.lowered}/${t.requirements.firestore.total} ` +
          `fn=${t.functionLowerings.firestore.lowered}/${t.functionLowerings.firestore.total} ` +
          `st=${t.requirements.storage.lowered}/${t.requirements.storage.total} ` +
          `rtdb=${t.requirements.rtdb.lowered}/${t.requirements.rtdb.total}+fn${t.functionLowerings.rtdb.lowered}/${t.functionLowerings.rtdb.total} ` +
          `[${elapsedMs}ms]`,
      );
    } catch (err) {
      allErrors.push(`${gameName}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  if (allErrors.length > 0) {
    for (const msg of allErrors) console.error(`ERROR: ${msg}`);
    process.exit(1);
  }

  const outcome = flushOrCheck(plannedFiles, args.check, args.only);
  const totalMs = Math.round((performance.now() - tStart) * 10) / 10;

  if (!outcome.ok) {
    process.exit(1);
  }

  const modeLabel = args.check ? 'check OK' : 'build OK';
  const scopeLabel = args.only ? `only=${args.only}` : `games=${selectedGames.length}`;
  console.log(
    `compile-arcade-policies: ${modeLabel} (${scopeLabel}, files=${plannedFiles.length}, ` +
      `written=${outcome.written}, unchanged=${outcome.unchanged}, ${totalMs}ms)`,
  );
  for (const line of gameSummaries) console.log(line);
}

await main();
