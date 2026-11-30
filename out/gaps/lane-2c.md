# Wave 2C Gap & Telemetry Notes (`lane-2c` — `games/yacht/`)

**Milestone:** M2C / Wave 2C — `games/yacht/` Policy Rewrite (`hashing.sha256` Thin Wrapper, Variant A)  
**Base Commit:** `66e14d4` (`66e14d4f4b0aeab22c05db8d748704dde053d2e5`)  
**Offline Compiler:** `/usr/local/google/home/deast/repos/davideast/pyric-wt/goal-p2-policy-perf/packages/rules/dist/policy/index.js` (`HEAD` `68e4f6aa1`, tree `4b2c1cbaa79b2b762537c8bfe703e12de3fb622f` == `a36866ef2`)  
**Vendored Rules Package:** `vendor/pyric/pyric-local-7.tgz` + `pyric-cli-local-7.tgz`  
**Runtime:** Bun `1.3.14` (`0d9b296a`), TypeScript `5.9.3`

---

## 1. Before / After LOC, Lowering Coverage & Shape Telemetry

### 1.1 File Inventory & LOC (`wc -lc`)

| Artifact | Before (L / B) | After (L / B) | Delta (L / B) | Role |
|---|---:|---:|---:|---|
| `games/yacht/src/scoring.ts` | `86` / `2,679` | `58` / `1,530` | `-28` / `-1,149` | Thin typed wrapper over `./yacht.generated.mjs` (exact 8 exports preserved) |
| `games/yacht/src/logic.ts` | `261` / `11,284` | `328` / `12,029` | `+67` / `+745` | Thin typed wrapper + `data()` boundary sanitization + `sha256Hex` / `randomHex` host seams (exact 36 exports preserved) |
| `games/yacht/src/sha256.ts` | `62` / `2,718` | `62` / `2,718` | `0` / `0` | **Untouched** (`R3` mandatory SHA-256 host boundary) |
| **Pure TS Subtotal** | **`409` / `16,681`** | **`448` / `16,277`** | **`+39` / `-404`** | `scoring.ts` + `logic.ts` + `sha256.ts` |
| `games/yacht/yacht.rules` | `224` / `9,758` | `84` / `3,240` | **`-140` / `-6,518`** | Thin rules wrapper (`-62.5%` L / `-66.8%` B); exact 8 zero-arg exports, preserves `hashing.sha256` & `commitmentMatches` |
| `games/yacht/src/rules.test.ts` | `573` / `31,900` | `573` / `31,938` | `0` / `+38` | Strictly 1-line edit at `L59` (`process.env.ARCADE_FIRESTORE_RULES ?? ...`) |
| `games/yacht/policy.config.mjs` | — | `228` / `8,082` | new | Declarative 15-entry Variant A manifest (`game: 'yacht'`) |
| `games/yacht/policies/yacht.policy` | — | `463` / `13,270` | new | Client `boundedModule` (`11,871 / 131,072` sig chars = `9.06%`, `35` exports) |
| `games/yacht/policies/yacht-{start-scores,empty-nonces,points,totals-moved,final,score-cell}.policy` (6 files) | — | `48` / `2,167` | new | Pure server `function` helpers (`9+5+11+8+11+4 L`) |
| `games/yacht/policies/yacht-{create,join,cancel,start,commit,nonce,reveal,score}.policy` (8 files) | — | `237` / `6,005` | new | Server `transition` policies (`64+22+11+25+31+19+28+37 L`, `66` requirements) |
| **Hand-authored `.policy` Total (15 files)** | — | **`748` / `21,442`** | new | `1` `boundedModule` + `6` `function` + `8` `policy` |
| `games/yacht/yacht-policy.generated.rules` | — | `134` / `7,965` | new (gen) | Merged `2+modules` output (`6` functions + `8` `*Core` transitions) |
| `games/yacht/src/*.generated.mjs` (15 files) | — | `1,477` / `72,646` | new (gen) | `72,646 B` raw / `19,029 B` gz9 (browser imports ONLY `yacht.generated.mjs`: `425 L`, `21,940 B` raw / `4,406 B` gz9) |
| `games/yacht/src/*.generated.d.mts` (15 files) | — | `494` / `14,630` | new (gen) | Sibling strict TypeScript declarations |
| `games/yacht/src/yacht-golden-tape.json` | — | `0` (`1` line) / `1,604,877` | new | Pre-rewrite `66e14d4` golden tape (SHA-256 `8fb1a35e0af1bf4595b6896513c5a7b1c9ec189ce2fb1f7423716f89c137cb82`) |
| `games/yacht/src/policy-parity.test.ts` | — | `1,053` / `41,327` | new | `18`-test parity, boundary safety, server-sidecar & telemetry suite |

*(Untouched files in `games/yacht/`: `package.json` `19 L / 357 B`, `src/sha256.ts` `62 L / 2,718 B`, `src/index.ts` `3 L / 153 B`, `src/net.ts` `123 L / 4,583 B`, `src/scene.ts` `282 L / 11,103 B`, `src/logic.test.ts` `158 L / 6,013 B`.)*

### 1.2 Lowering & Shape Telemetry (`games/yacht/out/lowering-report.json`)

