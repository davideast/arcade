# Wave 1C Gap & Telemetry Notes (`lane-1c` — `games/reversi/`)

**Milestone:** M1C / Wave 1C — `games/reversi/` Policy Rewrite  
**Base Commit:** `66e14d4` (`66e14d4f4b0aeab22c05db8d748704dde053d2e5`)  
**Offline Compiler:** `/usr/local/google/home/deast/repos/davideast/pyric-wt/goal-p2-policy-perf/packages/rules/dist/policy/index.js` (`HEAD` `68e4f6aa1`, tree `4b2c1cbaa79b2b762537c8bfe703e12de3fb622f` == `a36866ef2`)  
**Vendored Rules Package:** `vendor/pyric/pyric-local-7.tgz` (`eb748488`) + `pyric-cli-local-7.tgz`  
**Runtime:** Bun `1.3.14` (`0d9b296a`)

---

## 1. Before / After LOC, Lowering Coverage & Shape Telemetry

### 1.1 File Inventory & LOC (`wc -lc`)

| Artifact | Before (L / B) | After (L / B) | Delta | Role |
|---|---:|---:|---:|---|
| `games/reversi/src/reversi.ts` | `122` / `4,568` | `125` / `4,536` | `+3` / `-32` | Thin typed wrapper over `./reversi-logic.generated.mjs` (all 21 exports preserved) |
| `games/reversi/src/logic.ts` | `174` / `6,568` | `223` / `7,532` | `+49` / `+964` | Thin typed wrapper + plain-field boundary isolation (`createdAt`/`undefined`) |
| `games/reversi/reversi.rules` | `170` / `14,196` | `122` / `11,077` | `-48` / `-3,119` | Thin rules wrapper keeping `reversiRays()` verbatim & 10 `let`s (all 6 exports preserved) |
| `games/reversi/src/rules.test.ts` | `690` / `36,790` | `690` / `36,828` | `0` / `+38` | Single-line `ARCADE_FIRESTORE_RULES` fallback at `L73` only |
| `games/reversi/policy.config.mjs` | — | `115` / `4,068` | new | Declarative 7-entry per-game manifest (`game: 'reversi'`) |
| `games/reversi/policies/reversi-logic.policy` | — | `301` / `11,848` | new | Combined `boundedModule` (`11,032 / 131,072` sig chars = `8.42%`) |
| `games/reversi/policies/reversi-create.policy` | — | `63` / `2,189` | new | `transition reversiCreateState` (`1,816 / 32,768` sig chars = `5.54%`) |
| `games/reversi/policies/reversi-move.policy` | — | `33` / `1,088` | new | `transition reversiMoveCore` (`906 / 32,768` sig chars = `2.76%`) |
| `games/reversi/policies/reversi-pass.policy` | — | `34` / `1,085` | new | `transition reversiPassCore` (`845 / 32,768` sig chars = `2.58%`) |
| `games/reversi/policies/reversi-placement-check.policy` | — | `5` / `287` | new | Pure `function reversiPlacementCheck` (`132 / 16,384` = `0.81%`) |
| `games/reversi/policies/reversi-flips-and-counts.policy` | — | `9` / `416` | new | Pure `function reversiFlipsAndCounts` (`256 / 16,384` = `1.56%`) |
| `games/reversi/policies/reversi-result.policy` | — | `9` / `337` | new | Pure `function reversiResult` (`225 / 16,384` = `1.37%`) |
| `games/reversi/reversi-policy.generated.rules` | — | `61` / `4,679` | new (gen) | Merged `2+modules` output (`3` functions + `3` transitions) |
| `games/reversi/src/*.generated.mjs` (7 files) | — | `881` / `41,709` | new (gen) | `41,709 B` raw / `10,240 B` gz9 (client bundle uses only `reversi-logic.generated.mjs`: `16,881 B` / `3,585 B` gz9) |
| `games/reversi/src/*.generated.d.mts` (7 files) | — | `207` / `7,362` | new (gen) | Sibling declaration files |
| `games/reversi/src/reversi-golden-tape.json` | — | `1` / `389,479` | new | Compact pre-rewrite golden tape (`15` games, `903` plies, full unit matrix) |
| `games/reversi/src/policy-parity.test.ts` | — | `922` / `37,961` | new | 3-suite parity & telemetry test file |

