# Wave 2B Gap & Measurement Notes (`lane-2b` — `games/uno/`)

**Milestone:** M2B / Wave 2B (`games/uno/`)  
**Base Commit:** `66e14d4` (`66e14d4f4b0aeab22c05db8d748704dde053d2e5`)  
**Offline Compiler:** `/usr/local/google/home/deast/repos/davideast/pyric-wt/goal-p2-policy-perf/packages/rules/dist/policy/index.js` (`HEAD` `68e4f6aa1`, tree `4b2c1cbaa79b2b762537c8bfe703e12de3fb622f` == `a36866ef2`)  
**Vendored Rules Package:** `vendor/pyric/pyric-local-7.tgz` + `pyric-cli-local-7.tgz`  
**Runtime:** Bun `1.3.14`  
**Hard Blockers:** **0** (`57/57` Firestore transition requirements lowered, `6/6` Firestore pure functions lowered, `0` compiler residuals, `1` Tier-1 `_S0` static shape constructor, `0` dynamic record fallbacks)

---

## 1. Before / After LOC, Lowering & Static-Shape Telemetry Summary

| File / Category | Before (`66e14d4`) | After (M2B) | Delta / Notes |
|---|---:|---:|---|
| `games/uno/src/cards.ts` | 80 L (`2,880 B`) | 105 L (`3,869 B`) | `+25 L` (thin typed wrapper over `./uno.generated.mjs`; all 15 exports preserved verbatim; RNG retry + `4096` & non-string `frameFor` guards) |
| `games/uno/src/logic.ts` | 192 L (`6,962 B`) | 444 L (`15,505 B`) | `+252 L` (thin typed wrapper over `./uno.generated.mjs`; all 16 exports preserved verbatim; 14-field Firestore `Timestamp` projection + `4096`/`256`/safe-int/float-path guards) |
| `games/uno/uno.rules` | 194 L (`9,189 B`) | 103 L (`3,800 B`) | **`-91 L` (`-46.9%`)** (thin wrapper; all 11 exported signatures preserved verbatim) |
| `games/uno/uno-shared.rules` | 8 L (`211 B`) | 8 L (`249 B`) | `0 L` (preserves `signedIn()`, drops `'auth'` stdlib, imports `unoSignedInCore` from `./uno-policy.generated` via verified single-load diamond import) |
| `games/uno/src/rules.test.ts` | 233 L (`12,395 B`) | 233 L (`12,433 B`) | `0 L` (1-line opt-in `ARCADE_FIRESTORE_RULES` fallback at line `26` only) |
| `games/uno/src/{index,net,scene}.ts`, `package.json` | 415 L (`15,794 B`) | 415 L (`15,794 B`) | Untouched (`0` changes; `Math.random` stays in `net.ts:76`) |
| `games/uno/policy.config.mjs` | — | 289 L (`9,785 B`) | 19 declarative entries (`1` `boundedModule`, `6` `function`, `12` `policy`) |
| `games/uno/uno-policy.generated.rules` | — | 155 L (`8,714 B`) | Single merged `rules_version = '2+modules';` module (18 exported functions) |
| `games/uno/policies/uno.policy` | — | 412 L (`11,648 B`) | `10,152 / 131,072` sig chars (`7.75%`); 25 exports (`19,119 B` raw / `4,610 B` gz) |
| `games/uno/policies/uno-*.policy` (6 `function`) | — | 87 L (`4,049 B`) | `6/6` lowered (`targetUnits`: `39, 84, 180, 162, 74, 55`; max `4.70%` of `16,384` cap) |
| `games/uno/policies/uno-*.policy` (12 `policy`) | — | 244 L (`6,874 B`) | `57/57` lowered (`maxTargetUnits`: `19`; max `3.30%` of `32,768` cap; all 19 `.policy` files total `743 L / 22,571 B`) |
| `games/uno/src/policy-parity.test.ts` | — | 1,098 L (`48,894 B`) | 16 tests covering golden tape, boundary/safe-int/float-path safety, 12 `.judge()` + 6 pure fns, live Firestore sandbox, and `lowering-report.json` |
| `games/uno/src/uno-golden-tape.json` | — | `874,876 B` | Recorded against unmodified `66e14d4` (63 frames, 1,740 `canPlay`, 3 wild-retry shuffles, 13 seeded games / 874 plies / 6 exhaustion passes) |

### Per-Entry Compiler Telemetry (`games/uno/out/lowering-report.json`)

