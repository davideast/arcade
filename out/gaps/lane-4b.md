# Wave 4B Gap Notes (`lane-4b` — Mutation Removal Probes)

- **Generated (UTC):** `2026-11-30T17:48Z`
- **Full Report:** `out/audit-removal-probes.md`
- **Severity totals:** `0` `Hard Blocker`, `0` `Lowering Residual`, `0` `Budget/Perf`, `2` `Ergonomics` (both repo-local tooling/test notes; zero `@pyric/rules` defects).

| ID | Severity | Priority | Area | Summary & Verified Evidence | Workaround / Resolution | EB Cross-Ref |
|---|---|:-:|---|---|---|---|
| `L4B-01` | `Ergonomics` | **P3** | Repo Test Coverage *(repo-local)* | `games/air-hockey/src/rtdb-rules.test.ts` (`96 L`) omits a puck-velocity / `MAX_SPEED` deny case, so probing `puck_speed_cap` (`<= 32400)`) or `puck_vx_bounds` (`<= 180`) against `rtdb-rules.test.ts` alone returns `NOT CAUGHT`. Probing `puck_speed_cap` against `games/air-hockey/src/policy-parity.test.ts` immediately returned `caught:`. | Verified `puck_speed_cap` against `policy-parity.test.ts` and verified 5 additional lowered clauses (`puck_tick_monotonic`, `host_mallet_half`, `puck_x_bounds`, `score_step`, `caller_is_guest`) directly against `rtdb-rules.test.ts` (`21/21` `caught:`, `0` `INVALID`). Left baseline `rtdb-rules.test.ts` untouched. | New (repo-local) |
| `L4B-02` | `Ergonomics` | **P3** | Repo Tooling *(repo-local)* | `tools/removal-probe-rtdb.ts:21` omits the `matched 0 tests` guard that `tools/removal-probe.ts:31` performs when `PROBE_FAST` is set (confirming `L2D-23c`), and `tools/removal-probe.ts` restores files in-place via `bun run rules:resolve` so probes cannot safely execute concurrently across lanes. | Executed all probes sequentially without `PROBE_FAST` and verified all 6 SHA-256 hashes match `out/audit-bundle-budget.md` Appendix A byte-for-byte. | Confirms `L2D-23` |
