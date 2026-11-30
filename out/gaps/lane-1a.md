# Wave 1A Gap & Lowering Notes (`lane-1a` — `games/checkers/`)

**Milestone:** M1A / Wave 1A — `games/checkers/` Policy Rewrite  
**Base Commit:** `66e14d4` (`66e14d4f4b0aeab22c05db8d748704dde053d2e5`)  
**Offline Compiler:** `/usr/local/google/home/deast/repos/davideast/pyric-wt/goal-p2-policy-perf/packages/rules/dist/policy/index.js` (`HEAD` `68e4f6aa1`, tree `4b2c1cbaa79b2b762537c8bfe703e12de3fb622f` == `a36866ef2`)  
**Vendored Rules Package:** `vendor/pyric/pyric-local-7.tgz` + `pyric-cli-local-7.tgz`  
**Runtime:** Bun `1.3.14` (`0d9b296a`), TypeScript `5.9.3`

---

## 1. Before / After LOC & File Summary

| File | Before (`66e14d4`) | After (M1A) | Delta | Notes |
|---|---:|---:|---:|---|
| `games/checkers/src/checkers.ts` | `129 L` (`4,665 B`) | `167 L` (`5,549 B`) | `+38 L` (`+29.5%`) | Thin typed wrapper delegating to `./checkers-logic.generated.mjs`; safe-int, `squareOf`/`sideOf` `>4096` & non-string guards, `sanitizeBoard`/`sanitizeTurn`, and bounded `copyFiniteNums` in `isLegal`; 14 exports preserved identically |
| `games/checkers/src/logic.ts` | `94 L` (`3,676 B`) | `278 L` (`9,967 B`) | `+184 L` (`+195.7%`) | Thin typed wrapper with plain-field `Timestamp` projection, `>4096` sentinel/restore in `cleanPlayableMap`/`toMap`/`fromMap`/`positionOf`/`moveUpdate`, `MAX_SAFE_INTEGER` `BigInt` guard, 32-key order guard, and `lastMove`/`prevBoard`/scalar `verifyMove` guards; 13 exports preserved identically |
| `games/checkers/checkers.rules` | `103 L` (`4,808 B`) | `49 L` (`1,884 B`) | `-54 L` (`-52.4%`) | Thin wrapper keeping 5 arity-0 exports; drops `turns`, `state`, and `geometry` stdlib imports |
| `games/checkers/src/rules.test.ts` | `312 L` (`17,181 B`) | `312 L` (`17,219 B`) | `0 L` (`+38 B`) | Line 18 only: opt-in `process.env.ARCADE_FIRESTORE_RULES ?? ...` fallback |
| `games/checkers/policies/checkers-logic.policy` | — | `318 L` (`10,367 B`) | `+318 L` | Combined `boundedModule` (16 exports; `8,800 / 131,072` sig chars = `6.71%`) |
| `games/checkers/policies/checkers-single-hop.policy` | — | `21 L` (`874 B`) | `+21 L` | Pure `function` `checkersSingleHop(from, to, captures)` (base-10 32-key map) |
| `games/checkers/policies/checkers-piece-move.policy` | — | `13 L` (`595 B`) | `+13 L` | Pure `function` `checkersPieceMove(beforeBoard, afterBoard, from, to, currentTurn)` |
| `games/checkers/policies/checkers-create.policy` | — | `44 L` (`1,344 B`) | `+44 L` | `transition checkersCreateState` (`mode: 'complete'`, `7/7` lowered) |
| `games/checkers/policies/checkers-move.policy` | — | `42 L` (`1,447 B`) | `+42 L` | `transition checkersMoveCore` (`mode: 'complete'`, `11/11` lowered) |
| `games/checkers/policy.config.mjs` | — | `79 L` (`2,813 B`) | `+79 L` | Declarative 5-entry manifest |
| `games/checkers/checkers-policy.generated.rules` | — | `41 L` (`3,574 B`) | `+41 L` | Merged generated `rules_version = '2+modules';` module (line 1 header) |
| `games/checkers/src/policy-parity.test.ts` | — | `1172 L` (`45,898 B`) | `+1172 L` | Golden-tape parity (422 transitions + targeted scenarios + poisoned-input & 4,097-unit bound regressions), `.generated.mjs` checks, lowering telemetry |