| Entry ID | Kind | Sig Chars / Cap (%) | JS Raw / Gzip (B) | Lowering / Shapes |
|---|---|---:|---:|---|
| `uno` | `boundedModule` | `10,152 / 131,072` (`7.75%`) | `19,119 / 4,610` | `25` exports; `_S0` (`shapeConstructors: 1`, `staticShapeAllocs: 1`, `fastRecordAllocs: 18`, `dynamicRecordFallbacks: 0`, `fallibleRecordWraps: 17`) |
| `uno-deal-top-matches` | `function` | `183 / 16,384` (`1.12%`) | `796 / 502` | `1/1` fn lowered (`targetUnits: 39`) |
| `uno-counts-moved` | `function` | `416 / 16,384` (`2.54%`) | `1,041 / 533` | `1/1` fn lowered (`targetUnits: 84`) |
| `uno-play-card-check` | `function` | `770 / 16,384` (`4.70%`) | `1,850 / 809` | `1/1` fn lowered (`targetUnits: 180`, `8` `let`s `<= 10`) |
| `uno-draw-computed` | `function` | `660 / 16,384` (`4.03%`) | `1,629 / 732` | `1/1` fn lowered (`targetUnits: 162`, `6` `let`s `<= 10`) |
| `uno-draws-create-check` | `function` | `387 / 16,384` (`2.36%`) | `1,157 / 619` | `1/1` fn lowered (`targetUnits: 74`, `1` `let` `<= 10`, incl. `n >= 0` guard) |
| `uno-played-create-check` | `function` | `314 / 16,384` (`1.92%`) | `1,018 / 571` | `1/1` fn lowered (`targetUnits: 55`, `0` `let`s) |
| `uno-signed-in` | `policy` | `83 / 32,768` (`0.25%`) | `1,812 / 842` | `1/1` lowered (`maxTargetUnits: 4`) |
| `uno-create` | `policy` | `1,082 / 32,768` (`3.30%`) | `8,558 / 1,624` | `15/15` lowered (`maxTargetUnits: 19`) |
| `uno-join` | `policy` | `524 / 32,768` (`1.60%`) | `4,483 / 1,314` | `6/6` lowered (`maxTargetUnits: 9`) |
| `uno-start` | `policy` | `401 / 32,768` (`1.22%`) | `3,826 / 1,189` | `5/5` lowered (`maxTargetUnits: 8`) |
| `uno-deal` | `policy` | `946 / 32,768` (`2.89%`) | `6,948 / 1,601` | `11/11` lowered (`maxTargetUnits: 16`) |
| `uno-play` | `policy` | `517 / 32,768` (`1.58%`) | `4,061 / 1,289` | `5/5` lowered (`maxTargetUnits: 17`) |
| `uno-drawer-owns` | `policy` | `95 / 32,768` (`0.29%`) | `1,844 / 857` | `1/1` lowered (`maxTargetUnits: 5`, direct `get()`) |
| `uno-draw` | `policy` | `395 / 32,768` (`1.21%`) | `3,476 / 1,168` | `4/4` lowered (`maxTargetUnits: 12`) |
| `uno-cancel` | `policy` | `150 / 32,768` (`0.46%`) | `2,286 / 912` | `2/2` lowered (`maxTargetUnits: 5`) |
| `uno-deck-create` | `policy` | `332 / 32,768` (`1.01%`) | `3,367 / 1,145` | `4/4` lowered (`maxTargetUnits: 10`, direct `get()`) |
| `uno-draws-create-schema` | `policy` | `123 / 32,768` (`0.38%`) | `1,855 / 873` | `1/1` lowered (`maxTargetUnits: 5`) |
| `uno-played-create-schema` | `policy` | `177 / 32,768` (`0.54%`) | `2,324 / 960` | `2/2` lowered (`maxTargetUnits: 5`) |
| **Totals** | **19 entries** | — | **`71,450 / 22,150`** | **`57/57` transition + `6/6` fn lowered (`0` residuals); `maxTargetUnits: 180`** |

- All 19 `.generated.mjs` modules import `runtimeImport: "@games/turn-net/policy-runtime"`.
- Only `src/uno.generated.mjs` (`19,119 B` raw / `4,610 B` gz) is imported in production (`src/cards.ts`, `src/logic.ts`). The 18 server-only `.generated.mjs` modules (`52,331 B` raw / `17,540 B` gz) are imported strictly inside `src/policy-parity.test.ts` so Vite tree-shakes them out of `app/dist`.
- **5-counter record shape totals:** `shapeConstructors: 1` (`_S0` for the 63-key static `cardFrames()` literal ∈ `[20, 64]`), `staticShapeAllocs: 1`, `fastRecordAllocs: 18` (`UnoMatch` 14 keys and `WriteOp` 3 keys stay in fast Tier-2), `dynamicRecordFallbacks: 0`, `fallibleRecordWraps: 17` (zero on server modules).

---

## 2. 12-Export Cross-Document Lowering Matrix (All 13 Doc-Access Calls Mapped)

Baseline `games/uno/uno.rules` (`194 L`, 11 exports) + `games/uno/uno-shared.rules` (`8 L`, 1 export) contain exactly **13** cross-document access calls: **`7` `get()`**, **`2` `getAfter()`**, **`2` `exists()`**, and **`2` `existsAfter()`**.

- **Directly lowered inside `.policy` Firestore bindings (`3` baseline `get()` calls):** `unoPlay` `draws/{i}`, `unoDeckCreate` `uno/{id}` (emits 2 syntactic `get()` leaf projections → 1 cached runtime lookup), and `unoDeckRead` `draws/{i}` (reusing shared `unoDrawerOwns(db, id, i)`).
- **Kept as single-fetch wrapper args into lowered `compileFunction` checks (`4` `get()` + `2` `getAfter()`):** `unoDeal` `deck/{topId}`, `unoPlay` `deck/{i}`, `unoDrawsCreate` `uno/{id}` `get()` + `getAfter()`, and `unoPlayedCreate` `uno/{id}` `get()` + `getAfter()`.
- **Kept as ordered short-circuit wrapper guards (`2` `exists()` + `2` `existsAfter()`):** `unoDeal` `existsAfter(played/{topId})`, `unoPlay` `!exists(played/{i})` & `existsAfter(played/{i})`, and `unoDeckRead` `exists(played/{i})` (strictly LHS of `||`).

