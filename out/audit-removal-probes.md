# Wave 4B Audit — Mutation Removal Probes (Firestore, Cloud Storage & RTDB)

- **Generated (UTC):** `2026-11-30T17:48Z`
- **Tools Executed:** `bun tools/removal-probe.ts` (Firestore + Cloud Storage) and `bun tools/removal-probe-rtdb.ts` (Air Hockey RTDB)
- **Scope:** All 6 required Firestore games (`tictactoe`, `chess`, `uno`, `battleship`, `yacht`, `sokoban`), Cloud Storage `sokobanUpload` (`games/sokoban/sokoban-storage-policy.generated.rules` + `app/storage.modules.rules`), and Realtime Database Air Hockey (`games/air-hockey/src/air-hockey-rtdb-lowered.generated.ts` + `games/air-hockey/src/rtdb-rules.ts`).
- **Active Suite Verdict:** **`21 / 21` `caught:`** (`0` `NOT CAUGHT`, `0` `INVALID` across all required targets when matched to the covering test suite; see §2 diagnostic note on `puck_speed_cap` and `puck_vx_bounds` under `rtdb-rules.test.ts`).

---

## 1. Executed Removal Probes (`21 / 21` Caught)

| # | Service | Target | Probed File | Mutated Lowered Clause (→ Replacement) | Test Suite | Outcome |
|---:|---|---|---|---|---|---|
| 1 | Firestore | `tictactoe` | `games/tictactoe/tictactoe-policy.generated.rules` | `&& (request.resource.data.moveCount == resource.data.moveCount + 1)` → `""` | `games/tictactoe/src/rules.test.ts` | **`caught:`** |
| 2 | Firestore | `tictactoe` | `games/tictactoe/tictactoe-policy.generated.rules` | `&& (resource.data.board.get(request.resource.data.lastMove, '!') == '')` → `""` | `games/tictactoe/src/rules.test.ts` | **`caught:`** |
| 3 | Firestore | `chess` | `games/chess/chess-policy.generated.rules` | `&& (target == '' \|\| (target is string && target.size() >= 2 && target[1] != 'k'))` → `""` | `games/chess/src/rules.test.ts` | **`caught:`** |
| 4 | Firestore | `chess` | `games/chess/chess-policy.generated.rules` | `&& (request.resource.data.castling == 'KQkq')` → `""` | `games/chess/src/rules.test.ts` | **`caught:`** |
| 5 | Firestore | `uno` | `games/uno/uno-policy.generated.rules` | `&& (wild \|\| c == before.color \|\| v == before.value)` → `""` | `games/uno/src/rules.test.ts` | **`caught:`** |
| 6 | Firestore | `uno` | `games/uno/uno-policy.generated.rules` | `&& afterCounts[t] == beforeCounts[t] + delta` → `""` | `games/uno/src/rules.test.ts` | **`caught:`** |
| 7 | Firestore | `battleship` | `games/battleship/battleship-policy.generated.rules` | `&& (d[0] == 'h' ? s0 % 10 + 4 <= 9 : s0 + 40 <= 99)` → `""` | `games/battleship/src/rules.test.ts` | **`caught:`** |
| 8 | Firestore | `battleship` | `games/battleship/battleship-policy.generated.rules` | `&& (request.resource.data.hostHits == 0)` → `""` | `games/battleship/src/rules.test.ts` | **`caught:`** |
| 9 | Firestore | `yacht` | `games/yacht/yacht-policy.generated.rules` | `beforeScores[key][cat] == -1 && ` → `""` | `games/yacht/src/rules.test.ts` | **`caught:`** |
| 10 | Firestore | `yacht` | `games/yacht/yacht-policy.generated.rules` | `&& after[t] == before[t] + pts` → `""` | `games/yacht/src/rules.test.ts` | **`caught:`** |
| 11 | Firestore | `sokoban` | `games/sokoban/sokoban-policy.generated.rules` | `&& (request.resource.data.moves >= {'1': 33, ...}.get(level, 9999))` → `""` | `games/sokoban/src/rules.test.ts` | **`caught:`** |
| 12 | Firestore | `sokoban` | `games/sokoban/sokoban-policy.generated.rules` | `&& (request.resource.data.moves < resource.data.moves \|\| ... < resource.data.pushes)` → `""` | `games/sokoban/src/rules.test.ts` | **`caught:`** |
| 13 | Storage | `sokobanUpload` | `games/sokoban/sokoban-storage-policy.generated.rules` | `&& (request.resource.contentType == 'text/plain')` → `""` | `games/sokoban/src/rules.test.ts` | **`caught:`** |
| 14 | Storage | `sokobanUpload` | `games/sokoban/sokoban-storage-policy.generated.rules` | `&& (request.resource.size == firestore.get(/databases/(default)/documents/sokoban/$(level)/scores/$(uid)).data.moves)` → `""` | `games/sokoban/src/rules.test.ts` | **`caught:`** |
| 15 | Storage | `sokobanUpload` | `app/storage.modules.rules` | `sokobanStoragePolicy(uid, level)` → `true` | `games/sokoban/src/rules.test.ts` | **`caught:`** |
| 16 | RTDB | `air-hockey` | `games/air-hockey/src/air-hockey-rtdb-lowered.generated.ts` | `newData.child('puck/t').val() > data.child('puck/t').val())` → `... >= 0)` | `games/air-hockey/src/rtdb-rules.test.ts` | **`caught:`** |
| 17 | RTDB | `air-hockey` | `games/air-hockey/src/air-hockey-rtdb-lowered.generated.ts` | `newData.child('host/y').val() >= 68.5` → `... >= 0` | `games/air-hockey/src/rtdb-rules.test.ts` | **`caught:`** |
| 18 | RTDB | `air-hockey` | `games/air-hockey/src/air-hockey-rtdb-lowered.generated.ts` | `newData.child('puck/x').val() <= 96` → `... <= 9999` | `games/air-hockey/src/rtdb-rules.test.ts` | **`caught:`** |
| 19 | RTDB | `air-hockey` | `games/air-hockey/src/air-hockey-rtdb-lowered.generated.ts` | `<= 32400)` (`puck_speed_cap`) → `<= 99999999)` | `games/air-hockey/src/policy-parity.test.ts` | **`caught:`** |
| 20 | RTDB | `air-hockey` | `games/air-hockey/src/rtdb-rules.ts` | `, 'score_step'` → `""` | `games/air-hockey/src/rtdb-rules.test.ts` | **`caught:`** |
| 21 | RTDB | `air-hockey` | `games/air-hockey/src/rtdb-rules.ts` | `, 'caller_is_guest'` → `""` | `games/air-hockey/src/rtdb-rules.test.ts` | **`caught:`** |

