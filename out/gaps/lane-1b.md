# Wave 1B Gap & Measurement Notes (`lane-1b` — `games/chess/`)

**Milestone:** M1B / Wave 1B (`games/chess/`)  
**Base Commit:** `66e14d4` (`66e14d4f4b0aeab22c05db8d748704dde053d2e5`)  
**Offline Compiler:** `/usr/local/google/home/deast/repos/davideast/pyric-wt/goal-p2-policy-perf/packages/rules/dist/policy/index.js` (`HEAD` `68e4f6aa1`, tree `4b2c1cbaa79b2b762537c8bfe703e12de3fb622f` == `a36866ef2`)  
**Vendored Rules Package:** `vendor/pyric/pyric-local-7.tgz` + `pyric-cli-local-7.tgz`  
**Runtime:** Bun `1.3.14`  
**Hard Blockers:** **0** (`26/26` Firestore requirements lowered, `3/3` Firestore functions lowered, `0` compiler residuals, `0` dynamic record fallbacks)

---

## 1. Before / After LOC & Lowering Telemetry Summary

| File / Category | Before (`66e14d4`) | After (M1B) | Delta / Notes |
|---|---:|---:|---|
| `games/chess/src/chess.ts` | 199 L | 101 L | `-98 L` (thin typed wrapper; all 17 exports preserved verbatim) |
| `games/chess/src/logic.ts` | 143 L | 153 L | `+10 L` (thin typed wrapper + `MoveUpdateResult` + plain-field projection + key-order guard; all 13 exports preserved verbatim) |
| `games/chess/chess.rules` | 103 L | 52 L | `-51 L` (thin wrapper; all 5 exports preserved; removed unused `turns`/`state` imports) |
| `games/chess/src/rules.test.ts` | 321 L | 321 L | `0 L` (1-line opt-in `ARCADE_FIRESTORE_RULES` fallback at L18) |
| `games/chess/src/{index,net,scene}.ts`, `package.json` | 334 L | 334 L | Untouched (`0` changes) |
| `games/chess/policies/chess-logic.policy` | — | 856 L | `29,693` sig chars (`22.65%` of `131,072` cap); 16 exported functions |
| `games/chess/policies/chess-create.policy` | — | 53 L | `1,671` sig chars (`5.10%` of `32,768` cap); `11/11` lowered (`maxTargetUnits: 132`) |
| `games/chess/policies/chess-move.policy` | — | 60 L | `1,761` sig chars (`5.37%` of `32,768` cap); `15/15` lowered (`maxTargetUnits: 30`) |
| `games/chess/policies/chess-move-piece-valid.policy` | — | 11 L | `448` sig chars (`2.73%`); `1/1` fn lowered (`targetUnits: 108`) |
| `games/chess/policies/chess-castle-squares.policy` | — | 8 L | `270` sig chars (`1.65%`); `1/1` fn lowered (`targetUnits: 57`) |
| `games/chess/policies/chess-en-passant-squares.policy` | — | 9 L | `226` sig chars (`1.38%`); `1/1` fn lowered (`targetUnits: 44`) |
| `games/chess/policy.config.mjs` | — | 98 L | 6 entries (1 `boundedModule`, 3 `function`, 2 `policy`) |
| `games/chess/chess-policy.generated.rules` | — | 52 L | Generated `rules_version = '2+modules';` module (5 exported functions) |
| `games/chess/src/policy-parity.test.ts` | — | 795 L | Golden-tape parity + server `.judge()`/fn checks + `lowering-report.json` assertions |
| `games/chess/src/chess-golden-tape.json` | — | 1,265,533 B | Recorded from clean `66e14d4` (912 plies across 8 seeds, 3 baseline positions, all targeted cases, Petrović 218-move position) |

