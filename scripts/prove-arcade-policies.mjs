// Formal policy proofs and dual-engine differential checks across all 10 games.
// Usage:
//   bun scripts/prove-arcade-policies.mjs [--json out/arcade-policy-proofs.json] [--cases 32] [--seed 1337]
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_ENTRY =
  '/usr/local/google/home/deast/repos/davideast/pyric-wt/goal-p2-policy-perf/packages/rules/dist/policy/index.js';
const POLICY_ENTRY = process.env.PYRIC_RULES_POLICY_ENTRY ?? DEFAULT_ENTRY;

const args = process.argv.slice(2);
function getFlag(name, fallback) {
  const idx = args.indexOf(name);
  return idx >= 0 && idx + 1 < args.length ? args[idx + 1] : fallback;
}
const jsonOut = getFlag('--json', '');
const baseCases = Number(getFlag('--cases', '32'));
const seed = Number(getFlag('--seed', '1337'));

const policyPkg = await import(pathToFileURL(POLICY_ENTRY).href);
const { provePolicy, createPolicyGuard, compilePolicy, PolicyDeniedError } = policyPkg;

const FS_SUPPORTED_RE =
  /^(?:resource\.data(?:\.[A-Za-z0-9_]+)*|request\.resource\.data(?:\.[A-Za-z0-9_]+)*|request\.auth(?:\.uid|\.token(?:\.[A-Za-z0-9_]+)*)?)$/;

function isFirestoreSplitSupported(bindings) {
  if (!bindings || typeof bindings !== 'object') return false;
  return Object.values(bindings).every((v) => typeof v === 'string' && FS_SUPPORTED_RE.test(v));
}

function summarizeVerdict(v) {
  if (v && v.ok === true) return { ok: true };
  return {
    ok: false,
    requirement: v?.requirement ?? '',
    fatal: Boolean(v?.fatal),
  };
}

const GUARD_PROBES = [
  { before: {}, after: {}, input: {} },
  { before: null, after: { status: 'waiting', moveCount: 0 }, input: { auth: null, uid: '' } },
  {
    before: { status: 'playing', currentTurn: 'host', host: 'u1', guest: 'u2', moveCount: 0 },
    after: { status: 'playing', currentTurn: 'guest', moveCount: 1 },
    input: { auth: { uid: 'u1' }, uid: 'u1' },
  },
  {
    before: { status: 'playing', turn: 0, players: ['u1', 'u2'] },
    after: { status: 'won', turn: 1, winner: 'u1', moveCount: 99 },
    input: { auth: { uid: 'stranger' }, uid: 'stranger' },
  },
];