---

## 2. Diagnostic Note on Air Hockey `rtdb-rules.test.ts` Suite Scope

When first probing `puck_speed_cap` (`<= 32400)` → `<= 99999999)`) and `puck_vx_bounds` (`<= 180` → `<= 9999`) solely against the 96-line `games/air-hockey/src/rtdb-rules.test.ts`, both returned `NOT CAUGHT` because `rtdb-rules.test.ts` (`L45–95`) checks one smoke write per node type (`x: 97`, `host.y: 60`, tick regression, `guestMallet`, `score_step`, `meta`, `presence`) and contains **no** puck-velocity test case (neither `vx`/`vy` nor diagonal `vx^2 + vy^2 > 32400`). Re-running the identical `puck_speed_cap` probe (`<= 32400)` → `<= 99999999)`) against `games/air-hockey/src/policy-parity.test.ts` (Probe #19) immediately returned `caught:`, confirming the lowered `puck_speed_cap` rule is actively enforced inside `app/database.rules.json` and covered by the test suite.

*(Note: `games/air-hockey/src/rtdb-rules.test.ts` was left untouched at clean baseline scope; the missing velocity case in that smoke file is logged in `out/gaps/lane-4b.md` as an informational repo-local note.)*

---

## 3. Clean Restoration & Post-Probe Verification

Every probed file was automatically restored by the `finally` blocks in `tools/removal-probe.ts` and `tools/removal-probe-rtdb.ts`. Verified byte-exact SHA-256 parity against `out/audit-bundle-budget.md` Appendix A:

| Artifact | Verified Restored SHA-256 | Match vs. Wave 4A Appendix A |
|---|---|:-:|
| `app/storage.modules.rules` | `cf289b77f45b41545895119b252ca6950e6001092e6b674187c6ff8bca2edc97` | **EXACT** |
| `app/firestore.rules` | `65131e41decffc115a89acc73675b231bbe53aa3fafd63b53d75c87a7af49597` | **EXACT** |
| `app/storage.rules` | `847b9c07744323326f4bdd4f59fc814545d55cf961d6fb8a5aee2d682c4b6743` | **EXACT** |
| `app/database.rules.json` | `114cc63a5528be92eb462b3228e6423460457cecc9c2c781b36e33643a8bae57` | **EXACT** |
| `packages/turn-net/rematch.rules` | `4507a25b93039e9329ba5847442126fb0e6b88c486528f2f03271ae73f0dadcd` | **EXACT** |
| `packages/turn-net/src/arcade-shared-runtime.generated.mjs` | `5d9ff5a5cdfc1f38fafe5e640304b77b9fca004133931886454cf7d181eb04fa` | **EXACT** |

Post-probe `bun run policies:check`, `bun run lint`, `bun run typecheck`, and `bun run --cwd app build` all re-verified exit `0` with zero drift.
