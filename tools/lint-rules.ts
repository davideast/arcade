// Lint the resolved ruleset: bun tools/lint-rules.ts [path]
// Prints every issue and exits 1 on an error. EXPRESSION_BUDGET warnings are
// summarized: they are static estimates, and each must stay under the
// 1,000-expression runtime budget production enforces per request.
// Then checks app/storage.rules, resolved from app/storage.modules.rules. Pyric's Storage lint is a parse, so a
// Storage ruleset that doesn't parse is the error it can report.
import { lint } from 'pyric/rules';
import { parseStorageRules } from 'pyric/storage';

const path = process.argv[2] ?? 'app/firestore.rules';
const issues = lint(await Bun.file(path).text());
const budget = issues.filter((i) => i.code === 'EXPRESSION_BUDGET');
const others = issues.filter((i) => i.code !== 'EXPRESSION_BUDGET');

for (const i of others) console.log(`${i.severity} ${i.code}${i.line ? ` line ${i.line}` : ''}: ${i.message}`);
const parsed = budget.map((i) => {
  const m = /~(\d+) expression(?:s| nodes)\b/.exec(i.message);
  if (!m) console.log(`warning EXPRESSION_BUDGET (unparsed): ${i.message}`);
  return m ? Number(m[1]) : Number.NaN;
});
const unparsed = parsed.some(Number.isNaN);
const largest = Math.max(0, ...parsed.filter(Number.isFinite));
console.log(`EXPRESSION_BUDGET: ${budget.length} rules warned, largest estimate ~${largest} of 1000`);

const storagePath = 'app/storage.rules';
let storageError = '';
try {
  parseStorageRules(await Bun.file(storagePath).text());
  console.log(`${storagePath}: parses`);
} catch (e) {
  storageError = e instanceof Error ? e.message : String(e);
  console.log(`error ${storagePath}: ${storageError}`);
}

const errors = others.filter((i) => i.severity === 'error');
if (errors.length > 0 || largest >= 1000 || unparsed || storageError) process.exit(1);
