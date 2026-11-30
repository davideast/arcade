# Wave 0 Gap & Dry-Run Notes (`lane-0`)

**Milestone:** M0 / Wave 0 Bootstrap & `tictactoe` Canary  
**Base Commit:** `66e14d4` (`66e14d4f4b0aeab22c05db8d748704dde053d2e5`)  
**Offline Compiler:** `/usr/local/google/home/deast/repos/davideast/pyric-wt/goal-p2-policy-perf/packages/rules/dist/policy/index.js` (`HEAD` `68e4f6aa1`, tree `4b2c1cbaa79b2b762537c8bfe703e12de3fb622f` == `a36866ef2`)  
**Vendored Rules Package:** `vendor/pyric/pyric-local-7.tgz` (`eb748488`) + `pyric-cli-local-7.tgz`  
**Runtime:** Bun `1.3.14`

---

## 1. Storage Relative Module Import Dry-Run (`pyric-local-7.tgz`)

- **Verdict:** **SUPPORTED** (`RESOLVE_EXIT=0`, `PARSE_EXIT=0`, resolved size `2,585` bytes).
- **Proven Seam for Lane 1E (`sokoban`) & Wave 3 (`app/storage.modules.rules`):** Relative `import { testUpload } from '../games/sokoban/test-storage.generated';` works cleanly in `pyric storage rules resolve` alongside stdlib `import { matchesDocument } from 'storage/objects';`, supporting parameterized `export function testUpload(uid, level)`, `request.resource.metadata.keys().hasOnly(['level', 'moves', 'pushes'])`, and cross-service `firestore.get(/databases/(default)/documents/sokoban/$(level)/scores/$(uid)).data.moves`. Keep `string(score.moves)` and `string(score.pushes)` in root `app/storage.modules.rules` because `pyric-local-7.tgz` enforces `STORAGE_DIRECT_FUNCTIONS = []` on imported Storage modules.
- **Exact Commands Executed (from worktree root; `/tmp/arcade-storage-dryrun` cleaned up afterward):**
  ```bash
  bunx pyric storage rules resolve /tmp/arcade-storage-dryrun/app/storage.modules.rules \
    --out /tmp/arcade-storage-dryrun/storage.rules
  bun -e "
  import { parseStorageRules } from 'pyric/storage';
  const src = await Bun.file('/tmp/arcade-storage-dryrun/storage.rules').text();
  parseStorageRules(src);
  console.log('Storage dry-run OK, bytes:', src.length);
  "
  ```
- **Verbatim Output:**
  ```text
  pyric storage rules resolve: wrote /tmp/arcade-storage-dryrun/storage.rules
  RESOLVE_EXIT=0
  Storage dry-run OK, bytes: 2585
  PARSE_EXIT=0
  ```
- **Observed Minor Detail (`bugs/0039`):** The resolved Storage source map still tags lines 2, 14, and 15 (`service` header and `let` lines inside `sokobanUpload`) with `"authoredFile":"firestore.rules"`. Harmless — `parseStorageRules` succeeds and nothing consumes the source map.

---

## 2. Single-Game `/tmp` Firestore Resolver Stub Dry-Run (`tictactoe` Canary)

- **Verdict:** **SUPPORTED** (`resolve` exit `0`, `102` lines / `14,030` bytes; `lint-rules.ts` exit `0`, `EXPRESSION_BUDGET: 0 rules warned, largest estimate ~0 of 1000`, `app/storage.rules: parses`; `rules.test.ts` passed `1 pass, 0 fail, 2 expect() calls` in `3614.06ms` default timeout and `3716.36ms` with `--timeout 60000`).
- **Required Path Convention for Wave 1–2 Lanes:** `pyric-local-7.tgz`'s `isRelativeImport()` requires `./` or `../` — bare absolute paths (`/usr/local/...`) fail with `UNKNOWN_MODULE`. Because a stub in `/tmp` has `basePath = '/tmp'`, Wave 1–2 stubs MUST write `from '../usr/local/google/home/deast/repos/davideast/arcade-wt/policy-rewrite/games/<name>/<file>'`. Nested sibling imports (`from './<name>-policy.generated'`) inside the game's `.rules` module resolve automatically without modifying `app/firestore.rules`.
- **Working Template Verified Against Rewritten `games/tictactoe/tictactoe.rules` + `./tictactoe-policy.generated.rules`:**
  ```bash
  cat <<'EOF' > /tmp/arcade-lane-0-stub.modules.rules
  rules_version = '2+modules';

  import {
    ticTacToeCreate, ticTacToeJoin, ticTacToeCancel,
    ticTacToeMove, ticTacToeWin, ticTacToeDraw, ticTacToeResign
  } from '../usr/local/google/home/deast/repos/davideast/arcade-wt/policy-rewrite/games/tictactoe/tictactoe';
  import {
    rematchCreate, newMatchOrRematch
  } from '../usr/local/google/home/deast/repos/davideast/arcade-wt/policy-rewrite/packages/turn-net/rematch';

  service cloud.firestore {
    match /databases/{database}/documents {
      match /tictactoe/{matchId} {
        allow read: if request.auth != null;
        allow create: if ticTacToeCreate() && newMatchOrRematch(database, 'tictactoe');
        allow delete: if ticTacToeCancel();
        allow update: if resource.data.status == 'waiting' && (ticTacToeJoin());
        allow update: if request.resource.data.status == 'playing' && resource.data.status == 'playing' && (ticTacToeMove());
        allow update: if request.resource.data.winner == 'host' && request.resource.data.status == 'won' && (ticTacToeWin('host'));
        allow update: if request.resource.data.winner == 'guest' && request.resource.data.status == 'won' && (ticTacToeWin('guest'));
        allow update: if request.resource.data.status == 'draw' && (ticTacToeDraw());
        allow update: if request.resource.data.status == 'resigned' && (ticTacToeResign());
      }
      match /rematches/{game}/matches/{matchId} {
        allow read: if request.auth != null;
        allow create: if rematchCreate(database, game, matchId);
      }
      match /{document=**} {
        allow read, write: if false;
      }
    }
  }
  EOF

  bunx pyric firestore rules resolve /tmp/arcade-lane-0-stub.modules.rules --out /tmp/arcade-lane-0-stub.rules
  bun tools/lint-rules.ts /tmp/arcade-lane-0-stub.rules
  ARCADE_FIRESTORE_RULES=/tmp/arcade-lane-0-stub.rules bun test games/tictactoe/src/rules.test.ts
  rm -f /tmp/arcade-lane-0-stub.modules.rules /tmp/arcade-lane-0-stub.rules
  ```