- **Shared Runtime:** `15 / 15` `.generated.mjs` modules emit `runtimeImport: "@games/turn-net/policy-runtime"`. Production TS (`src/{index,scoring,logic,net,scene,sha256}.ts`) imports **only** `./yacht.generated.mjs`; all `14` server `.generated.mjs` sidecars are imported strictly inside `src/policy-parity.test.ts` so Vite tree-shakes them out of `app/dist`.
- **Totals:** `entries = 15` (`boundedModules = 1`, `functions = 6`, `policies = 8`), `jsModules = 15` (`72,646 B` raw / `19,029 B` gz9), `rulesOutputs = 1`, `maxTargetUnits = 173` (`yachtFinal`).
- **Firestore Transition Requirements:** **`66 / 66` lowered (`0` compiler residuals, `0` incomplete derives)** (`mode: 'complete'`).
- **Firestore Pure Functions:** **`6 / 6` lowered (`0` compiler residuals)**.
- **Static Record Shapes & Dynamic Fallbacks:** `shapeConstructors = 0`, `staticShapeAllocs = 0`, `fastRecordAllocs = 39` (`32` client `yacht`, `4` `yacht-start-scores`, `1` `yacht-points`, `2` `yacht-create`), **`dynamicRecordFallbacks = 7`** (`4` client `yacht` `buildNonces` + `3` test-only `yacht-empty-nonces`, `0` on all other 13 entries), `fallibleRecordWraps = 25` (all in client `yacht`).

| Entry ID | Kind | Sig Chars / Cap (%) | JS Raw / Gzip B | Fast / Dyn / Fall | Lowering / Max `targetUnits` |
|---|---|---:|---:|---:|---|
| `yacht` | `boundedModule` | `11,871 / 131,072` (`9.06%`) | `21,940 / 4,406` | `32 / 4 / 25` | client (`35` exports) |
| `yacht-start-scores` | `function` | `336 / 16,384` (`2.05%`) | `903 / 504` | `4 / 0 / 0` | `1/1`, `targetUnits = 61` (`let 38 / cond 23`) |
| `yacht-empty-nonces` | `function` | `146 / 16,384` (`0.89%`) | `683 / 434` | `0 / 3 / 0` | `1/1`, `targetUnits = 23` (`let 0 / cond 23`) |
| `yacht-points` *(2-let)* | `function` | `695 / 16,384` (`4.24%`) | `1,653 / 755` | `1 / 0 / 0` | `1/1`, `targetUnits = 91` (`let 34 / cond 57`) |
| `yacht-totals-moved` | `function` | `313 / 16,384` (`1.91%`) | `1,042 / 532` | `0 / 0 / 0` | `1/1`, `targetUnits = 84` (`let 0 / cond 84`) |
| `yacht-final` | `function` | `411 / 16,384` (`2.51%`) | `1,567 / 603` | `0 / 0 / 0` | `1/1`, `targetUnits = 173` (`let 56 / cond 117`) |
| `yacht-score-cell` | `function` | `138 / 16,384` (`0.84%`) | `595 / 422` | `0 / 0 / 0` | `1/1`, `targetUnits = 17` (`let 0 / cond 17`) |
| `yacht-create` | `policy` | `1,356 / 32,768` (`4.14%`) | `10,490 / 1,853` | `2 / 0 / 0` | `19/19`, `maxTargetUnits = 22` |
| `yacht-join` | `policy` | `494 / 32,768` (`1.51%`) | `4,418 / 1,321` | `0 / 0 / 0` | `6/6`, `maxTargetUnits = 9` |
| `yacht-cancel` | `policy` | `200 / 32,768` (`0.61%`) | `2,736 / 976` | `0 / 0 / 0` | `3/3`, `maxTargetUnits = 5` |
| `yacht-start` | `policy` | `642 / 32,768` (`1.96%`) | `5,046 / 1,406` | `0 / 0 / 0` | `7/7`, `maxTargetUnits = 26` |
| `yacht-commit` | `policy` | `726 / 32,768` (`2.22%`) | `5,881 / 1,502` | `0 / 0 / 0` | `9/9`, `maxTargetUnits = 15` |
| `yacht-nonce` | `policy` | `410 / 32,768` (`1.25%`) | `3,827 / 1,193` | `0 / 0 / 0` | `5/5`, `maxTargetUnits = 9` |
| `yacht-reveal` | `policy` | `667 / 32,768` (`2.04%`) | `5,434 / 1,469` | `0 / 0 / 0` | `8/8`, `maxTargetUnits = 13` |
| `yacht-score` | `policy` | `917 / 32,768` (`2.80%`) | `6,431 / 1,653` | `0 / 0 / 0` | `9/9`, `maxTargetUnits = 25` |

---

## 2. Static Firestore Expression Budget (`estimateExpressionCosts`)

Measured directly via `lintFirestoreRules(src)` (`pyric/rules/internal`) and `estimateExpressionCosts(parseToASTOrError(src).ast)` (`node_modules/pyric/dist/rules/linter/expression-cost.js`) comparing unmodified `/yacht/{matchId}` inside `app/firestore.rules` against isolated resolved `/tmp/arcade-lane-2c.rules` (`115 L / 19,647 B`):