---

## 2. Lowering Coverage & Static-Shape (`_S0(32)`) Telemetry

Source: `games/checkers/out/lowering-report.json` (`schemaVersion: 1`, all 5 JS modules import `@games/turn-net/policy-runtime`).

- **Firestore transition requirements:** **`18/18` lowered (`0` residual, `0` incomplete derive)** — `checkersCreateState` `7/7` (max `targetUnits: 68`) + `checkersMoveCore` `11/11` (max `targetUnits: 27`).
- **Firestore pure functions:** **`2/2` lowered (`0` residual)** — `checkersSingleHop` (`targetUnits: 129`, `letUnits: 66`, `conditionUnits: 63`) + `checkersPieceMove` (`targetUnits: 75`, `letUnits: 8`, `conditionUnits: 67`).
- **Generated JS totals:** `5` modules, `30,776 B` raw / `8,710 B` gzip (`checkers-logic.generated.mjs` alone is `13,759 B` raw / `3,539 B` gzip; only `checkers-logic.generated.mjs` is imported by runtime app code).
- **Record shape counters (`totals` / per entry):**

| Entry (`id`) | Kind | `shapeConstructors` | `staticShapeAllocs` | `fastRecordAllocs` | `dynamicRecordFallbacks` | `fallibleRecordWraps` |
|---|---|---:|---:|---:|---:|---:|
| `checkers-logic` | `boundedModule` | `1` (`_S0(32)`) | `1` | `15` | `0` | `14` |
| `checkers-single-hop` | `function` | `1` (`_S0(32)`) | `1` | `0` | `0` | `0` |
| `checkers-piece-move` | `function` | `0` | `0` | `0` | `0` | `0` |
| `checkers-create` | `policy` | `1` (`_S0(32)`) | `1` | `1` | `0` | `0` |
| `checkers-move` | `policy` | `0` | `0` | `0` | `0` | `0` |
| **Total** | — | **`3`** | **`3`** | **`16`** | **`0`** | **`14`** |

---

## 3. Isolated `EXPRESSION_BUDGET` & Direct `estimateExpressionCosts` Comparison

Resolved isolated single-game stub `/tmp/arcade-lane-1a-stub.modules.rules` → `/tmp/arcade-lane-1a.rules` (`95 L` / `14,374 B`, deleted after verification).
- `bun tools/lint-rules.ts /tmp/arcade-lane-1a.rules`: exit `0`, `0` errors, `0` warnings, `0` unused-function notices, `EXPRESSION_BUDGET: 0 rules warned, largest estimate ~0 of 1000`, `app/storage.rules: parses`.
- Direct `lintFirestoreRules` + `estimateExpressionCosts` metrics on `/tmp/arcade-lane-1a.rules`: `maxLetBindings: 3` (`checkersMove`, down from `5` vs `LET_LIMIT = 11`), `maxChainDepth: 11` (vs `99`), `maxCallDepth: 3` (vs `21`), `maxEstimatedExpressions: 486` (vs `1000`), `non-info warnings: []`.

| `/checkers/{matchId}` Rule / Block | Baseline (`app/firestore.rules`) | Rewritten (`/tmp/arcade-lane-1a.rules`) | Delta |
|---|---:|---:|---:|
| `allow read` (`grantCost`) | `4` | `4` | `0` |
| `allow create` (`grantCost`, incl. `newMatchOrRematch`) | `319` | **`257`** | **`-62` (`-19.4%`)** |
| `allow delete` (`grantCost`) | `22` | `22` | `0` |
| `allow update` join (`grantCost`) | `80` | `80` | `0` |
| `allow update` move (`grantCost`) | **`627`** | **`486`** | **`-141` (`-22.5%`)** |
| `allow update` resign (`grantCost`) | `173` | `173` | `0` |
| Block `create` (`denyCost`) | `305` | **`243`** | **`-62`** |
| Block `update` (`denyCost`) | `727` | **`586`** | **`-141`** |
| Block `get` / `list` / `delete` (`denyCost`) | `4` / `4` / `22` | `4` / `4` / `22` | `0` |