**Generated JS & Static-Shape Telemetry (`games/chess/out/lowering-report.json`):**
- `schemaVersion: 1`, `sharedRuntimeImport: "@games/turn-net/policy-runtime"` across all 6 JS modules.
- **Totals:** `entries: 6`, `jsModules: 6`, `jsRawBytes: 62,779 B` (`13,399 B` gzip). Only `chess-logic.generated.mjs` (`37,983 B` raw / `6,529 B` gzip) is imported from production `src/{chess,logic}.ts`; the 5 server-only `.generated.mjs` files (`24,796 B` raw) are imported solely in `src/policy-parity.test.ts` so Vite tree-shakes them out of `app/dist`.
- **Static record shapes:** `shapeConstructors: 2` (`_S0` in `chess-logic.generated.mjs` and `_S0` in `chess-create.generated.mjs` for the exact 64-key `'a8'..'h1'` map matching `MAX_SHAPE_KEYS = 64`), `staticShapeAllocs: 2`, `fastRecordAllocs: 34` (`33` in `chess-logic` + `1` in `chess-create`), `dynamicRecordFallbacks: 0`, `fallibleRecordWraps: 32` (`D(new _S0(...))` / `fRec` wrappers for potentially-failing entry expressions, not dynamic fallbacks).
- **Lowering totals:** Firestore transition requirements **`26 / 26` lowered** (`0` residual, `0` `incompleteDerive`); Firestore functions **`3 / 3` lowered** (`0` residual); `maxTargetUnits: 132`.

---

## 2. Exact `EXPRESSION_BUDGET` & Simulator Measurements (`< 1000` Verified)

### 2.1 Static `estimateExpressionCosts(parseToASTOrError(src).ast)` — `/chess/{matchId}`

Measured directly via `node_modules/pyric/dist/rules/linter/expression-cost.js` comparing unmodified `app/firestore.rules` (pre-rewrite) against resolved `/tmp/arcade-lane-1b.rules` (post-rewrite), because `linter.js:126` suppresses counts `< 1000` and `tools/lint-rules.ts:16` has a regex mismatch (see `L1B-05`).

| Rule / Method Block | Pre (`66e14d4`) | Post (M1B) | Delta | Multiplier (`post / pre`) | Headroom vs `1000` |
|---|---:|---:|---:|---:|---:|
| Rule #0 `allow read` (`grantCost`) | 4 | 4 | 0 | `1.0000x` | 996 |
| Rule #1 `allow create` (`chessCreate && newMatchOrRematch`) | 487 | **361** | **-126** | **`0.7413x`** | 639 |
| Rule #2 `allow delete` (`chessCancel`) | 22 | 22 | 0 | `1.0000x` | 978 |
| Rule #3 `allow update` #1 (`chessJoin`) | 80 | 80 | 0 | `1.0000x` | 920 |
| Rule #4 `allow update` #2 (`chessMove`) | 477 | **590** | **+113** | **`1.2369x`** | 410 |
| Rule #5 `allow update` #3 (`chessResign`) | 174 | 174 | 0 | `1.0000x` | 826 |
| Block `get` / `list` (`denyCost`) | 4 | 4 | 0 | `1.0000x` | 996 |
| Block `create` (`denyCost`) | 473 | **347** | **-126** | **`0.7336x`** | 653 |
| Block `update` (`denyCost`) | 577 | **690** | **+113** | **`1.1958x`** | 310 |
| Block `delete` (`denyCost`) | 22 | 22 | 0 | `1.0000x` | 978 |

- Every single rule `grantCost` (max `590`) and block `denyCost` (max `690`) is strictly `< 1000`.
- `bun tools/lint-rules.ts /tmp/arcade-lane-1b.rules` exited `0` with `0` errors, `0` unused functions, and `EXPRESSION_BUDGET: 0 rules warned, largest estimate ~0 of 1000`.

### 2.2 Runtime Simulator Non-Skipped Expression Trace Counts

Measured via `firestoreRules(src).simulate([...])` counting `!e.skipped` entries across `trace[].expressionTrace` (same metric as `games/reversi/src/rules.test.ts:516`):

| Operation / Move Kind | Pre (`66e14d4`) | Post (M1B) | Delta | Ratio (`post / pre`) |
|---|---:|---:|---:|---:|
| `create` (fresh match) | 406 | **280** | **-126** | `0.6897x` |
| Quiet pawn (`e2-e4`) | 274 | 328 | +54 | `1.1971x` |
| Capture (`e4xd5`) | 286 | 354 | +68 | `1.2378x` |
| Promotion (`b7-b8=q`) | 301 | 362 | +61 | `1.2027x` |
| Kingside castle (`e1-g1`) | 319 | 370 | +51 | `1.1599x` |
| Queenside castle (`e1-c1`) | 325 | 376 | +51 | `1.1569x` |
| En passant (`e5xd6`) | 329 | 397 | +68 | `1.2067x` |

### 2.3 Empirical Hypothetical `for...of` Unrolling & `tools/lint-rules.ts:16` Probe