*(Unmodified files in `games/reversi/`: `package.json` `19 L`, `src/index.ts` `3 L`, `src/net.ts` `28 L`, `src/scene.ts` `261 L`, `src/logic.test.ts` `164 L`. Hand-authored `.policy` total = `454 L` / `17,250 B`.)*

### 1.2 Lowering Summary (`games/reversi/out/lowering-report.json`)

- **Shared Runtime:** All `7/7` `.generated.mjs` modules compile with `runtimeImport: "@games/turn-net/policy-runtime"`.
- **Firestore Transition Requirements:** **`31 / 31` lowered (`0` compiler residuals, `0` incomplete derives)** — `reversiCreateState` (`15/15`, `maxTargetUnits = 132`), `reversiMoveCore` (`8/8`, `maxTargetUnits = 24`), `reversiPassCore` (`8/8`, `maxTargetUnits = 24`).
- **Firestore Pure Functions:** **`3 / 3` lowered (`0` compiler residuals)** — `reversiPlacementCheck` (`targetUnits = 23`), `reversiFlipsAndCounts` (`targetUnits = 40`), `reversiResult` (`targetUnits = 39`, preserves `let c = d.counts;`).
- **Intentional Thin-Wrapper / Stdlib Retentions in `reversi.rules`:**
  - `reversiJoin`, `reversiCancel`, and `reversiResign` remain on Firebase stdlib (`validJoin`, `onlyFieldsChanged`, `canCancel`, `resignedBy`), matching the Wave 0 `tictactoe` canary.
  - `reversiCreate` keeps `validCreate()` and `request.resource.data.createdAt == request.time`.
  - `reversiMove` keeps verbatim `reversiRays()` (`5,615`-char literal pinned by `rules.test.ts:521-522`), `reversiRun(...)` (`line[0:n]`, `b.get`, `.hasAny`, `.hasAll`), the 10 `let` bindings (`split`, `int(at)`, `diff`/`unchangedKeys`/`intersection`), 8-direction `reversiRun` sum, and a single `a.diff(b).affectedKeys().size()` argument passed into `reversiFlipsAndCounts`. Unused `'turns'` and `'state'` stdlib imports were removed.
  - Note: `games/reversi/reversi.rules` contains **0** cross-document `get()`/`exists()` calls; the earlier `get=1` survey count was map method `b.get(end, '')` at baseline `L65`.
- **Record-Shape Telemetry (`_S<n>` / `dynamicRecordFallbacks`):**
  - Totals across 7 JS modules: `shapeConstructors: 0`, `staticShapeAllocs: 0`, `fastRecordAllocs: 17`, **`dynamicRecordFallbacks: 2`**, `fallibleRecordWraps: 11`.
  - Per-entry breakdown: `reversi-logic` (`14` fast, **`1` dynamic fallback** for `toMap`, `11` fallible wraps), `reversi-create` (`2` fast, **`1` dynamic fallback** for `initial_board`, `0` fallible wraps), `reversi-pass` (`1` fast, `0` dynamic), and `0` dynamic fallbacks on `reversi-move`, `reversi-placement-check`, `reversi-flips-and-counts`, and `reversi-result`.

---

## 2. Simulator Runtime Expression Sentinels & Static Budget

All rows below were measured apples-to-apples as `ALLOW` decisions via `firestoreRules(rules).simulate(...)` comparing unmodified baseline `app/firestore.rules` (`66e14d4`) against resolved single-game `/tmp/arcade-lane-1c.rules` (`118 L` / `25,269 B`), plus Explorer 2's naive zero-arg `V1` comparison:

