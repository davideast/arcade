# Wave 4C Audit — Formal Policy Proofs, Dual-Engine Guard Parity & `policy-oracle` Candidate Ranking

- **Generated (UTC):** `2026-11-30T17:45Z`
- **Generator Command:** `PYRIC_RULES_POLICY_ENTRY=/usr/local/google/home/deast/repos/davideast/pyric-wt/goal-p2-policy-perf/packages/rules/dist/policy/index.js bun scripts/prove-arcade-policies.mjs --json out/arcade-policy-proofs.json`
- **Machine-Readable Output:** `out/arcade-policy-proofs.json`
- **Offline Compiler (read-only):** `@pyric/rules` `a36866ef2` (`HEAD 68e4f6aa1`, tree verified identical to `a36866ef2`)
- **Parameters:** `seed = 1337`, `baseCases = 32` (`Math.max(32, 2 * exports)` on `boundedModule` for `#3480` round-robin full-export coverage), `includeAdversarial = true`, split-enforcement fuzz `cases = 64`
- **Elapsed Wall Time:** `22,978.5 ms` (`exit 0`)

---

## 1. Executive Proof Summary

| Check Dimension | Verified Result | Divergences / Failures | Verdict |
|---|---|---:|:-:|
| **Policies verified (`provePolicy()`)** | **`89 / 89`** (`12` `module`, `22` `function`, `55` `transition`) | `0` static / `0` standalone failures | **PASS** |
| **Seeded cross-engine fuzzing** | **`2,964 / 2,964`** cases (`interpretModule` vs `standaloneModule`, `compilePolicy().judge()` vs `standaloneModule.judge()`) | **`0`** divergences | **PASS** |
| **`#3480` multi-export module coverage** | **`228 / 228`** (`100%`) browser exports fuzzed (`unfuzzedExports: 0`) | `0` unfuzzed | **PASS** |
| **Firestore split-enforcement proofs** | **`41 / 48`** Firestore transitions supported (`983` live split cases checked; `7` transitions use `get`/`getAfter`/param bindings outside `SUPPORTED_FS_BINDING`) | **`0`** split divergences | **PASS** |
| **RTDB split-enforcement proofs** | **`6 / 6`** Air Hockey RTDB transitions verified under `{ before: 'data', after: 'newData' }` (`235` live split cases checked; production bindings recorded separately via `.rtdb(..., 'mixed')`: `43/50` lowered) | **`0`** split divergences | **PASS** |
| **Storage cross-service transition** | **`1 / 1`** (`sokoban-storage`): `7/7` lowered placement verified; split evaluator skipped (cross-service `firestore.get` + path params unsupported in `provePolicy`) | **`0`** divergences | **PASS** |
| **`createPolicyGuard()` dual-engine parity** | **`55 / 55`** transition policies (`interpreter` vs `standalone` `digest()`, `check()`, and `assert()` `PolicyDeniedError` across `220` probe pairs); `boundedModule` cleanly refused (`modRefused = true`) | **`0`** mismatches | **PASS** |

---

## 2. Per-Game Proof & Split-Enforcement Table

| Game | Entries (`mod/fn/trans`) | Fuzz Cases | Fuzz Div | Module Exports Fuzzed | FS Split Policies (`checked / skipped`) | RTDB Split Policies (`checked`) | Unsupported Split Policies | `createPolicyGuard` Parity |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `air-hockey` | `11` (`2/0/9`) | `358` | `0` | `35 / 35` | `3` (`68 / 124`) | `6` (`235`) | `0` | `9 / 9` |
| `battleship` | `11` (`1/1/9`) | `356` | `0` | `18 / 18` | `5` (`8 / 312`) | `0` (`0`) | `4` | `9 / 9` |
| `checkers` | `5` (`1/2/2`) | `160` | `0` | `16 / 16` | `2` (`66 / 62`) | `0` (`0`) | `0` | `2 / 2` |
| `chess` | `6` (`1/3/2`) | `192` | `0` | `16 / 16` | `2` (`65 / 63`) | `0` (`0`) | `0` | `2 / 2` |
| `pool` | `6` (`2/0/4`) | `192` | `0` | `16 / 16` | `4` (`193 / 63`) | `0` (`0`) | `0` | `4 / 4` |
| `reversi` | `7` (`1/3/3`) | `252` | `0` | `30 / 30` | `3` (`68 / 124`) | `0` (`0`) | `0` | `3 / 3` |
| `sokoban` | `4` (`1/0/3`) | `150` | `0` | `27 / 27` | `1` (`64 / 0`) | `0` (`0`) | `2` | `3 / 3` |
| `tictactoe` | `5` (`1/1/3`) | `160` | `0` | `10 / 10` | `3` (`131 / 61`) | `0` (`0`) | `0` | `3 / 3` |
| `uno` | `19` (`1/6/12`) | `626` | `0` | `25 / 25` | `10` (`299 / 341`) | `0` (`0`) | `2` | `12 / 12` |
| `yacht` | `15` (`1/6/8`) | `518` | `0` | `35 / 35` | `8` (`21 / 491`) | `0` (`0`) | `0` | `8 / 8` |
| **Total** | **`89` (`12/22/55`)** | **`2,964`** | **`0`** | **`228 / 228`** | **`41` (`983 / 1,641`)** | **`6` (`235`)** | **`8`** | **`55 / 55`** |