const gamesDir = join(ROOT, 'games');
const gameNames = readdirSync(gamesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

const startedAt = performance.now();
const results = [];
let totalEntries = 0;
let totalFuzzCases = 0;
let totalDivergences = 0;
let totalModuleExports = 0;
let totalFuzzedExports = 0;
let totalSplitSupportedFs = 0;
let totalSplitCheckedFs = 0;
let totalSplitDivergences = 0;
let totalSplitRtdb = 0;
let totalSplitCheckedRtdb = 0;
let totalGuardChecked = 0;
let totalGuardMatched = 0;
let totalGuardProbePairs = 0;
let failures = 0;

for (const game of gameNames) {
  const cfgPath = join(gamesDir, game, 'policy.config.mjs');
  const mod = await import(pathToFileURL(cfgPath).href);
  const cfg = mod.default;

  for (const entry of cfg.entries) {
    totalEntries++;
    const entryId = entry.id ?? basename(entry.source, '.policy');
    const srcPath = join(gamesDir, game, entry.source);
    const src = readFileSync(srcPath, 'utf8');
    const kind =
      entry.kind === 'boundedModule'
        ? 'module'
        : entry.kind === 'policy'
          ? 'transition'
          : entry.kind;

    const t0 = performance.now();
    // Run static check first if module to size cases >= 2 * exports for full #3480 round-robin coverage.
    let casesForEntry = baseCases;
    if (kind === 'module') {
      const exportMatches = src.match(/^\s*export\s+function\s+/gm);
      const approxExports = exportMatches ? exportMatches.length : 1;
      casesForEntry = Math.max(baseCases, approxExports * 2);
    }

    const report = provePolicy(src, {
      kind,
      fuzz: {
        enabled: true,
        seed,
        cases: casesForEntry,
        includeAdversarial: true,
        maxDurationMs: kind === 'module' ? 4000 : 2000,
      },
    });

    const divs = report.fuzz.divergences.length;
    totalFuzzCases += report.fuzz.casesRun;
    totalDivergences += divs;

    let moduleExportInfo = null;
    if (kind === 'module') {
      const expCount = report.staticCheck.exports.length;
      const cov = report.fuzz.coverage;
      const hitExports = cov?.functionsCovered
        ? cov.functionsCovered.length
        : Object.keys(cov?.perFunction ?? {}).filter((k) => (cov.perFunction[k] ?? 0) > 0).length;
      totalModuleExports += expCount;
      totalFuzzedExports += hitExports || Math.min(expCount, report.fuzz.casesRun);
      moduleExportInfo = {
        exports: expCount,
        casesRun: report.fuzz.casesRun,
        coverage: cov ?? null,
      };
    }

    let splitInfo = null;
    let guardInfo = null;
    let placementInfo = null;

    if (kind === 'transition') {
      const compiled = compilePolicy(src);

      if (entry.firestore) {
        const rows = compiled.firestore(entry.firestore.bindings, 'mixed');
        const lowered = rows.filter((r) => Boolean(r.predicate)).length;
        placementInfo = { target: 'firestore', total: rows.length, lowered, residual: rows.length - lowered };

        if (isFirestoreSplitSupported(entry.firestore.bindings)) {
          totalSplitSupportedFs++;
          const splitReport = provePolicy(src, {
            kind: 'transition',
            firestore: entry.firestore.bindings,
            verifySplit: true,
            fuzz: { enabled: true, seed, cases: 64, includeAdversarial: true, maxDurationMs: 2500 },
          });
          const sfs = splitReport.split?.firestore;
          const sfsDiv = Array.isArray(sfs?.divergences)
            ? sfs.divergences.length
            : Number(sfs?.divergences ?? 0);
          const sDivs = splitReport.fuzz.divergences.length + sfsDiv;
          totalSplitCheckedFs += sfs?.checked ?? 0;
          totalSplitDivergences += sDivs;
          splitInfo = {
            target: 'firestore',
            supported: true,
            ok: sDivs === 0 && (sfs ? sfs.ok || sfs.checked === 0 : true),
            checked: sfs?.checked ?? 0,
            skippedUnsupported: sfs?.skippedUnsupported ?? 0,
            divergences: sDivs,
          };
        } else {
          const unsupportedVals = Object.values(entry.firestore.bindings).filter(
            (v) => typeof v !== 'string' || !FS_SUPPORTED_RE.test(v),
          );
          splitInfo = {
            target: 'firestore',
            supported: false,
            reason: `unsupported binding(s): ${unsupportedVals.slice(0, 3).join(', ')}`,
          };
        }
      } else if (entry.storage) {
        const rows = compiled.storage(entry.storage.bindings, 'mixed');
        const lowered = rows.filter((r) => Boolean(r.predicate)).length;
        placementInfo = { target: 'storage', total: rows.length, lowered, residual: rows.length - lowered };
        splitInfo = {
          target: 'storage',
          supported: false,
          reason: 'Storage cross-service firestore.get + path parameter bindings unsupported in provePolicy split evaluator',
        };
      } else if (entry.rtdb) {
        const rows = compiled.rtdb(entry.rtdb.bindings, 'mixed');
        const lowered = rows.filter((r) => Boolean(r.predicate)).length;
        placementInfo = { target: 'rtdb', total: rows.length, lowered, residual: rows.length - lowered };

        totalSplitRtdb++;
        const basicBindings = { before: 'data', after: 'newData' };
        const splitReport = provePolicy(src, {
          kind: 'transition',
          rtdb: basicBindings,
          verifySplit: true,
          fuzz: { enabled: true, seed, cases: 64, includeAdversarial: true, maxDurationMs: 2500 },
        });
        const srt = splitReport.split?.rtdb;
        const srtDiv = Array.isArray(srt?.divergences)
          ? srt.divergences.length
          : Number(srt?.divergences ?? 0);
        const sDivs = splitReport.fuzz.divergences.length + srtDiv;
        totalSplitCheckedRtdb += srt?.checked ?? 0;
        totalSplitDivergences += sDivs;
        splitInfo = {
          target: 'rtdb',
          supported: true,
          mode: 'basic-{before:data,after:newData}',
          ok: sDivs === 0 && Boolean(srt?.ok),
          checked: srt?.checked ?? 0,
          skippedUnsupported: srt?.skippedUnsupported ?? 0,
          divergences: sDivs,
        };
      }

      // Dual-engine createPolicyGuard parity across every transition policy.
      totalGuardChecked++;
      const gInterp = createPolicyGuard(src, { engine: 'interpreter' });
      const gStand = createPolicyGuard(src, { engine: 'standalone' });
      const [dInterp, dStand] = await Promise.all([gInterp.digest(), gStand.digest()]);
      let enginesMatch = dInterp === dStand && dInterp.length > 0;
      let probeMismatches = 0;

      for (const probe of GUARD_PROBES) {
        totalGuardProbePairs++;
        const vi = summarizeVerdict(gInterp.check(probe));
        const vs = summarizeVerdict(gStand.check(probe));
        let assertMatch = true;
        if (!vi.ok) {
          let threwI = false;
          let threwS = false;
          try {
            gInterp.assert(probe);
          } catch (e) {
            threwI = e instanceof PolicyDeniedError;
          }
          try {
            gStand.assert(probe);
          } catch (e) {
            threwS = e instanceof PolicyDeniedError;
          }
          assertMatch = threwI && threwS;
        }
        if (JSON.stringify(vi) !== JSON.stringify(vs) || !assertMatch) {
          enginesMatch = false;
          probeMismatches++;
        }
      }

      if (enginesMatch) totalGuardMatched++;
      guardInfo = {
        enginesMatch,
        digestMatch: dInterp === dStand,
        digestPrefix: dInterp.slice(0, 12),
        probes: GUARD_PROBES.length,
        probeMismatches,
      };
    }

    const entryOk =
      report.staticCheck.ok &&
      report.standalone.ok &&
      divs === 0 &&
      (!splitInfo || !splitInfo.supported || (splitInfo.divergences === 0 && splitInfo.ok)) &&
      (!guardInfo || guardInfo.enginesMatch);

    if (!entryOk) failures++;

    results.push({
      game,
      id: entryId,
      kind,
      source: `games/${game}/${entry.source}`,
      ok: entryOk,
      reportOk: report.ok,
      staticOk: report.staticCheck.ok,
      standaloneOk: report.standalone.ok,
      fuzzCases: report.fuzz.casesRun,
      fuzzPassed: report.fuzz.passed,
      divergences: divs,
      moduleExportInfo,
      placement: placementInfo,
      split: splitInfo,
      guard: guardInfo,
      ms: Number((performance.now() - t0).toFixed(1)),
    });
  }
}

// Verify createPolicyGuard cleanly refuses a boundedModule.
const sampleModuleSrc = readFileSync(
  join(ROOT, 'games/tictactoe/policies/tictactoe-logic.policy'),
  'utf8',
);
let moduleRefused = false;
try {
  createPolicyGuard(sampleModuleSrc);
} catch {
  moduleRefused = true;
}
if (!moduleRefused) failures++;

const elapsedMs = Number((performance.now() - startedAt).toFixed(1));
const summary = {
  generatedAt: new Date().toISOString(),
  policyEntry: POLICY_ENTRY,
  seed,
  baseCases,
  elapsedMs,
  allOk: failures === 0 && totalDivergences === 0 && totalSplitDivergences === 0,
  failures,
  totals: {
    games: gameNames.length,
    entries: totalEntries,
    modules: results.filter((r) => r.kind === 'module').length,
    functions: results.filter((r) => r.kind === 'function').length,
    transitions: results.filter((r) => r.kind === 'transition').length,
    fuzzCases: totalFuzzCases,
    divergences: totalDivergences,
    moduleExports: totalModuleExports,
    splitFirestoreSupported: totalSplitSupportedFs,
    splitFirestoreCheckedCases: totalSplitCheckedFs,
    splitRtdbPolicies: totalSplitRtdb,
    splitRtdbCheckedCases: totalSplitCheckedRtdb,
    splitDivergences: totalSplitDivergences,
    guardPoliciesChecked: totalGuardChecked,
    guardPoliciesMatched: totalGuardMatched,
    guardProbePairs: totalGuardProbePairs,
    guardModuleRefused: moduleRefused,
  },
  results,
};

if (jsonOut) {
  const outPath = resolve(ROOT, jsonOut);
  writeFileSync(outPath, `${JSON.stringify(summary, null, 2)}\n`);
}

console.log(
  `prove-arcade-policies: ${summary.allOk ? 'PASS' : 'FAIL'} ` +
    `(entries=${totalEntries} [${summary.totals.modules} mod, ${summary.totals.functions} fn, ${summary.totals.transitions} trans], ` +
    `fuzz=${totalFuzzCases}, div=${totalDivergences}, ` +
    `fsSplit=${totalSplitSupportedFs} (${totalSplitCheckedFs} cases), ` +
    `rtdbSplit=${totalSplitRtdb} (${totalSplitCheckedRtdb} cases), ` +
    `splitDiv=${totalSplitDivergences}, ` +
    `guard=${totalGuardMatched}/${totalGuardChecked} (${totalGuardProbePairs} probes, modRefused=${moduleRefused}), ` +
    `failures=${failures}, ${elapsedMs}ms)`,
);

if (!summary.allOk) {
  for (const r of results.filter((x) => !x.ok)) {
    console.error(`  FAIL ${r.game}/${r.id}:`, JSON.stringify(r));
  }
  process.exit(1);
}
