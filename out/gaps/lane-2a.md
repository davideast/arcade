# Wave 2A Gap & Measurement Notes (`lane-2a` — `games/battleship/`)

**Milestone:** M2A / Wave 2A (`games/battleship/`)  
**Base Commit:** `66e14d4` (`66e14d4f4b0aeab22c05db8d748704dde053d2e5`)  
**Offline Compiler:** `/usr/local/google/home/deast/repos/davideast/pyric-wt/goal-p2-policy-perf/packages/rules/dist/policy/index.js` (`HEAD` `68e4f6aa1`, tree `4b2c1cbaa79b2b762537c8bfe703e12de3fb622f` == `a36866ef2`)  
**Vendored Rules Package:** `vendor/pyric/pyric-local-7.tgz` + `pyric-cli-local-7.tgz`  
**Runtime:** Bun `1.3.14`  
**Hard Blockers:** **0** (`62/62` Firestore transition requirements lowered, `1/1` Firestore pure function lowered, `0` compiler residuals, `0` dynamic record fallbacks)

---

## 1. Before / After LOC & Lowering Telemetry Summary

| File / Category | Before (`66e14d4`) | After (M2A) | Delta / Notes |
|---|---:|---:|---|
| `games/battleship/src/logic.ts` | 185 L | 351 L | `+166 L` (thin typed policy wrapper + scalar/plain boundary projections + `4096`/`256`/`MAX_SAFE_INTEGER` guards + 7-line `randomFleet` host adapter; all 26 named exports & literal types preserved verbatim) |
| `games/battleship/battleship.rules` | 171 L | 58 L | **`-113 L` (`-66.1%`)** (thin wrapper; all 9 exported functions & arities preserved; removed unused `lifecycle`, `turns`, `content` stdlib imports; kept only `results/resignedBy`) |
| `games/battleship/src/rules.test.ts` | 283 L | 283 L | `0 L` (exact 1-line opt-in `process.env.ARCADE_FIRESTORE_RULES ??` fallback at L28) |
| `games/battleship/src/{index,net,scene}.ts`, `package.json` | 517 L | 517 L | Untouched (`0` changes) |
| `games/battleship/policy.config.mjs` | — | 234 L | 11 entries (`1` `boundedModule`, `1` `function`, `9` `policy`; `93` explicit Firestore leaf bindings) |
| `games/battleship/policies/*.policy` (11 files) | — | 487 L | `210 L` client `boundedModule` + `24 L` `function` + `253 L` across 9 transitions |
| `games/battleship/battleship-policy.generated.rules` | — | 115 L | Single `rules_version = '2+modules';` module exporting 10 functions (`bsFleetValid` + 9 `*Core`) |
| `games/battleship/src/policy-parity.test.ts` | — | 997 L | Golden-tape replay + adversarial boundary suite + 10 server `.judge()`/`bsFleetValid` checks + sandbox `cancel`/`rematchOf` + `lowering-report.json` & bundle isolation checks |
| `games/battleship/src/battleship-golden-tape.json` | — | 507,794 B | Recorded from unmodified `66e14d4` `src/logic.ts` (all 11 scenario groups; 16 full matches: 5 host wins, 11 guest wins, 795 shot transitions) |

### Per-Entry Compiler Telemetry (`games/battleship/out/lowering-report.json`)

- `schemaVersion: 1`, `game: "battleship"`, `sharedRuntimeImport: "@games/turn-net/policy-runtime"` (every single entry `11/11` reports `runtimeImport: "@games/turn-net/policy-runtime"`).
- **Totals:** `entries: 11` (`1` `boundedModule`, `1` `function`, `9` `policy`), `jsModules: 11`, `jsRawBytes: 57,376 B` (`15,152 B` gzip). Only `src/battleship-logic.generated.mjs` (`9,183 B` raw / `2,233 B` gzip) is imported from production `src/logic.ts`; the 10 server-only `.generated.mjs` modules (`48,193 B` raw / `12,919 B` gzip) are imported solely in `src/policy-parity.test.ts` so Vite tree-shakes them out of `app/dist`.
- **Static Record Shapes:** `shapeConstructors: 0`, `staticShapeAllocs: 0`, `fastRecordAllocs: 13` (all in `battleship-logic.generated.mjs`), **`dynamicRecordFallbacks: 0`**, `fallibleRecordWraps: 13` (`BattleshipMatch` has `11` keys `< MIN_SHAPE_KEYS = 20`, so Tier-2 fast records are optimal).
- **Firestore Lowering Totals:** `requirements.firestore = { total: 62, lowered: 62, residual: 0, incompleteDerive: 0 }`; `functionLowerings.firestore = { total: 1, lowered: 1, residual: 0 }`; `maxTargetUnits: 343`.