### 2.1 Split-Evaluator Coverage Gaps Observed Live

Eight of the 55 transition policies cannot run through `provePolicy(..., { verifySplit: true })` with their full production bindings because the target split evaluators in `target-evaluators.ts` reject cross-document lookups (`get`, `getAfter`, `firestore.get`) and formal helper parameter identifiers (all 8 are nonetheless verified directly in cross-engine `judge()` fuzzing above, `createPolicyGuard()` parity, live Pyric rules simulator tests, and Wave 4B mutation removal probes):

- `battleship/battleship-board-create` (Firestore): `uid`, `get(/databases/$(db)/documents/battleship/$(id)).data.{host,guest}`
- `battleship/battleship-board-read` (Firestore): `uid`, `get(/databases/$(db)/documents/battleship/$(id)).data.status`
- `battleship/battleship-shot-create` (Firestore): formal parameters `shotId`, `prefix`, `cell`
- `battleship/battleship-shot-ref` (Firestore): `getAfter(/databases/$(db)/documents/battleship/$(id)/shots/$(request.resource.data.lastShot)).data.{by,hit}`
- `sokoban/sokoban-score` (Firestore): formal parameters `uid`, `level`
- `sokoban/sokoban-storage` (Storage): cross-service `firestore.get(...)` and formal path captures `uid`, `level`
- `uno/uno-drawer-owns` (Firestore): `get(/databases/$(db)/documents/uno/$(id)/draws/$(i)).data.uid`
- `uno/uno-deck-create` (Firestore): formal parameter `n` and `get(/databases/$(db)/documents/uno/$(id)).data.{host,status}`

In addition, the 6 Air Hockey RTDB transition policies run split proofs under basic `{ before: 'data', after: 'newData' }` (`235` live split cases, `0` divergences) because `createRtdbEvaluator()` marks full bindings containing `auth`, `auth.uid`, `$host`, `$side`, or `{ snapshot, parent }` as `UNSUPPORTED` (matching Elevator Brawl `LG-EB-03`).

Finally, among the 41 supported Firestore split policies, unguided random fuzzing skipped `1,641` of `2,624` cases when auth/nested-map bindings required correlated structures (`battleship/battleship-join` recorded `checked = 0, skipped = 64` at `cases = 64`, mirroring `L1A-06` and `L1C-14`). Supplying structurally valid parent/child records inside the `provePolicy()` fuzzer eliminates this blind spot (logged under `ARC-GAP-15` in `GAP-LOG-ARCADE.md`).

### 2.2 Browser Module Round-Robin Export Coverage (`#3480`)

All 12 browser `boundedModule` policies hit **100% export coverage** (`228 / 228` exports): `air-hockey-physics` (`17/17`), `air-hockey-logic` (`18/18`), `battleship-logic` (`18/18`), `checkers-logic` (`16/16`), `chess-logic` (`16/16`), `pool-physics` (`7/7`, incl. `1` resource-limit match between interpreter and standalone), `pool-logic` (`9/9`), `reversi-logic` (`30/30`), `sokoban` (`27/27`), `tictactoe-logic` (`10/10`, incl. `1` explicit-fail match), `uno` (`25/25`, incl. `2` explicit-fail matches), and `yacht` (`35/35`). Every single `EvalError`, `ResourceLimitError`, and explicit `fail` outcome matched between `interpretModule` and `standaloneModule` with zero divergences.

---

## 3. Ranking of the 5 Games Absent from `policy-oracle`

Five of the 10 Arcade games are already covered by `policy-oracle` (`checkers`, `chess`, `yacht`, `air-hockey`, `sokoban`). Below is the prioritized ranking of the **5 absent games** (`battleship`, `pool`, `reversi`, `tictactoe`, `uno`) ordered by incremental claim-extraction value and distinct `@pyric/rules` / Security Rules semantics exercised.