With `bugs/0038` ternary under-count adjustment (`+2` per ternary × `6` ternaries on the `checkersMove` path = `+12`), adjusted `checkersMove` cost is `~498 / 1000` (`> 500` expressions of headroom).

---

## 4. Structured Gap Log (`L1A-01` .. `L1A-15`)

Severity totals: **`0` `Hard Blocker`**, **`3` `Lowering Residual`**, **`2` `Budget/Perf`**, **`10` `Ergonomics`**.

1. **`L1A-01` `[Lowering Residual]` — Two-sided gap prevents lowering list-indexed `MapDiff` (`checkers.rules:93-94`):**
   - **Evidence:** `transition` policies reject `bracketAccess` (`path[0]`, `path[path.size() - 1]`; `check.ts:308-312`) and Firestore lists expose no `.get(idx, default)` method (`stdlib-modules.js:226-266`). Conversely, `compileFunction` allows `bracketAccess` but restricts methods to `.size()`, `.toSet()`, and `.removeAll(1)` (`check.ts:323-328`), rejecting `.diff()`, `.affectedKeys()`, `.hasOnly()`, and `.concat()`. Passing `from`/`to` as bare identifier params to a separate `transition` lowers `1/1`, but fails `provePolicy()` because `SUPPORTED_FS_BINDING` (`target-evaluators.ts:19-20, 255`) rejects bare identifier bindings.
   - **Workaround:** Kept `let path/from/to` and the single residual `request.resource.data.board.diff(resource.data.board).affectedKeys().hasOnly([from, to].concat(request.resource.data.lastMove.captures))` in thin `games/checkers/checkers.rules` (Option A), keeping `checkersMoveCore` 100% compatible with `provePolicy()`.
   - **Cross-ref:** `lane-0.md` #5; `LG-EB-03`.

2. **`L1A-02` `[Lowering Residual]` — No `sliceAccess`, `int()` conversion, or `math.abs()` in `function` or `transition` lowering:**
   - **Evidence:** Baseline `checkers.rules` relied on stdlib `geometry`'s `file(sq)` (`sq[0:1]`) and `rank(sq)` (`int(sq[1:2])`). Both `sliceAccess` (`check.ts:313-318`) and `int()` (`check.ts:373-379`) are `module`-only (`outside the experimental pure expression subset`). `math.abs()` is also rejected in `function` (`check.ts:323-328`) and in Firestore `transition` lowering (`Unsupported Firestore expression: math.abs`, `firestore.ts:120-123`).
   - **Workaround:** Replaced `file()`/`rank()` with a 32-key base-10 dark-square map (`rank * 10 + file` in `11..88`, `|df| <= 7 < 9` preventing wrap-around) + `in [-11, -9, 9, 11]` / `in [-22, -18, 18, 22]` inside `checkersSingleHop`, plus explicit 4-square far-row lists `['b8', 'd8', 'f8', 'h8']` / `['a1', 'c1', 'e1', 'g1']` inside `checkersPieceMove`. This also dropped the `'geometry'` stdlib import and reduced `checkersMove` `grantCost` from `627` → `486` (`-141`). Note: rejects malformed 3-char strings like `'d44'` (`false`) where `geometry.rules` matched index `[0:2]`.
   - **Cross-ref:** `lane-0.md` #12; `SV-EB-02` (related).