| # | Entry ID | Kind | Lines | Sig Chars (% cap) | JS Raw / Gzip | Firestore Lowered | Max Target Units | Params |
|---:|---|---|---:|---:|---:|---:|---:|---|
| 0 | `battleship-logic` | `boundedModule` | 210 | 4,796 (`3.66%`) | 9,183 B / 2,233 B | — (18 client exports) | — | — |
| 1 | `battleship-fleet-valid` | `function` | 24 | 1,000 (`6.10%`) | 2,506 B / 798 B | `1/1` (`bsFleetValid`) | `343` (`let=75, cond=268`) | `(st, d, cells)` |
| 2 | `battleship-create` | `policy` | 49 | 954 (`2.91%`) | 7,628 B / 1,552 B | `13/13` | `17` | `()` |
| 3 | `battleship-join` | `policy` | 26 | 517 (`1.58%`) | 4,716 B / 1,259 B | `7/7` | `8` | `()` |
| 4 | `battleship-cancel` | `policy` | 14 | 232 (`0.71%`) | 2,752 B / 980 B | `3/3` | `5` | `()` |
| 5 | `battleship-ready` | `policy` | 29 | 810 (`2.47%`) | 5,575 B / 1,452 B | `7/7` | `19` | `()` |
| 6 | `battleship-board-create` | `policy` | 30 | 672 (`2.05%`) | 5,573 B / 1,450 B | `8/8` | `12` | `(db, id, uid)` |
| 7 | `battleship-board-read` | `policy` | 12 | 221 (`0.67%`) | 2,443 B / 1,005 B | `2/2` | `13` | `(db, id, uid)` |
| 8 | `battleship-shot-create` | `policy` | 43 | 1,050 (`3.20%`) | 7,718 B / 1,751 B | `12/12` | `24` | `(db, id, shotId, prefix, cell, mBefore, defender)` |
| 9 | `battleship-shot` | `policy` | 37 | 1,081 (`3.30%`) | 6,571 B / 1,612 B | `8/8` | `24` | `()` |
| 10 | `battleship-shot-ref` | `policy` | 13 | 316 (`0.96%`) | 2,711 B / 1,060 B | `2/2` | `29` | `(db, id)` |

---

## 2. Exact `exists()` / `existsAfter()` / `get()` / `getAfter()` Placement Table

All `8` executable cross-document calls inside `games/battleship/battleship.rules` (`7` direct + `1` transitive in `content/ownerOnlyUntil`, reconciling baseline `get/exists=8`) plus `1` external call in `packages/turn-net/rematch.rules`:

| Baseline Line | Function | Call / Expression | Security Purpose | Placement | Exact Reason & Verbatim Compiler / Linter Evidence |
|---:|---|---|---|---|---|
| L103 | `battleshipReady` | `existsAfter(/databases/$(db)/documents/battleship/$(id)/boards/$(request.auth.uid))` | Requires caller's fleet doc written in batch (or already present) | **RESIDUAL** (thin wrapper, after `battleshipReadyCore()`) | `firestore.js:26` `projection()` rejects `existsAfter`: `Expected a data projection for input.exAfter`. Placed after `battleshipReadyCore()` so auth, status, seat membership, and field diff short-circuit before reading. |
| L109 | `battleshipBoardCreate` | `get(/databases/$(db)/documents/battleship/$(id)).data.{host,guest,status}` | Caller is seated (`host`/`guest`) and match is in `'placing'` | **LOWERED** (direct `get()` in `battleshipBoardCreateCore`) | `3` syntactic `get()` calls (`< 5` warn threshold, `1` cached runtime read); `auth_present` and `owner_matches_path` run first to avoid unnecessary reads on wrong-owner writes. |
| L120 | `battleshipBoardRead` | `ownerOnlyUntil(.../battleship/$(id), uid, ['won', 'resigned'])` (transitive `get`) | Fleet stays private to owner until match is `'won'` or `'resigned'` | **LOWERED** (direct `get()` in `battleshipBoardReadCore`) | `1` syntactic `get()`, with `request.auth.uid == uid` placed on the left of `\|\|` so owner reads short-circuit with `0` parent reads; allows removing unused `content` stdlib import. |
| L129 | `battleshipShotCreate` | `get(/databases/$(db)/documents/battleship/$(id)).data` | Reads pre-batch match state (`status`, `currentTurn`, `host`, `guest`, `moveCount`) and derives `defender` | **HYBRID** (cached `let before` in wrapper; 6 predicates **LOWERED** via `mBefore.*`) | Ternary path interpolation fails `projection()` (`Expected a data projection for input.tern`), and naive direct-`get()` substitution fails lint with `error GET_COUNT: "Rule #0 may invoke 11 get()/exists()/getAfter()/existsAfter() calls. Limit is 10."` and `error SEM-3: "Rule at /battleship/{id}/shots/{shotId} may perform 11 document access calls (get/exists/getAfter/existsAfter), which exceeds the 10-call budget"`. Passing cached `before` keeps syntactic rule total at `4` (`< 5`). |
| L130 | `battleshipShotCreate` | `getAfter(/databases/$(db)/documents/battleship/$(id)).data.{lastShot,moveCount}` | Enforces atomic match update naming `shotId` and `moveCount + 1` | **LOWERED** (direct `getAfter()` in `battleshipShotCreateCore`) | `2` syntactic `getAfter()` calls (`1` cached runtime read); runs after pure auth/id/turn/cell checks. |
| L133 | `battleshipShotCreate` | `get(/databases/$(db)/documents/battleship/$(id)/boards/$(defender)).data.cells` | Verifies truthful `hit` against hidden defender fleet | **LOWERED** (direct `get()` in `battleshipShotCreateCore`) | `1` syntactic `get()` using parameterized `$(defender)` identifier; runs after pure checks. |
| L153 | `battleshipShot` | `getAfter(/databases/$(db)/documents/battleship/$(id)/shots/$(request.resource.data.lastShot)).data.{by,hit}` | Binds match update to new shot's `by` and `hit` | **LOWERED** (direct `getAfter()` in `battleshipShotRefCore`) | `2` syntactic `getAfter()` calls. Naive reuse of `shot.hit` in `status`/`winner` triggers `warning GET_COUNT: "Rule #0 invokes 5 get()/exists()/getAfter()/existsAfter() calls. Limit is 10."`; rewriting `hits == 17` to equivalent `afterHits == 17` (enforced equal by `hits_updated`) lowers total rule accesses to `3` (`< 5`). |
| L158 | `battleshipShot` | `!exists(/databases/$(db)/documents/battleship/$(id)/shots/$(request.resource.data.lastShot))` | Prevents re-scoring an already-existing shot doc | **RESIDUAL** (thin wrapper, between `battleshipShotCore()` and `battleshipShotRefCore()`) | `firestore.js:26` `projection()` rejects `exists`: `Expected a data projection for input.ex`. Runs after pure checks and short-circuits duplicate/replayed shots before `getAfter()`. |
| Ext (`app:83`) | `newMatchOrRematch` | `validRematch(.../$(game)/$(after.rematchOf))` (`1` `get()`) | Validates optional `rematchOf` finished match | **KEPT** (`packages/turn-net/rematch.rules`) | Untouched in Lane 2A; owned by Wave 3 read-only lowering probe per R4. |