- **Aggregate metrics (`/tmp/arcade-lane-2c.rules`):** `sourceSize = 19,647`, `functionCount = 24`, `allowRuleCount = 10`, `maxChainDepth = 19` (`&&`), `maxLetBindings = 8` (`yachtScore`), `maxCallDepth = 2`, **`maxEstimatedExpressions = 653` (`< 1000`)**, **`getCallCount = 0`**, `compileLimitViolations = 0`, `nonInfoWarnings = []`, `infoWarnings = 3` (`EXPRESSION_LIBRARY_CALLS` on `isSeatTurn` / `commitmentMatches`).
- **`bun tools/lint-rules.ts /tmp/arcade-lane-2c.rules`:** Exit `0` (`EXPRESSION_BUDGET: 0 rules warned, largest estimate ~0 of 1000`, `app/storage.rules: parses`).

| Rule / Block (`/yacht/{matchId}`) | Baseline (`app/firestore.rules`) | Post-Rewrite (Variant A) | Delta | Headroom vs `1000` |
|---|---:|---:|---:|---:|
| `rule[0]` `allow read` | `4` | `4` | `0` | `996` |
| `rule[1]` `allow create` (`yachtCreate`) | `158` | `193` | `+35` | `807` |
| `rule[2]` `allow delete` (`yachtCancel`) | `21` | `22` | `+1` | `978` |
| `rule[3]` `allow update` `join` (`yachtJoin`) | `66` | `67` | `+1` | `933` |
| `rule[4]` `allow update` `start` (`yachtStart`) | `308` | **`208`** | **`-100`** | `792` |
| `rule[5]` `allow update` `commit` (`yachtCommit`) | `154` | `168` | `+14` | `832` |
| `rule[6]` `allow update` `nonce` (`yachtNonce`) | `113` | `123` | `+10` | `877` |
| `rule[7]` `allow update` `reveal` (`yachtReveal`) | `281` | `297` | `+16` | `703` |
| `rule[8]` `allow update` `score` (`yachtScore`) | `611` | **`653`** | `+42` | **`347`** |
| Block `get` / `list` `denyCost` | `4` / `4` | `4` / `4` | `0` / `0` | `996` |
| Block `create` `denyCost` | `158` | `193` | `+35` | `807` |
| Block `update` `denyCost` | `611` | **`653`** | `+42` | **`347`** |
| Block `delete` `denyCost` | `21` | `22` | `+1` | `978` |

---

## 3. Deduplicated Gap Entries (`L2C-01` – `L2C-18`)

Uses strictly the 4 canonical Arcade severities: **`2` `Hard Blocker`**, **`5` `Lowering Residual`**, **`6` `Budget/Perf`**, **`5` `Ergonomics`** (`18` total). All `*-EB-*` cross-references were verified directly against `GAP-LOG-ELEVATOR-BRAWL.md` (`0096bef`).

### `L2C-01` — `hashing.sha256` namespace missing across all three `@pyric/rules` program kinds (plus no 32-bit bitwise ops for client SHA-256)
- **Severity:** **`Hard Blocker`** | **Priority:** **P0** | **Area:** Rules & Client / Commit-Reveal Cryptography (`R3`)
- **Summary & Evidence:** The Firestore Rules `hashing` namespace (`sha256`, `md5`, `crc32`, `crc32c`) is completely absent from `@pyric/rules`, even though Pyric's own simulator runtime (`node_modules/pyric/dist/rules/simulator/evaluation-builtins.js:399, 417`) already declares `BUILTIN_NAMESPACES = new Set(['math', 'timestamp', 'duration', 'latlng', 'hashing'])` and implements `evaluateHashingMethod`. Unlike `math.abs` (which compiles and degrades cleanly to a row-level `'standalone only'` residual in `'mixed'` mode), `hashing.sha256` fails at **static-check time** across all three compiler entry points and cannot co-exist even inside a `'mixed'` transition policy:
  - `compilePolicy` (`transition`, with or without `use extension methods;`, and even with `'input.hashing': 'hashing'`): `methodCall is outside the experimental pure expression subset` (verbatim: `commit_match at 3:3: methodCall is outside the experimental pure expression subset` and `derive_hex at 3:3: methodCall is outside the experimental pure expression subset`).
  - `compileFunction` (`function`): `methodCall is outside the experimental pure expression subset`.
  - `compileBoundedModule` (`module`): `Unsupported method or invalid arity for .sha256` (and `.md5` → `Unsupported method or invalid arity for .md5`).
  - **Compiler source locations (`pyric-wt/goal-p2-policy-perf/packages/rules/src/policy/`):** `check.ts:44-63` (`RULES_NAMESPACE_METHODS` defines only `math`, `timestamp`, `duration`; `hashing` and `latlng` omitted), `check.ts:323-328` (`function` allows only `.size()`, `.toSet()`, `.removeAll(1)`), `check.ts:329-341` (`transition` special-cases only `math`), `check.ts:344-361` (`module` lookup falls through to `L357`), `check.ts:415`, `eval-ir.ts:153-185, 324-332` (`invokeNamespace` handles only `math`, `timestamp`, `duration`), `emit-expr.ts:443-450` (shared browser runtime also lacks synchronous SHA-256 because WebCrypto `crypto.subtle.digest` is async), and `firestore.ts:78, 115-125` (`lowerFirestore` only special-cases `math.*` and would otherwise fail with `Missing binding: hashing`).
  - **Client bitwise gap:** `.policy` also lacks 32-bit bitwise operators (`>>>`, `<<`, `^`, `&`, `~`) and typed arrays required to express synchronous SHA-256 (`games/yacht/src/sha256.ts:17-60`, `62 L`).
  - **Key nuance (`.toHexString()` & `.replace('[C-F]', '')`):** Both `replace` (`check.ts:78`, arity `2`, global regex replacement) and `toHexString` (`check.ts:99`, arity `0`) are **already supported** in `RULES_VALUE_METHOD_ARITIES` — live probes confirmed `b.toHexString()` (`targetUnits: 6`) and `s.replace('[C-F]', '')` (`targetUnits: 8`) compile and lower cleanly in `transition` (with `use extension methods;`) and execute in `boundedModule` (`'AB'.toUtf8().toHexString() === '4142'`). They are rejected only inside `compileFunction`'s 3-method allowlist (`L2C-05`).
