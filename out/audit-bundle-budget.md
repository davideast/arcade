# Wave 4A Audit — Bundle Size, Shared-Runtime Dedup, Static Shapes, Hot-Step Latency, LOC & `EXPRESSION_BUDGET`

- **Generated (UTC):** `2026-11-30T15:14:24.761Z`
- **Generator Command:** `bun scripts/audit-arcade-metrics.mjs --write` (strictly read-only over `games/`, `packages/`, `app/`, `tools/`, and `out/baseline.json`)
- **Branch / Base Commit:** `experiment/arcade-policy-rewrite` off `66e14d4` (`66e14d4f4b0aeab22c05db8d748704dde053d2e5`)
- **Baseline Snapshot:** `out/baseline.json` (`schemaVersion: 1`, captured `2026-11-30T05:45:30Z`, commit `66e14d4`, SHA-256 `5610b833f962…`)
- **Offline Compiler (read-only):** `/usr/local/google/home/deast/repos/davideast/pyric-wt/goal-p2-policy-perf/packages/rules/dist/policy/index.js` (`HEAD 68e4f6aa1`, tree `4b2c1cbaa79b2b762537c8bfe703e12de3fb622f` == `a36866ef2`)
- **Host / Runtime:** Bun `1.3.14` (JSC) / Node `v24.16.0` (zlib reference probe only), `linux/x64`, 24 CPUs (`Intel(R) Xeon(R) CPU @ 2.20GHz`)

---

## 1. Executive Summary & Gate Check

> **Critical Rule (R5 — No Invented Thresholds):** Bundle size and hot-step latency values are measured and recorded **objectively** against `out/baseline.json` with **zero extra numeric pass/fail thresholds** beyond the four explicit contract gates below (plus exact deterministic output-parity assertions on the three hot-step benchmarks and byte/shape cross-checks against `games/*/out/lowering-report.json`).

| # | Contract Gate / Integrity Check | Requirement | Measured Value | Verdict |
|---:|---|---|---|:-:|
| 1 | **`EXPRESSION_BUDGET` (Firestore AST + lint)** | `< 1000` across all rules/blocks, `0` warnings, `0` compile-limit violations | Direct AST: max grant **`818`** (`/reversi/{matchId}`, 182 spare), max deny **`690`** (`/chess/{matchId}`, 310 spare), `0` warnings, `0` compile-limit violations; `tools/lint-rules.ts`: `EXPRESSION_BUDGET: 0 rules warned, largest estimate ~0 of 1000` *(see §6.2 regex caveat)* | **PASS** |
| 2 | **Shared `@pyric/rules` runtime dedup** | Strictly **`1×`** copy in `app/dist` | **`1×`** in `index-DvB-zMsr.js` (89/89 `.generated.mjs` use `@games/turn-net/policy-runtime`; 4/4 structural sentinels `1×`; 45 retained single-occ error literals `1×`, 6 tree-shaken `0×`, 24 multi-occ `bundle <= rt`, 1 verified `re2js` collision) | **PASS** |
| 3 | **Compiler / `compilePolicy` leakage** | **`0`** hits in `app/dist` | **`0 / 38`** compiler tokens in `index-DvB-zMsr.js` | **PASS** |
| 4 | **Server-sidecar / rules / RTDB leakage** | **`0`** hits in `app/dist` | **`0 / 253`** quoted transition requirements, **`0 / 22`** function-sidecar exports, **`0 / 252`** quoted unique underscore literals, **`0 / 8`** RTDB markers, **`0`** non-test sidecar imports | **PASS** |
| 5 | **Hot-step benchmark output parity** | 100% exact match vs `out/baseline.json` | `pool` (`249` frames + 32 ints), `airHockey` (`goals=1`, SHA `2089d31d…` on both variants), `chess` (3/3 move counts & sorted CSV SHA-256) | **PASS** |
| 6 | **Lowering-report disk cross-check** | 10/10 `schemaVersion=1`, exact bytes & 5 shape counters | `89/89` entries matched disk raw, Bun gz9, and independent shape parses (`0` mismatches); `202` managed outputs reconciled | **PASS** |
| 7 | **Storage / RTDB / Reversi live sentinels** | Storage parses, RTDB clean, 3 Reversi sentinels `<= cap` | Storage v2 parses; RTDB `ok=true` (0 errors, 2 root warnings); Reversi `671/671/668` `<=` `678/678/677` | **PASS** |

**Overall Gate Verdict:** **`PASS`** (0 failures).

**Objective Metric Highlights (R5 — informational, no extra threshold):**
- **JS Bundle (`index-DvB-zMsr.js`):** `2,748,374 B` → **`2,925,383 B`** raw (`+177,009 (+6.44%)`); Bun gz9 `659,958 B` → **`706,656 B`** (`+46,698 (+7.08%)`); Node gz6 `711,238 B` (`711.24 kB` Vite banner).
- **Static Shapes (all 89 modules / 12 browser):** `6` `_S<n>` constructors (`3` browser: `checkers`, `chess`, `uno`), `272` fast `new T()` (`258` browser), `11` `makeRecord` (`_o([`) fallbacks (`5` browser — **100% numeric-string keys** matching `ARRAY_INDEX_KEY_RE`), `222` `fRec` (`D(`) wraps.
- **Hot-Step Medians (vs. `66e14d4` pure TS):** `pool` break shot `3.4043 → 64.9712 ms` (**`19.085×`**); `airHockey` 1,000-tick `stepAndAutopilot` `0.7387 → 47.0574 ms` (**`63.703×`**), `stepOnly` `0.2196 → 25.4172 ms` (**`115.743×`**); `chess` combined 1,500-call batch `143.4922 → 895.8638 ms` (**`6.243×`**).
- **LOC & Lowering:** Baseline-mapped pure TS `3,145 → 3,995 L` (`+850 (+27.03%)`); hand-written game `.rules` `1,362 → 649 L` (`-713 (-52.35%)`); authored `.policy` `89` files / `6,269 L` / `206,501 B`; lowered Firestore `355/355` + `22/22` fn, Storage `7/7`, RTDB `43/50` (`7` `keys().hasOnly()` compiler residuals).
- **Peak Firestore AST Cost:** `maxGrant` `826 → 818` (`-8`), `maxDeny` `727 → 690` (`-37`), `EXPRESSION_LIBRARY_CALLS` info count `52 → 41` (`-11`).

---

## 2. Production Bundle (`app/dist`) & Shared-Runtime Deduplication vs. `out/baseline.json`

### 2.1 Dynamic `app/dist/` Asset Inventory & Zlib Reconciliation

`app/dist/assets/` was scanned dynamically (single JS chunk asserted: `1` JS file, `6` non-JS assets, plus `app/dist/index.html`). Both `out/baseline.json` (`gzipLevel: 9`) and `games/*/out/lowering-report.json` measure gzip under **Bun `1.3.14` `gzipSync(buf, { level: 9 })`**, so Bun gz9 is the apples-to-apples metric (confirmed by exact byte-for-byte match across all 6 unchanged non-JS assets: `50,752 B` raw / `47,944 B` Bun gz9, `identical=true`).