3. **`L1A-03` `[Lowering Residual]` — `request.time` and non-overlapping stdlib lobby/lifecycle/results wrappers (`checkers.rules:49,55,62,66,97,102`):**
   - **Evidence:** `compilePolicy().firestore()` lowers `'input.now': 'request.time'` to `request.resource.data.createdAt == request.time`, but `provePolicy()` `SUPPORTED_FS_BINDING` (`target-evaluators.ts:19-20`) rejects `request.time`.
   - **Workaround:** Kept `request.resource.data.createdAt == request.time` and the non-overlapping stdlib calls (`validCreate`, `validJoin`, `canCancel`, `onlyFieldsChanged`, `resignedBy`) in thin `games/checkers/checkers.rules` (dropping unused `'turns'`, `'state'`, and `'geometry'` imports).
   - **Cross-ref:** `lane-0.md` #7; `LG-EB-03`.

4. **`L1A-04` `[Ergonomics]` — Exact dotted leaf bindings & nested-object repetition in Firestore transitions:**
   - **Evidence:** `lowerFirestore` lacks prefix fallback (`firestore.ts:78`), forcing `7` explicit bindings in `checkers-create` and `17` in `checkers-move` — including binding `after.lastMove`, `after.lastMove.path`, and `after.lastMove.captures` separately.
   - **Workaround:** Enumerated all exact dotted leaf paths in `games/checkers/policy.config.mjs`.
   - **Cross-ref:** `lane-0.md` #6; `LG-EB-01` (contrast with Storage/RTDB prefix fallback).

5. **`L1A-05` `[Ergonomics]` — Quoted-only map literal keys & single-function-per-file sharing limits in `transition`/`function`:**
   - **Evidence:** Unquoted map keys (`b8: 'l'`) fail `check.ts:274` (`Undeclared binding`) and `derive-project.ts:69-86` (`Dynamic map literal key cannot be lowered safely`). In addition, `compileFunction` permits only one function per file and lacks cross-file imports or top-level `const` tables, which would force duplicating the 32-key square map if `ckStep` and `ckJump` stayed separate functions.
   - **Workaround:** Quoted every map literal key (`'b8': 82`, `'path': []`) and merged `ckStep` + `ckJump` into a single `checkersSingleHop(from, to, captures)` sharing one `let sq` map.
   - **Cross-ref:** `EF-EB-01`.

6. **`L1A-06` `[Ergonomics]` — Unparenthesized top-level `||` in `row.predicate` & `provePolicy()` unguided auth-fuzz skipping:**
   - **Evidence:** `FirestoreAssembler` emits `is_my_turn`, `turn_flipped`, and `captures_length_valid` without outer parens (`a && b || c && d`, visible inside `(...)` in `checkers-policy.generated.rules:32-33,37`). Separately, when `input.auth` + `input.uid` are bound on `checkersMoveCore`, unguided random `provePolicy()` fuzzing generates non-record `auth` / non-string `uid` and skips cases in `buildAuthFromEntries` (`target-evaluators.ts:143-175`).
   - **Workaround:** `scripts/compile-arcade-policies.mjs` wraps each lowered predicate row in `(...)` on its own line; Wave 4C `provePolicy()` should pass explicit positive and negative auth scenarios for `checkersMoveCore`.
   - **Cross-ref:** `lane-0.md` #3; Wave 0 advisory #5.

7. **`L1A-07` `[Budget/Perf]` — `tools/lint-rules.ts:16` regex mismatch and `bugs/0038` ternary cost under-count:**
   - **Evidence:** Vendored `pyric-local-7.tgz` (`node_modules/pyric/dist/rules/linter/linter.js:131`, relocated to `packages/rules/dist/linter/budget-warnings.js:134` in `pyric-wt/goal-p2-policy-perf`) formats warnings as ``up to ~${estimate.grantCost} expressions for a request`` (without `"nodes"`), whereas `tools/lint-rules.ts:16` searches `/~(\d+) expression nodes/`, causing the printed `largest estimate` to read `~0` even if a rule crossed `1000` (while `rules warned` count remains accurate). Independently, `bugs/0038` under-counts ternary false branches by `~2` per ternary (`6` ternaries on `checkersMove` path → `~+12`, adjusted `498 / 1000`).
   - **Workaround:** Verified both `EXPRESSION_BUDGET: 0 rules warned` in `tools/lint-rules.ts` and direct `estimateExpressionCosts` (`486` max `grantCost`). Did not modify `tools/lint-rules.ts` (outside Lane 1A ownership); flagged for Wave 3/4A audit.
   - **Cross-ref:** `lane-0.md` #13 (`bugs/0038`); Firestore-specific (distinct from RTDB `PO-EB-02` key-safety guard bloat).