*(Lowered live cross-document expressions across `battleship-policy.generated.rules`: **9** total — `3` `get()` in `battleshipBoardCreateCore`, `1` `get()` in `battleshipBoardReadCore`, `1` `get()` + `2` `getAfter()` in `battleshipShotCreateCore`, and `2` `getAfter()` in `battleshipShotRefCore`.)*

---

## 3. Pre vs. Post Static `EXPRESSION_BUDGET` & `GET_COUNT`

Measured directly via `lintFirestoreRules` + `estimateExpressionCosts` + `countDocumentAccessCalls` + `compileLimitViolations` (`pyric/rules/internal`) comparing baseline `app/firestore.rules` (`66e14d4`) against resolved isolated `/tmp/arcade-lane-2a.rules` (`128 L`, `21,668 B`, `0` errors, `0` warnings, `2` info `EXPRESSION_LIBRARY_CALLS`, `compileLimits: 0`, `maxLetBindings: 10` in `bsFleetValid`, `maxCallDepth: 3`):

| Match Block / Rule | Pre `grantCost` | Post `grantCost` | Delta | Pre `gets` | Post `gets` | Headroom vs `1000` |
|---|---:|---:|---:|---:|---:|---:|
| `/battleship/{matchId}` `read` | 4 | 4 | `0` | 0 | 0 | 996 |
| `/battleship/{matchId}` `create` (`battleshipCreate && newMatchOrRematch`) | 202 | **203** | `+1` | 1 | 1 | 797 |
| `/battleship/{matchId}` `delete` (`battleshipCancel`) | 21 | **22** | `+1` | 0 | 0 | 978 |
| `/battleship/{matchId}` `update` #0 (`battleshipJoin`) | 76 | **75** | `-1` | 0 | 0 | 925 |
| `/battleship/{matchId}` `update` #1 (`battleshipReady`) | 144 | **154** | `+10` | 1 | 1 | 846 |
| `/battleship/{matchId}` `update` #2 (`battleshipShot`) | 219 | **269** | `+50` | 2 | 3 | 731 |
| `/battleship/{matchId}` `update` #3 (`battleshipResign`) | 252 | **262** | `+10` | 0 | 0 | 738 |
| `/boards/{uid}` `get` (`battleshipBoardRead`) | 34 | **34** | `0` | 1 | 1 | 966 |
| `/boards/{uid}` `create` (`battleshipBoardCreate`) | **483** | **469** | **`-14`** | 1 | 3 | **531** |
| `/shots/{shotId}` `read` | 4 | 4 | `0` | 0 | 0 | 996 |
| `/shots/{shotId}` `create` (`battleshipShotCreate`) | 159 | **184** | `+25` | 3 | **4** | 816 |