Read-only in-memory probe of a single 6-step rook-ray check (`use extension loops;`, `for (const step of [1, 2, 3, 4, 5, 6]) { if (step < dist && board[(r + dr * step) * 8 + (c + dc * step)] != '') return true; } return false;`):
- `compileFunction().placement('firestore').cost` reported `sourceUnits: 1, targetUnits: 1, conditionUnits: 1` (counting only the fallback `return false;`, ignoring the unrolled loop body).
- Actual unrolled `estimateExpressionCosts` for **1 call** to `rookRayBlocked`: **`grantCost: 167, denyCost: 165`** (**167×** the reported `targetUnits` of `1`). Adding even 3 rays (`~500`) on top of `chessMove` (`590`) would breach Firestore's `1000` expression budget (`~1,090`).
- Calling `rookRayBlocked` **6 times** in a synthetic rule gave **`grantCost: 1016`**. `pyric/rules` `lint()` emitted:
  `Rule #0 in '/t/{id}' can evaluate up to ~1016 expressions for a request it grants, counting the earlier rules that deny it first. Production denies a request that reaches 1000.`
  Applying `tools/lint-rules.ts:16`'s regex `/~(\d+) expression nodes/` to that exact message returned **`0`**, confirming `tools/lint-rules.ts:31` would silently exit `0` despite an over-budget rule.

---

## 3. Post-Rewrite Client `legalMoves()` Hot-Step Latency vs Wave 0 Baseline

Protocol matching `out/baseline.json:572-633`: `500` calls/position/batch, `3` warmup batches, `20` timed batches (`1,500` calls/batch combined). All 3 `movesSha256` digests matched `out/baseline.json` verbatim.

| Position | Moves | `movesSha256` (prefix) | Baseline Median (`ms`) | Post Median (`ms`) | Post Min / Mean / P95 / Max (`ms`) | Ratio |
|---|---:|---|---:|---:|---|---:|
| **Combined (1,500 calls/batch)** | — | — | **143.4922** | **771.3225** | `742.2475 / 771.5508 / 796.2664 / 817.8456` | **`5.38x`** |
| `posStarting` | 20 | `feb4c4c6` | 25.7292 | 149.8701 | `142.7767 / 150.9128 / 158.0585 / 164.5691` | `5.82x` |
| `posMidgameCheck` | 7 | `04333d76` | 54.1885 | 274.6731 | `263.3358 / 276.6848 / 292.6665 / 294.5692` | `5.07x` |
| `posCastlingEnPassant` | 42 | `580ed228` | 59.5366 | 342.6462 | `329.0274 / 343.9236 / 359.7499 / 368.3261` | `5.76x` |

- **High-mobility stress (`petrovic218`):** `R6R/3Q4/1Q4Q1/4Q3/2Q4Q/Q4Q2/pp1Q4/kBNN1KB1 w - -` generated all `218` legal moves (exact order, SHA-256 `823d84ced44c...`) in `~4.5–4.9 ms` with `0` `ResourceLimitError` under `expressionLimit: 1_000_000`.
- **Test wall-time impact:** All 15 tests across `policy-parity.test.ts` (13 tests, 912 seeded plies + targeted + server checks) and `rules.test.ts` (2 tests, 3×40 plies + ~2,600 sandbox writes) passed in **`13.03 s`** (`99,231` `expect()` calls).

---

## 4. Deduplicated Gap Log (`L1B-01` .. `L1B-17`)

*(Severities strictly from `{Hard Blocker, Lowering Residual, Budget/Perf, Ergonomics}`. Cross-referenced against `GAP-LOG-ELEVATOR-BRAWL.md` and `out/gaps/lane-0.md`.)*