8. **`L1A-08` `[Ergonomics]` — No recursion in `boundedModule` (`checkAcyclicity`):**
   - **Evidence:** Original `jumpsFrom` (`checkers.ts:61-85`) used recursive DFS to expand mandatory multi-jump chains and preserve exact pre-order leaf order (relied upon by `scene.ts:139` `.find()` and deterministic `mulberry32` replay). `@pyric/rules` forbids cyclic call graphs (`checkAcyclicity`).
   - **Workaround:** Rewrote `jumpsFrom` in `games/checkers/policies/checkers-logic.policy` as an acyclic iterative in-place frontier expansion (`finishJumps` + `expandJumpNode` + `expandDirJumps` + `tryJumpDir`) using a zero-board-copy induction invariant (`board[land] == '' || land == startSq`, `!(mid in captures)`). Provable 8×8 worst-case bounds (`max captures = 9` over the 3×3 same-parity interior grid, `max trails = 16` from `d6=19`) yield exact DFS-order parity verified against both the 9-capture Eulerian trail (`b8=1`) and 16-path branching king (`d6=19`) plus 422 golden-tape transitions.
   - **Cross-ref:** New Arcade gap (not hit in Elevator Brawl or `lane-0.md`).

9. **`L1A-09` `[Ergonomics]` — `data()` runtime boundary rejects non-plain class instances (`Timestamp`), explicit `undefined`, forbidden keys, and `>4096`-unit strings/lists; `exportVal()` leaks `BigInt` above `MAX_SAFE_INTEGER`:**
   - **Evidence:** In `arcade-shared-runtime.generated.mjs`, passing live Firestore `CheckersDoc` directly fails on non-plain `createdAt: Timestamp` (`Expected plain record data`), explicit `undefined` map values throw `Expected plain data` (`_prim` at `L1097-1099`, `data` at `L1119-1233`), and own `'__proto__'`, `'constructor'`, or `'prototype'` keys throw `Missing own data value: forbidden key ...` (`checkKey` at `L15`). In addition, `list()` (`L12`), `text()` (`L13`), and `data()` (`L1152`) enforce hard `4096`-unit input caps throwing `ResourceLimitError` (`String bound exceeded` / `List bound exceeded`), whereas both `pyric/sandbox` and Cloud Firestore (1 MiB doc cap) allow plain JSON strings/lists above `4096` units in `checkersMove()` (multi-jump `lastMove.path[1..n-2]`, unmutated `lastMove.captures[i]`, list lengths, and even single-hop captured `board.<cap>` / 2-turn `prevBoard.<cap>` cells), alongside non-string values (`Date`/`Timestamp`, `{ constructor }` / `{ prototype }`). Separately, `exportVal()`/`_exp()` (`L1247`) returns raw `BigInt` outside `[MIN_SAFE, MAX_SAFE]` (e.g., `moveUpdate` at `moveCount === Number.MAX_SAFE_INTEGER` emits `9007199254740992n` instead of `number` `9007199254740992`).
   - **Workaround:** `games/checkers/src/logic.ts` projects only plain fields in `moveUpdate`/`verifyMove` (never passing `doc.createdAt` or `doc.rematchOf` to `data()`), iterates strictly `CANONICAL_KEYS` in `cleanPlayableMap()` substituting 1-char non-piece sentinel `'?'` for `>4096`-char strings (restoring untouched original strings in `toMap`/`fromMap`/`positionOf`/`moveUpdate` while preserving canonical `b8..g1` key order), guards `moveCount >= Number.MAX_SAFE_INTEGER` in `moveUpdate()` (computing `moveCount + 1` as JS `number` with zero `BigInt` leak), and in `verifyMove()` guards `lastMove.{path,captures}` against non-array/sparse/non-string inputs plus `path.length` in `2..10` and `captures.length <= 9` (clamping `>4096`-char tokens via `.slice(0, 2)` for exact `squareOf` parity), reconciles 2-turn `>4096`-char `prevBoard`/`board` cells via strict equality + `'?'` substitution (rejecting any modification or newly introduced `>4096` string), enforces forbidden keys and non-string checks, and bounds `status`/`winner` length (`<=4096`, bypassing `winner` when `status === 'resigned'`) and non-safe-integer/non-number `moveCount`. `games/checkers/src/checkers.ts` likewise guards `typeof name !== 'string'` and `name.length > 4096` in `squareOf()`, `p.length > 4096` in `sideOf()`, `Number.isSafeInteger` in `squareName()`/`isPlayable()`, `sanitizeBoard()`/`sanitizeTurn()` across `legalMoves`/`hasLost`/`isLegal`/`applyMove` (with zero allocation on normal `<=4096` boards and exact `>4096` restoration in `applyMove`), and bounded `2..10` / `0..9` single-read `copyFiniteNums()` in `isLegal()`.
   - **Cross-ref:** New `Timestamp`, `4096`-unit `ResourceLimitError`, and `MAX_SAFE_INTEGER` `BigInt` export facets; extends `lane-0.md` #9.