| Match Block `denyCost` (Method) | Pre | Post | Delta | Headroom vs `1000` |
|---|---:|---:|---:|---:|
| `/battleship/{matchId}` `get` / `list` | 4 / 4 | 4 / 4 | `0` | 996 |
| `/battleship/{matchId}` `create` | 188 | 189 | `+1` | 811 |
| `/battleship/{matchId}` `update` | 412 | **471** | `+59` | **529** |
| `/battleship/{matchId}` `delete` | 21 | 22 | `+1` | 978 |
| `/boards/{uid}` `get` | 34 | 34 | `0` | 966 |
| `/boards/{uid}` `create` | **483** | **469** | **`-14`** | **531** |
| `/shots/{shotId}` `get` / `list` | 4 / 4 | 4 / 4 | `0` | 996 |
| `/shots/{shotId}` `create` | 159 | 184 | `+25` | 816 |

- `bun tools/lint-rules.ts /tmp/arcade-lane-2a.rules` exited `0` (`EXPRESSION_BUDGET: 0 rules warned, largest estimate ~0 of 1000`, `app/storage.rules: parses`).
- Neither peak expression budget (`469` grant / `471` deny vs repo-wide baseline `826`) nor peak syntactic `getCallCount` (`4` vs repo-wide baseline `4`) increases!

---

## 4. `provePolicy()` Differential Verification Summary (All 11 Entries)

Executed with `seed: 1337, includeAdversarial: true` (`expressionLimit: 1_000_000` on `battleship-logic`, `32768` on the 10 server entries; `cases: 64` for module/transitions, `cases: 32` for `bsFleetValid`):

- **`battleship-logic` (`module`):** `ok: true`, scenarios `18/18`, fuzz `64` cases, **`0` divergences**, `unfuzzedExports: []` (all 18 exports covered).
- **`battleship-fleet-valid` (`function`):** `ok: true`, scenarios `2/2`, fuzz `32` cases, **`0` divergences**.
- **5 zero-arg transitions (full bindings, `verifySplit: true`):**
  - `battleship-create`: `ok: true`, `2/2` scenarios, `0` fuzz div, split `ok: true` (`13` db / `0` res, `checked=4, passed=4, skipped=62, allow=2, deny=2, div=0`).
  - `battleship-join`: `ok: true`, `1/1` scenario, `0` fuzz div, split `ok: true` (`7` db / `0` res, `checked=1, passed=1, skipped=64, allow=1, deny=0, div=0`).
  - `battleship-cancel`: `ok: true`, `1/1` scenario, `0` fuzz div, split `ok: true` (`3` db / `0` res, `checked=3, passed=3, skipped=62, allow=1, deny=2, div=0`).
  - `battleship-ready`: `ok: true`, `2/2` scenarios, `0` fuzz div, split `ok: true` (`7` db / `0` res, `checked=3, passed=3, skipped=63, allow=2, deny=1, div=0`).
  - `battleship-shot`: `ok: true`, `1/1` scenario, `0` fuzz div, split `ok: true` (`8` db / `0` res, `checked=4, passed=4, skipped=61, allow=1, deny=3, div=0`).
- **4 cross-doc transitions (full bindings vs supported `SUPPORTED_FS_BINDING` subset, `verifySplit: true`):**
  - `battleship-board-create`: full `1/1`, `0` fuzz div, split `ok: false` (`8/0`, `checked=0, skipped=65, div=0`); subset (`6/10`) **`ok: true`** (`5` db / `3` res, `checked=1, passed=1, skipped=64, div=0`).
  - `battleship-board-read`: full `2/2`, `0` fuzz div, split `ok: false` (`2/0`, `checked=0, skipped=66, div=0`); subset (`2/4`) **`ok: true`** (`1` db / `1` res, `checked=4, passed=4, skipped=62, div=0`).
  - `battleship-shot-create`: full `1/1`, `0` fuzz div, split `ok: false` (`12/0`, `checked=0, skipped=65, div=0`); subset (`6/17`) **`ok: true`** (`3` db / `9` res, `checked=4, passed=4, skipped=61, div=0`).
  - `battleship-shot-ref`: full `1/1`, `0` fuzz div, split `ok: false` (`2/0`, `checked=0, skipped=65, div=0`); subset (`6/8`) **`ok: true`** (`0` db / `2` res, `checked=65, passed=65, skipped=0, allow=1, deny=44, recoverableError=20, div=0`).

---

## 5. Deduplicated Unified Gap Log (`L2A-01` .. `L2A-19`)

*(Severities strictly restricted to `{Hard Blocker, Lowering Residual, Budget/Perf, Ergonomics}`. Merges client-logic and Firestore-rules gaps without duplication; cross-referenced against `/usr/local/google/home/deast/repos/davideast/satisfy-wt/elevator-brawl-policy-rewrite/GAP-LOG-ELEVATOR-BRAWL.md` (`0096bef`) and prior Arcade lanes.)*