- **Workaround / Resolution:** Preserved `hashing.sha256(after.salt + n['0'] + n['1'] + n.get('2', '') + n.get('3', '')).toHexString().replace('[C-F]', '')` verbatim inside thin `games/yacht/yacht.rules` `yachtReveal()`, kept `games/yacht/src/sha256.ts` (`62 L`) untouched, kept only the 3 `sha256Hex` host call sites in `src/logic.ts` (`commitmentOf`, `derivedFaces`/`rolledDice`, `afterReveal`/`revealOps`), and compiled all `8` non-hash structural checks of `yachtReveal` into `yachtRevealCore` plus all post-hash rejection-sampling (`derivedFacesFromHash`) and reveal guards into `yacht.policy`.
- **Cross-Ref:** New Arcade `Hard Blocker` (cf. `GAP-LOG-ELEVATOR-BRAWL.md:124` Floor is Lava `HB-04` bitwise PRNG host seam).
- **Proposed `@pyric/rules` PR:** Add `hashing: { sha256: 1, md5: 1, crc32: 1, crc32c: 1 }` to `RULES_NAMESPACE_METHODS` in `check.ts`, pass through `hashing.*` in `firestore.ts:115-125`, delegate `eval-ir.ts:invokeNamespace` to existing `evaluateHashingMethod`, and ship a small synchronous pure-JS SHA-256 helper in the standalone shared runtime.

### `L2C-02` — Firebase `2+modules` stdlib `fairness` `commitmentMatches` cannot be imported or inlined
- **Severity:** **`Hard Blocker`** | **Priority:** **P1** | **Area:** Rules / Stdlib `fairness` Module
- **Summary & Evidence:** Firebase `2+modules` stdlib functions cannot be imported into `.policy` (`import { commitmentMatches } from 'fairness';` → `Line 1, col 1: ... Expected "transition"`) or called bare (`functionCall is outside the experimental pure expression subset` in `transition`/`function`; `Unknown function or invalid arity for commitmentMatches` in `module`). Inlining `node_modules/pyric/dist/rules/modules/stdlib/fairness.rules:38-42` (`salt is string && salt != '' && hashing.sha256(salt).toHexString() == commitment`) is directly blocked by `L2C-01` (`hashing.sha256`). *(Non-hash stdlib `isSeatTurn` in `turns.rules:54-56` separately uses `bracketAccess`, covered by `L2C-06`.)*
- **Workaround / Resolution:** Retained `import { commitmentMatches } from 'fairness';` and `import { isSeatTurn } from 'turns';` in thin `games/yacht/yacht.rules`; dropped `turnAdvanced` from `'turns'` after lowering `turn_progressed` directly inside `yachtScoreCore` (`players` immutability is already guaranteed by `only_score_fields_changed`).
- **Cross-Ref:** `EF-EB-01` (`GAP-LOG-ELEVATOR-BRAWL.md:144`, no imports) + `L2C-01`.

### `L2C-03` — `string()` conversion rejected in `transition` and `function` kinds
- **Severity:** `Lowering Residual` | **Priority:** P1 | **Area:** Rules / Conversions
- **Summary & Evidence:** `check.ts:373` permits `int()`/`float()`/`string()` only in `module` policies; `string(seat)` in `transition` or `function` throws `functionCall is outside the experimental pure expression subset`. Blocks `let key = string(seat)` (`yacht.rules` `yachtNonce`) and `let key = 's' + string(t)` (`yacht.rules` `yachtScore`).
- **Workaround / Resolution:** Retained `let key = string(seat);` and `let key = 's' + string(t);` + dynamic-key map-diff checks inside thin `yachtNonce()` and `yachtScore()` (Variant A). A 4-way seat ternary alternative (Variant B) bloats `nonce` `+122` (`123 → 245`) and `score` `+92` (`665 → 757`).
- **Cross-Ref:** `L1C-04` (new Arcade Firestore lowering residual).

### `L2C-04` — `sliceAccess` (`h[0:1]..h[4:5]`) rejected in `transition` and `function` kinds
- **Severity:** `Lowering Residual` | **Priority:** P1 | **Area:** Rules / String Slicing
- **Summary & Evidence:** `check.ts:313-318` restricts `sliceAccess` to `module` kind; `s[0:1]` in `transition` or `function` throws `sliceAccess is outside the experimental pure expression subset`. Blocks `h[0:1]..h[4:5]` dice extraction inside `yachtReveal`.
- **Workaround / Resolution:** Kept exact `after.dice == [k[0] ? before.dice[0] : die[h[0:1]], ...]` beside `let h = hashing.sha256(...)` inside thin `yachtReveal()`.
- **Cross-Ref:** `L1B-01`, `L1C-05`.