| # | Export (`file`) | Policy Entry / Entries | Lowered | Wrapper Residual & Reason | Exact Cross-Doc Call(s) & Placement Outcome |
|---:|---|---|---|---|---|
| 1 | `signedIn()` (`uno-shared.rules`) | `uno-signed-in` (`unoSignedInCore`) | `1/1` | None (removes `'auth'` stdlib; diamond import deduplicated to 1 load) | `0` calls |
| 2 | `unoCreate()` (`uno.rules`) | `uno-create` (`unoCreateCore`) | `15/15` | `signedIn()` + `createdAt == request.time` (`request.time` unsupported in `provePolicy()`); no `rematchOf` | `0` calls |
| 3 | `unoJoin()` (`uno.rules`) | `uno-join` (`unoJoinCore`) | `6/6` | `signedIn()` (delegates via `uno-shared`) | `0` calls |
| 4 | `unoStart()` (`uno.rules`) | `uno-start` (`unoStartCore`) | `5/5` | None | `0` calls |
| 5 | `unoDeal(db, id)` (`uno.rules`) | `uno-deal` (`unoDealCore`) + `uno-deal-top-matches` (`unoDealTopMatches`) | `11/11` + `1/1` fn | `let topId = string(...)` (`string()` banned in non-`module`); `existsAfter`; deferred `get` arg | **2 calls:** (1) `existsAfter(.../uno/$(id)/played/$(topId))` → wrapper short-circuit guard after `unoDealCore()`; (2) `get(.../uno/$(id)/deck/$(topId)).data.card` → single-fetch wrapper arg to lowered `unoDealTopMatches` (deferred behind `unoDealCore && existsAfter`) |
| 6 | `unoPlay(db, id)` (`uno.rules`) | `uno-play` (`unoPlayCore`) + `uno-drawer-owns` (`unoDrawerOwns`) + `uno-play-card-check` (`unoPlayCardCheck`) + `uno-counts-moved` (`unoCountsMovedCheck`) | `5/5` + `1/1` + `2/2` fn | `let i = string(...)`; `isSeatTurn` (`turns` stdlib); `!exists`/`existsAfter`; deferred `get` arg | **4 calls:** (3) `!exists(.../uno/$(id)/played/$(i))` → wrapper guard; (4) `existsAfter(.../uno/$(id)/played/$(i))` → wrapper guard; (5) `get(.../uno/$(id)/draws/$(i)).data.uid` → **directly lowered** in `unoDrawerOwns(db, id, i)`; (6) `get(.../uno/$(id)/deck/$(i)).data.card` → single-fetch wrapper arg to lowered `unoPlayCardCheck` (deferred behind checks 3–5) |
| 7 | `unoDraw()` (`uno.rules`) | `uno-draw` (`unoDrawCore`) + `uno-draw-computed` (`unoDrawComputed`) | `4/4` + `1/1` fn | `isSeatTurn` (`turns` stdlib) | `0` calls |
| 8 | `unoCancel()` (`uno.rules`) | `uno-cancel` (`unoCancelCore`) | `2/2` | None | `0` calls |
| 9 | `unoDeckCreate(db, id, i)` (`uno.rules`) | `uno-deck-create` (`unoDeckCreateCore`) | `4/4` | `int(i)` conversion (`int()` banned in non-`module`) | **1 call:** (7) `get(.../uno/$(id)).data.{host,status}` → **directly lowered** in `unoDeckCreateCore(db, id, n)` (`2` syntactic `get()` refs, `1` cached runtime lookup, `staticDocCalls = 2 < 5`) |
| 10 | `unoDeckRead(db, id, i)` (`uno.rules`) | `uno-drawer-owns` (`unoDrawerOwns`, shared w/ #6) | *(shared `1/1`)* | `exists` LHS of `\|\|` | **2 calls:** (8) `exists(.../uno/$(id)/played/$(i))` → wrapper **LHS of `\|\|`** (short-circuits when opening card `deck/{k}` has no `draws/{k}` doc, verified live in sandbox!); (9) `get(.../uno/$(id)/draws/$(i)).data.uid` → **directly lowered** in `unoDrawerOwns(db, id, i)` (RHS of `\|\|`) |
| 11 | `unoDrawsCreate(db, id, i)` (`uno.rules`) | `uno-draws-create-schema` (`unoDrawsCreateSchema`) + `uno-draws-create-check` (`unoDrawsCreateCheck`) | `1/1` + `1/1` fn | `int(i)`; single-fetch `get`/`getAfter` args (avoids fatal `GET_COUNT = 11 > 10` error + `bracketAccess` in `transition`) | **2 calls:** (10) `get(.../uno/$(id)).data` → single-fetch wrapper arg after `unoDrawsCreateSchema()`; (11) `getAfter(.../uno/$(id)).data` → single-fetch wrapper arg into lowered `unoDrawsCreateCheck` (`n >= 0` guarded) |
| 12 | `unoPlayedCreate(db, id, i)` (`uno.rules`) | `uno-played-create-schema` (`unoPlayedCreateSchema`) + `uno-played-create-check` (`unoPlayedCreateCheck`) | `2/2` + `1/1` fn | `int(i)`; single-fetch `get`/`getAfter` args (avoids `GET_COUNT = 8–10` warning + `bracketAccess` in `transition`) | **2 calls:** (12) `get(.../uno/$(id)).data` → single-fetch wrapper arg after `unoPlayedCreateSchema()`; (13) `getAfter(.../uno/$(id)).data` → single-fetch wrapper arg into lowered `unoPlayedCreateCheck` |

---

## 3. Exact `EXPRESSION_BUDGET < 1000` & `GET_COUNT <= 10` Measurements

Measured directly via `lintFirestoreRules`, `compileLimitViolations` (`pyric/rules/internal`), and `estimateExpressionCosts` (`node_modules/pyric/dist/rules/linter/expression-cost.js`) comparing baseline `app/firestore.rules` against resolved isolated `/tmp/arcade-lane-2b.rules` (`24,749 B`, `158 L`).

- **Summary metrics on `/tmp/arcade-lane-2b.rules`:** `maxEstimatedExpressions: 765` (`< 1000`, `235` headroom; down `-46` from baseline `811`), `maxDeny: 466` (`< 1000`, `534` headroom; down `-2` from baseline `468`), `getCallCount: 4` (`<= 10`), `maxLetBindings: 8` (`unoPlayCardCheck`, `<= 10`), `maxCallDepth: 3` (`<= 20`), `maxChainDepth: 15`, `nonInfo: []` (`0` errors, `0` warnings; only `2` `info EXPRESSION_LIBRARY_CALLS` for `isSeatTurn`), `compileLimitViolations: []`.
- **`bun tools/lint-rules.ts /tmp/arcade-lane-2b.rules`:** exited `0` (`EXPRESSION_BUDGET: 0 rules warned, largest estimate ~0 of 1000`, `app/storage.rules: parses`).

| Match Block & Rule | Baseline `grantCost` | Post `grantCost` | Delta | Headroom vs `1000` | Baseline `staticDocCalls` | Post `staticDocCalls` |
|---|---:|---:|---:|---:|---:|---:|
| `/uno/{matchId}` `allow read` | `4` | `4` | `0` | `996` | `0` | `0` |
| `/uno/{matchId}` `allow create` (`unoCreate`) | `158` | `159` | `+1` | `841` | `0` | `0` |
| `/uno/{matchId}` `allow delete` (`unoCancel`) | `15` | `16` | `+1` | `984` | `0` | `0` |
| `/uno/{matchId}` `allow update` #1 (`unoJoin`) | `82` | `83` | `+1` | `917` | `0` | `0` |
| `/uno/{matchId}` `allow update` #2 (`unoStart`) | `59` | `60` | `+1` | `940` | `0` | `0` |
| `/uno/{matchId}` `allow update` #3 (`unoDeal`) | `188` | `220` | `+32` | `780` | `2` | `2` |
| `/uno/{matchId}` `allow update` #4 (`unoPlay`) | `459` | `457` | **`-2`** | `543` | `4` | `4` |
| `/uno/{matchId}` `allow update` #5 (`unoDraw`) | **`811`** | **`765`** | **`-46`** | **`235`** | `0` | `0` |
| `/uno/{matchId}` block `update` `denyCost` | `468` | `466` | **`-2`** | `534` | — | — |
| `/deck/{i}` `allow get` (`unoDeckRead`) | `36` | `40` | `+4` | `960` | `2` | `2` |
| `/deck/{i}` `allow create` (`unoDeckCreate`) | `46` | `54` | `+8` | `946` | `1` | `2` (`1` cached) |
| `/draws/{i}` `allow read` | `13` | `13` | `0` | `987` | `0` | `0` |
| `/draws/{i}` `allow create` (`unoDrawsCreate`) | `128` | `120` | **`-8`** | `880` | `2` | `2` |
| `/played/{i}` `allow read` | `4` | `4` | `0` | `996` | `0` | `0` |
| `/played/{i}` `allow create` (`unoPlayedCreate`) | `116` | `107` | **`-9`** | `893` | `2` | `2` |
| `/rematches/{game}/matches/{matchId}` `allow create` | `128` | `128` | `0` | `872` | `4` | `4` |

**Verified naive `GET_COUNT` error evidence:** Expanding `unoDrawsCreate`'s `before`/`after` match fields into direct `get()`/`getAfter()` leaf bindings emits **11** syntactic calls, producing a fatal `lintFirestoreRules` error verbatim:
`{"rule":"GET_COUNT","severity":"error","message":"Rule #0 may invoke 11 get()/exists()/getAfter()/existsAfter() calls. Limit is 10."}` (`tools/lint-rules.ts` exits `1` on any `severity === 'error'`). Similarly, direct leaf bindings on `unoPlayedCreate` trigger `8–10` calls (`warning GET_COUNT` at the hard ceiling `10`).

---

## 4. Deduplicated Gap Log (`L2B-01` .. `L2B-22`)

*(Severities strictly from the 4 canonical Arcade categories: `Hard Blocker`, `Lowering Residual`, `Budget/Perf`, `Ergonomics`. Zero `Hard Blocker` items encountered.)*

| ID | Severity | Prio | Area | Summary & Verified Evidence | Workaround / Resolution | Cross-Ref |
|---|---|:-:|---|---|---|---|
| `L2B-01` | `Lowering Residual` | P1 | Rules / Projections | `compileProjections` (`firestore.js:26`) accepts only `get()`/`getAfter()`, rejecting `exists()` and `existsAfter()` with `Expected a data projection for <key>`. Affects 4 calls: `uno.rules:80` (`existsAfter` deal), `104` (`!exists` play), `105` (`existsAfter` play), `155` (`exists` deck read). | Kept all 4 `exists()`/`existsAfter()` calls as ordered short-circuit guards in thin `games/uno/uno.rules` (LHS of `\|\|` in `unoDeckRead` so opening `deck/{k}` skips absent `draws/{k}`). | New Arcade cross-doc gap (cf. `LG-EB-01`) |
| `L2B-02` | `Lowering Residual` | P1 | Rules / Conversions | `string()` and `int()` conversions are restricted to `kind === 'module'`, failing in `transition`/`function` (`functionCall is outside the experimental pure expression subset`) and inside `$(...)` path projections (`Expected a data projection`). Affects `uno.rules:73, 94, 144, 163, 181`. | Kept `string(...)` and `int(i)` conversions in thin `uno.rules`, passing typed parameters to lowered helpers. | `lane-0.md #12`, `L1C-04`, `L1E-01` |
| `L2B-03` | `Lowering Residual` | P1 | Rules / Slicing | `sliceAccess` (`[0:1]`, `[1:2]`) is rejected in both `transition` and `function` (`sliceAccess is outside the experimental pure expression subset`), affecting 6 1-char card slices (`uno.rules:81, 82, 96, 97, 106, 107`). | Rewrote to guarded 1-char `bracketAccess` (`let ok = card is string && card.size() >= 2; let c = ok ? card[0] : ''; let v = ok ? card[1] : '';`) in `unoDealTopMatches` and `unoPlayCardCheck`. | `L1B-01`, `L1C-05`, cf. `EF-EB-06` |
| `L2B-04` | `Lowering Residual` | P1 | Rules / Methods & Indexing | `bracketAccess` is banned in `transition` (`uno.rules:24-28, 99, 171`, `turns.rules:55`), while `compileFunction` restricts methods to 3 (`.size()`, `.toSet()`, `.removeAll(1)`), rejecting `.keys()`, `.hasOnly()`, `.diff()`, `.affectedKeys()`, `.concat()`. | Paired `transition` (`.keys/.hasOnly/.diff/.toSet/.concat`) with `compileFunction` (`bracketAccess` + `.size()` + `let` hoisting) on `unoDeal`, `unoPlay`, `unoDraw`, `unoDrawsCreate`, `unoPlayedCreate`. | `lane-0.md #5`, `L1B-02`, `L1C-06`, `L1C-07`, `L1E-07` |
| `L2B-05` | `Lowering Residual` | P1 | Rules / `provePolicy` | `SUPPORTED_FS_BINDING` (`target-evaluators.js:9`) rejects `get(...)`, `getAfter(...)`, `request.time` (`uno.rules:49`), and bare parameter wildcards (`db`, `id`, `i`, `n`), skipping full-binding split evaluation on `uno-deck-create` and `uno-drawer-owns`. | Kept `createdAt == request.time` in `uno.rules`; proved 10/10 zero-arg transitions with full split bindings, `uno-deck-create` with 2-binding subset `{ after, 'input.uid' }` (`checked=21`), and `uno-drawer-owns` via cross-engine proof + live sandbox + full `.firestore(..., 'mixed')` emission (`19/19` `ok: true`, `0` divergences). | `LG-EB-03` (`GAP-4C-01`), `L1B-03`, `L1C-08`, `L1E-09` |
| `L2B-06` | `Lowering Residual` | P1 | Rules / Module Emit | `emitFirestoreModule()` (`firestore.js:160-177`) is not exported from `dist/policy/index.js` and emits only zero-arg helpers, rejecting parameter names (`db`, `id`, `i`, `n`) needed by `unoDeckCreateCore` and `unoDrawerOwns`. | `scripts/compile-arcade-policies.mjs` assembles parameterized `export function <name>(...params)` blocks from `.firestore(bindings, 'mixed')` rows with per-line `(...)` wrapping. | `lane-0.md #1, #3`, `L1E-04` |
| `L2B-07` | `Budget/Perf` | P1 | Rules / `GET_COUNT` | No cross-requirement `let` hoisting for repeated `get()`/`getAfter()` leaf projections in `.firestore()`. Naive direct leaf bindings on `unoDrawsCreate` emit **11** syntactic doc calls, triggering fatal static `error GET_COUNT` (`Limit is 10`, verified live) and `8–10` calls (`warning GET_COUNT`) on `unoPlayedCreate`, despite runtime `LookupBudget` caching same-path reads. | Kept single-fetch `get(...).data` and `getAfter(...).data` wrapper arguments feeding `unoDrawsCreateCheck` and `unoPlayedCreateCheck` (`staticDocCalls = 2`); kept direct `get()` lowering where syntactic count stays `< 5` (`unoDeckCreate`: `2`, `unoDeckRead`: `2`, `unoPlay`: `4`). | `PO-EB-02`, `L1E-10` |
| `L2B-08` | `Budget/Perf` | P1 | Rules / `EXPRESSION_BUDGET` | `expression-cost.js` `factsOf()` ignores `inExpr` (`lastAction in ['draw', 'pass']` in `app/firestore.modules.rules:57`), so baseline `unoDraw` inherits `unoPlay`'s entire false path (`grantCost = 811 / 1000`; solo sum `1007 >= 1000` if `status == 'playing'` fact is dropped). Naive eager-`let` transition expansion adds `+55` on `unoDraw` alone. | Kept `before.status == 'playing'` as a top-level `&&` conjunct in `unoDrawCore`, placed `status` checks first in `unoJoinCore`/`unoStartCore`/`unoDealCore`, deferred `get(.../deck/...)` after `existsAfter`, and preserved `let` hoisting via `compileFunction` (`unoPlayCardCheck`, `unoDrawComputed`), reducing `unoDraw` to **`765 / 1000` (`-46`)**. | `PO-EB-02`, `EF-EB-06`, `L1B-04`, `L1C-01` |
| `L2B-09` | `Budget/Perf` | P1 | Tooling / Lint Regex | `tools/lint-rules.ts:16` checks `/~(\d+) expression nodes/` while `pyric-local-7.tgz` `linter.js:131` formats `~<N> expressions` (and suppresses `< 1000` at `L126`), reporting `largest estimate ~0 of 1000` even if a rule breaches `1000`. | Verified exact `maxEstimatedExpressions` (`765`) and `maxDeny` (`466`) directly via `lintFirestoreRules` + `estimateExpressionCosts`; left `tools/lint-rules.ts` untouched per M2B ownership. | `L1B-05`, `lane-0.md #13` |
| `L2B-10` | `Budget/Perf` | P2 | Client / Runtime Bounds | Shared runtime caps strings (`text()` `L13` and `fAdd()` `L1692`) and lists (`L12, 1152`) at `4096`, failing on concatenation outputs as well (`frameFor` `'card-'` at `card.length == 4092`, `'wild4-'` at `chosen.length == 4091`, `matchPath` `'uno/'` at `id.length == 4093`) with `ResourceLimitError`. | Added exact concatenation-margin boundary guards in `src/cards.ts` and `src/logic.ts` plus `256`-card chunking for `deckOps`. | `L1E-12` |
| `L2B-11` | `Ergonomics` | P1 | Cross-File / `const` | No cross-file `.policy` `import`/`export` or top-level `const`; `compileFunction` enforces 1 function per file, unexported `function` for `detectPolicyKind()`, and no helper calls (forced inlining double-modulo `unoSeat` in both `unoPlayCardCheck` and `unoDrawComputed`, and `unoCountsMoved` inside `unoDrawComputed`). *(Positive finding: Firestore diamond relative import `uno -> uno-shared -> uno-policy.generated` deduplicates cleanly to 1 load in `pyric-local-7.tgz`.)* | Merged `cards.ts` + `logic.ts` into one `policies/uno.policy` with zero-arg constant helpers; shared `unoDrawerOwns` across `unoPlay` and `unoDeckRead` at the `.rules` layer. | `EF-EB-01`, `lane-0.md #4`, `L1B-07`, `L1C-10`, `L1E-19` |
| `L2B-12` | `Ergonomics` | P1 | Client / Records | No shape-preserving record spread (`{ ...m, ... }`), forcing explicit 14-field `makeMatch(...)` reconstruction (`afterPlay`, `afterDraw`, `createdMatch`) and `{ ...m, ...res }` merge in thin `logic.ts` for caller extra properties. | Single canonical 14-key `makeMatch(...)` helper inside `uno.policy` + `{ ...m, ...res }` in `logic.ts`. | `EF-EB-02`, `L1B-11`, `L1E-19` |
| `L2B-13` | `Ergonomics` | P2 | Rules / Bindings | Firestore `.firestore()` requires exact dotted leaf bindings (no prefix fallback, unlike `.storage()` and `.rtdb()`), requiring **72** explicit bindings across 12 Uno transition policies with parent map keys (`before`, `after`) before dotted child keys for `provePolicy()`; default `mode` is `'complete'` vs RTDB `'mixed'`. | Enumerated all 72 bindings in `games/uno/policy.config.mjs` with parent keys first; compiler harness invokes `.firestore(bindings, 'mixed')`. | `LG-EB-01`, `lane-0.md #2, #6`, `L1B-14`, `L1C-14`, `L1E-08` |
| `L2B-14` | `Ergonomics` | P2 | Client / Map Literals | No dynamic map construction, computed keys, or conditional property spread (`cardFrames()` 63 keys; `matchUpdate()` diff-only keys). | Static 63-key map literal for `cardFrames()` (hits Tier-1 `_S0` with `0` `dynamicRecordFallbacks`); `[key, val]` entry pairs from `matchUpdateEntries()` + `Object.fromEntries()` in `logic.ts`. | `EF-EB-07`, `L1B-11` |
| `L2B-15` | `Ergonomics` | P2 | Client / Codec | Runtime `data()` rejects non-plain objects (`Date`, live Firestore `Timestamp` `createdAt` from `net.ts:53`, ES2015 `Map`/`Set` in `handIndexes`), explicit `undefined` (`chosen?: string`, extra props), symbols, getters, sparse arrays, and forbidden own keys (`constructor`, `prototype`, `__proto__`). | Strict 14-field `projectMatch(m)` with `Array.from`, `chosen ?? ''`, and `[...draws]`/`[...played]` flattening in thin TS wrappers. | `EF-EB-07`, `EF-EB-09`, `lane-0.md #9`, `L1B-09`, `L1E-16` |
| `L2B-16` | `Ergonomics` | P2 | Client / Slicing | Shared runtime `slice(st, xs, a, b)` (`L1032-1043`) throws `RuleError: Index out of bound error` on empty string (`''[0:1]`), 1-char tail (`'r'[1:1]`), and empty list slices (`xs[0:0]`, `xs[n:n]`). | Explicit `size(card) == 0`, `size(card) <= 1`, `pos == 0`, and `pos >= size(acc)` guards in `colorOf`, `valueOf`, and `insertSortedInt`. | `L1E-15` |
| `L2B-17` | `Ergonomics` | P2 | Client / Sorting | Shared runtime `sorted(xs)` (`L1574-1578`) accepts only `string[]` (`RuleError: Expected strings`), blocking numeric sort of `handIndexes` (`number[]`). | Custom `insertSortedInt` + `bounded.fold` insertion sort in `uno.policy` (worst-case 256 reversed ints runs cleanly in `< 21 ms`). | `L1E-14` |
| `L2B-18` | `Ergonomics` | P2 | Client / PRNG Seam | Impure RNG callback (`random: () => number`) and unbounded rejection retry (`for (;;)` in `shuffledDeck`) stay host seams by design (`Math.random` remains in `net.ts:76`). | Pre-sample 107 rolls in `cards.ts` and invoke pure compiled 107-step Fisher-Yates `shuffleDeck(rolls)` in `uno.policy`; keep retry loop in `cards.ts`. | Floor is Lava `HB-04` (`GAP-LOG-ELEVATOR-BRAWL.md:124`) |
| `L2B-19` | `Ergonomics` | P2 | Client / Dialect | Missing `math.min` (`afterDraw`), `if/else` statement blocks, trailing commas in call argument lists, and `use extension methods;` rejected inside `boundedModule`; unparenthesized 1-arg arrows vs parenthesized 2-arg arrows; literal-digit `bounded.*` caps; `{ ... }` ambiguity after `=>`. | `NaN`-safe `min2(a, b)`, `use extension bounded;` only, ternary chains, zero trailing commas, and small op-builder helpers (`makeDeckOp`, `makeDrawOp`, `shuffleStep`). | `EF-EB-03`, `EF-EB-04`, `EF-EB-05`, `lane-0.md #8`, `L1E-19` |
| `L2B-20` | `Ergonomics` | P2 | Engine Parity | Vendored `pyric-local-7.tgz` `evaluator.js:144-145` returns `null` (not `EvalError`) on OOB `string[i]` and negative list index `before.players[-1]`, and negative multiples of `players.size()` wrap to index `0` via `(-k * size) % size == 0`, unlike a lower-bounded deal index. | Guarded every `string[i]` with `is string && .size() >= 2` (`unoDealTopMatches`, `unoPlayCardCheck`) and added explicit `n >= 0` in `unoDrawsCreateCheck`; verified live in fresh batch sandbox (`app/firestore.rules` vs `/tmp/arcade-lane-2b.rules`) closing `old: ALLOW -> new: DENY` on negative multiples (`draws/-2` & `draws/-4` `{ uid: 'p0' }` [2p], `draws/-3` `{ uid: 'p0' }` [3p], `draws/-4` `{ uid: 'p0' }` [4p]) and on `draws/-1 { uid: null }` (2p/3p/4p; `draws/-1 { uid: 'p0' \| 'p1' }` is `DENY` on both; stripping `&& n >= 0` flips `draws/-1 { uid: null }`, `draws/-2 { uid: 'p0' }`, and `draws/-3 { uid: 'p0' }` back to `ALLOW`). | `L1B-16`, cf. `SV-EB-*` |
| `L2B-21` | `Ergonomics` | P2 | Emit / Declarations | Generated `.d.mts` exports all client `boundedModule`/`function` params and returns as `unknown`; `FirestoreAssembler` emits unparenthesized top-level `\|\|`/`?:` in `row.predicate`; `compileFunction` emits single-line `return ...;` keeping explicit inner parens. | Harness wraps multi-row `transition` clauses in `(...)`; thin TS wrappers restore all strict public types; removal-probe targets matched verbatim. | `EF-EB-09`, `lane-0.md #3`, `L1B-15` |
| `L2B-22` | `Ergonomics` | P3 | Client / Numeric Bounds | `range(n)` is hard-capped at `256` (`16×` below `4096` list cap); `math.floor()` returns float requiring `int(math.floor(float(r) * float(i + 1)))` for indexing; `string(-0)` formats as `'-0.0'`, `-0 + k` promotes to float (`'1.0'`), non-safe-int floats use CEL uppercase `E`-notation (`formatFloat`, e.g. `1.0E-4`), and safe-int arithmetic exiting `±Number.MAX_SAFE_INTEGER` unboxes from `exportVal()` as raw JS `bigint`. | `256`-card chunking via `deckOpsChunk`, explicit `int(math.floor(float(...)))`, `strNum(n) = string(n == 0 ? 0 : n)`, plus thin `src/logic.ts` `safePlayArith`/`safeDrawArith` overflow fallbacks, `Number.isSafeInteger` path guards, `Number.isFinite` diff guards, and `-0 -> 0` normalization on `drawIndex` in `drawOps`. | `EF-EB-08`, `SV-EB-01`, `SV-EB-02`, `SV-EB-03`, `L1E-13`, `L1E-17` |

*(Also note the production Firestore caveat carried forward from `L1B-01`: `unoDealTopMatches` and `unoPlayCardCheck` follow `pyric-local-7.tgz`'s `string[i]` `bracketAccess` semantics; official Firebase docs guarantee `string[start:end]` slicing, so if targeting live Google Cloud deployment before `sliceAccess` is added to `compileFunction`, pass `(top[0:1], top[1:2])` and `(card[0:1], card[1:2])` from `uno.rules`.)*

---

## 5. Wave 4B `tools/removal-probe.ts` Verified Unique Targets

All snippets below were verified to occur **exactly once (`count === 1`)** in `games/uno/uno-policy.generated.rules` (and `games/uno/uno.rules` for the residual `!exists` row) and map directly to active negative cheat assertions in `games/uno/src/rules.test.ts` (note: Wave 4B may pass `PROBE_FAST='2 players'` for ~3× faster first-pass checks).

| File / Function | Exact Unique Snippet (`count === 1`) | Replacement | Killing Test in `games/uno/src/rules.test.ts` |
|---|---|---|---|
| `uno-policy.generated.rules` / `unoJoinCore` | `(!(request.auth.uid in resource.data.players))` | `true` | `L89` (`join twice`) |
| `uno-policy.generated.rules` / `unoDealCore` | `(request.resource.data.counts.toSet() == [7].toSet())` | `true` | `L98-100` (`deal six cards`) |
| `uno-policy.generated.rules` / `unoPlayCore` | `(resource.data.pending == 0)` | `true` | `L155-165` (`play a card instead of drawing the penalty`) |
| `uno-policy.generated.rules` / `unoPlayCore` | `(request.resource.data.color in ['r', 'o', 'p', 'g'])` | `true` | `L188` (`play a wild without a color`) |
| `uno-policy.generated.rules` / `unoDeckCreateCore` | `(request.auth.uid == get(/databases/$(db)/documents/uno/$(id)).data.host)` | `true` | `L95` (`non-host writes the deck`) |
| `uno-policy.generated.rules` / `unoDeckCreateCore` | `(n >= 0 && n < 108)` | `true` | `L96` (`write a card past the end of the deck`) |
| `uno-policy.generated.rules` / `unoDrawerOwns` | `get(/databases/$(db)/documents/uno/$(id)/draws/$(i)).data.uid == request.auth.uid` | `true` | `L124-127` (`reading another player's card`) & `L138-141` (`play a card from another player's hand`) |
| `uno-policy.generated.rules` / `unoPlayCardCheck` | `&& (wild \|\| c == before.color \|\| v == before.value)` | `''` | `L142-149` (`play a card that does not match`) |
| `uno-policy.generated.rules` / `unoPlayCardCheck` | `&& after.turn == (won ? before.turn : nextTurn)` | `''` | `L186-187` (`play and move the turn to the wrong seat`) |
| `uno-policy.generated.rules` / `unoPlayCardCheck` | `&& after.pending == (v == 'd' ? 2 : (v == '+' ? 4 : 0))` | `''` | `L189` (`play a draw card without the penalty`) |
| `uno-policy.generated.rules` / `unoCountsMovedCheck` | `&& afterCounts[t] == beforeCounts[t] + delta` | `''` | `L185` (`play without taking the card from the count`) |
| `uno-policy.generated.rules` / `unoDrawComputed` | `&& after.drawIndex == before.drawIndex + available` | `''` | `L196-199` (`draw one card instead of k`) & `L201-206` (`draw and skip the next card`) |
| `uno-policy.generated.rules` / `unoDrawsCreateCheck` | `&& n < size * 7` *(or `&& n >= 0 && n < size * 7`)* | `''` | `L104` (`deal the opening card into the host hand`) |
| `uno-policy.generated.rules` / `unoDrawsCreateCheck` | `&& cardUid == before.players[n % size]` | `''` | `L103` (`deal a card into another player's hand`) |
| `uno-policy.generated.rules` / `unoPlayedCreateCheck` | `&& n == before.players.size() * 7` | `''` | `L105` (`mark a card in a player's hand as played`) |
| `uno.rules` / `unoPlay` *(residual guard)* | `&& !exists(/databases/$(db)/documents/uno/$(id)/played/$(i))` | `''` | `L168-173` (`replay an already played card with only the match update`) |

**Avoid as bare removal-probe snippets against `rules.test.ts`:**
- **Non-unique (`count > 1`):** `(resource.data.status == 'waiting')` (3×: `unoJoinCore`, `unoStartCore`, `unoCancelCore`), `(request.auth.uid == resource.data.host)` (3×: `unoStartCore`, `unoDealCore`, `unoCancelCore`), `(resource.data.status == 'playing')` (2×), `(request.resource.data.moveCount == resource.data.moveCount + 1)` (2×), `(request.resource.data.pending == 0)` (3×), `(request.resource.data.turn == 0)` (2×), `(request.resource.data.direction == 1)` (2×) — prefix with surrounding function lines if probing those.
- **Untested in `rules.test.ts` (covered in `policy-parity.test.ts` instead; would report `NOT CAUGHT` if run against `rules.test.ts` alone):** `unoCreateCore` checks (no negative create cheat in `rules.test.ts`), `unoCancelCore`, `unoSignedInCore`, `(resource.data.players.size() < 4)`, `(resource.data.players.size() >= 2)`, `unoDealTopMatches`, `unoDrawsCreateSchema` / `unoPlayedCreateSchema` `hasOnly`, and `&& n >= 0` alone (caught by `policy-parity.test.ts` `draws/-1` test!).
- **Dual-guarded / masked in `rules.test.ts`:** `L174-177` (`play out of turn`) is rejected by **both** `isSeatTurn` in `unoPlay` AND `before.players[before.turn] == uid` in `unoPlayedCreateCheck` (batch rolls back if either rejects), so removing only one is masked by the other.