10. **`L1A-10` `[Ergonomics]` — No cross-file `.policy` `import` or top-level `const` in `boundedModule`:**
    - **Evidence:** `@pyric/rules` modules cannot `import` helpers from sibling `.policy` files or declare top-level `const` arrays/maps.
    - **Workaround:** Combined `src/checkers.ts` and `src/logic.ts` into one `policies/checkers-logic.policy` (`318 L`, `6.71%` of the `131,072`-char limit) to avoid duplicating the board engine or bouncing 64-cell boards / 32-key maps across `data()`/`exportVal()` multiple times per call; encoded `files()` as a zero-arg private function. The 32-key start-board definition remains duplicated between `checkers-logic.policy` (`initialPosition` + `toMap`) and `checkers-create.policy` (`checkersStartBoard`).
    - **Cross-ref:** `EF-EB-01`, `PO-EB-01`, `PO-EB-03`.

11. **`L1A-11` `[Ergonomics]` — Control-flow, arrow-syntax, literal-digit cap, and binding-shadowing constraints:**
    - **Evidence:** `boundedModule` lacks `if/else` early-return statement blocks, disallows `{ let ...; return ...; }` bodies and parentheses in 1-arg arrows (must be `x => expr`, while 2-arg `bounded.fold` requires `(acc, x) => ...`), requires raw digit literals (`1..4096`) for every `bounded.*` cap, and forbids reusing bound names across nested arrows (`Duplicate binding`).
    - **Workaround:** Decomposed `jumpsFrom` into 5 private single-expression/let-return helpers, used distinct arrow identifiers (`sq`/`sq2`, `nd1`/`nd2`/`nd3`, `i`/`j`), and split `samePath` (cap `10`) vs `sameCaptures` (cap `9`).
    - **Cross-ref:** `EF-EB-03`, `EF-EB-05`.