### `L2C-05` — `compileFunction` restricts value methods to 3 (`.size`, `.toSet`, `.removeAll`) and rejects `use extension methods;`
- **Severity:** `Lowering Residual` | **Priority:** P1 | **Area:** Rules / Pure Helpers
- **Summary & Evidence:** `check.ts:323-328` gates `methodCall` in `function` kind strictly via `isPureValueMethod` (`.size()`, `.toSet()`, `.removeAll(1)`), and `check.ts:229-231` throws `Unknown extension` on `use extension methods;`. Rejects `.toHexString()`, `.replace()`, `.matches()`, `.get()`, `.diff()`, `.values()`, `.affectedKeys()`, and `.hasOnly()` with `methodCall is outside the experimental pure expression subset`.
- **Workaround / Resolution:** Used `compileFunction` for the 6 helpers relying on `bracketAccess`/`let`/`.size`/`.toSet`/`.removeAll` and placed `.matches`/`.values`/`.diff`/`.affectedKeys`/`.hasOnly` checks inside the 8 `transition` policies; kept dynamic-key `after.nonces[key].matches(...)` and `after.scores[key].diff(...)` in thin `yacht.rules`.
- **Cross-Ref:** `L1B-07`, `L1C-06`.

### `L2C-06` — Dynamic `bracketAccess` rejected in `transition` policies
- **Severity:** `Lowering Residual` | **Priority:** P1 | **Area:** Rules / Dynamic Indexing
- **Summary & Evidence:** `check.ts:308-309` and `firestore.ts:133` reject `bracketAccess` (`players[seat]`, `players[turn]`, `nonces[key]`, `scores[key][cat]`, `totals[t]`, `d[i]`, `k[i]`) inside `transition` with `bracketAccess is outside the experimental pure expression subset`.
- **Workaround / Resolution:** Extracted `yachtPoints`, `yachtTotalsMoved`, `yachtFinal`, and `yachtScoreCell` as pure `compileFunction` helpers (`6/6` lowered); retained `isSeatTurn` (`turns`) and `before.players[seat] == request.auth.uid` / `nonces[key]` / `scores[key]` in thin `yacht.rules`.
- **Cross-Ref:** `L1B-02`, `L1C-07`; cf. `EF-EB-06` (`GAP-LOG-ELEVATOR-BRAWL.md:149`).

### `L2C-07` — `request.time` binding rejected by `provePolicy()` split evaluator *(plus `get=2` survey correction)*
- **Severity:** `Lowering Residual` | **Priority:** P1 | **Area:** Rules / Split-Proof Verification
- **Summary & Evidence:** Binding `'input.now': 'request.time'` lowers cleanly in `.firestore()`, yet `provePolicy(..., { verifySplit: true })` returns `ok: false, checked: 0, skippedUnsupported: 4` because `SUPPORTED_FS_BINDING` (`target-evaluators.ts:19-20`) omits `request.time`. *(Note on cross-doc reads: `games/yacht/yacht.rules` has **`0`** cross-document `get()`/`exists()` calls — confirmed `getCallCount: 0` by `lintFirestoreRules`; the earlier survey `get=2` count matched `Map.get` calls `n.get('2', '')` and `n.get('3', '')` in `yachtReveal`.)*
- **Workaround / Resolution:** Kept `request.resource.data.createdAt == request.time` in thin `yachtCreate()` so all `8/8` transition policies pass `provePolicy(..., { verifySplit: true })` (`25/25` scenarios, `512/512` fuzz cases, `45/45` live split checks, `0` divergences).
- **Cross-Ref:** `LG-EB-03` (`GAP-LOG-ELEVATOR-BRAWL.md:134`), `L1B-03`, `L1C-08`.

### `L2C-08` — 256-node eager-inlining budget rejects `yachtStartScores` inside a `transition` `require`
- **Severity:** `Budget/Perf` | **Priority:** P2 | **Area:** Rules / IR Expansion
- **Summary & Evidence:** Defining a local `card()` helper and writing `yachtStartScores` (9× card literals) inside a `transition` `require` exceeds `expand-ir.ts:23`'s 256-node eager substitution cap, emitting a row residual (`enforcement: "standalone only"`, `diagnostic: "EXPRESSION_BUDGET_EXCEEDED"`, `reason: "Expanded expression exceeds 256-node inlining budget"`).
- **Workaround / Resolution:** Extracted `yachtStartScores(n)` to `policies/yacht-start-scores.policy` (`compileFunction`) using a single shared `let c = {...};` (`targetUnits: 61`), cutting `yachtStart` static `grantCost` from **`308 → 208` (`-100`)**.
- **Cross-Ref:** `EF-EB-06` (`GAP-LOG-ELEVATOR-BRAWL.md:149`), `L1C-03`.