**Zlib engine note (Vite banner reconciliation):** Vite `6.4.3` runs under `node` and prints **Node `node:zlib` default level 6** divided by `1,000` (decimal kB). On `index-DvB-zMsr.js`: Bun gz9 = **`706,656 B`**, Node gz9 = `707,663 B`, Node gz6 = **`711,238 B`** (**`711.24 kB`** — matches Vite's CLI printout to the hundredth), and Bun gz6 = `716,396 B`.

| File (`app/dist/...`) | Raw (B) | Bun gz9 (B) | Bun gz6 (B) | Node gz9 (B) | Node gz6 (B) | Vite kB | SHA-256 (prefix) |
|---|---:|---:|---:|---:|---:|---:|---|
| `assets/index-DvB-zMsr.js` | 2,925,383 | 706,656 | 716,396 | 707,663 | 711,238 | 711.24 kB | `c7aec5360593…` |
| `assets/BattleshipSpriteSheet-BBWfs0BR.png` | 4,610 | 4,558 | 4,575 | 4,575 | 4,575 | 4.58 kB | `5e017bbd559d…` |
| `assets/SpriteSheet-BUIP7ojw.png` | 14,073 | 13,977 | 14,071 | 14,071 | 14,071 | 14.07 kB | `34d12ee3004f…` |
| `assets/Uno-CHvEw0Vh.png` | 11,154 | 10,606 | 10,693 | 10,689 | 10,689 | 10.69 kB | `e111dfe0fed5…` |
| `assets/index-Bn_h1pnp.css` | 7,571 | 5,448 | 5,440 | 5,432 | 5,432 | 5.43 kB | `f4f7ac151176…` |
| `assets/silkscreen-latin-400-normal-CtPo2yA5.woff2` | 8,404 | 8,427 | 8,427 | 8,427 | 8,427 | 8.43 kB | `e6c72ea47022…` |
| `assets/silkscreen-latin-400-normal-D0DfPJut.woff` | 4,940 | 4,928 | 4,941 | 4,937 | 4,937 | 4.94 kB | `45ba6922f8e9…` |
| `index.html` *(absent from `baseline.json`)* | 732 | 451 | 449 | 449 | 449 | 0.45 kB | `2d3f45eb1609…` |

| Bundle Slice | Baseline (`66e14d4`) Raw / Bun gz9 | Post-Rewrite Raw / Bun gz9 | Delta Raw | Delta Bun gz9 |
|---|---:|---:|---:|---:|
| **JS chunk** (`index-CriGYz2e.js` → `index-DvB-zMsr.js`) | `2,748,374 / 659,958 B` | **`2,925,383 / 706,656 B`** | **`+177,009 (+6.44%)`** | **`+46,698 (+7.08%)`** |
| **Non-JS assets (6 files)** | `50,752 / 47,944 B` | `50,752 / 47,944 B` | `0 (0.00%)` | `0 (0.00%)` |
| **`app/dist/index.html`** | *(not recorded in `out/baseline.json`)* | `732 / 451 B` | — | — |

- **Cited Wave 3 Iter 1 → Iter 2 delta (`sub_orch_w3/handoff.md` §2.5, historical context):** Iter 1 built `index-FsJ6o1qi.js` (`2,913,805 B` raw / `704,122 B` gz9); adding the pure-`.policy` packed Sokoban BFS evaluators (`evalNode4P`, `evalNode6PB`, `evalNode6PO`, `L3-11`) added `+11,578 B` (`+0.40%`) raw / `+2,534 B` (`+0.36%`) Bun gz9 to reach `index-DvB-zMsr.js`.

### 2.2 Hoisted Shared Runtime & Browser Modules vs. Tree-Shaken Sidecars

| Policy JS Category | Files | Exports | Raw (B) | Sum of Individual Bun gz9 (B) | Shipped in `app/dist`? |
|---|---:|---:|---:|---:|:-:|
| Shared runtime (`packages/turn-net/src/arcade-shared-runtime.generated.mjs`) | 1 | 103 | 76,366 | 20,438 | **Yes (1× hoisted)** |
| Browser `boundedModule` (`*.generated.mjs`) | 12 | 228 | 205,610 | 43,398 | **Yes** |
| **Subtotal — Vite policy JS input (runtime + 12 browser)** | **13** | **331** | **281,976** | **63,836** | **Yes** |
| Transition `policy` sidecars (`*.generated.mjs`) | 55 | 55 | 311,380 | 80,987 | No (tree-shaken) |
| Pure `function` sidecars (`*.generated.mjs`) | 22 | 22 | 26,654 | 13,107 | No (tree-shaken) |
| **Subtotal — Tree-shaken server-only sidecars** | **77** | **77** | **338,034** | **94,094** | **No** |
| RTDB lowered TS sidecar (`air-hockey-rtdb-lowered.generated.ts`) | 1 | 1 | 8,194 | — | No (tooling-only) |
| **All compiled `.generated.mjs` (excl. runtime)** | **89** | **305** | **543,644** | **137,492** | 12 yes / 77 no |

- **Shared runtime declaration:** `packages/turn-net/src/arcade-shared-runtime.generated.d.mts` is `121 L / 7,720 B` (compile-time types only, zero bundle cost). Shared runtime gzip under alternate settings: Bun gz6 = `20,718 B`, Node gz9 = `20,520 B`, Node gz6 = `20,556 B`.
- **Why net JS bundle growth (`+177,009 B` raw / `+46,698 B` gz9) is smaller than the `281,976 B` raw policy input:** Vite/esbuild minifies and tree-shakes dead exports (including 6 unused single-occurrence error branches in the shared runtime) and replaces the original hand-written pure-TS game logic bodies inside `games/*/src/`.
- **Elevator Brawl comparison (`GAP-LOG-ELEVATOR-BRAWL.md` `0096bef`, L47/L59, historical Node reference):** Elevator Brawl's 7 browser/sync modules + hoisted runtime totaled `354,438 B` raw / `77,539 B` gzip (runtime `76,374 B` raw / `20,562 B` gzip, 103 exports). Arcade's 12 browser modules across 10 games + hoisted runtime total **`281,976 B` raw / `63,836 B` Bun gz9** (runtime `76,366 B` raw / `20,438 B` Bun gz9, 103 exports) — **`-72,462 (-20.44%)` raw / `-13,703 (-17.67%)` gzip** vs. Elevator Brawl, using bare workspace alias `@games/turn-net/policy-runtime` (solving `EF-EB-10`). Without hoisting, duplicating `76,366 B` across 12 browser modules would have added `840,026 B` (`~820.3 KiB`) of redundant raw runtime code.

### 2.3 Shared-Runtime Single-Copy & Zero-Leakage Evidence

- **Import header check:** All **`89 / 89`** `.generated.mjs` files (including all **`12 / 12`** browser `boundedModule` files) import strictly `@games/turn-net/policy-runtime` on line `2` (line 1 is the `// GENERATED ...` banner).
- **Static non-test import graph (`96` `.ts/.tsx/.mts` files scanned under `app/src`, `packages/*/src`, `games/*/src`):** **`19`** production browser edges targeting strictly all **`12 / 12`** `boundedModule` files, **`1`** tooling-only edge (`games/air-hockey/src/rtdb-rules.ts` → `games/air-hockey/src/air-hockey-rtdb-lowered.generated.ts`, with **`0`** non-test imports of `rtdb-rules.ts`), **`0`** non-test imports of the 77 server sidecars, and **`83`** `*.test.ts` import edges.

| Structural Sentinel (quote/whitespace normalized) | Runtime Count | Bundle Count | Status |
|---|---:|---:|:-:|
| `Symbol("pyric.val")` | 1 | **1** | PASS (`1×`) |
| `Symbol("pyric.rec")` | 1 | **1** | PASS (`1×`) |
| `-(1n<<63n)` | 1 | **1** | PASS (`1×`) |
| `0123456789ABCDEF` | 1 | **1** | PASS (`1×`) |

- **Lexed explicit `fail|limit|Error('...')` runtime literals (`76` unique quoted literals in `packages/turn-net/src/arcade-shared-runtime.generated.mjs`):**
  - Retained single-occurrence (`rt=1, bundle=1`): **`45`** (unexpected `bundle > 1`: **`0`**).
  - Tree-shaken single-occurrence (`rt=1, bundle=0`): **`6`** (`"Expected a duration"`, `"Expected a set"`, `"Expected list or set"`, `"Timestamp out of range"`, `"Unknown duration unit"`, `"diff() requires a map"`).
  - Multi-occurrence (`rt > 1, bundle <= rt`): **`24`** (exceeded `bundle > rt`: **`0`**).
  - Known external-library collision (`re2js`): `"Illegal group reference"` — `rt=1`, `bundle=2` exact quoted / `3` bare substring (verified contexts: `,r+1>=s)throw new xi("Illegal group reference: group index is missing");const o` | `=r}else throw new xi("Illegal group reference");continue}r++}return i<s&&(t+=e.` | `0||p<"0"||p>"9")&&bt("Illegal group reference");let m=Number(p),g=d+2;for(;g<t.`).

| Leakage Check Family | Checked Markers | Matching Strategy | Hits in `index-DvB-zMsr.js` | Status |
|---|---:|---|---:|:-:|
| Compiler & rules-path tokens | 38 | Bare substring | **0** | **PASS** |
| Transition requirement names (412 included rows) | 253 | Exact quoted literal | **0** | **PASS** |
| Pure `function`-sidecar export names | 22 | Bare & quoted | **0** | **PASS** |
| Unique `>= 8`-char underscore literals in 77 sidecars | 252 | Exact quoted literal | **0** | **PASS** |
| RTDB generated markers | 8 | Bare substring | **0** | **PASS** |

*False-positive guard note:* Bare substring matching on transition requirement names is intentionally replaced by exact quoted-string lexing to exclude unrelated SDK identifier substrings (`"authenticated"` (3 bare hits, 0 exact quoted)).

---

## 3. Three-Tier Static-Shape Allocation Coverage (`*.generated.mjs`, All 10 Games)

`@pyric/rules` (`emit-shapes.js:6-8`, `emit-analyze.js:9,37-49`) emits record literals across three tiers, dynamically verified here by skipping line 1 (`// GENERATED ...`), extracting per-module import aliases from line 2 (`fM as T`, `makeRecord as _o`, `fRec as D`), and cross-checking all 5 counters against `games/*/out/lowering-report.json`:

1. **Tier 1 — Static shape constructor (`_S<n>`, `20 <= keys <= 64`, static non-index keys):** `function _S0(...)` with frozen export prototype `fMkSp` / `fRegSp`, allocated via `new _S0(...)`.
2. **Tier 2 — Fast-mode null-prototype record (`new T()` / `new _M()`, `keys < 20` or `> 64`, static non-index keys):** `(q=new T(),q.k=...,q)` (or bare `new T()` for empty `{}` literals); avoids dictionary mode in V8/JSC below `MIN_SHAPE_KEYS = 20`.
3. **Tier 3 — Dynamic record fallback (`makeRecord([` / `_o([`):** triggered when `canEmitStaticRecord` rejects a key — e.g. dynamic keys, forbidden keys, or numeric array-index keys matching `ARRAY_INDEX_KEY_RE = /^(?:0|[1-9]\d{0,9})$/`.
4. **Fallible record wrap (`fRec(` / `D(`):** scans `for (const k in o)` for `RuleError` when any field value expression is conservatively flagged `mayFail`.

### 3.1 Shipped Browser Modules (`12` `boundedModule` files)

| # | Module (`games/...`) | Prod TS Importer(s) | Exp | Raw B | Bun gz9 B | Sig / 131,072 (%) | `_S<n>` Ctor / Alloc | `new T()` Fast (max keys) | `_o([` Dyn | `D(` Fallible |
|---:|---|---|---:|---:|---:|---:|---|---|---:|---:|
| 1 | `tictactoe/src/tictactoe-logic.generated.mjs` | logic.ts | 10 | 4,593 | 1,345 | 2,047 (1.56%) | 0 | 5 (max 9) | 0 | 3 |
| 2 | `checkers/src/checkers-logic.generated.mjs` | checkers.ts, logic.ts | 16 | 13,759 | 3,539 | 8,800 (6.71%) | `_S0(32)` (1) | 15 (max 7) | 0 | 14 |
| 3 | `chess/src/chess-logic.generated.mjs` | chess.ts, logic.ts | 16 | 37,983 | 6,529 | 29,693 (22.65%) | `_S0(64)` (1) | 33 (max 11) | 0 | 32 |
| 4 | `reversi/src/reversi-logic.generated.mjs` | logic.ts, reversi.ts | 30 | 16,881 | 3,585 | 11,032 (8.42%) | 0 | 14 (max 8) | 1 | 11 |
| 5 | `pool/src/pool-physics.generated.mjs` | physics.ts | 7 | 15,480 | 3,498 | 9,680 (7.39%) | 0 | 20 (max 5) | 0 | 18 |
| 6 | `pool/src/pool-logic.generated.mjs` | logic.ts | 9 | 4,625 | 1,390 | 2,275 (1.74%) | 0 | 6 (max 11) | 0 | 3 |
| 7 | `sokoban/src/sokoban.generated.mjs` | logic.ts, sokoban.ts | 27 | 41,657 | 7,581 | 24,871 (18.98%) | 0 | 50 (max 7) | 0 | 42 |
| 8 | `battleship/src/battleship-logic.generated.mjs` | logic.ts | 18 | 9,183 | 2,233 | 4,796 (3.66%) | 0 | 13 (max 11) | 0 | 13 |
| 9 | `uno/src/uno.generated.mjs` | cards.ts, logic.ts | 25 | 19,119 | 4,610 | 10,152 (7.75%) | `_S0(63)` (1) | 18 (max 14) | 0 | 17 |
| 10 | `yacht/src/yacht.generated.mjs` | logic.ts, scoring.ts | 35 | 21,940 | 4,406 | 11,871 (9.06%) | 0 | 32 (max 17; 4 bare `{}`) | 4 | 25 |
| 11 | `air-hockey/src/air-hockey-physics.generated.mjs` | autopilot.ts, physics.ts | 17 | 11,867 | 2,847 | 6,776 (5.17%) | 0 | 24 (max 5) | 0 | 20 |
| 12 | `air-hockey/src/air-hockey-logic.generated.mjs` | logic.ts | 18 | 8,523 | 1,835 | 3,842 (2.93%) | 0 | 28 (max 5) | 0 | 24 |
| **Σ** | **12 browser modules** | **19 prod edges** | **228** | **205,610** | **43,398** | **max 22.65%** | **3 / 3** | **258** | **5** | **222** (85.1%) |

### 3.2 Tree-Shaken Server Sidecars (`77` files: `55` `policy` + `22` `function`) & Grand Totals

| Category | Files | Raw B | Bun gz9 B | `_S<n>` Ctor / Alloc | `new T()` Fast | `_o([` Dyn | `D(` Fallible |
|---|---:|---:|---:|---:|---:|---:|---:|
| Shipped browser (`boundedModule`) | 12 | 205,610 | 43,398 | 3 / 3 | 258 | 5 | 222 |
| Test-only `policy` sidecars | 55 | 311,380 | 80,987 | 2 / 2 | 9 | 3 | 0 |
| Test-only `function` sidecars | 22 | 26,654 | 13,107 | 1 / 1 | 5 | 3 | 0 |
| Subtotal — all sidecars | 77 | 338,034 | 94,094 | 3 / 3 | 14 | 6 | 0 |
| **Grand Total (all `.generated.mjs`)** | 89 | 543,644 | 137,492 | 6 / 6 | 272 | 11 | 222 |

*Non-zero shape sidecars (12 of 77):* `checkers-single-hop` (function: _S0(32)); `checkers-create` (policy: _S0(32), 1 `new T()`); `chess-create` (policy: _S0(64), 1 `new T()`); `reversi-create` (policy: 2 `new T()`, 1 `_o([`); `reversi-pass` (policy: 1 `new T()`); `pool-create` (policy: 1 `new T()`); `sokoban-score` (policy: 2 `_o([`); `yacht-start-scores` (function: 4 `new T()`); `yacht-empty-nonces` (function: 3 `_o([`); `yacht-points` (function: 1 `new T()`); `yacht-create` (policy: 2 `new T()`); `air-hockey-create` (policy: 1 `new T()`).

### 3.3 Complete `makeRecord` (`_o([`) Fallback Audit (11 / 11 Numeric-String Keys)

Every single dynamic fallback site across all 89 generated modules satisfies `allKeysNumericIndex === true` (**`11 / 11`**, `0` truly dynamic computed keys):

| # | Module | Scope | Keys | Sample Keys | All Match `ARRAY_INDEX_KEY_RE`? |
|---:|---|---|---:|---|:-:|
| 1 | `reversi/src/reversi-logic.generated.mjs` | Browser | 64 | '11', '12', '13', '14', …, '87', '88' | Yes |
| 2 | `reversi/src/reversi-create.generated.mjs` | Sidecar (policy) | 64 | '81', '82', '83', '84', …, '17', '18' | Yes |
| 3 | `sokoban/src/sokoban-score.generated.mjs` | Sidecar (policy) | 6 | '1', '2', '3', '4', …, '5', '7' | Yes |
| 4 | `sokoban/src/sokoban-score.generated.mjs` | Sidecar (policy) | 6 | '1', '2', '3', '4', …, '5', '7' | Yes |
| 5 | `yacht/src/yacht.generated.mjs` | Browser | 1 | '0' | Yes |
| 6 | `yacht/src/yacht.generated.mjs` | Browser | 2 | '0', '1' | Yes |
| 7 | `yacht/src/yacht.generated.mjs` | Browser | 3 | '0', '1', '2' | Yes |
| 8 | `yacht/src/yacht.generated.mjs` | Browser | 4 | '0', '1', '2', '3' | Yes |
| 9 | `yacht/src/yacht-empty-nonces.generated.mjs` | Sidecar (function) | 2 | '0', '1' | Yes |
| 10 | `yacht/src/yacht-empty-nonces.generated.mjs` | Sidecar (function) | 3 | '0', '1', '2' | Yes |
| 11 | `yacht/src/yacht-empty-nonces.generated.mjs` | Sidecar (function) | 4 | '0', '1', '2', '3' | Yes |

### 3.4 Dedicated Game & Physics Shape Callouts

- **`pool` physics (`pool-physics.generated.mjs`):** `0` `_S<n>`, **`0` `_o([`**, **`20` fast `new T()`** (max **5** keys `< 20` threshold), `18` `D(` wraps (`90.0%`). Record layouts: 11× `[on,x,y,vx,vy]`, 1× `[balls,newlyPotted,scratch,scratchFrame]`, 3× `[found,px,py]`, 3× `[balls,frames,moving]`, 1× `[x,y]`, 1× `[balls,initOn]`.
- **`air-hockey` physics (`air-hockey-physics.generated.mjs`):** `0` `_S<n>`, **`0` `_o([`**, **`24` fast `new T()`** (max **5** keys `< 20` threshold), `20` `D(` wraps (`83.3%`). Record layouts: 2× `[puck,host,guest,score,tick]`, 6× `[x,y,vx,vy]`, 2× `[minX,maxX,minY,maxY]`, 2× `[mine,target,dx,dy]`, 7× `[x,y]`, 3× `[host,guest]`, 2× `[world,goal]`.
- **`checkers` (`checkers-logic.generated.mjs`):** Browser emits `1× _S0(32)` (`b8, d8, f8, h8, …, c1, e1, g1`), `15` `new T()` (max 7), `0` `_o([`, `14` `D(`; two test-only sidecars (`checkers-create`, `checkers-single-hop`) add `2× _S0(32)`.
- **`chess` (`chess-logic.generated.mjs`):** Browser emits `1× _S0(64)` (`a8, b8, c8, d8, …, f1, g1, h1`), `33` `new T()` (max 11), `0` `_o([`, `32` `D(`; test-only sidecar `chess-create` adds `1× _S0(64)`.
- **`uno` (`uno.generated.mjs`):** Browser emits `1× _S0(63)` (`card-r0, card-r1, card-r2, …, card-back, card-xw, card-x+`), `18` `new T()` (max 14), `0` `_o([`, `17` `D(`. Zero sidecar allocations.
- **`reversi` (`reversi-logic.generated.mjs`):** `0` `_S<n>`, `14` `new T()` (max 8), **`1` `_o([`** (64-key `'11'..'88'` board map disqualified from `_S0(64)` solely by `ARRAY_INDEX_KEY_RE`), `11` `D(`; sidecar `reversi-create` has the matching 64-key `'81'..'18'` initial board fallback.
- **`yacht` (`yacht.generated.mjs`):** `0` `_S<n>`, `32` `new T()` (max 17, including **4** bare `new T()` empty `{}` literals), **`4` `_o([`** (`'0'..'3'` seat maps for 1–4 players), `25` `D(`; sidecar `yacht-empty-nonces` adds `3` `_o([` (`'0'..'3'`).
- **`sokoban` *(post-Wave 3 Iter 2)* (`sokoban.generated.mjs`):** `41,657 B` raw / `7,581 B` gz9, `611 L`, `27` exports, **`0` `_o([`**, `50` `new T()` (max 7), `42` `D(` (both `sokoban` `_o([` fallbacks live strictly in test-only sidecar `sokoban-score.generated.mjs` for `'1'..'7'` level minima tables). Live verification of all 6 BFS hot-path evaluators:

| Export | Impl | Direct `new T()` / `_o([` / `D(` | Transitive `new T()` / `_o([` / `D(` | Reachable Helpers |
|---|---|---:|---:|---|
| `evalNode4` | `entry27 → p27` | 0 / 0 / 0 | 0 / 0 / 0 | `p23`, `p25`, `p27` |
| `evalNode6` | `entry28 → p28` | 0 / 0 / 0 | 0 / 0 / 0 | `p24`, `p26`, `p28` |
| `evalNode` | `entry47 → p47` | 0 / 0 / 0 | 0 / 0 / 0 | `p11`, `p21`, `p22`, `p23`, `p24`, `p25`, `p26`, `p27`, `p28`, `p38`, `p4`, `p47` |
| `evalNode4P` | `entry32 → p32` | 0 / 0 / 0 | 0 / 0 / 0 | `p29`, `p30`, `p31`, `p32` |
| `evalNode6PB` | `entry36 → p36` | 0 / 0 / 0 | 0 / 0 / 0 | `p33`, `p34`, `p35`, `p36` |
| `evalNode6PO` | `entry37 → p37` | 0 / 0 / 0 | 0 / 0 / 0 | `p33`, `p34`, `p35`, `p37` |

### 3.5 Significant-Character Budget Utilization (All `89` `.policy` Files)

| IR Kind | Entries | Sig Cap (`rawCap`) | Total Sig Chars | Top 3 Highest Utilization | Minimum Utilization |
|---|---:|---:|---:|---|---|
| `module` | 12 | 131,072 (524,288) | 125,835 | `chess-logic` 29,693 (**22.65%**); `sokoban` 24,871 (**18.98%**); `yacht` 11,871 (**9.06%**) | `tictactoe-logic` 2,047 (1.56%) |
| `transition` | 55 | 32,768 (131,072) | 41,713 | `pool-shot-core` 2,708 (**8.26%**); `air-hockey-rtdb-frame` 1,983 (**6.05%**); `reversi-create` 1,816 (**5.54%**) | `uno-signed-in` 83 (0.25%) |
| `function` | 22 | 16,384 (65,536) | 8,922 | `battleship-fleet-valid` 1,000 (**6.10%**); `uno-play-card-check` 770 (**4.70%**); `yacht-points` 695 (**4.24%**) | `reversi-placement-check` 132 (0.81%) |

---

## 4. Quiescent Hot-Step Latency Benchmarks vs. `out/baseline.json`

- **Host load average (`os.loadavg()`):** pre-run `[1, 0.92, 0.98]`, post-run `[1.63, 1.09, 1.03]` (uncontended, solo Bun `1.3.14` process on 24 CPUs).
- **Clock & percentile formulas:** `performance.now() (ms, rounded to 4 decimals)`; `medianMs`: `even n: (sorted[n/2 - 1] + sorted[n/2]) / 2; odd n: sorted[(n - 1) / 2]`; `p95Ms`: `nearest-rank: sorted[Math.min(n - 1, Math.ceil(0.95 * n) - 1)]` (index `18` of `20` for `pool`/`chess`, index `47` of `50` for `airHockey`).
- **R5 reminder:** Latency ratios below are objective measurements; **only** exact output-parity against `out/baseline.json` is gated (`parityOk = true`).

### 4.1 Exact Output-Parity Verification

| Benchmark | Reference Target (`out/baseline.json`) | Live Verification Result | Match |
|---|---|---|:-:|
| `pool` break shot | `validShot=true`, `frames=249`, `newlyPotted=[]`, `scratch=false`, 32 exact ints | `frames=249`, `newlyPotted=[]`, `scratch=false`, 32/32 `Object.is` exact | **EXACT** |
| `airHockey` (`stepAndAutopilot`) | `goals=1`, `finalWorldJsonSha256` | `goals=1`, SHA-256 `2089d31dba946ecd…` (deep `Object.is`: `true`) | **EXACT** |
| `airHockey` (`stepOnly`) | `goals=1`, `finalWorldJsonSha256` | `goals=1`, SHA-256 `2089d31dba946ecd…` (deep `Object.is`: `true`) | **EXACT** |
| `chess` `posStarting` | sorted `"from->to[promo]"` CSV SHA-256 | `moves=20`, `inCheck=false`, `ep=-1`, SHA-256 `feb4c4c60c42f6d5…` | **EXACT** |
| `chess` `posMidgameCheck` | sorted `"from->to[promo]"` CSV SHA-256 | `moves=7`, `inCheck=true`, `ep=-1`, SHA-256 `04333d76b6396ae2…` | **EXACT** |
| `chess` `posCastlingEnPassant` | sorted `"from->to[promo]"` CSV SHA-256 | `moves=42`, `inCheck=false`, `ep=21`, `e1->g1`/`e1->c1`/`e5->f6` present, SHA-256 `580ed2283c9a77a2…` | **EXACT** |

### 4.2 Latency Table — Post-Rewrite vs. Baseline (`66e14d4`, ms)

| Benchmark (warmup / iters) | Metric | `min` | `median` | `mean` | `p95` | `max` |
|---|---|---:|---:|---:|---:|---:|
| **pool break shot (3w / 20i)** | Baseline | 3.3269 | 3.4043 | 3.4223 | 3.5387 | 3.6257 |
| | Post-rewrite | 54.4529 | **64.9712** | 64.7393 | 73.1792 | 75.3041 |
| | Δ (ms) / Factor | 16.37× | **+61.5669 (19.09×)** | +61.3170 (18.92×) | +69.6405 (20.68×) | 20.77× |
| **airHockey stepAndAutopilot (5w / 50i × 1,000 ticks)** | Baseline | 0.4051 | 0.7387 | 0.9521 | 2.0941 | 3.3780 |
| | Post-rewrite | 44.0175 | **47.0574** | 47.1774 | 51.3377 | 53.4180 |
| | Δ (ms) / Factor | 108.66× | **+46.3187 (63.70×)** | +46.2253 (49.55×) | +49.2436 (24.52×) | 15.81× |
| **airHockey stepOnly (5w / 50i × 1,000 ticks)** | Baseline | 0.1949 | 0.2196 | 0.3480 | 0.6592 | 1.6974 |
| | Post-rewrite | 24.7621 | **25.4172** | 25.9396 | 27.8943 | 29.7903 |
| | Δ (ms) / Factor | 127.05× | **+25.1976 (115.74×)** | +25.5916 (74.54×) | +27.2351 (42.31×) | 17.55× |
| **chess combined (3w / 20i × 1,500 calls)** | Baseline | 140.8122 | 143.4922 | 144.1401 | 147.4968 | 149.4528 |
| | Post-rewrite | 874.4344 | **895.8638** | 901.4098 | 937.3080 | 952.4856 |
| | Δ (ms) / Factor | 6.21× | **+752.3716 (6.24×)** | +757.2697 (6.25×) | +789.8112 (6.36×) | 6.37× |
| **chess posStarting (3w / 20i × 500 calls)** | Baseline | 23.6493 | 25.7292 | 26.2831 | 30.7184 | 32.7690 |
| | Post-rewrite | 165.4067 | **174.2859** | 177.2429 | 185.5261 | 226.9447 |
| | Δ (ms) / Factor | 6.99× | **+148.5567 (6.77×)** | +150.9598 (6.74×) | +154.8077 (6.04×) | 6.93× |
| **chess posMidgameCheck (3w / 20i × 500 calls)** | Baseline | 52.3089 | 54.1885 | 54.7424 | 58.8452 | 61.6971 |
| | Post-rewrite | 299.7553 | **307.4226** | 307.7709 | 315.7164 | 316.4517 |
| | Δ (ms) / Factor | 5.73× | **+253.2341 (5.67×)** | +253.0285 (5.62×) | +256.8712 (5.37×) | 5.13× |
| **chess posCastlingEnPassant (3w / 20i × 500 calls)** | Baseline | 57.4589 | 59.5366 | 59.5222 | 60.9829 | 63.2198 |
| | Post-rewrite | 384.5569 | **395.9697** | 395.8002 | 405.6582 | 415.2875 |
| | Δ (ms) / Factor | 6.69× | **+336.4331 (6.65×)** | +336.2780 (6.65×) | +344.6753 (6.65×) | 6.57× |

### 4.3 Derived Per-Step / Frame-Budget Context

- **`pool` break shot:** `64.9712 ms` median for a full 249-frame break shot (`260.9 µs/frame`; computed once per shot when the player strikes, not every render frame).
- **`air-hockey` 1,000 ticks (60 Hz = 16.67 s of game time):** `stepAndAutopilot` median `47.0574 ms` (`47.06 µs/tick`), `stepOnly` median `25.4172 ms` (`25.42 µs/tick`); derived `2× autopilot()` share ≈ `21.6402 ms` per 1,000 ticks (`46.0%` of combined median). Even combined, 1 physics tick consumes `0.28%` of a 16.67 ms 60 Hz frame.
- **`chess` `legalMoves()`:** Combined median `895.8638 ms` / 1,500 calls = **`597.2 µs/call`** (vs. baseline `95.7 µs/call`). Note `games/chess/src/chess.ts` is imported directly (not the lobby `() => []` stub at `games/chess/src/logic.ts:147`).

### 4.4 Supplementary Cited Telemetry: Sokoban BFS Optimization (Wave 3 Iter 2 — Not Re-Run in Lane 4A)

*Clearly labeled non-4A citation from `sub_orch_w3/handoff.md` (§2.1, §3) and `w3_worker_2/handoff.md` (`L3-11`); the ~45 s full Microban 7 BFS is intentionally not re-executed inside `scripts/audit-arcade-metrics.mjs` to keep the audit crisp:*

- **Microban 7 workload (`7×8 = 56`, 6 boxes):** `3,774,130` expanded nodes, `4,240,908` `seen` entries, `1,851,091` pushes, `9,722,019` walks, `3,523,406` blocked (`92.8%` of `200,000` sampled states have `<= 1` push: `53.8%` 0-push, `39.0%` 1-push).
- **Interleaved 3-round raw micro-benchmark (`100%` parity on `5,000` states):** Wave 3 Iter 1 `evalNode6` (`V0`, 11 args) `3.72–4.13 µs/call` → Iter 2 `evalNode6PB` (7 `BigInt32` args, interior walls) **`2.25 µs/call`** (`-45.5%`, `1.84×`) → Iter 2 `evalNode6PO` (5 `BigInt32` args, solid-perimeter open-interior room, zero `walls`/`goals` WeakMap, zero `fIx`, zero HeapBigInt) **`1.40 µs/call`** (**`-66.0%`**, **`2.95×`**).
- **End-to-end `games/sokoban/src/logic.test.ts:51` (`60,000 ms` test cap):** Pure TS baseline (`66e14d4`, `out/gaps/lane-1e.md:55`) **`29.37 s`** (`29,374 ms`) → Wave 3 Iter 1 solo `55.08–55.19 s`, full 26-suite **`63.51 s` (Rev1) / `71.69 s` (W1) FAIL** → Wave 3 Iter 2 solo **`42.81 s`** (`1.46×` base), 3-file `games/sokoban/` **`43.14 s`**, uncontended full 26-suite **`45.40 s` (W2) – `48.15 s` (Rev2) PASS `< 60 s`** (`1.55×–1.64×` base; cross-suite GC penalty reduced from `+8.42..16.50 s` to `+2.26..2.58 s`).

---

## 5. Before / After LOC & Lowered vs. Residual Counts (All 10 Games + Shared/Merged Rules)

Counting method (matching `out/baseline.json:147`): **`newline count (wc -l, LF-terminated)`** (raw `0x0A` byte count). Trailing-LF check across all 21 baseline-mapped TS files and 11 baseline-mapped hand-written `.rules` files: **`0` missing trailing LF**.

### 5.1 Per-Game Apples-to-Apples LOC & New Policy/Generated Footprint

| Game | Base TS | Post TS | Δ TS | Base `.rules` | Post `.rules` | Δ `.rules` | `.policy` (N / L / B) | Peak Sig % | `config` L | `.gen.mjs` (N / L) | `.gen.d.mts` (N / L) | `.gen.rules` (N / L) | `.gen.ts` L | Parity Test L |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `tictactoe` | 56 | 58 | +2 | 96 | 55 | -41 | 5 / 186 / 5,483 | 3.44% | 79 | 5 / 392 | 5 / 179 | 1 / 37 | — | 421 |
| `checkers` | 223 | 445 | +222 | 103 | 49 | -54 | 5 / 438 / 14,627 | 6.71% | 79 | 5 / 624 | 5 / 135 | 1 / 41 | — | 1,172 |
| `chess` | 342 | 254 | -88 | 103 | 52 | -51 | 6 / 997 / 38,110 | 22.65% | 98 | 6 / 1,252 | 6 / 139 | 1 / 52 | — | 795 |
| `reversi` | 296 | 348 | +52 | 170 | 122 | -48 | 7 / 454 / 17,250 | 8.42% | 115 | 7 / 881 | 7 / 207 | 1 / 61 | — | 922 |
| `pool` | 367 | 233 | -134 | 149 | 49 | -100 | 6 / 693 / 20,816 | 8.26% | 113 | 6 / 971 | 6 / 238 | 1 / 57 | — | 748 |
| `sokoban` | 314 | 632 | +318 | 67 | 28 | -39 | 4 / 766 / 31,309 | 18.98% | 74 | 4 / 957 | 4 / 192 | 2 / 39 | — | 1,075 |
| `battleship` | 185 | 351 | +166 | 171 | 58 | -113 | 11 / 487 / 14,368 | 6.10% | 234 | 11 / 1,204 | 11 / 511 | 1 / 115 | — | 997 |
| `uno` | 272 | 549 | +277 | 202 | 111 | -91 | 19 / 743 / 22,571 | 7.75% | 289 | 19 / 1,380 | 19 / 700 | 1 / 155 | — | 1,098 |
| `yacht` | 409 | 448 | +39 | 224 | 84 | -140 | 15 / 748 / 21,442 | 9.06% | 228 | 15 / 1,477 | 15 / 494 | 1 / 134 | — | 1,053 |
| `air-hockey` | 681 | 677 | -4 | 77 | 41 | -36 | 11 / 757 / 20,525 | 6.05% | 205 | 11 / 1,592 | 11 / 527 | 1 / 36 | 95 | 841 |
| **Totals** | **3,145** | **3,995** | **+850 (+27.03%)** | **1,362** | **649** | **-713 (-52.35%)** | **89 / 6,269 / 206,501** | **22.65%** | **1,514** | **89 / 10,730** | **89 / 3,322** | **11 / 727** | **95** | **9,122** |

- **Pure TS sub-groups:** `logic.ts` (10 files): `1,545 → 2,259 L` (`+714 (+46.21%)`); helper TS (10 files incl. `yacht/src/sha256.ts` `62 L`): `1,376 → 1,407 L` (`+31 (+2.25%)`); `rtdb-rules.ts` (1 file): `224 → 329 L` (`+105 (+46.88%)`).
- **Why thin TS wrappers grew `+850 L` while `.rules` shrank `-713 L`:** Core algorithm helpers shrank substantially (`pool/src/physics.ts` `238 → 119`, `chess/src/chess.ts` `199 → 101`, `air-hockey/src/physics.ts` `238 → 142`, `yacht/src/scoring.ts` `86 → 58`), while wrapper `logic.ts` files grew to add strict boundary sanitization required by `@pyric/rules` (`undefined`-key stripping, non-plain Firestore `Timestamp` projection, `4096` string/list chunking/caps, `256` `range()` guards, typed adapters over `unknown` `.d.mts` stubs), plus `sokoban/src/sokoban.ts` (`188 → 492 L`, incl. Wave 3 Iter 2 packed-BFS adapter) and `air-hockey/src/rtdb-rules.ts` (`224 → 329 L`, `compatRtdbExpr()` for vendored `alpha.24` `RtdbExpr.ohm` precedence).
- **Managed compiler output reconciliation (`policies:check`):** `89` `.generated.mjs` + `89` `.generated.d.mts` + `11` `.generated.rules` (`50,253 B`) + `1` `.generated.ts` (`8,194 B`) + `2` shared runtime (`arcade-shared-runtime.generated.mjs` `1,829 L / 76,366 B`, `.d.mts` `121 L / 7,720 B`) + `10` `lowering-report.json` = **`202` managed outputs**.
- **Test fixtures excluded from authored LOC:** `10` `*-golden-tape.json` files totaling `6,895,456 B` (5 compact single-line JSON files without trailing LF: `checkers-golden-tape.json`, `chess-golden-tape.json`, `battleship-golden-tape.json`, `uno-golden-tape.json`, `yacht-golden-tape.json`).

### 5.2 Exact 21 Baseline Pure TS & 11 Hand-Written `.rules` Per-File Diff

| Game | Group | File | Baseline L / B | Post-Rewrite L / B | Δ L | Δ B |
|---|---|---|---:|---:|---:|---:|
| `tictactoe` | `logic` | `games/tictactoe/src/logic.ts` | 56 / 1,760 | 58 / 1,928 | +2 | +168 |
| `tictactoe` | `rules` | `games/tictactoe/tictactoe.rules` | 96 / 3,475 | 55 / 1,805 | -41 | -1,670 |
| `checkers` | `logic` | `games/checkers/src/logic.ts` | 94 / 3,676 | 278 / 9,967 | +184 | +6,291 |
| `checkers` | `helper` | `games/checkers/src/checkers.ts` | 129 / 4,665 | 167 / 5,549 | +38 | +884 |
| `checkers` | `rules` | `games/checkers/checkers.rules` | 103 / 4,808 | 49 / 1,884 | -54 | -2,924 |
| `chess` | `logic` | `games/chess/src/logic.ts` | 143 / 5,082 | 153 / 4,930 | +10 | -152 |
| `chess` | `helper` | `games/chess/src/chess.ts` | 199 / 7,865 | 101 / 3,339 | -98 | -4,526 |
| `chess` | `rules` | `games/chess/chess.rules` | 103 / 5,325 | 52 / 1,945 | -51 | -3,380 |
| `reversi` | `logic` | `games/reversi/src/logic.ts` | 174 / 6,568 | 223 / 7,532 | +49 | +964 |
| `reversi` | `helper` | `games/reversi/src/reversi.ts` | 122 / 4,568 | 125 / 4,536 | +3 | -32 |
| `reversi` | `rules` | `games/reversi/reversi.rules` | 170 / 14,196 | 122 / 11,077 | -48 | -3,119 |
| `pool` | `logic` | `games/pool/src/logic.ts` | 129 / 4,846 | 114 / 3,821 | -15 | -1,025 |
| `pool` | `helper` | `games/pool/src/physics.ts` | 238 / 7,671 | 119 / 3,558 | -119 | -4,113 |
| `pool` | `rules` | `games/pool/pool.rules` | 149 / 5,950 | 49 / 1,583 | -100 | -4,367 |
| `sokoban` | `logic` | `games/sokoban/src/logic.ts` | 126 / 5,459 | 140 / 5,127 | +14 | -332 |
| `sokoban` | `helper` | `games/sokoban/src/sokoban.ts` | 188 / 6,429 | 492 / 15,977 | +304 | +9,548 |
| `sokoban` | `rules` | `games/sokoban/sokoban.rules` | 67 / 2,734 | 28 / 1,062 | -39 | -1,672 |
| `battleship` | `logic` | `games/battleship/src/logic.ts` | 185 / 6,220 | 351 / 12,427 | +166 | +6,207 |
| `battleship` | `rules` | `games/battleship/battleship.rules` | 171 / 7,445 | 58 / 1,744 | -113 | -5,701 |
| `uno` | `logic` | `games/uno/src/logic.ts` | 192 / 6,962 | 444 / 15,505 | +252 | +8,543 |
| `uno` | `helper` | `games/uno/src/cards.ts` | 80 / 2,880 | 105 / 3,869 | +25 | +989 |
| `uno` | `rules` | `games/uno/uno.rules` | 194 / 9,189 | 103 / 3,800 | -91 | -5,389 |
| `uno` | `rules` | `games/uno/uno-shared.rules` | 8 / 211 | 8 / 249 | 0 | +38 |
| `yacht` | `logic` | `games/yacht/src/logic.ts` | 261 / 11,284 | 328 / 12,029 | +67 | +745 |
| `yacht` | `helper` | `games/yacht/src/scoring.ts` | 86 / 2,679 | 58 / 1,530 | -28 | -1,149 |
| `yacht` | `helper` | `games/yacht/src/sha256.ts` | 62 / 2,718 | 62 / 2,718 | 0 | 0 |
| `yacht` | `rules` | `games/yacht/yacht.rules` | 224 / 9,758 | 84 / 3,240 | -140 | -6,518 |
| `air-hockey` | `logic` | `games/air-hockey/src/logic.ts` | 185 / 7,913 | 170 / 5,903 | -15 | -2,010 |
| `air-hockey` | `helper` | `games/air-hockey/src/physics.ts` | 238 / 8,403 | 142 / 4,534 | -96 | -3,869 |
| `air-hockey` | `helper` | `games/air-hockey/src/autopilot.ts` | 34 / 1,763 | 36 / 1,438 | +2 | -325 |
| `air-hockey` | `rtdb` | `games/air-hockey/src/rtdb-rules.ts` | 224 / 8,168 | 329 / 10,696 | +105 | +2,528 |
| `air-hockey` | `rules` | `games/air-hockey/airhockey.rules` | 77 / 3,288 | 41 / 1,219 | -36 | -2,069 |

### 5.3 Shared & Merged `rulesArtifacts` vs. `out/baseline.json`

| Artifact | Baseline (`66e14d4`) L / B | Post-Rewrite L / B | Δ L | Δ B |
|---|---:|---:|---:|---:|
| `app/firestore.rules` | 648 / 101,634 | 670 / 108,961 | +22 (+3.40%) | +7,327 (+7.21%) |
| `app/storage.rules` | 21 / 2,130 | 24 / 2,464 | +3 (+14.29%) | +334 (+15.68%) |
| `app/database.rules.json` | 110 / 7,484 | 110 / 8,786 | 0 (0.00%) | +1,302 (+17.40%) |
| `app/firestore.modules.rules` | 157 / 8,656 | 157 / 8,656 | 0 (0.00%) | 0 (0.00%) |
| `app/storage.modules.rules` | 63 / 3,099 | 59 / 2,937 | -4 (-6.35%) | -162 (-5.23%) |
| `packages/turn-net/rematch.rules` | 47 / 2,202 | 47 / 2,202 | 0 (0.00%) | 0 (0.00%) |

### 5.4 Three-Way Lowered vs. Compiler-Residual vs. Thin-Wrapper-Residual Matrix

| Game | Entries (`bm/fn/pol`) | FS Reqs | FS `compileFunction` | Storage Reqs | RTDB Reqs | Max TU |
|---|---:|---:|---:|---:|---:|---:|
| `tictactoe` | 5 (1/1/3) | 18/18 | 1/1 | 0/0 | 0/0 | 166 |
| `checkers` | 5 (1/2/2) | 18/18 | 2/2 | 0/0 | 0/0 | 129 |
| `chess` | 6 (1/3/2) | 26/26 | 3/3 | 0/0 | 0/0 | 132 |
| `reversi` | 7 (1/3/3) | 31/31 | 3/3 | 0/0 | 0/0 | 132 |
| `pool` | 6 (2/0/4) | 39/39 | 0/0 | 0/0 | 0/0 | 81 |
| `sokoban` | 4 (1/0/3) | 16/16 | 0/0 | 7/7 | 0/0 | 24 |
| `battleship` | 11 (1/1/9) | 62/62 | 1/1 | 0/0 | 0/0 | 343 |
| `uno` | 19 (1/6/12) | 57/57 | 6/6 | 0/0 | 0/0 | 180 |
| `yacht` | 15 (1/6/8) | 66/66 | 6/6 | 0/0 | 0/0 | 173 |
| `air-hockey` | 11 (2/0/9) | 22/22 | 0/0 | 0/0 | 43/50 (**7 res**) | 178 |
| **Total** | **89 (12/22/55)** | **355/355** | **22/22** | **7/7** | **43/50 (7 res)** | **343** |

*(All `incompleteDerive` counts = **`0`**; `rtdbFns` = `0/0`; combined policy requirements: **`405 / 412`** lowered + **`22 / 22`** pure functions = **`427 / 434`** lowered, **`7`** compiler residuals.)*

**A. Compiler Residuals (7 total — 100% RTDB `keys().hasOnly()` / `LG-EB-02`):**

| # | Entry (`nodeKey`) | Requirement | Source Units | Enforcement | Diagnostic & Reason |
|---:|---|---|---:|---|---|
| 1 | `air-hockey-rtdb-meta` (`meta`) | `closed_keys` | 7 | `gateway only` | `UNSUPPORTED_EXPRESSION`: Unsupported RTDB keys().hasOnly() requires companion $other: false rule at / |
| 2 | `air-hockey-rtdb-frame` (`frame`) | `frame_closed_keys` | 7 | `gateway only` | `UNSUPPORTED_EXPRESSION`: Unsupported RTDB keys().hasOnly() requires companion $other: false rule at / |
| 3 | `air-hockey-rtdb-frame` (`frame`) | `puck_closed_keys` | 10 | `gateway only` | `UNSUPPORTED_EXPRESSION`: Unsupported RTDB keys().hasOnly() requires companion $other: false rule at /puck |
| 4 | `air-hockey-rtdb-frame` (`frame`) | `host_mallet_closed_keys` | 7 | `gateway only` | `UNSUPPORTED_EXPRESSION`: Unsupported RTDB keys().hasOnly() requires companion $other: false rule at /host |
| 5 | `air-hockey-rtdb-frame` (`frame`) | `guest_mallet_closed_keys` | 7 | `gateway only` | `UNSUPPORTED_EXPRESSION`: Unsupported RTDB keys().hasOnly() requires companion $other: false rule at /guest |
| 6 | `air-hockey-rtdb-guest-mallet` (`guestMallet`) | `closed_keys` | 6 | `gateway only` | `UNSUPPORTED_EXPRESSION`: Unsupported RTDB keys().hasOnly() requires companion $other: false rule at / |
| 7 | `air-hockey-rtdb-score` (`score`) | `closed_keys` | 6 | `gateway only` | `UNSUPPORTED_EXPRESSION`: Unsupported RTDB keys().hasOnly() requires companion $other: false rule at / |

*All 7 RTDB `keys().hasOnly()` residuals are enforced structurally via companion `$other: { ".validate": false }` rules in `games/air-hockey/src/rtdb-rules.ts` (because `compilePolicy().rtdb()` does not expose `allowClosedSchema: true`).*

**B. Intentional Hand-Written Thin-Wrapper / Host-Seam Residuals (retained outside `.policy`):**

- **`games/yacht/yacht.rules` & `games/yacht/src/sha256.ts` (`62 L`):** Hard blocker `hashing.sha256(...).toHexString().replace('[C-F]', '')` absent from `@pyric/rules`, plus `fairness.commitmentMatches`, `turns.isSeatTurn`, `request.time`, `string(seat)`, dynamic-key `.diff()`, and client `randomHex` entropy seam.
- **`packages/turn-net/rematch.rules` (`47 L`, byte-identical to `66e14d4`):** Kept on stdlib `lobby/validRematch` per R4. Wave 3 read-only probe (`out/gaps/lane-3.md` §2): **`7 / 10`** lowered as authored (`7 / 9` `rematchCreate` with `2` irreducible `!exists` / `existsAfter` residuals; `0 / 1` `newMatchOrRematch` due to stdlib `lobby/validRematch` + `pathLiteral`, `1 / 1` or `6 / 6` only if inlining stdlib and raising `get()` calls).
- **`app/storage.modules.rules` (`59 L`):** Delegates 7 lowered clauses to `sokobanStoragePolicy(uid, level)`; retains stdlib `storage/objects.matchesDocument(...)`, `meta.moves == string(score.moves)`, and `meta.pushes == string(score.pushes)` (`string()` rejected in transition policies; root wrapper needed because `STORAGE_DIRECT_FUNCTIONS` is empty in `pyric-local-7.tgz`).
- **`games/sokoban/sokoban.rules` (`28 L`):** Retains `string(d.moves)` / `string(d.pushes)` canonical object path check and `d.createdAt == request.time`.
- **`games/air-hockey/src/autopilot.ts` (`36 L`):** Keeps 2 `Math.hypot` host calls (1-ULP parity vs `math.sqrt(dx*dx + dy*dy)`), plus `games/air-hockey/src/rtdb-rules.ts` keeps 7 `$other: false` closed-schema rules and `compatRtdbExpr()` for vendored `alpha.24` `RtdbExpr.ohm` precedence.
- **`games/reversi/reversi.rules` (`122 L`) & remaining 7 game `.rules` wrappers:** Retain Firebase stdlib `lobby`/`lifecycle`/`results`/`turns`, `request.time`, cross-doc `exists`/`existsAfter`, `string()`/`int()`, `.diff()`, and `reversiRays()`/`reversiRun()` slice lookups (keeping Reversi runtime sentinels `<= 678/678/677`).

---

## 6. `EXPRESSION_BUDGET` Comparison (All 17 Match Blocks, `tools/lint-rules.ts` Regex Catch & Live Reversi Sentinels)

### 6.1 Global Firestore AST Metrics (`66e14d4` vs. Post-Rewrite `app/firestore.rules`)

| Metric (`lintFirestoreRules` + direct AST) | Baseline (`66e14d4`) | Post-Rewrite | Delta | Cap / Gate |
|---|---:|---:|---:|---|
| `sourceSize` (bytes) | 101,634 | 108,961 | +7,327 (+7.21%) | 262,144 B (256 KiB; `41.6%`) |
| `functionCount` (unique) | 140 (140) | 155 (155) | +15 | 0 shadowed |
| `allowRuleCount` (`methodBlocks` / `matchBlocks`) | 82 (70 / 17) | 82 (70 / 17) | 0 | — |
| **`maxEstimatedExpressions` (peak `grantCost`)** | **826** (`/reversi/{matchId}`) | **818** (`/reversi/{matchId}`) | **-8** | **`< 1000`** (182 spare) |
| **Peak `denyCost`** | **727** (`/checkers/{matchId}`) | **690** (`/chess/{matchId}`) | **-37** | **`< 1000`** (310 spare) |
| `maxChainDepth` (`op`) | 26 (`&&`) | 26 (`&&`) | 0 | 98 operands |
| `maxLetBindings` (function) | 10 (`reversiMove`) | 10 (`bsFleetValid`) | 0 | 10 per fn |
| `maxCallDepth` | 5 | 3 | -2 | <= 20 |
| `getCallCount` (max per rule) | 4 | 4 | 0 | <= 10 |
| `compileLimitViolations` | 0 | 0 | 0 | **`=== 0`** |
| Non-info warnings / errors | 0 | 0 | 0 | **`=== 0`** |
| `info: EXPRESSION_LIBRARY_CALLS` | 52 | 41 | -11 | Informational (reconciled: `52→41`) |

### 6.2 Per-Match-Block `EXPRESSION_BUDGET` Table (All 17 Match Blocks)

| Match Block (under `/databases/{database}/documents`) | Rules | Grant `66e14d4 → curr` (Δ) | Deny `66e14d4 → curr` (Δ) | Max Gets | Max Let (curr fn) | `info` `66e14d4 → curr` |
|---|---:|---:|---:|---:|---:|---:|
| `/reversi/{matchId}` | 7 | 826 → **818** (-8) | 518 → **400** (-118) | 1 → 1 | 10 → 10 (`reversiMove`) | 6 → 4 |
| `/uno/{matchId}` | 8 | 811 → **765** (-46) | 468 → **466** (-2) | 4 → 4 | 6 → 8 (`unoPlayCardCheck`) | 4 → 2 |
| `/yacht/{matchId}` | 9 | 611 → **653** (+42) | 611 → **653** (+42) | 0 → 0 | 8 → 8 (`yachtScore`) | 3 → 3 |
| `/pool/{matchId}` | 7 | 623 → **598** (-25) | 681 → **656** (-25) | 1 → 1 | 4 → 1 (`validRematch`) | 6 → 6 |
| `/chess/{matchId}` | 6 | 487 → **590** (+103) | 577 → **690** (+113) | 1 → 1 | 5 → 4 (`chessMove`) | 5 → 5 |
| `/checkers/{matchId}` | 6 | 627 → **486** (-141) | 727 → **586** (-141) | 1 → 1 | 5 → 3 (`checkersMove`) | 5 → 5 |
| `/battleship/{matchId}/boards/{uid}` | 2 | 483 → **469** (-14) | 483 → **469** (-14) | 1 → 3 | 2 → 10 (`bsFleetValid`) | 1 → 0 |
| `/tictactoe/{matchId}` | 9 | 411 → **365** (-46) | 287 → **289** (+2) | 1 → 1 | 3 → 1 (`validRematch`) | 8 → 8 |
| `/sokoban/{level}/scores/{uid}` | 3 | 315 → **270** (-45) | 315 → **270** (-45) | 0 → 0 | 2 → 1 (`_games_sokoban_sokoban__sokobanScore`) | 1 → 0 |
| `/battleship/{matchId}` | 7 | 252 → **269** (+17) | 412 → **471** (+59) | 2 → 3 | 3 → 1 (`validRematch`) | 5 → 2 |
| `/airhockey/{matchId}` | 7 | 257 → **252** (-5) | 370 → **335** (-35) | 1 → 1 | 2 → 1 (`validRematch`) | 6 → 6 |
| `/battleship/{matchId}/shots/{shotId}` | 2 | 159 → **184** (+25) | 159 → **184** (+25) | 3 → 4 | 7 → 2 (`battleshipShotCreate`) | 0 → 0 |
| `/rematches/{game}/matches/{matchId}` | 2 | 128 → **128** (0) | 128 → **128** (0) | 4 → 4 | 1 → 1 (`rematchCreate`) | 0 → 0 |
| `/uno/{matchId}/draws/{i}` | 2 | 128 → **120** (-8) | 128 → **120** (-8) | 2 → 2 | 0 → 1 (`unoDrawsCreateCheck`) | 1 → 0 |
| `/uno/{matchId}/played/{i}` | 2 | 116 → **107** (-9) | 116 → **107** (-9) | 2 → 2 | 0 → 0 | 1 → 0 |
| `/uno/{matchId}/deck/{i}` | 2 | 46 → **54** (+8) | 46 → **54** (+8) | 2 → 2 | 0 → 0 | 0 → 0 |
| `/{document=**}` | 1 | 0 → **0** (0) | 1 → **1** (0) | 0 → 0 | 0 → 0 | 0 → 0 |
| **Total / Peak (17 blocks)** | **82** | **826 → 818** (-8) | **727 → 690** (-37) | **4 → 4** | **10 → 10** | **52 → 41** |

- **Live `bun tools/lint-rules.ts` output (read-only, exit `0`):** `EXPRESSION_BUDGET: 0 rules warned, largest estimate ~0 of 1000`; `app/storage.rules: parses`; `41` `info EXPRESSION_LIBRARY_CALLS` lines.
- **`tools/lint-rules.ts:16` dual-masking catch (cross-ref `L1B-05` / `L3-10`):** Line 16 executes `const estimates = budget.map((i) => Number(/~(\d+) expression nodes/.exec(i.message)?.[1] ?? 0));`. Because `node_modules/pyric/dist/rules/linter/linter.js` emits `EXPRESSION_BUDGET` only when `grantCost >= 1000` **and** formats the message as `can evaluate up to ~${estimate.grantCost} expressions for a request it grants, counting the earlier rules that deny it first. Production denies a request that reaches ${EXPRESSION_LIMIT}.` (matching `expression nodes`: `false`), `tools/lint-rules.ts` always reports `largest estimate ~0 of 1000` — even if a rule exceeded `1000`! All per-block numbers above therefore bypass `tools/lint-rules.ts` via direct `estimateExpressionCosts(ast)`. *(Note: `tools/lint-rules.ts` is intentionally untouched in Lane 4A per exclusive write ownership.)*

### 6.3 Storage & RTDB Rules Validation Summary

- **Cloud Storage (`app/storage.rules`):** `parseStorageRules()` = **`OK`** (`version: "2"`, `4` functions, `3` syntactic `firestore.get(` calls). *(No `lintStorageRules` exists in vendored `pyric@0.1.0-alpha.24`.)*
- **Realtime Database (`app/database.rules.json`):** `checkRtdbRules(() => compileRtdbRules(json))` = **`ok: true`** (`0` errors, `2` warnings: `HARDCODED_FALSE:/:.read`, `HARDCODED_FALSE:/:.write`); `bun tools/rtdb-rules.ts --check` exited `0` (`app/database.rules.json matches the TypeScript source`).
- **Offline deploy-rejection checks (`a36866ef2` sibling `dist/internal/`):** `rulesSourceRejection(app/firestore.rules) = null`, `rtdbRulesSourceRejection(app/database.rules.json) = null`.

### 6.4 Live-Executed Reversi Runtime Cost Sentinels (`games/reversi/src/rules.test.ts:507-566`)

Executed live against both `git show 66e14d4:app/firestore.rules` and current `app/firestore.rules` using `firestoreRules(rules).simulate(...)` (counting non-skipped `expressionTrace` entries):

| Sentinel Case | Prod Measured Range | Cap (`<=`) | Baseline (`66e14d4`) | Post-Rewrite | Δ | Decision | Status |
|---|---|---:|---:|---:|---:|:-:|:-:|
| `seed 8 write 54` | 797..802 | 678 | 678 | **671** | -7 | ALLOW / ALLOW | **PASS** |
| `seed 33 write 44` | 782..787 | 678 | 678 | **671** | -7 | ALLOW / ALLOW | **PASS** |
| `c3 in eight directions` | 767..772 | 677 | 677 | **668** | -9 | ALLOW / ALLOW | **PASS** |

---

## Appendix A. Verified Read-Only Artifact SHA-256 Snapshot

| Artifact | Lines | Bytes | SHA-256 |
|---|---:|---:|---|
| `app/storage.modules.rules` | 59 | 2,937 | `cf289b77f45b41545895119b252ca6950e6001092e6b674187c6ff8bca2edc97` |
| `app/firestore.rules` | 670 | 108,961 | `65131e41decffc115a89acc73675b231bbe53aa3fafd63b53d75c87a7af49597` |
| `app/storage.rules` | 24 | 2,464 | `847b9c07744323326f4bdd4f59fc814545d55cf961d6fb8a5aee2d682c4b6743` |
| `app/database.rules.json` | 110 | 8,786 | `114cc63a5528be92eb462b3228e6423460457cecc9c2c781b36e33643a8bae57` |
| `packages/turn-net/rematch.rules` | 47 | 2,202 | `4507a25b93039e9329ba5847442126fb0e6b88c486528f2f03271ae73f0dadcd` |
| `app/dist/assets/index-DvB-zMsr.js` | 11,830 | 2,925,383 | `c7aec53605933fb23023760f16f2284250a2035b79f9d50be5f2dd112678e6ee` |
| `out/baseline.json` | 677 | 18,757 | `5610b833f9626e726f2a23fd1279e5d4ad63bf48344d603f77535a9a277d1eef` |
| `packages/turn-net/src/arcade-shared-runtime.generated.mjs` | 1,829 | 76,366 | `5d9ff5a5cdfc1f38fafe5e640304b77b9fca004133931886454cf7d181eb04fa` |