| ID | Severity | Prio | Area | Gap & Concrete Evidence | Workaround / Resolution | Cross-Ref |
|---|---|:-:|---|---|---|---|
| `L2A-01` | `Lowering Residual` | P1 | Rules / Cross-doc | `exists()` (`battleship.rules:158`) and `existsAfter()` (`L103`) are rejected by `projection()` (`firestore.js:26`: `Expected a data projection for input.ex` / `Expected a data projection for input.exAfter`). | Retained `!exists(...)` between `battleshipShotCore()` and `battleshipShotRefCore(db, id)`, and `existsAfter(...)` after `battleshipReadyCore()`, in thin `battleship.rules`. | New FS gap (cf. `lane-0` §3; W3 `rematch.rules` probe) |
| `L2A-02` | `Lowering Residual` | P1 | Rules / Cross-doc | Dynamic ternary path interpolation (`$(seat == 'host' ? before.guest : before.host)` for `defender`, `battleship.rules:132-133`) is rejected by `projection()` (`Expected a data projection for input.tern`), and `.get()` inside a binding string is rejected (`Expected a data projection for input.x`; `.get()` inside a `.policy` expression does lower). | Computed `let defender = before.currentTurn == 'host' ? before.guest : before.host` in thin `battleship.rules` and passed `defender` as a formal param to `battleshipShotCreateCore`. | `LG-EB-04` |
| `L2A-03` | `Budget/Perf` | P1 | Rules / `GET_COUNT` | Eager binding substitution with zero `let` CSE inflates static syntactic `countDocumentAccessCalls` (`linter.js:190-216`): naive direct-`get` `battleshipShotCreate` hits `11 > 10` (`error GET_COUNT` + `error SEM-3`, failing `lint-rules.ts` exit `1`), and naive direct-`getAfter` `battleshipShot` hits `5 >= 5` (`warning GET_COUNT`), even though Firestore caches same-path reads at runtime. | Cached `let before = get(...).data` once in `battleshipShotCreate` wrapper (`gets = 4`) and rewrote `hits == 17` to equivalent `afterHits == 17` in `battleshipShotCore` paired with `hits_updated` in `battleshipShotRefCore` (`gets = 3`). | `PO-EB-02`, `L1E-10`, `L1C-01`, `L1B-04` |
| `L2A-04` | `Lowering Residual` | P1 | Rules / `transition` & `function` | `sliceAccess` (`shotId[0:1]`, `shotId[1:3]`, `battleship.rules:127-128`) and `int()` type conversion (`int(shotId[1:3])`, `L128`) are rejected in both `transition` and `function` kinds (`check.ts:314,373`). | Passed `shotId[0:1]` and `int(shotId[1:3])` as `prefix`/`cell` params from thin `battleship.rules` into `battleshipShotCreateCore`. | `L1B-01`, `L1C-04`, `L1C-05`, `L1E-01` |
| `L2A-05` | `Lowering Residual` | P1 | Rules / `function` & `transition` | `compileFunction` allows only 3 value methods (`.size()`, `.toSet()`, `.removeAll(1)`), rejecting `.concat()` (`bsValidFleet`, `battleship.rules:55-57`), and `transition` bans `bracketAccess` (`before[seat+'Ready']`, `before[seat]`, `st[0..4]`). | Replaced 5 chained `.concat()` helpers with a single direct 17-element list literal in `bsFleetValid` (saving `-14` expressions: `483 → 469`), and rewrote 2-seat dynamic map indexing with static `'host'`/`'guest'` ternaries. | `EF-EB-06`, `lane-0` #5, `L1C-06`, `L1C-07`, `L1E-07` |
| `L2A-06` | `Lowering Residual` | P1 | Proofs / Rules | `provePolicy()` `SUPPORTED_FS_BINDING` (`target-evaluators.js:9`) rejects `get(...)`, `getAfter(...)`, `request.time` (`battleship.rules:76`), and bare parameter identifiers (`db`, `id`, `uid`, `shotId`, `prefix`, `cell`, `mBefore.*`, `defender`), marking all 4 cross-doc transitions `split.ok: false, checked: 0, skippedUnsupported: 65..66` on full bindings. | Verified all 4 cross-doc transitions `ok: true, 0 div` on supported subset bindings alongside full-binding `compilePolicy` + live sandbox verification; kept `createdAt == request.time` in thin wrapper. | `LG-EB-03` (`GAP-4C-01`), `L1B-03`, `L1C-08`, `L1E-09` |
| `L2A-07` | `Lowering Residual` | P1 | Compiler API | `emitFirestoreModule()`/`firestoreModule()` is not re-exported from `dist/policy/index.js` and rejects parameterized identifiers (`db`, `id`, `uid`, `shotId`, `mBefore`, `defender`) in its zero-arg helper scope check (`firestore.js:169-172`). | Handled cleanly via `scripts/compile-arcade-policies.mjs` `params` option + parenthesized `.firestore(bindings, 'mixed')` predicate assembly. | `lane-0` #1–#3, `L1E-04` |
| `L2A-08` | `Budget/Perf` | P1 | Tooling / Lint | `tools/lint-rules.ts:16` stale regex `/~(\d+) expression nodes/` mismatches `linter.js:131` `~<N> expressions`, silently printing `largest estimate ~0 of 1000`. | Bypassed via direct `lintFirestoreRules` + `estimateExpressionCosts` + `countDocumentAccessCalls` script against `/tmp/arcade-lane-2a.rules` (`maxGrant = 469`, `maxDeny = 471`, `maxGets = 4`). | `L1B-05` |
| `L2A-09` | `Budget/Perf` | P2 | Client / Shared runtime | Hard-coded `4096` string/list limits (including `fAdd` output at `arcade-shared-runtime.generated.mjs:1692`: `'battleship/' + id` throws at `4086`, board path at `id + ownerUid > 4077`, shot path at `id > 4060` with 18-char `MIN_SAFE_INTEGER` `shotId`) and `range(n) <= 256` (`L1559`, hit by `shipCells(257, ...)`). | Added exact boundary guards (`<= 4085` / `<= 4077` / `<= 4060` / `<= 4096`), capped `shipAt` slice to `17` and `canPlace` head projection to `5`, O(1) `length !== 5` in `validFleet`, with JS fallback beyond runtime caps. | `EF-EB-08`, `L1E-12`, `L1E-13` |
| `L2A-10` | `Budget/Perf` | P3 | Client / Record shapes | Largest map literal (`BattleshipMatch`, `11` keys) is below `MIN_SHAPE_KEYS = 20` (`emit-shapes.js:6`), so `battleship-logic.generated.mjs` emits `shapeConstructors: 0`, `staticShapeAllocs: 0`, Tier-2 `fastRecordAllocs: 13`, and `dynamicRecordFallbacks: 0` (expected/optimal, not a regression). | Asserted `dynamicRecordFallbacks === 0` across all 11 entries in `policy-parity.test.ts`; document expected `0` `_S<n>` in Wave 4A. | `lane-0` #11, `L1E-20` |
| `L2A-11` | `Ergonomics` | P1 | Client / Host PRNG seam | Higher-order callback `random: () => number` and unbounded rejection `while` loop in `randomFleet` (`logic.ts:99-106`) cannot enter `.policy` (`data()` rejects functions at `arcade-shared-runtime.generated.mjs:1098`; no `while` in `ir.ts:224-238`; callers share stateful `mulberry32` and left-to-right `(random() * SIZE) * SIZE` float64 associativity). | Kept 7-line `randomFleet(random)` host adapter in `src/logic.ts` calling policy-backed `canPlace`; sole `Math.random` call stays in `src/scene.ts:275`. | `GAP-LOG-ELEVATOR-BRAWL.md:124` (`HB-04`) |
| `L2A-12` | `Ergonomics` | P1 | Client / `data()` codec | Strict `data()` codec (`arcade-shared-runtime.generated.mjs:15,1098,1134-1221`) rejects live Firestore `snap.data()` docs passed by `net.ts:62,72,77,104` (`createdAt` `Timestamp`/`Date`/`FieldValue`), explicit `undefined` values, forbidden own keys (`__proto__`/`constructor`/`prototype`), symbols, getters, and sparse arrays (`L1164`). | Projected minimal scalar/plain values in thin `src/logic.ts` (never passing raw `BattleshipMatch`, `BoardDoc`, or `Placement`), kept `{ ...m, ...patch }` in `afterShot`, and built dense `<= 17` array in `shipAt`. | `EF-EB-07`, `EF-EB-09`, `lane-0` #9, `L1E-16` |
| `L2A-13` | `Ergonomics` | P1 | Cross-file / `function` | No cross-file `.policy` `import`/`export` or top-level `const` (`FLEET = [5,4,3,3,2]`, `FLEET_CELLS = 17`, `SIZE = 10` repeated across 4 `.policy` files); `compileFunction` permits 1 function/file only; `before.*` rejects cached parameter bindings (`before.status requires before, bound to context`). | Defined zero-arg constant fns in `battleship-logic.policy`, inlined ship lengths into `bsFleetValid`, and bound cached `mBefore.*` parameters under `input.*`. | `EF-EB-01`, `lane-0` #4, `L1B-07`, `L1C-10` |
| `L2A-14` | `Ergonomics` | P2 | Rules / Bindings | Firestore `.firestore()` has no prefix-binding fallback (`firestore.js:75`), requiring **93 explicit dotted leaf bindings** across 9 transitions (`14+9+4+12+10+4+17+15+8`), plus parent-before-child key ordering for `provePolicy()`; unguided fuzz skips `61–64` of `65–66` cases on parent+child bindings without explicit scenarios. | Declared all 93 exact leaf bindings with parent keys (`before`, `after`) first; supplied explicit positive scenarios to `provePolicy()`. | `LG-EB-01`, `lane-0` #6, `L1B-14`, `L1C-14`, `L1E-08` |
| `L2A-15` | `Ergonomics` | P2 | Client / Signed zero | `-0` is ingested as float (`_num`, `arcade-shared-runtime.generated.mjs:1094`): `-0 is int` is `false` (vs `Number.isInteger(-0) === true`), `string(-0)` yields `'-0.0'` (`L225`, vs `'0'`), and `listEq` mode `2` (`L248`) rejects `0n == -0.0` in `in`/`locate()`. | Added `isIntLike(n)`, `cell == 0 ? 0 : cell` in `shotId`, and mode-0 `==` scans in `canPlaceInBounds` and `shipAt`. | `SV-EB-03`, `L1E-17` |
| `L2A-16` | `Ergonomics` | P2 | Client / Numbers & strings | `exportVal()` (`L1247`) leaks raw `bigint` when integer arithmetic crosses `±MAX_SAFE_INTEGER` (`moveCount + 1`, `start + k * step`), and `formatFloat()` (`L227-234`) uses uppercase `'E'` exponential notation outside `[1e-3, 1e7)` (diverging from JS `String(cell)` on `1e-7` and `9007199254740992`). | Guarded with `isSafeAdd`, `isSafeInc`, and `Number.isSafeInteger(cell)` in `src/logic.ts` (zero `bigint` leaks verified across `shipCells`, `boardDoc`, `afterShot`, `shotOps`). | `SV-EB-01`, `lane-0` #10 |
| `L2A-17` | `Ergonomics` | P2 | Client / `slice()` | `slice()` (`arcade-shared-runtime.generated.mjs:1032-1043`) throws `RuleError('Index out of bound error')` on empty slice `xs[0:0]` (`validFleet`) and on `end > xs.length` (short `board.cells` in `shipAt`), unlike JS `Array.prototype.slice`. | Added `prefixPlacements` (`count <= 0 ? [] : placements[0:count]`) and bounds-checked `sliceHas` via `bounded.any(range(count), ...)`. | `L1E-15` |
| `L2A-18` | `Ergonomics` | P2 | Client / Map & stdlib | No computed/dynamic map keys (`[`${seat}Ready`]`, `[`${seat}Hits`]`), no record spread (`{ ...m, ... }`), no `padStart` string method (`shotId`), and no `SameValueZero` list membership (`NaN` vs `NaN` in `shipAt`). | Static `seat == 'host'` record ternary branches in `readyOps`/`shotUpdate`, `{ ...m, ...patch }` in `src/logic.ts`, inline 2-char `'0'` pad in `shotId`, and `sameValueZeroNum` via `math.isNaN`. | `EF-EB-02`, `EF-EB-04`, `EF-EB-07` |
| `L2A-19` | `Ergonomics` | P2 | Authoring / Grammar / Stdlib | Carry-over friction: `use extension methods;` required in `transition` yet rejected in `boundedModule`, `size` builtin collision (exported `boardSize()`), unparenthesized 1-arg arrows with expression-only body, literal-digit `bounded.*` caps, no trailing commas, no `if/else` early return, untyped `unknown` `.d.mts` stubs requiring TS casts, plus non-overlapping stdlib retention (`results/resignedBy` in `battleshipResign()`). | Exported `boardSize()`, applied strict syntax hygiene, cast returns in thin `src/logic.ts`, and retained `results/resignedBy` (removing unused `lifecycle`/`turns`/`content`). | `EF-EB-01`, `EF-EB-03`, `EF-EB-05`, `EF-EB-09`, `lane-0` #8, `L1E-19` |