12. **`L1A-12` `[Ergonomics]` — `use extension methods;` rejected inside `boundedModule` & untyped `unknown` `.d.mts` stubs:**
    - **Evidence:** `boundedModule` accepts only `use extension bounded;` (value methods `.lower()`, `.upper()`, `.get(k, def)` work natively), while `transition` policies require `use extension methods;`. Generated `.generated.d.mts` declarations emit `unknown` for all parameter and return types (e.g., `checkers-logic.generated.d.mts:4-19`).
    - **Workaround:** Omitted `use extension methods;` from `checkers-logic.policy` and retained explicit typed boundary casts in `src/checkers.ts` and `src/logic.ts` (keeping `moveUpdate`'s narrowed `satisfies Partial<CheckersDoc>` return type and literal `COLLECTION = 'checkers'`).
    - **Cross-ref:** `lane-0.md` #8; `EF-EB-09`.

13. **`L1A-13` `[Ergonomics]` — Integer `/` truncation, `math.floor()` float return, out-of-domain coordinate guards, and `-0` vs `0n`:**
    - **Evidence:** BigInt `/` truncates toward zero (`-1n / 8n == 0n` vs JS `Math.floor(-1 / 8) === -1`), `math.floor()` returns a float (requiring `int(...)` before `%` or indexing), `data()` converts `-0` to float `-0` and `+0` to BigInt `0n` (`arcade-shared-runtime.generated.mjs:1094`), and list indexing throws `Index outside collection` on negative/out-of-range inputs (`squareName(-1)`, `squareOf('')`, `squareOf('a ')`).
    - **Workaround:** Used `int(math.floor(float(sq) / 8.0))` in `rowOf`, `int(math.floor(sq)) % 8` in `colOf`, scalar element-wise `==` in `samePath`/`sameCaptures` (so `-0` equals `0n`), `squareOfSafe` via `locate('0123456789', name[1])` returning `-999`, and out-of-domain boundary guards in `src/checkers.ts` (`Number.isSafeInteger` in `squareName`/`isPlayable`, `typeof name !== 'string'` + rank check in `squareOf`, and bounded `copyFiniteNums` in `isLegal`).
    - **Cross-ref:** `SV-EB-01`, `SV-EB-02`, `SV-EB-03`, `lane-0.md` #10.

14. **`L1A-14` `[Ergonomics]` — Order-insensitive `.policy` map equality vs. `JSON.stringify` in `verifyMove` (`logic.ts:78`):**
    - **Evidence:** Baseline `verifyMove` checked `JSON.stringify(expected.board) !== JSON.stringify(doc.board)`, which rejects maps with identical entries in a different key insertion order (e.g., sorted `a1..h8`). `@pyric/rules` map `==` compares keyset and values without regard to insertion order.
    - **Workaround:** Kept a canonical 32-key insertion-order loop (`CANONICAL_KEYS`, derived from `policyToMap(policyInitialPosition().board)`) in `src/logic.ts`'s `verifyMove` wrapper, ignoring `undefined` values to match `JSON.stringify` semantics verbatim.
    - **Cross-ref:** Minor JS-vs-Rules parity note (not hit in `lane-0.md` or Elevator Brawl).

15. **`L1A-15` `[Budget/Perf]` — Static record shape `_S0(32)` fires on canonical 32-key maps; `fRec`/`D(...)` wraps fallible entries:**
    - **Evidence:** The single literal 32-key map in `toMap(board)` (`b8..g1`, within `[20, 64]` shape key bounds) emitted monomorphic `function _S0(...)`, `function _E0(...)`, and `const _sp = $i([_S0])` (`checkers-logic.generated.mjs:4-7`), giving `shapeConstructors: 1, staticShapeAllocs: 1, dynamicRecordFallbacks: 0` (plus `1` `_S0(32)` each in `checkers-single-hop` and `checkers-create`). Calling `toMap(initialPosition().board)` from `initialFields()` avoids registering a duplicate shape. `fallibleRecordWraps: 14` reflects `fRec`/`D(...)` wrapping `mayFail` field expressions (including `board[i]`), NOT dynamic record fallbacks. Smaller 2–7 key records (`Position`, `Move`, `CheckersFields`, `moveUpdate`, DFS node) use fast `new T()` (`fastRecordAllocs: 15`).
    - **Cross-ref:** `lane-0.md` #11; `PO-EB-01`.