| Rank | Game | Lowered Surface | Peak Grant Cost | Cross-Doc Lookups | Distinct Security Claims & Rationale for `policy-oracle` |
|---:|---|---|---:|---:|---|
| **1** | **`uno`** | `57/57` FS + `6/6` fn (`19` `.policy`) | `765 / 1000` | `13` (`get`/`exists` across 3 subcollections) | **Highest incremental value.** Exercises multi-subcollection hidden-information card games (`/deck/{i}`, `/draws/{i}`, `/played/{i}`), per-drawer read privacy, 2–4 player cyclic turn arithmetic with direction reversal and 2-player skip equivalence, draw-stacking (`+2`/`+4` `pending` accumulation), wild color switching, deck exhaustion (`drawIndex <= 108`), and immutable hand-count deltas (`unoCountsMovedCheck`). None of the 5 existing oracle games stress 3-subcollection transactional state secrecy. |
| **2** | **`battleship`** | `62/62` FS + `1/1` fn (`11` `.policy`) | `469 / 1000` | `8` (`get`/`exists`/`getAfter` across 2 subcollections) | **Strong second — atomic batch `getAfter()` + hidden-board privacy.** Uniquely combines cross-collection `getAfter()` verification (`/shots/{shotId}` written atomically with match update), phase-gated board read secrecy (`/boards/{uid}` strictly owner-only until terminal status), dynamic player-role path resolution (opponent board lookup), 5-ship exact fleet geometry & bounds (`bsFleetValid`, 17 non-overlapping cells on `0..99`), and monotonic hit-count / 17-hit win verification. Adds high-value `getAfter()` and batch-atomicity claims absent from existing oracle suites. |
| **3** | **`reversi`** | `31/31` FS + `3/3` fn (`7` `.policy`) | **`818 / 1000`** | `0` game (`1` `rematch`) | **Highest expression-budget stress test & ray-flip algebra.** Holds Arcade's highest static Firestore grant cost (`818/1000`) and razor-thin live runtime cost sentinels (`671/671/668` vs `678/678/677`). Tests 8-direction ray-table bracket flipping (`reversiRun`), forced-pass legitimacy (`reversiPass` mutually exclusive with `reversiMove` via `lastMove.at == ''`), disc-count conservation (`total` + `flipped` deltas), and numeric-string board-map keys (`'11'..'88'`). Ideal for testing that rules optimization/lowering preserves semantics *and* stays beneath Firestore's 1,000-expression runtime ceiling. |
| **4** | **`pool`** | `39/39` FS (`6` `.policy`) | `598 / 1000` | `0` game (`1` `rematch`) | **High-signal set-algebra & client/server replay boundary.** Pure single-document rules (`0` cross-doc lookups) with crisp set-theory claims: monotonic potting without duplicates (`toSet().difference()`), open-table single-group claiming (`hostGroup`/`guestGroup` locked on first solid/stripe pot), turn retention after legal pot, scratch/foul turn handoff, prior-shot-only 8-ball clearing (`before.potted.hasAll(...)` vs `after.potted`), and explicit hybrid enforcement boundaries where server rules validate post-shot structural/group invariants while deterministic client physics (`verifyShot`) replays 2D collisions (`3,000 × 4 × 16` steps). |
| **5** | **`tictactoe`** | `18/18` FS + `1/1` fn (`5` `.policy`) | `365 / 1000` | `0` game (`1` `rematch`) | **Best as a fast smoke/canary suite rather than a novel stress target.** Standard 2-seat `turn-net` lifecycle (`create`/`join`/`cancel`/`move`/`win`/`draw`/`resign`), 8 winning lines (`ticTacToeHasLine`), single-cell empty-to-mark `MapDiff`, turn alternation, and 9-move draw. Because `checkers` and `chess` already cover the shared 2-seat `turn-net` board pattern inside `policy-oracle`, `tictactoe` adds minimal new semantic coverage, though its compact size (`365` grant, `~3.6 s` simulation) makes it valuable as a sub-second onboarding/regression example. |

**Recommended `policy-oracle` onboarding order:** Batch 1: `uno` + `battleship` (fills the multi-subcollection hidden-info and `getAfter()` gap); Batch 2: `reversi` + `pool` (adds budget-ceiling ray flips and set-algebra / hybrid physics claims); Batch 3 (optional): `tictactoe` as a lightweight golden smoke example.