---

## 6. Design Parity & Intentional Strictness Notes

1. **Pre-existing client-vs-rules `dir` asymmetry (preserved verbatim):** In unmodified `66e14d4`, client `src/logic.ts:68,74` evaluates `dir === 'h' ? ... : ...` (treating any non-`'h'` string such as `'d'` or `'x'` as vertical) and `boardDoc` preserves raw `p.dir`, whereas `battleship.rules:41` strictly enforces `dir in ['h', 'v']`. Both behaviors are preserved unchanged: `battleship-logic.policy` matches `66e14d4` client logic (`inBounds(5, { start: 0, dir: 'd' }) === true`), and `bsFleetValid` enforces `d[i] in ['h', 'v']` (`false` for `'d'`/`'x'`).
2. **Intentional `is list` strictness in `battleshipBoardCreateCore`:** Adding `is list` on `after.starts`, `after.dirs`, and `after.cells` blocks pathological 5-character string spoofs like `dirs: 'hhhhh'` (baseline checked only `dirs.size() == 5` and `d[i] in ['h', 'v']`) while accepting every valid `BoardDoc` array (`grantCost = 469`, still `-14` below baseline `483`).
3. **Explicit turn branch in `battleshipShotCreateCore`:** `shooter_on_turn` writes `(mBefore.currentTurn == 'host' && request.auth.uid == mBefore.host) || (mBefore.currentTurn == 'guest' && request.auth.uid == mBefore.guest)` in place of `request.auth.uid == before[seat]`; strictly identical on all reachable docs (`currentTurn` is always `'host'` or `'guest'`).
4. **Cancellation & `rematchOf` test coverage:** Existing `games/battleship/src/rules.test.ts` never exercises `battleshipCancel()` (`allow delete:`) or optional `'rematchOf'` in `battleshipCreate()`. Both are verified in `games/battleship/src/policy-parity.test.ts` via `.judge()` AND live Pyric sandbox commits/denials (passing both against `/tmp/arcade-lane-2a.rules` and default `app/firestore.rules`).