| Case / Export | Baseline (`app/firestore.rules`) | Naive `V1` (all 15 non-ray reqs in `reversiMoveCore`) | Variant A (`/tmp/arcade-lane-1c.rules`) | Delta vs Baseline | Limit / Margin |
|---|---:|---:|---:|---:|---|
| Sentinel: `seed 8 write 54` (`rules.test.ts:549-550`) | `678` | `720` (`+42`, FAIL) | **`671`** (`6` + `665`) | **`-7`** | `<= 678` (**`7` margin**) |
| Sentinel: `seed 33 write 44` (`rules.test.ts:552-553`) | `678` | `720` (`+42`, FAIL) | **`671`** (`6` + `665`) | **`-7`** | `<= 678` (**`7` margin**) |
| Sentinel: `c3 in eight directions` (`rules.test.ts:555-558`) | `677` | `725` (`+48`, FAIL) | **`668`** (`6` + `662`) | **`-9`** | `<= 677` (**`9` margin**) |
| `reversiCreate` (incl. `newMatchOrRematch`) | `447` | — | **`329`** | **`-118`** | `ALLOW` |
| `reversiJoin` (stdlib) | `72` | — | `72` | `0` | `ALLOW` |
| `reversiCancel` (stdlib) | `20` | — | `20` | `0` | `ALLOW` |
| `reversiPass` (`host`) | `121` | — | **`116`** (`6` + `9` + `101`) | **`-5`** | `ALLOW` |
| `reversiPass` (`guest`) | `133` | — | **`128`** (`6` + `9` + `113`) | **`-5`** | `ALLOW` |
| `reversiResign` (`host`, after move / from start) | `111` / `108` | — | `111` / `108` | `0` | `ALLOW` |
| `reversiResign` (`guest`, after move) | `115` | — | `115` | `0` | `ALLOW` |

- **Static `tools/lint-rules.ts /tmp/arcade-lane-1c.rules`:** Exit `0` — `0` errors, `0` warnings, `4` `info EXPRESSION_LIBRARY_CALLS`, `EXPRESSION_BUDGET: 0 rules warned, largest estimate ~0 of 1000`, `app/storage.rules: parses`.
- **Compile-Limit Check (`compileLimitViolations` on resolved `/tmp/arcade-lane-1c.rules`):** `[]` (`0` violations across `LET_LIMIT`, `NESTING_DEPTH`, `CALL_DEPTH_LIMIT`, `INVALID_REGEX_PATTERN`; `reversiMove` retains exact `10` `let` bindings).

---

## 3. Deduplicated Gap Entries (`L1C-01` – `L1C-15`)

Severity counts: `0` `Hard Blocker`, `5` `Lowering Residual`, `3` `Budget/Perf`, `7` `Ergonomics`.