### `L2C-09` — Eager `let` substitution & no cross-`require` `let` sharing increases static `grantCost`
- **Severity:** `Budget/Perf` | **Priority:** P2 | **Area:** Rules / `EXPRESSION_BUDGET`
- **Summary & Evidence:** Because `compilePolicy().firestore()` lacks shared `let` CSE across `require` blocks and eagerly expands subpaths into repeated `resource.data.*` / `request.resource.data.*` traversals, static `grantCost` grows modestly on 7 of 8 transitions: `create` `158 → 193` (`+35`), `cancel` `21 → 22` (`+1`), `join` `66 → 67` (`+1`), `commit` `154 → 168` (`+14`), `nonce` `113 → 123` (`+10`), `reveal` `281 → 297` (`+16`), `score` `611 → 653` (`+42`; a 4-let `yachtPoints` variant raises `score` to `665`, `+12`).
- **Workaround / Resolution:** Used the 2-let `yachtPoints` shape (`targetUnits: 91`, saving `12` expressions over 4-let `103`) and Variant A (`653 / 1000`, `347` headroom; `yachtStart` dropped `308 → 208`).
- **Cross-Ref:** `PO-EB-02` (`GAP-LOG-ELEVATOR-BRAWL.md:176`), `L1B-04`, `L1C-01`.

### `L2C-10` — Numeric-string map keys (`'0'..'3'`) trigger `makeRecord` dynamic fallbacks *(merged client + server)*
- **Severity:** `Budget/Perf` | **Priority:** P2 | **Area:** Codegen / Record Shapes
- **Summary & Evidence:** `canEmitStaticRecord` (`emit-analyze.ts:62-73`) rejects any map containing keys matching `/^(?:0|[1-9]\d{0,9})$/` (`'0'..'3'`), falling back from fast `new T()` to `makeRecord([[k, v], ...])` (`_o([`). Verified in `games/yacht/out/lowering-report.json`: **`7` total `dynamicRecordFallbacks`** — `4` in client `yacht.generated.mjs` (`buildNonces` for `n = 1..4`) and `3` in test-only `yacht-empty-nonces.generated.mjs` (`n = 2..4`), with `0` on all other 13 modules.
- **Workaround / Resolution:** Shared a single `buildNonces` helper across `emptyNonces`, `afterStart`, `afterCommit`, and `afterNonce` (holding client fallbacks to the minimum `4` without pushing `emptyNonces` back into TS), avoided a 5th fallback in `derivedFacesFromHash` by using `locate('0123456789AB', ch)` instead of `{'0': 1, ..., 'B': 6}`, and kept `yacht-empty-nonces.generated.mjs` test-only.
- **Cross-Ref:** `PO-EB-01` (`GAP-LOG-ELEVATOR-BRAWL.md:175`), `L1C-02`, `L1E-20`.

### `L2C-11` — Sub-20-key records produce `0` `_S<n>` static-shape constructors
- **Severity:** `Budget/Perf` | **Priority:** P3 | **Area:** Codegen / Record Shapes (Informational)
- **Summary & Evidence:** Static `_S<n>` shapes require `20 <= keys.length <= 64` (`MIN_SHAPE_KEYS = 20`). Every Yacht record stays under 20 keys (`YachtMatch`: `17`, `Card`: `12`, `CATEGORY_LABELS`: `12`, `score` payload: `9`, `start`/`reveal`: `5`, `commit`/`result` fold: `4`), yielding `shapeConstructors: 0, staticShapeAllocs: 0` and falling cleanly to Tier-2 V8 fast null-proto `new T()` (`32` in client `yacht.generated.mjs`, `39` total across all 15 modules).
- **Workaround / Resolution:** Routed `YachtMatch` and `Card` construction through single canonical `makeMatch` and `makeCard` builders so V8 hidden-class insertion order stays monomorphic.
- **Cross-Ref:** `brawl-config.policy` (`GAP-LOG-ELEVATOR-BRAWL.md:51`), `L1E-20`.

### `L2C-12` — `tools/lint-rules.ts:16` stale regex + linter `< 1000` suppression hides actual `653/1000` budget
- **Severity:** `Budget/Perf` | **Priority:** P1 | **Area:** Tooling / Cost Telemetry
- **Summary & Evidence:** `tools/lint-rules.ts:16` matches `/~(\d+) expression nodes/`, whereas vendored `node_modules/pyric/dist/rules/linter/linter.js:131` prints `~<N> expressions`, and `linter.js:126` suppresses all rules `< 1000`. As a result, `bun tools/lint-rules.ts /tmp/arcade-lane-2c.rules` prints `largest estimate ~0 of 1000` when the true max estimate is `653 / 1000`.
- **Workaround / Resolution:** Verified exact per-rule `grantCost` and block `denyCost` directly via `lintFirestoreRules` (`pyric/rules/internal`) and `estimateExpressionCosts` (`expression-cost.js`); left `tools/lint-rules.ts` untouched per Wave 2 file ownership.
- **Cross-Ref:** `L1B-05`.

### `L2C-13` — `strReplace` recompiles RE2 NFA on every call; RE2 `{min,max}` quantifier caps repeat count at `1000`
- **Severity:** `Budget/Perf` | **Priority:** P3 | **Area:** Client Shared Runtime / Regex
- **Summary & Evidence:** In `packages/turn-net/src/arcade-shared-runtime.generated.mjs`, `strReplace` (`L951-995`) reparses the pattern and constructs a fresh RE2 NFA per call (hot path: `logic.test.ts:73` invokes `derivedFaces` `2,000` times), and `strMatches` (`L675`) fails with `'Invalid repeat count'` when `{min,max}` exceeds `1000` (relevant to `isHex(value, 1001)`).
- **Workaround / Resolution:** Implemented `derivedFacesFromHash` via `locate('0123456789AB', ch)` + `bounded.fold` (`2,000` calls complete in `~93–97 ms` vs per-call NFA compile) and implemented `isHex` as `size(value) == length && value.matches('[0-9A-F]*')` (eliminating `{length}` quantifier up to `4096` chars).
- **Cross-Ref:** New Arcade runtime finding.