---

## 7. Wave 4B `tools/removal-probe.ts` Target Notes (`52 / 62` Unique Clauses)

Programmatic uniqueness check over all `62` parenthesized transition clauses in `games/battleship/battleship-policy.generated.rules`: **`52` are strictly unique (`count === 1`)**; only `2` clauses repeat: `(request.auth != null)` (`×8`) and `(resource.data.status == 'waiting')` (`×2`).

All **top 5** recommended targets below were verified strictly unique (`count === 1`) AND empirically verified **`CAUGHT`** (resolving cleanly when replaced with `'true'` against an isolated `/tmp` copy without touching `app/firestore.rules` or invoking `tools/removal-probe.ts`):

| # | Function / Requirement | Kind | Exact Unique Snippet (replace with `'true'`) | Empirically Verified First Cheat Caught (`rules.test.ts`) |
|---:|---|---|---|---|
| 1 | `battleshipShotCreateCore.hit_matches_fleet` | live cross-doc `get()` | `(request.resource.data.hit == (cell in get(/databases/$(db)/documents/battleship/$(id)/boards/$(defender)).data.cells))` | `game 1: allowed: report a hit as a miss, or a miss as a hit` (`L191`) |
| 2 | `battleshipShotCreateCore.match_after_last_shot` | live cross-doc `getAfter()` | `(getAfter(/databases/$(db)/documents/battleship/$(id)).data.lastShot == shotId)` | `game 1: allowed: fire two shots in one turn` (`L218`) |
| 3 | `battleshipShotRefCore.hits_updated` | live cross-doc `getAfter()` | `((resource.data.currentTurn == 'host' ? request.resource.data.hostHits : request.resource.data.guestHits) == (resource.data.currentTurn == 'host' ? resource.data.hostHits : resource.data.guestHits) + (getAfter(/databases/$(db)/documents/battleship/$(id)/shots/$(request.resource.data.lastShot)).data.hit ? 1 : 0))` | `game 1: allowed: score a hit on a miss` (`L204`) |
| 4 | `battleshipBoardCreateCore.caller_in_match` | live cross-doc `get()` | `(uid == get(/databases/$(db)/documents/battleship/$(id)).data.host \|\| uid == get(/databases/$(db)/documents/battleship/$(id)).data.guest)` | `game 1: allowed: a stranger writes a fleet` (`L129`) |
| 5 | `battleshipBoardCreateCore.cells_distinct` | anti-overlap | `(request.resource.data.cells is list && request.resource.data.cells.toSet().size() == 17)` | `game 1: allowed: two ships on the same cells` (`L139`) |