| ID | Severity | Prio | Area | Gap & Concrete Evidence | Workaround / Resolution | Cross-Ref |
|---|---|:-:|---|---|---|---|
| `L1B-01` | `Lowering Residual` | P1 | Rules / `function` & `transition` | `sliceAccess` (`[0:1]`, `[1:2]`) is rejected in both `transition` and `function` kinds (`check.ts:313-318`, `firestore.ts:133`), affecting 6 sites in `games/chess/chess.rules:78,80,81,84,88`. | Extracted guarded 1-char `bracketAccess` (`s is string && s.size() >= k && s[i]`) into `chess-move-piece-valid.policy` and `chess-en-passant-squares.policy`. Only viable for 1-char slices; multi-char string slices remain blocked in non-module kinds. | New Arcade gap; cf. `EF-EB-06` |
| `L1B-02` | `Lowering Residual` | P1 | Rules / `transition` | Dynamic `bracketAccess` (`board[mv.from]`) is banned in `transition` policies (`check.ts:308-309`, `firestore.ts:133`). | Rewrote with `.get(key, sentinel)` using distinct sentinels (`'!b'` vs `'!a'`) to prevent missing-key aliasing, plus `from is string && to is string` because Firestore `map.get(list, def)` performs nested path lookup (`evaluation-builtins.ts:451-467`). | `lane-0.md #5`; cf. `EF-EB-06` |
| `L1B-03` | `Lowering Residual` | P2 | Rules / `transition` | `createdAt == request.time` (`chess.rules:49`) and stdlib lifecycle helpers (`validCreate`, `validJoin`, `canCancel`, `onlyFieldsChanged`, `resignedBy`) cannot be lowered inside a `provePolicy()`-compatible transition (`request.time` is excluded from `SUPPORTED_FS_BINDING` in `target-evaluators.ts:19-20` even though `firestore.ts:57` accepts it). | Retained `request.time` check and non-overlapping stdlib calls in thin `games/chess/chess.rules` (`52 L`), removing unused `turns` and `state` imports to avoid unused-function lint warnings and removal-probe masking. | `LG-EB-03`, `lane-0.md #7` |
| `L1B-04` | `Budget/Perf` | P1 | Rules / `EXPRESSION_BUDGET` | No shared `let` bindings across `require` blocks + eager `let` substitution in `expand-ir.ts:23,452-460` (256-node cap, no Firestore un-inlined `let` fallback unlike RTDB `rtdbLets:532`), compounded by `is string && .size()` guards for `L1B-01`, increased `chessMove` static `grantCost` from `477 → 590` (`+113`, `1.2369x`), `update` `denyCost` from `577 → 690` (`+113`, `1.1958x`), and runtime simulator counts by `+51..+68` (`1.1569x–1.2378x`). | Still safely `< 1000` (`410` spare on `grantCost`, `310` spare on `denyCost`). On `create`, rewriting `prevBoard == chessStartBoard()` as `after.prevBoard == after.board` saved `-126` expressions (`487 → 361`, `0.7413x`). | `PO-EB-02`, `EF-EB-06` |
| `L1B-05` | `Budget/Perf` | P1 | Tooling / Cost Telemetry | Two silent-under-reporting defects: (1) `tools/lint-rules.ts:16` matches `/~(\d+) expression nodes/` while `pyric-local-7.tgz` `linter.js:131` formats `~<N> expressions`, causing an empirically tested `grantCost = 1016` rule to parse as `largest = 0` and exit `0`; (2) `compileFunction().placement('firestore').cost.targetUnits` ignores `for...of` loop bodies, reporting `targetUnits: 1` for a 6-step `rookRayBlocked` helper whose real unrolled `estimateExpressionCosts` is `grantCost: 167` (`167x` under-report). | Bypassed silent suppression by running direct `estimateExpressionCosts(parseToASTOrError(src).ast)` checks (pre vs post). Left `tools/lint-rules.ts` untouched per Wave 1B file ownership; recommend fixing regex in Wave 3/follow-up PR. | `lane-0.md #13` |
| `L1B-06` | `Budget/Perf` | P2 | Client / `boundedModule` | Post-rewrite `legalMoves()` hot-step latency is `771.3225 ms` median vs `143.4922 ms` baseline (`5.38x`) due to per-call budget ticking (`C($, cost)`), immutable `chain()` allocations, and runtime dispatch overhead. Additionally, `fIx` in `arcade-shared-runtime.generated.mjs:1704` lacks a string-index fast path (falling back to `cap2(index)` with `try/catch`). Naive `bounded.fold` + `applyMove` (`replaceAt` 64-elem clones) would risk hitting `expressionLimit: 1_000_000` on 218-move boards. | Used acyclic 7-step short-circuiting ray DAGs (`ray1..ray7`, `vRay1..vRay7`, `slide1..slide7`), zero-alloc virtual `attackedAfter`, cached `kingSq`, direct 2-char piece `fEq` (zero `p[0]`/`p[1]` indexing), single-square `isLegal`, and short-circuiting `hasAnyLegalMove`. Petrović 218-move runs in `~4.6 ms` with `0` `ResourceLimitError`. | `PO-EB-01` |
| `L1B-07` | `Ergonomics` | P1 | Cross-file / `function` | No cross-file `.policy` `import`/`export` or top-level `const` lookup tables (`KNIGHT`, `KING`, `ROOK`, `BISHOP`, `FILES`, `SQUARE_NAMES`). In `kind: 'function'`, `compileFunction` enforces 1 function per file, zero cross-file calls (`ir.ts:211`), only 3 value methods (`.size()`, `.toSet()`, `.removeAll(1)`), unexported `function` declaration for `detectPolicyKind()`, and quoted map literal keys (`'from': ''`, `check.ts:274`). | Merged `chess.ts` + `logic.ts` into single `policies/chess-logic.policy` (preventing engine duplication and round-trips); split 3 pure server helpers into 3 separate single-function `.policy` files without `export`; quoted all map keys. | `EF-EB-01`, `lane-0.md #4` |
| `L1B-08` | `Ergonomics` | P2 | Control flow / `loops` | `boundedModule` lacks `if/else` statements with early `return`, `break` in `bounded.fold`, and recursion (strict DAG). In `kind: 'function'` with `use extension loops;`, `for...of` rejects `let` bindings inside the loop body (`Expected not a keyword or "if"`) and braced `if (...) { return ...; }` (`Expected "return"`). | Unrolled 7-step short-circuiting DAGs (`ray1..ray7`, `vRay1..vRay7`, `slide1..slide7`), inflating `chess-logic.policy` to `856 L` (`29,693` sig chars) vs `342 L` original TS. | `EF-EB-03` |
| `L1B-09` | `Ergonomics` | P2 | Client runtime boundary | Shared runtime `data()` (`arcade-shared-runtime.generated.mjs:1169`) throws `Expected plain record data` on non-`Object.prototype` sibling properties (Firestore `Timestamp` / `Date` in `ChessDoc.createdAt`) and `Expected plain data` on explicit `undefined` object property values (`move.promotion: undefined`, partial `BoardMap`). `.policy` also lacks optional/default function params (`inCheck(pos, color = pos.turn)`). | Added `plainPosition`, `sanitizeMove`, and `stripUndefined` boundary projections in `src/chess.ts` and `src/logic.ts` (never passing `createdAt`), and explicit `color = pos.turn` default in `chess.ts:inCheck`. | `EF-EB-07`, `EF-EB-09`, `lane-0.md #9` |
| `L1B-10` | `Ergonomics` | P2 | Client / Map semantics | `.policy` `map == map` is insertion-order-independent and `map.keys()` returns codepoint-sorted keys (`arcade-shared-runtime.generated.mjs:268-277,1312-1317`), so JS `JSON.stringify(expected.board) !== JSON.stringify(doc.board)` canonical key-order check (`logic.ts:125`) cannot be expressed in `.policy`. | Combined `.policy` structural `expected.board == doc.board` with a 2-line `CANONICAL_SQUARES` (`a8..h1`) key-order check in thin `src/logic.ts:verifyMove`. | `EF-EB-09` (new Arcade nuance) |
| `L1B-11` | `Ergonomics` | P2 | Client / Map literals | No dynamic map construction (`Object.fromEntries`) or record spread (`{ ...r, k: v }`); `toMap(board)` and `fromMap(boardMap)` require explicit 64-entry enumerations. *(Positive note: 64 keys sits right at `MAX_SHAPE_KEYS = 64`, triggering canonical `_S0` with `0` `makeRecord()` fallbacks in both `chess-logic` and `chess-create`.)* | Wrote explicit 64-key static map literal in `toMap` and 64-elem array literal in `fromMap`. | `EF-EB-02` |
| `L1B-12` | `Ergonomics` | P2 | Client / Stdlib gaps | Missing `String.prototype.includes` (`castling.includes`), `Array.prototype.includes`, and safe `Number(str) -> NaN` (`int('a')` throws; `str[1]` throws on `''`). | Used `locate(str, sub) >= 0`, `omit(str, flag)` (single first-occurrence replace), `squareOfSafe` (digit lookup via `locate('0123456789', ch)`), and 1-line TS edge guards on `squareName`/`squareOf`. | `EF-EB-04`, `EF-EB-07` |
| `L1B-13` | `Ergonomics` | P2 | Numeric semantics | Integer `/` truncates toward zero (`-1n / 8n == 0n` vs `Math.floor(-1 / 8) == -1`), `math.floor` returns `float` requiring `int(math.floor(...))` before `[idx]` or `%`, and `int(math.floor(1.5))` truncates fractional JS numbers to `1`. | Used `int(math.floor(float(sq) / 8.0))` in public `squareName`/`attacked`, pure `BigInt` `sq / 8` for validated `0..63`, and `!Number.isInteger` TS guards in `squareName` and `isLegal`. | `SV-EB-01`, `SV-EB-02`, `lane-0.md #10` |
| `L1B-14` | `Ergonomics` | P2 | Rules / Bindings | Firestore `transition` has no prefix-binding fallback (`firestore.ts:78`): `chess-create` needs 11 and `chess-move` needs 23 exact dotted leaf bindings (34 total), including both `after.lastMove` and all 4 `after.lastMove.*` leaves listed parent-before-child for `provePolicy()`. | Listed all 34 exact dotted leaf bindings in `games/chess/policy.config.mjs` in parent-before-child insertion order. | `LG-EB-01`, `lane-0.md #6` |
| `L1B-15` | `Ergonomics` | P2 | Dialect & Emit | `boundedModule` rejects `use extension methods;` (`Unknown extension`), forbids parens on 1-arg arrows (`x => expr`), requires raw digit literals for `bounded.*` bounds, and emits untyped `unknown` `.d.mts` declarations. Separately, `FirestoreAssembler` emits unparenthesized top-level `\|\|` in `row.predicate` (`is_my_turn`, `turn_flipped`). | Omitted `use extension methods;` in `chess-logic.policy`, used unparenthesized 1-arg arrows and literal caps (`64`, `32`), added typed casts in thin wrappers, and relied on `compile-arcade-policies.mjs:1074` per-clause `(...)` wrapping. | `EF-EB-05`, `EF-EB-09`, `lane-0.md #3, #8` |
| `L1B-16` | `Ergonomics` | P2 | Engine Parity | Vendored `pyric-local-7.tgz` differs from `a36866ef2`/production on two surfaces: `evaluator.js:144-145` returns `null` (not `EvalError`) on missing map key / OOB `string[i]` (where `null != color` would evaluate `true`), and `evaluation-builtins.js:363-380` compiles `.matches()` with JS `RegExp` (rejecting RE2 inline flags like `(?s)`). | Guarded every `string[i]` with `is string && .size() >= k` and avoided `.matches()`/`.replace()` completely in chess server rules. | cf. `SV-EB-*` |
| `L1B-17` | `Ergonomics` | P3 | Scope Alignment (non-bug) | **Plan-vs-`66e14d4` divergence:** (1) `games/chess/src/chess.ts` has no 50-move rule (`halfmoveClock`) or insufficient-material draw (`Outcome` is strictly `'playing' \| 'checkmate' \| 'stalemate'`); (2) `games/chess/chess.rules:15-18` has zero sliding-ray, piece-geometry, or king-safety checks (`rules.test.ts:174,203` assert illegal knight slides and false checkmate claims are **allowed** and caught client-side by `verifyMove()`). Upstream's 9 king-safety claims live only in `policy-oracle/suites/arcade/chess/claims/`. | Preserved exact `66e14d4` behavior in both `chess-logic.policy` (explicitly asserting `K vs K`, `K+B vs K`, `K+N vs K`, `K+B vs K+B`, and 100-ply reversible knight shuffle all return `'playing'`) and `chess.rules` / server `.policy` files. | Scope note |

---

## 5. Wave 4B `tools/removal-probe.ts` Target Notes

- **Directly killable in `games/chess/chess-policy.generated.rules`:**
  - `chessCreateState`: all `11/11` clauses (e.g. `(request.resource.data.castling == 'KQkq')`, `(request.resource.data.prevBoard == request.resource.data.board)`).
  - `chessMoveCore`: `12/15` clauses (e.g. `move_incremented`, `turn_flipped`, `from_emptied`, `piece_arrived`, `board_keys_closed`, `board_diff_only_move_squares`, `prev_board_preserved`, `winner_matches_status`, `last_move_keys`).
  - Pure `function` helpers: `piece[0] == color`, `target[0] != color`, `target[1] != 'k'`, `promo in ['q', 'r', 'b', 'n']`, `piece == color + 'k'`, `from == 'e' + rank`, `to == enPassant`, `extra == [to[0] + from[1]]`.
- **Do NOT select as sole removal-probe target (masked identically to `66e14d4`):** `auth_present` (null-deref in `is_my_turn`), `is_playing` (pre-gated in `app/firestore.modules.rules:104`), `move_distinct_squares` (`from == to` already fails `from_emptied` + `piece_arrived`).