### `L2C-14` — 1-function-per-file `compileFunction` limit, no cross-file `.policy` `import`, and no top-level `const`
- **Severity:** `Ergonomics` | **Priority:** P1 | **Area:** Module System / Authoring
- **Summary & Evidence:** `compileFunction` allows strictly one unexported function per file (`Line 2, col 1: ... Expected end of input`, `ir.ts:211`), and `.policy` has no cross-file `import`/`export` or top-level `const`. Forced folding `yachtCard()` into `yachtStartScores`, folding `yachtCount()` into `yachtPoints`, splitting server rules across `14` `.policy` files, and merging `scoring.ts` + `logic.ts` into a single `463 L` `yacht.policy` with zero-arg constant functions (`collection()`, `categories()`, etc.).
- **Workaround / Resolution:** Organized all 15 files cleanly via `games/yacht/policy.config.mjs` merging all 14 server artifacts into `games/yacht/yacht-policy.generated.rules`.
- **Cross-Ref:** `EF-EB-01` (`GAP-LOG-ELEVATOR-BRAWL.md:144`), `L1B-07`, `L1C-10`, `L1E-19`.

### `L2C-15` — Exact dotted leaf bindings, unguided `provePolicy()` fuzz skip rate, and unparenthesized `||`/`?:` emission
- **Severity:** `Ergonomics` | **Priority:** P2 | **Area:** Rules / Bindings & Verification Tooling
- **Summary & Evidence:** `.firestore()` offers no prefix fallback, forcing **80 exact dotted leaf bindings** across 8 transitions (with parent `before`/`after` ordered strictly before dotted children). When both parent and child bindings are supplied, unguided `provePolicy()` fuzzing skips **`58–64 / 64`** cases per transition (`allowCount: 0` without explicit scenarios). `FirestoreAssembler` also emits unparenthesized top-level `||`/`?:` on `no_keep_on_first_roll`, `turn_progressed`, and `non_final_stays_playing`.
- **Workaround / Resolution:** Enumerated all 80 bindings parent-before-child; relied on `scripts/compile-arcade-policies.mjs:1074` per-row `(...)` wrapping; supplied `25` explicit positive/negative transition scenarios alongside `64` seeded fuzz cases per policy (`8/8` `ok: true`, `45/45` split checks passed, `0` divergences).
- **Cross-Ref:** `LG-EB-01` (`GAP-LOG-ELEVATOR-BRAWL.md:132`), `LG-EB-03` (`L134`), `L1B-14`, `L1C-14`.

### `L2C-16` — Impure PRNG / `crypto.getRandomValues` callback host seam (`randomHex`)
- **Severity:** `Ergonomics` | **Priority:** P2 | **Area:** Client / Host Entropy
- **Summary & Evidence:** `randomHex(chars, random = cryptoRandom)` accepts an impure callback `() => number` defaulting to `crypto.getRandomValues(new Uint32Array(1))`, which pure deterministic `.policy` cannot express.
- **Workaround / Resolution:** Retained `randomHex` and private `cryptoRandom` verbatim (`10 L`) inside thin `games/yacht/src/logic.ts`.
- **Cross-Ref:** Floor is Lava `HB-04` (`GAP-LOG-ELEVATOR-BRAWL.md:124`).

### `L2C-17` — Hardened `data()` codec rejects `createdAt`, `undefined`, forbidden/symbol keys, and `> 4096` inputs; untyped `.d.mts`
- **Severity:** `Ergonomics` | **Priority:** P2 | **Area:** Client / Wrapper Boundary
- **Summary & Evidence:** `data()` (`arcade-shared-runtime.generated.mjs:1093-1233`) rejects non-plain objects (`Date`, Firestore `Timestamp`, `FieldValue` — present on live snapshots via `games/yacht/src/net.ts:50`), explicit `undefined` map values (`Expected plain data`), symbol keys, own `'__proto__'`/`'constructor'`/`'prototype'` keys, and strings/lists `> 4096` (`ResourceLimitError`). Generated `src/yacht.generated.d.mts` types every parameter and return value as `unknown`.
- **Workaround / Resolution:** Added `projectMatch`, `sanitizeCard`, `sanitizeNoncesMap`, `sanitizeScoresMap`, long-input guards (`matchPath`, `createdMatch`, `isHex`, `rollInput`, `emptyNonces`, `missingNonces`, `points`), and explicit strict TS casts (`zero any`) in `src/scoring.ts` and `src/logic.ts` (adding `+67 L` to `logic.ts`, while keeping `after*` snapshot field retention via `{ ...m, ...next }` and `TypeError` on invalid `updateOps` `lastAction`).
- **Cross-Ref:** `EF-EB-07` (`GAP-LOG-ELEVATOR-BRAWL.md:150`), `EF-EB-09` (`L152`), `L1C-13`, `L1E-16`.