- **Additional strong unique targets:** `battleshipBoardReadCore.owner_or_match_ended` (`L168, L246`), `battleshipBoardCreateCore.match_is_placing` (`L112`), `battleshipShotCreateCore.{shot_id_length,prefix_matches_seat,cell_in_bounds}` (`L241, L197, L230`), `battleshipShotCore.{turn_flipped,status_matches_hits,winner_matches_hits}` (`L203, L207, L208`), `battleshipReadyCore.{seat_was_not_ready,seat_now_ready,next_status_matches_other}` (`L166, L171, L162`), `battleshipCreateCore.host_hits_zero` (`L96`), `battleshipJoinCore.caller_not_host` (`L110`), and inside `bsFleetValid`: `s0 is int && ` (`L151`), `s0 >= 0 && ` (`L149`), `s0 <= 99 && ` (`L150`).
- **Exclude as sole removal-probe targets (non-unique, pre-gated, batch-masked, or untested by `rules.test.ts`):** `(request.auth != null)` (`×8`, null-deref masked), `(resource.data.status == 'waiting')` (`×2`, pre-gated in `app/firestore.modules.rules:85`), `battleshipJoinCore.{status_placing,guest_empty}` (pre-gated `L85` / match already `'placing'` at `L118`), `battleshipReadyCore.{status_placing,caller_is_player}` (pre-gated `L86` / masked by `battleshipBoardCreateCore.caller_in_match` in batch at `L132`), `battleshipShotCore.status_playing` (pre-gated `L87`), `battleshipShotCore.move_incremented` & `battleshipShotCreateCore.match_after_move_count` (mutually redundant in batch at `L210`), `battleshipShotRefCore.shot_by_caller` (redundant with `battleshipShotCreateCore.shot_by_caller`), and `battleshipCancelCore.*` (exercised by `policy-parity.test.ts`, not `rules.test.ts`).