- **Timing Note:** The very first cold run of `rules.test.ts` against `/tmp/arcade-lane-0-stub.rules` executed both `expect()` calls cleanly but finished in `5196.44ms`, crossing Bun's default `5000ms` per-test timeout by `196ms`. Immediate subsequent runs passed under default timeout in `3614.06ms` (`3716.36ms` with `--timeout 60000`). Wave 1–2 lanes should pass `--timeout 60000` when running `bun test` under parallel CPU contention.

---

## 3. Compiler, Lowering, Budget & Ergonomics Observations

1. **[Ergonomics] `emitFirestoreModule` not re-exported from `dist/policy/index.js`:** Top-level exports include `emitSharedRuntime`, `compileBoundedModule`, `compileFunction`, `compilePolicy`, and `emitStorageModule`, but omit `emitFirestoreModule`. Workaround: `scripts/compile-arcade-policies.mjs` compiles `row.predicate` strings via `.firestore(bindings, 'mixed')` / `.storage(bindings, 'mixed')` and emits `export function <name>(<params>)` blocks directly into merged `rules_version = '2+modules';` files.
2. **[Ergonomics] Asymmetric default lowering `mode` across targets:** `compilePolicy().firestore()` and `.storage()` default to `'complete'` (throwing on first residual), whereas `.rtdb()` defaults to `'mixed'`. Always pass `'mixed'` explicitly when collecting per-requirement lowering reports.
3. **[Ergonomics / Correctness Trap] Unparenthesized top-level `||` and `?:` in `row.predicate`:** `FirestoreAssembler` emits `||` and `?:` without outer parentheses. Verified live in `games/tictactoe/tictactoe-policy.generated.rules:25-26` (`is_my_turn` and `turn_flipped` emit `a && b || c && d`). Joining multiple predicates with `&&` without wrapping each row in `(${row.predicate})` silently corrupts operator precedence. Mitigated in `compile-arcade-policies.mjs` (each clause wrapped and placed on its own line, which also cleanly supports Wave 4B `tools/removal-probe.ts`).
4. **[Ergonomics] `detectPolicyKind()` misclassifies `export function foo(...)` as `'module'`:** Single-function files starting with `export function` are detected as `'module'` even though `compileFunction` accepts them. `compile-arcade-policies.mjs` dispatches strictly on explicit `entry.kind`.
5. **[Lowering Residual] `bracketAccess` banned in `transition` policies:** Dynamic indexing (`before.board[after.lastMove]`) is rejected in `transition` policies. In `tictactoe-move.policy`, switching to `before.board.get(after.lastMove, '!') == ''` and `after.board.get(after.lastMove, '!') == before.currentTurn` lowered cleanly (`8/8`) and passed all 60 seeded games and cheats under `pyric-local-7.tgz` without needing a `compileFunction` fallback. For `ticTacToeHasLine(b, mark)`, extracting a `kind: 'function'` file preserved `b['c0r0']` bracket access and parameterized `(b, mark)` signature (`1/1` lowered).
6. **[Ergonomics] Firestore transitions require exact dotted leaf bindings:** Unlike `.storage()` and `.rtdb()` (which perform prefix fallback), `.firestore(bindings, 'mixed')` requires listing every accessed dotted leaf path explicitly (e.g., 12 leaf bindings for `tictactoe-move.policy`).
7. **[Lowering Residual] `request.time` and stdlib lifecycle helpers remain in thin `.rules` wrapper:** `request.resource.data.createdAt == request.time` stays in `games/tictactoe/tictactoe.rules` (outside `provePolicy()`'s `SUPPORTED_FS_BINDING`), alongside non-overlapping Firebase stdlib helpers (`validCreate`, `validJoin`, `canCancel`, `onlyFieldsChanged`, `exactlyChanged`, `resignedBy`). Unused `'turns'` and `'state'` stdlib imports were removed to avoid `bugs/0033` unused-function diagnostics and prevent masking Wave 4B removal probes.
8. **[Ergonomics] `use extension methods;` rejected inside `boundedModule`:** Placing `use extension methods;` at the top of `tictactoe-logic.policy` failed verbatim with `ERROR: tictactoe.entries[0]: Unknown extension`, even though `transition` policies require `use extension methods;` for `.keys()`, `.values()`, `.size()`, `.hasOnly()`, `.get()`, and `.diff()`. Removing the directive let `boardMap.get(key, '')` compile directly under `use extension bounded;`.
9. **[Ergonomics] Generated `data()` runtime boundary rejects explicit `undefined` object property values:** Passing `{ c0r0: 'host', c1r0: undefined }` to `policyFromBoardMap` threw verbatim `Error: Expected plain data`, whereas omitted keys and `{ c2r0: null }` both succeeded. `games/tictactoe/src/logic.ts` strips `undefined` entries at the `fromFields` boundary to preserve JS `board[name] ?? ''` compatibility. Wave 1–2 wrappers receiving partial JS records should apply the same boundary guard if callers may set properties to `undefined`.
10. **[Ergonomics] Integer `%`, float `/`, and non-integer JS `number` boundary behavior:** `.policy` requires explicit `int(math.floor(x))` before `%` and `float(x) / 3.0` before `math.floor` (matching Elevator Brawl `SV-EB-01` / `SV-EB-02`). Integer values returned across `exportVal` are standard JS `number`s (no `bigint` leaks) and record literals return standard `Object.prototype` objects with insertion key order preserved (`c0r0..c2r2`). Note `int(math.floor(1.5))` floors fractional JS inputs to `1` rather than triggering `board[1.5] === undefined`, so `tictactoe/src/logic.ts` keeps a 1-line `!Number.isInteger` guard for `cellName` and `apply`.
11. **[Ergonomics] Shared-runtime record-shape telemetry aliases (`SHARED_ALIASES`):** Under `runtimeImport`, `emit-expr.js` aliases `fM -> T`, `makeRecord -> _o`, and `fRec -> D`. Importantly, `fRec`/`D` wraps fast `_S<n>` or `new T()` records when an entry expression `mayFail` — it is NOT a slow `makeRecord` fallback (`tictactoe-logic.generated.mjs` reports `fastRecordAllocs: 5, dynamicRecordFallbacks: 0, fallibleRecordWraps: 3`).
12. **[Lowering Residual / Vendored Package Constraint] Storage module emission & capability limits:** `emitStorageModule()` rejects path-capture parameter identifiers (`uid`, `level`), and `composeStorage()` rejects `firestore.get` origin `'before'` on `create`. Independently, vendored `pyric-local-7.tgz` sets `STORAGE_DIRECT_FUNCTIONS = []` (blocking `string()`, `int()`, `float()` in imported Storage modules) and restricts `STORAGE_METHODS` to 12 methods (`concat`, `get`, `hasAll`, `hasAny`, `hasOnly`, `join`, `keys`, `matches`, `removeAll`, `size`, `split`, `toSet`), excluding `lower`, `upper`, `trim`, `replace`, `toUtf8`, `values` which `@pyric/rules` permits.
13. **[Budget/Perf] Open `pyric-local-7.tgz` bugs (`0034`, `0038`, `0039`) & loop `targetUnits` reporting:** `bugs/0038` under-counts false-branch ternary `EXPRESSION_BUDGET` cost by ~2 per ternary (avoided in `tictactoe-has-line.policy` by writing a direct 8-way `||` with zero ternaries); `bugs/0034` omits compile-time nesting-depth checks; `compileFunction().placement().cost.targetUnits` reports un-unrolled `sourceUnits` for `for...of` loops, so `bun tools/lint-rules.ts` remains authoritative.
14. **[Budget/Perf] Baseline Bun 5000ms test timeout sensitivity:** Unmodified `66e14d4` `bun run test` timed out at Bun's default `5000ms` threshold on `games/tictactoe/src/rules.test.ts` (`6427.52ms`, passes standalone in `3404.36ms`) and `games/reversi/src/rules.test.ts` `"the most expensive moves stay within the measured budget"` (`14510.40ms`, passes in `13351.92ms` under `--timeout 60000`). With `--timeout 60000`, all `113/113` baseline tests (`2,411` `expect()` calls across `16` files) pass.
15. **[Ergonomics — Forward Note for Lane 2D (`air-hockey`)] `Math.hypot` & RTDB `/`:** `games/air-hockey/src/autopilot.ts:23,27` uses `Math.hypot(dx, dy)`, which is not in `@pyric/rules` `math.*`; rewrite as `math.sqrt(dx * dx + dy * dy)` in `.policy`. RTDB lowering also rejects binary `/` division (`Unsupported RTDB binary operator: /`).