### `L2C-18` — Bounded-module builtins, syntax asymmetries & runtime coercion quirks
- **Severity:** `Ergonomics` | **Priority:** P2–P3 | **Area:** Client / Language Surface
- **Summary & Evidence:** Combined authoring/semantic paper cuts observed directly during `yacht.policy` implementation:
  1. **No hex radix in `int(str)`:** `conv('int', s)` (`arcade-shared-runtime.generated.mjs:294-296`) accepts only decimal `/^[+-]?\d+$/` (forced `locate('0123456789AB', ch)` in place of `parseInt(c, 16)`).
  2. **`string(-0)` → `'-0.0'`:** `_num(-0)` retains float `-0`, formatting as `'-0.0'` (`L225`; required `seat == 0 ? 0 : seat` in `scoreKey` and `afterNonce`).
  3. **`locate(list, val)` mode-2 mismatch:** `listEq` treats `0n` (bigint) and `-0` (float) as unequal (`L1571`; avoided in `result()` via single-pass `bounded.fold` using `fEq`).
  4. **Builtin name collision (`replaceAt`):** Defining `function replaceAt(xs, idx, val)` failed compilation with `ERROR: yacht.entries[0]: Duplicate function replaceAt` (renamed helper to `setAt`).
  5. **Carry-over dialect friction:** `use extension methods;` rejected in `boundedModule`, no record spread (`{ ...m, k: v }`, forced 17-arg `makeMatch` + 12-arg `makeCard`), no computed map keys (`setCardCategory`/`setScoresCard`/`buildNonces`), no `if/else` statements, no `math.max`, no trailing commas in calls, unparenthesized 1-arg lambdas (`d => ...`) vs parenthesized 2-arg lambdas, literal-digit `bounded.*` caps, and `range(n)` capped at `256` (`L1559`, below `bounded.*`'s `4096`).
- **Workaround / Resolution:** Applied clean idiomatic workarounds inside `policies/yacht.policy` and verified parity across all `93,312` rolls, `3,135` game transitions, and `-0`/`NaN`/`1e21` edge cases.
- **Cross-Ref:** `EF-EB-02..05`, `EF-EB-08` (`GAP-LOG-ELEVATOR-BRAWL.md:145-148, 151`), `SV-EB-03` (`L164`), `L1B-15`, `L1E-17`, `L1E-19` (hex radix `int(str)` and `Duplicate function replaceAt` newly logged here).

---

## 4. Wave 4B `tools/removal-probe.ts` Target Guidance

Verified via exact substring occurrence counting against `games/yacht/yacht-policy.generated.rules` (`134 L`; **do NOT run `tools/removal-probe.ts` during parallel Wave 2**).

- **Verified strictly unique (`count === 1`) killable candidate snippets in `games/yacht/yacht-policy.generated.rules`:**
  1. `&& (request.resource.data.commit.matches('[0-9A-F]{64}'))` (`yachtCommitCore`, `L95`, replacement `''`)
  2. `&& (request.resource.data.salt.matches('[0-9A-F]{32}'))` (`yachtRevealCore`, `L117`, replacement `''`, fast catch via `PROBE_FAST='a salt outside the format'`)
  3. `&& (resource.data.nonces.values().removeAll(['']).size() == resource.data.players.size() - 1)` (`yachtRevealCore`, `L116`, replacement `''`)
  4. `&& (request.resource.data.rolls == resource.data.rolls + 1)` (`yachtRevealCore`, `L118`, replacement `''`)
  5. `&& (request.resource.data.moveCount == resource.data.moveCount + 1)` (`yachtScoreCore`, `L129`, replacement `''`)
  6. `&& (request.resource.data.players == resource.data.players.concat([request.auth.uid]))` (`yachtJoinCore`, `L67`, replacement `''`)
  7. `&& (resource.data.rolls < 3)` (`yachtCommitCore`, `L94`, replacement `''`)
  8. `&& (resource.data.rolls > 0 || request.resource.data.keep == [false, false, false, false, false])` (`yachtCommitCore`, `L98`, replacement `''`)
  9. `cat == 'littleStraight' ? (d.toSet() == [1, 2, 3, 4, 5].toSet() ? 30 : 0)` (`yachtPoints`, `L19`, replace `30` with `31`, fast catch via `PROBE_FAST='every category scores'`)
  10. `&& after[t] == before[t] + pts` (`yachtTotalsMoved`, `L24`, replacement `''`)
  11. `status == (tie ? 'draw' : 'won')` (`yachtFinal`, `L30`, replace with `status == (tie ? 'won' : 'draw')`, fast catch via `PROBE_FAST='a tie for the top total'`)
- **Duplicated bare lines (avoid — throws `Text is not unique`):** `return (request.auth != null)` (`8×`), `&& (resource.data.status == 'playing')` (`4×`), `&& (resource.data.status == 'waiting')` (`3×`), `&& (request.auth.uid == resource.data.host)` (`2×`), `&& (resource.data.commit == '')` (`2×`), `&& (resource.data.commit != '')` (`2×`), `&& (request.resource.data.rolls == 0)` (`2×`), `&& (request.resource.data.commit == '')` (`2×`).
- **Implied/masked baseline lines (`games/yacht/src/rules.test.ts:9-24`, do not pick as sole target):** `request.auth != null`, `yachtFinal` `w >= 0 && w < n`, `yachtNonce`/`yachtReveal`/`yachtScore` `before.status == 'playing'`, `yachtReveal` `before.commit != ''`, and `yachtPoints` trailing `cat == 'yacht'`.