### `L1C-01` — Eager `let` substitution in `compilePolicy().firestore()` inflates runtime expression budget over zero-margin sentinels
- **Severity:** `Budget/Perf` | **Priority:** P1
- **Summary & Evidence:** Unmodified `reversiMove` sits at `678 / 678 / 677` active simulator expressions against `<= 678 / <= 678 / <= 677` (`rules.test.ts:545-566`, `0` margin). Lowering all 15 non-ray clauses into zero-arg `reversiMoveCore()` eagerly expands cached `let` variables (`r`, `b`, `a`, `at`, `me`, `d.counts`, `changed`) via `expand-ir.js` into repeated `request.resource.data.*` / `resource.data.*` traversals, inflating the three sentinels to `720 / 720 / 725` (`+42 / +42 / +48`). Per-clause delta measurements vs. 6-req header `V2` (`675 / 675 / 674`): `runs_size` `+4`, `runs_values` `+4`, `target_was_empty` (`before.board.get(at, '!')`) `+7`, `target_placed_by_mover` `+14`, `prev_board_saved` `+2`, inlined `result_matches_counts` `+4 / +4 / +10`.
- **Workaround / Resolution:** Variant A splits `let`-sensitive and bracket-access checks into 3 `compileFunction` helpers (`reversiPlacementCheck`, `reversiFlipsAndCounts`, `reversiResult` preserving `let c = d.counts;`) alongside zero-arg `reversiMoveCore()` (`8/8` reqs incl. `only_move_fields_changed`), consolidating `a.diff(b).affectedKeys().size()` from 3 calls to 1 while staying at `10` `let` bindings (`671 / 671 / 668`, `-7 / -7 / -9` margin).
- **Elevator Brawl Cross-Ref:** `PO-EB-02` (emitted rule expression bloat).
- **Proposed `@pyric/rules` PR:** Emit shared `let` CSE bindings (up to Firestore's 10-variable ceiling) inside lowered `FirestoreAssembler` transition functions instead of unconditionally substituting every `let` and repeated `request.resource.data.*` sub-path.

### `L1C-02` — Numeric-string map keys (`'11'..'88'`) disqualify `_S<n>` static record shapes and fast `new _M()` allocations *(merged client `toMap` + server `reversiCreateState`)*
- **Severity:** `Budget/Perf` | **Priority:** P1
- **Summary & Evidence:** Reversi's 64-key `BoardMap` (`'11'..'88'`) matches the exact `MAX_SHAPE_KEYS = 64` ceiling, yet every key matches `ARRAY_INDEX_KEY_RE = /^(?:0|[1-9]\d{0,9})$/` in `emit-analyze.ts:31,62-73`. `canEmitStaticRecord` returns `false`, dropping both `reversi-logic.policy` `toMap()` (`1` site, bundled into client) and `reversi-create.policy` `initial_board` (`1` site, rules-only JS) to slow `makeRecord([[k, v], ...])` (`_o([`) — verified in `games/reversi/out/lowering-report.json` as `shapeConstructors: 0, staticShapeAllocs: 0, dynamicRecordFallbacks: 2` (`1` `reversi-logic`, `1` `reversi-create`).
- **Workaround / Resolution:** Centralized board map construction in a single `toMap()` helper inside `reversi-logic.policy` (reused by `initialFields`, `moveUpdate`, and `verifyMove`) so client `dynamicRecordFallbacks` is strictly `1`, and kept `reversi-create.generated.mjs` out of browser imports.
- **Elevator Brawl Cross-Ref:** New Arcade finding (extends `PO-EB-01` static-shape coverage).
- **Proposed `@pyric/rules` PR:** Support pre-sorted canonical numeric-string key descriptors (or direct null-proto literal initialization `{ __proto__: null, '11': v0, ... }` respecting ECMA-262 array-index order) instead of falling all the way back to `makeRecord([[k, v], ...])` when all keys are static non-duplicate array-index strings.

### `L1C-03` — 256-node eager-inlining limit rejects two calls to a 64-entry map helper in one `require`
- **Severity:** `Budget/Perf` | **Priority:** P2
- **Summary & Evidence:** Combining `after.board == startBoard() && after.prevBoard == startBoard()` inside a single `require` exceeds `DEFAULT_EXPANSION_NODE_LIMIT = 256` (`expand-ir.js:5`) and fails lowering with `Expanded expression exceeds 256-node inlining budget`.
- **Workaround / Resolution:** Split into `require initial_board { return after.board == { ... }; }` (`targetUnits = 132`) and `require initial_prev_board { return after.prevBoard == after.board; }` (`targetUnits = 5`), which is strictly equivalent by transitivity of `==`, avoids duplicating the 64-entry map literal in resolved `.rules`, and cuts `reversiCreate` runtime cost `447 → 329` (`-118`).
- **Elevator Brawl Cross-Ref:** `EF-EB-06`.
- **Proposed `@pyric/rules` PR:** Preserve zero-arg pure helper calls as Firestore helper functions (or share `let` bindings) during lowering rather than duplicating large literal bodies past the 256-node expansion cap.

### `L1C-04` — `int()` type conversion unsupported in `transition` and `function` kinds
- **Severity:** `Lowering Residual` | **Priority:** P1
- **Summary & Evidence:** `reversi.rules:132` (`let i = 8 * (int(at) - 11);`) throws `functionCall is outside the experimental pure expression subset` in both `compilePolicy` and `compileFunction` (`check.ts:373` restricts `int()`/`float()`/`string()` conversions to `module` kind only), even though `int()` is a standard Firestore Rules global.
- **Workaround / Resolution:** Kept `let i = 8 * (int(at) - 11);` ray-table indexing inside thin `games/reversi/reversi.rules`.
- **Elevator Brawl Cross-Ref:** New Arcade finding (matches Wave 0 `lane-0.md` §3.12).
- **Proposed `@pyric/rules` PR:** Allow Firestore-native `int()`, `float()`, and `string()` conversions inside `function` and `transition` policies (with target-specific guards for Storage's `STORAGE_DIRECT_FUNCTIONS` and RTDB).

### `L1C-05` — List/string slice `[start:end]` unsupported in `transition` and `function` kinds
- **Severity:** `Lowering Residual` | **Priority:** P1
- **Summary & Evidence:** `reversi.rules:66` (`line[0:n]`) throws `sliceAccess is outside the experimental pure expression subset` in both `compilePolicy` and `compileFunction` (`check.ts:314` permits `sliceAccess` only in `module` policies), even though Firestore Rules natively supports `list[start:end]`.
- **Workaround / Resolution:** Kept `reversiRun(b, theirs, flipped, line, n, me)` in thin `games/reversi/reversi.rules`.
- **Elevator Brawl Cross-Ref:** New Arcade finding.
- **Proposed `@pyric/rules` PR:** Permit `sliceAccess` in `function` and `transition` IR and emit native `expr[start:end]` in Firestore lowering.

### `L1C-06` — `compileFunction()` restricts value methods to only 3 (`.size`, `.toSet`, `.removeAll`)
- **Severity:** `Lowering Residual` | **Priority:** P1
- **Summary & Evidence:** `check.ts:323-328` rejects all other Firestore value methods inside `kind: 'function'` with `methodCall is outside the experimental pure expression subset` — blocking `reversiRun` (`.get`, `.hasAny`, `.hasAll`), `reversiFlips` (`.diff`, `.affectedKeys`), `reversiFull` (`.keys`, `.values`, `.hasOnly`), and `reversiMove` (`.split`, `.diff`, `.unchangedKeys`, `.intersection`).
- **Workaround / Resolution:** Moved `.keys`/`.values`/`.hasOnly`/`.diff`/`.affectedKeys` checks into `transition` policies (`reversiCreateState`, `reversiMoveCore`, `reversiPassCore`), passed `a.diff(b).affectedKeys().size()` as scalar `changed` to `reversiFlipsAndCounts`, and kept `reversiRun`/`.split`/`.unchangedKeys`/`.intersection` in thin `reversi.rules`.
- **Elevator Brawl Cross-Ref:** New Arcade finding (matches Wave 0 `lane-0.md` §3.5).
- **Proposed `@pyric/rules` PR:** Support `use extension methods;` on `compileFunction()` and allow the full Firestore-lowerable method allowlist when emitting Firestore `2+modules` functions.

### `L1C-07` — `bracketAccess` banned in `transition` policies
- **Severity:** `Lowering Residual` | **Priority:** P1
- **Summary & Evidence:** Dynamic indexing (`b[at]`, `a[at]`, `counts[me]`, `counts[op]`, `full[op]`, `rays[i + k]`, `r[k]`, `line[n]`) throws `bracketAccess is outside the experimental pure expression subset` (`check.ts:309`) in `transition` policies. Unlike `tictactoe`, rewriting `b[at]`/`a[at]` to `.get(at, '!')` adds `+7` / `+14` simulator expressions and violates Reversi's zero-margin runtime sentinels (`682` / `689` vs. `<= 678`).
- **Workaround / Resolution:** Extracted `reversiPlacementCheck(b, a, at, me, r, prevBoard)` and `reversiFlipsAndCounts(changed, total, afterCounts, beforeCounts, me, op)` as `kind: 'function'` helpers preserving native `b[at]`, `a[at]`, `counts[me]`, and `counts[op]` with zero `.get` cost penalty; kept ray-indexing in `reversi.rules`.
- **Elevator Brawl Cross-Ref:** New Arcade finding (extends Wave 0 `lane-0.md` §3.5).
- **Proposed `@pyric/rules` PR:** Allow safe `bracketAccess` lowering in Firestore transitions (with null/bounds failure matching Firestore Rules deny-on-error semantics).

### `L1C-08` — `request.time` (and `get()` / parameterized bare-ident bindings) unsupported by `provePolicy()` split evaluator
- **Severity:** `Lowering Residual` | **Priority:** P1
- **Summary & Evidence:** Binding `'input.now': 'request.time'` (`after.createdAt == input.now`) lowers cleanly in `compilePolicy().firestore()` (`targetUnits = 5`), yet `provePolicy(..., { verifySplit: true })` marks every case `skippedUnsupported` (`ok: false, checked: 0`) because `SUPPORTED_FS_BINDING` (`target-evaluators.ts:19-23`) rejects `request.time`, cross-document `get(...)` (used externally by `packages/turn-net/rematch.rules`), and bare parameter identifiers (e.g., `'input.b': 'b'` in parameterized Variant E, `669/669/666`). *(Survey correction: `games/reversi/reversi.rules` itself has `0` cross-document `get()` calls; the prior `get=1` note counted `Map.get` `b.get(end, '')` at `L65`.)*
- **Workaround / Resolution:** Kept `request.resource.data.createdAt == request.time` in thin `reversi.rules` (and `newMatchOrRematch` in `rematch.rules`) and kept all 3 transition policies strictly zero-arg over `resource.data.*` / `request.resource.data.*` / `request.auth*` so every emitted transition stays 100% `provePolicy()`-compatible.
- **Elevator Brawl Cross-Ref:** `LG-EB-03`.
- **Proposed `@pyric/rules` PR:** Extend `SUPPORTED_FS_BINDING` in `target-evaluators.ts` to synthesize deterministic `request.time` timestamps, optional mock `get()` doc stores, and explicit context parameters during split proofs.

### `L1C-09` — No dynamic map construction, `mapSet`, or record spread (`{ ...m, k: v }`)
- **Severity:** `Ergonomics` | **Priority:** P1
- **Summary & Evidence:** `check.ts:260-279` requires static map literal keys in `module` policies and lacks a `mapSet(m, k, v)` / `fromEntries` helper or `{ ...m, k: v }` spread syntax. The 5-line `toMap` loop (`logic.ts:79-83`) had to expand into an explicit 64-entry map literal (`'11': board[56], ..., '88': board[7]`), and `fromMap` used an explicit 64-element list literal to avoid 64 `squareKey` calls.
- **Workaround / Resolution:** Hand-wrote one canonical 64-entry `toMap(board)` literal and one 64-entry `fromMap(boardMap)` list in `games/reversi/policies/reversi-logic.policy`.
- **Elevator Brawl Cross-Ref:** `EF-EB-02`.
- **Proposed `@pyric/rules` PR:** Add a bounded `bounded.toMap(entries, limit)` / `mapSet(map, key, val)` builtin (plus static `{ ...rec, k: v }` spread) for `module` policies.

### `L1C-10` — No cross-file `.policy` `import`/`export` or top-level `const` bindings
- **Severity:** `Ergonomics` | **Priority:** P1
- **Summary & Evidence:** `@pyric/rules` has no module import mechanism (`check.ts:188-206`) and no top-level `const` declarations. `logic.ts` transitively depended on 11/13 pure board functions in `reversi.ts`, forcing a single merged `reversi-logic.policy` (`301 L`), a zero-arg `directions()` function replacing `const DIRECTIONS`, and duplicating the 64-entry start board and result rules across `reversi-logic.policy`, `reversi-create.policy`, and `reversi-result.policy`.
- **Workaround / Resolution:** Merged `reversi.ts` and `logic.ts` into `games/reversi/policies/reversi-logic.policy` (zero helper duplication on client, `8.42%` of the `131,072` sig-char cap) and validated cross-file parity in `src/policy-parity.test.ts`.
- **Elevator Brawl Cross-Ref:** `EF-EB-01`.
- **Proposed `@pyric/rules` PR:** Support pure top-level `const` declarations and compile-time acyclic `import { fn } from './helper.policy';` resolution across `.policy` files.

### `L1C-11` — Grammar asymmetries (`use extension methods;` rejected in `boundedModule`, unparenthesized 1-arg arrows, literal limits, no `if/else`)
- **Severity:** `Ergonomics` | **Priority:** P2
- **Summary & Evidence:** `boundedModule` rejects `use extension methods;` (`Unknown extension`, `lane-0.md` §3.8) even though `transition` requires it for identical methods (`boardMap.get(key, '')`). Unary `bounded.*` arrows reject parentheses (`x => ...` only), `bounded.*` bounds require raw integer literals, and functions lack general `if/else` early-return blocks.
- **Workaround / Resolution:** Used `use extension bounded;` only, unparenthesized 1-arg arrows, parenthesized 2-arg `bounded.fold` arrows, a zero-allocation integer-accumulator `bounded.fold` in `reachByDelta`, and helper split `verifyPlacement` / `verifyPlacementAfter` to preserve short-circuit gating before `applyMoveRaw`.
- **Elevator Brawl Cross-Ref:** `EF-EB-03`, `EF-EB-05`.
- **Proposed `@pyric/rules` PR:** Accept (or ignore as redundant) `use extension methods;` in `module` policies, allow optional parens on 1-arg arrows `(x) => ...`, and allow `if (cond) return expr;` guards inside module functions.

### `L1C-12` — Numeric truncation, float `math.floor`, `int(NaN)`, throwing `int('x')`, and `-0` normalization
- **Severity:** `Ergonomics` | **Priority:** P1
- **Summary & Evidence:** Integer `/` truncates toward zero (`(-1n) / 8n == 0n`, breaking `rankOf(-1) === 9`), `math.floor` returns float (requiring `int(math.floor(...))` before `%` or indexing), `saturateInt(NaN)` returns `0n`, `int('x')` throws `RuleError('Type conversion error')`, and `int(math.floor(x)) % 8` collapses JS `-0` (both `fileOf(-0)` and `fileOf(-8)`) to `0n` → `+0`. Our JS-only parity test directly caught `Object.is(fileOf(-0), -0)` returning `false` before adding `Object.is(sq, -0)` alongside `sq < 0 && sq % 8 === 0` in the thin wrapper.
- **Workaround / Resolution:** Used `float(sq) / 8.0` in `rankOf`, `int(math.floor(...))` in `fileOf`/`reach`/`flipsIn`/`isLegal`/`applyMove`, `locate('12345678', ch)` in `squareOfName`/`squareOfKey`, and 1-line TS wrapper guards (`!Number.isInteger`, `!Number.isFinite`, `Object.is(sq, -0)`, and `NaN` guards on `squareOfName`/`squareOfKey`).
- **Elevator Brawl Cross-Ref:** `SV-EB-01`, `SV-EB-02`, `SV-EB-03`.
- **Proposed `@pyric/rules` PR:** Document integer-vs-float rules prominently, provide non-throwing `tryInt(str, fallback)` and `floorDiv(a, b)` helpers, and note `-0` collapse in `BigInt` interop docs.

### `L1C-13` — Hardened `data()` rejects explicit `undefined` & non-plain objects (`Date`/`Timestamp`/`FieldValue`); `.d.mts` emits `unknown`
- **Severity:** `Ergonomics` | **Priority:** P2
- **Summary & Evidence:** Live `ReversiDoc` records carry non-plain `createdAt` (`FieldValue.serverTimestamp()`, Firestore `Timestamp`, or `Date`) and 128-key `full`, and callers may pass partial `BoardMap` / `ReversiDoc` records containing explicit `undefined` properties — all rejected by runtime `data()` with `Error: Expected plain data` / `Error: Expected plain record data`. Meanwhile, emitted `.generated.d.mts` types every `module`/`function` param and return as `unknown`.
- **Workaround / Resolution:** Destructured plain parameters for `moveUpdate`, `passUpdate`, `moveOps`, `passOps`, `mustPass`, and `verifyMove` (never passing `createdAt` or `full`), added `hasUndefinedValue`/`stripUndefined` in `games/reversi/src/logic.ts` (preserving exact own-key-count and per-key `===` semantics in `verifyMove`), mapped `undefined` `status`/`winner` to `null` instead of `''`, and preserved narrow non-optional `satisfies Partial<ReversiDoc>` return types via explicit wrapper casts.
- **Elevator Brawl Cross-Ref:** `EF-EB-07`, `EF-EB-09`.
- **Proposed `@pyric/rules` PR:** Add optional TS type annotations in `.policy` (emitting typed `.d.mts` signatures) and a documented boundary codec helper for Firestore `DocumentData` (stripping or skipping non-plain metadata fields).

### `L1C-14` — Exact dotted leaf bindings & nested-binding unguided fuzz skip rate in `provePolicy()`
- **Severity:** `Ergonomics` | **Priority:** P2
- **Summary & Evidence:** `compilePolicy().firestore()` lacks prefix fallback (requiring 11, 13, and 14 explicit dotted leaf bindings for `reversi-create`, `reversi-move`, and `reversi-pass`). Furthermore, when both parent maps (`before`, `after`, `after.lastMove`) and nested child leaves (`before.status`, `after.lastMove.runs`) are bound simultaneously, unguided `provePolicy()` fuzz skips `63/64` cases on `reversiMoveCore` (`16/16` skipped → `ok: false, checked: 0` at `cases: 16`; passes at `cases: 64` or with explicit positive `scenarios`, `0` divergences).
- **Workaround / Resolution:** Enumerated exact dotted leaf bindings in `games/reversi/policy.config.mjs`. Wave 4C `scripts/prove-arcade-policies.mjs` should supply explicit positive/negative `scenarios` alongside `cases >= 64` fuzzing for `reversiMoveCore` (and `reversiPassCore`/`reversiCreateState`).
- **Elevator Brawl Cross-Ref:** `EF-EB-01`, `LG-EB-03`, Wave 0 advisory §7.5.
- **Proposed `@pyric/rules` PR:** Support prefix binding fallback in `.firestore()` (matching `.storage()` and `.rtdb()`) and generate structurally consistent parent/child map shapes in `provePolicy()`'s random fuzzer.

### `L1C-15` — Test regex pins `function reversiRays()` verbatim in `reversi.rules`, missing budget-test timeout, and `bugs/0038` static ternary note
- **Severity:** `Ergonomics` | **Priority:** P2
- **Summary & Evidence:** Although `compileFunction()` lowers the 5,615-char `reversiRays()` literal (`targetUnits = 1`), `games/reversi/src/rules.test.ts:521-522` parses `../reversi.rules` directly with `/function reversiRays\(\) \{\s*return '([^']*)';/`. Separately, `rules.test.ts:545` lacks a per-test timeout (baseline took `13.4–14.5s` > Bun's 5s default; post-rewrite ran in `2.80s` under `--timeout 60000`). Finally, `reversiResult` retains 3 nested ternaries because the flat 0-ternary rewrite expands `targetUnits` from `39` to `65` (vendored `pyric-local-7.tgz` `bugs/0038` under-counts false-branch static ternary budget by `~2` nodes each, negligible against `~0 / 1000`).
- **Workaround / Resolution:** Preserved `function reversiRays()` verbatim inside `games/reversi/reversi.rules`, left `rules.test.ts` strictly untouched except line `73`, and passed `--timeout 60000` to `bun test`.
- **Elevator Brawl Cross-Ref:** New Arcade finding (matches Wave 0 `lane-0.md` §3.13–3.14).
- **Proposed `@pyric/rules` PR:** Fix static ternary false-branch counting (`bugs/0038`) and add compile-time nesting-depth checking (`bugs/0034`) in `pyric/rules` linter.
