---
title: "Lab 10 (successive approximations for first-order Cauchy problems)"
type: "feature"
ticket: ""
created: "2026-12-06"
status: "built"
baseline_revision: "70b1b961e81d17e660c562da323e13af6f382bd7"
route: "full"
route_source: "auto"
risk: "medium"
review: "quick"
review_source: "pinned"
lenses_ran: ["quick"]
review_loop_iteration: 0
context:
  - "{project-root}/docs/SPEC.md"
  - "{project-root}/docs/labs-catalog.md"
  - "{project-root}/docs/spec-lab-9-runge-kutta-order-4.md"
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Lab 10 is a "coming soon" card. The Cauchy node path (results panel, node comparison, comparison-only methods) exists from Labs 7–9, but nothing iterates over a whole grid until a precision ε is met.

**Approach:** Ship Lab 10 at `/labs/picard`: one method (10 · successive approximations with the trapezoidal rule), the handout's examples as presets, the comparisons it asks for (RK4 from Lab 9 as a comparison-only row), EN/RO explanations, the hub card live. Success signal: ex. 1 stops at m = 18 (n = 10) and m = 17 (n = 20) with the errors in the matrix, and the page shows m beside yₙ.

## Boundaries & Constraints

**Always:**

- Follow the lab text. Inputs a, b, y₀, ε, n, f (lab notation, not Labs 7–9's x₀, T), plus the optional exact y(x) and the iteration cap N_max every iterative method has (SPEC: default 1000). h = (b − a)/n, xᵢ = a + i·h; y[0, i] = y₀; y[m+1, 0] = y₀ and y[m+1, i] = y₀ + ((b − a)/(2n)) Σⱼ₌₁ⁱ [f(xⱼ₋₁, y[m, j−1]) + f(xⱼ, y[m, j])]; stop at the first m ≥ 1 with maxᵢ₌₁..ₙ |y[m, i] − y[m−1, i]| < ε. Output m and y[m, i].
- Names. EN title "Successive approximations for the first-order Cauchy problem", RO "Metoda aproximațiilor succesive pentru problema Cauchy de ordinul întâi". Tab "10 · Successive approximations" / "10 · Aproximații succesive". The intro has no lab number. Each card has its "Cerința" line.
- Labs 1–9 keep their behavior, counts and copy.

**Decisions:**

- Presets (ε = 10⁻¹⁴): `ex1` (y′ = y + x, y(0) = 1, [0, 1], n = 10, exact 2eˣ − x − 1; tab default), `ex1-n20` (same, n = 20), `ex2` (y′ = 1/(1 + x²) − 2y², y(0) = 0, [0, 4], n = 16, exact x/(1 + x²)).
- Comparison-only: Lab 9's 9a (classic RK4) with preset `ex1-rk4` (ex. 1 problem, n = 10).
- Comparison `ex1` (user's choice 2026-12-06): one card, rows Picard `ex1`, RK4 `ex1-rk4`, Picard `ex1-n20`, on the n = 10 nodes; each Picard header shows its m. Note: halving h cuts the error about 4-fold while m barely changes; RK4 is far closer at the same n.
- Ex. 2 (user's choice 2026-12-06): run as the lab states on [0, 4]; the run ends `diverged` at m = 10 and the page keeps that iterate. Comparison `ex2`: a one-row card (Picard `ex2`) whose note says the nodes near x₀ settle close to the exact values while the far ones blow up, which is what the lab asks to observe moving away from x₀. No extra preset. Card order: `ex1`, `ex2`.

**Never:** Implement Labs 11–13, add dependencies or e2e tests, or add methods, presets or comparisons the lab doesn't ask for.

## I/O & Edge-Case Matrix

| Scenario         | Input / State                            | Expected Output / Behavior                                                      | Error Handling                  |
| ---------------- | ---------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------- |
| ex. 1, n = 10    | y + x, [0, 1], y₀ = 1, ε = 10⁻¹⁴         | converged, m = 18, y₁₀ = 3.4411028, error at 1: 4.5392·10⁻³                     | N/A                             |
| ex. 1, n = 20    | same, n = 20                             | converged, m = 17, y₂₀ = 3.4376968, error at 1: 1.1332·10⁻³ (about ¼, order 2)  | N/A                             |
| RK4 row          | 9a on ex. 1, n = 10                      | y₁₀ = 3.4365595, error 4.1686·10⁻⁶                                              | N/A                             |
| ex. 2            | 1/(1 + x²) − 2y², [0, 4], y₀ = 0, n = 16 | `diverged` at m = 10, node 13 (x = 3.25); nodes near 0 settle, far ones blow up | Message names m and the node    |
| Shorter interval | ex. 2's f on [0, 2.5], n = 10            | converged, m = 38                                                               | N/A                             |
| Cap reached      | ex. 1 with N_max = 5                     | `max-iterations`, m = 5, y₁₀ = 3.4390319                                        | Warning status, rows of y[5, i] |
| n = 1            | y + x, [0, 1], y₀ = 1                    | converged, m = 49, y₁ = 4 (the trapezoid fixed point)                           | N/A                             |
| Undefined value  | f = sqrt(y − 2), [0, 1], y₀ = 1, n = 10  | `undefined-value` at m = 1, node 1; rows of y[0, i] kept                        | Message names m and the node    |
| Blow-up          | f = y², [0, 10], y₀ = 1, n = 10          | `diverged` at m = 8, node 5                                                     | Message names m and the node    |
| b ≤ a            | a = 1, b = 0                             | form error on b                                                                 | "must be greater than a"        |

</frozen-after-approval>

## Code Map

- `src/lib/methods/types.ts` -- `CauchyRunResult`: widen `status` to add `converged` and `max-iterations`; add optional `iterations?: { m: number; diff: number }[]` (m = 1…last) and optional `m` on `CauchyMethodError`. Labs 7–9 never set them.
- New `src/lib/methods/lab10/successive-approximations.ts` -- `picardTrapezoid({ f, a, b, y0, eps, n, maxIter })`: one f evaluation per node per iteration (reuse f(xⱼ, y[m, j]) for both sums). NaN → `undefined-value`, ±∞ → `overflow` (rows = last full iterate); any |y| > `DIVERGENCE_LIMIT` → `diverged` (rows = that iterate, as Labs 7–9 keep the diverged node).
- `src/labs/types.ts` -- `CauchyPreparedRun` gets optional `eps`. `src/labs/lab-state.ts` -- pass it into the `cauchy` `RunView`.
- `src/labs/shared-fields.ts` -- reuse `intervalFields`, `checkInterval`, `epsField`, `valueRule`, `XY`, `X`. New `picardFields`: a, b, y₀ (`y_0 = y(a)`), n (integer 1…1000), f(x, y), ε, N_max (integer 1…10 000, default 1000), exact y(x). The lower caps keep n·N_max ≤ 10⁷ evaluations, since runs are synchronous.
- New `src/labs/lab-10.ts` -- template `lab-9.ts`; export `rungeKutta4Method` from `lab-9.ts` for `comparisonOnly`.
- `src/labs/registry.ts` -- `lab10` replaces `planned(10, …)`; `PlannedNumber` drops 10.
- `src/components/lab/cauchy-results-panel.tsx` -- when `result.iterations` exists: status message by `converged` / `max-iterations` / error (error text names m and node), a stat "Last iteration m", and a convergence chart (max diff vs m, log, ε line).
- `src/components/lab/charts.ts:341` -- `buildConvergenceChart` takes `readonly { n: number; diff: number | null }[]` (`ScalarIterationRow` still fits); Picard maps m → n.
- `src/components/lab/comparison-panel.tsx` -- node card column header adds `m = …` under the tag when the run has iterations, plus the status word when it did not converge. `sharedNodes` already reads n = 20 at every second node.
- `src/components/lab/status.tsx` -- `picardErrorKey(code)` → `run.picardError.*` (params m, i, x, y).
- `src/i18n/{en,ro}.ts` -- `lab10.intro`, `lab10.method.picard.{tab,title,name,idea,steps,failure,chart}`, `lab10.preset.{ex1,ex1-n20,ex2}`, `lab10.compare.*` + `.task` + `.note`, `field.picardY0`, `result.picard.{converged,maxIterations}`, `result.lastIteration`, `run.picardError.{undefined-value,overflow,diverged}`. Lab 10 titles in en/ro (lines 41–46) change to the lab's names.
- Tests with Lab 10 as the unbuilt lab move to `boundary-value` (Lab 11): `src/labs/lab-1.test.ts:35`, `src/app/labs/[slug]/page.test.tsx:83,188`, `src/components/lab/lab-page.test.tsx:103`, `src/components/hub.test.tsx:88`.
- `docs/labs-catalog.md` -- Lab 10 section as built.

## Tasks & Acceptance

**Execution:**

- [x] `src/lib/methods/types.ts`, `lab10/successive-approximations.ts` + `lab10.test.ts` -- result fields and the method; lock every method-level matrix row
- [x] `src/labs/{shared-fields,types,lab-state,lab-9,lab-10,registry}.ts` + `lab-10.test.ts` -- fields, prepare, presets, comparison-only RK4, comparisons; lock preset/comparison ids and row order
- [x] `src/components/lab/{charts,cauchy-results-panel,comparison-panel,status}.tsx?` + their tests -- m stat, status messages, convergence chart, m in comparison headers
- [x] `src/i18n/{en,ro}.ts` -- all keys above, native RO
- [x] tests listed in the Code Map -- Lab 10 ready, Lab 11 unbuilt
- [x] `docs/labs-catalog.md` -- Lab 10 as built

**Acceptance Criteria:**

- WHEN the hub loads, the system shall show the Lab 10 card live, opening `/labs/picard`.
- WHEN a Lab 10 preset runs, the system shall show the status, yₙ, h, n, the last iteration m, the convergence chart with ε, both Cauchy charts and the node table of y[m, i] with exact value and error.
- WHEN a comparison card runs, the system shall list rows in the handout's order, show each Picard row's m in its header, and show a note that matches its table.
- WHEN the user switches to RO with filled inputs, the system shall show every Lab 10 string in Romanian and keep the inputs.

## Design Notes

Picard reuses the Cauchy result and panel instead of a fourth run kind: rows, n, h and the node table/charts are the same; only m, the diff history and the converged/cap statuses are new, and Labs 11–13 iterate the same way. On y′ = y + x the trapezoid fixed point has global error O(h²), so halving h cuts the error about 4-fold while m barely changes; RK4 is three orders of magnitude closer at the same n.

## Verification

**Commands:**

- `bun run typecheck` -- no errors
- `bun run test` -- all suites pass
- `bun run format:check` -- clean
- `bun run build` -- succeeds

**Manual checks:**

- Run every Lab 10 preset and comparison in EN and RO; ex. 2's divergence message and note read clearly. No horizontal scroll at 360, 768 and 1024 px.

## Implementation Notes

- `picardTrapezoid` (`src/lib/methods/lab10/successive-approximations.ts`) computes iteration m node by node, so a failure names the node whose y[m, i] could not be computed: f = √(y − 2) fails in f(x₀, y₀), which y[1, 1] needs, so the message names m = 1, node 1, as the matrix says. The error's `y` is y[m − 1, i] for `undefined-value` and `overflow` and y[m, i] for `diverged`. If an iteration passes 10¹⁰⁰ at one node and f then fails at a later node of the same iteration, the run reports `diverged` with the nodes of that iteration computed so far.
- `CauchyRunResult` gets `iterations` (m and the max difference, m = 1…last) and `CauchyMethodError` an optional `m`; the "last iteration m" shown is the last entry, or 0 when the run failed in iteration 1 (the rows are then y[0, i]). `lastIteration()` returns null for Labs 7–9, so their panel and comparison headers are unchanged.
- Three keys beyond the Code Map list, for the lab's notation: `field.picardSteps` ("h = (b − a)/n" instead of Labs 7–9's "h = T/n"), `result.picard.valueAtEnd` ("Approximation at b" instead of "at x₀ + T"), and `chart.picardConvergence`, the convergence chart's title with maxᵢ |y[m, i] − y[m − 1, i]|. The chart's trace names are pure notation, so they come from `GRID_CONVERGENCE` in `charts.ts`, not i18n. Each Picard error message ends with which iteration the table keeps, so there is no separate "partial" key.
- `comparisonInputs` still leaves ε and N_max out of the card's input list (precision cards give ε its own column); the `ex1` and `ex2` task lines state ε = 10⁻¹⁴.
- The `ex2` note's claims are locked in `lab10.test.ts`: errors below 6·10⁻³ up to x = 1.5 and below 0.07 up to x = 2.5, values above 10⁴⁰ from x = 2.75, nodes up to x = 1 changing by less than 2·10⁻⁴ between iterations 9 and 10, and m = 38 on [0, 2.5] with n = 10.
- Review pass 1 patches (triage rows 1, 2, 4): `run.picardError.{undefined-value,overflow}` now say computing y[m, i] failed at iteration m, node i (xᵢ), and no longer show `{y}`; the node reported is unchanged (i = the node whose y[m, i] could not be computed). The evaluation bound reads "(n + 1)·N_max, about 10⁷" in `shared-fields.ts` and the catalog. `lab10.method.picard.chart` names the charts by content, not by position.
- After the browser check (2026-12-13, user feedback): the explanation's four paragraphs were cut to about Lab 9's length, and the stop rule now shares one box with h and xᵢ beside its paragraph, instead of a lone row (a `\qquad` inside `gathered` would be split by the formula's index-range rule, so the box uses `\quad`). The node table of Labs 7–10 now shows the first 20 and last 10 nodes of a run longer than n = 100, with "Show 50 more" and "Show all" buttons (`splitRows` takes a separate tail size). A comparison header of a run that stopped early names the reason ("the iterations diverge", "undefined value (NaN)", "value overflowed (±∞)", or the cap) instead of the generic "Error".
- Lab text audit (2026-12-13): every item of the lab was checked against the build: the inputs a, b, y₀, ε, n, f; h = (b − a)/n, x[i] = a + i·h; y[0, i] = y₀, y[1, 0] = y₀ and formula (1) (the m = 0 case of the general formula the page shows); the loop from m = 1 while maxᵢ |y[m, i] − y[m − 1, i]| ≥ ε with formula (2); the output m ("last iteration") and y[m, i] for i = 0…n. Ex. 1: n = 10, h = 0.1, ε = 10⁻¹⁴, values at x₁…x₁₀ against the exact solution, the comparison with RK4, the stopping iteration (m = 18), then n = 20 with its error and m (m = 17). Ex. 2: xᵢ = h·i, h = 1/4, n = 16, ε = 10⁻¹⁴, the comparison with the exact solution and what happens away from x₀. Nothing is missing. The two "Cerința" lines now also give h (0.1 and 1/4), as the lab does.
- Validation (2026-12-13): `showMoreCount` (the "Show more" step) moved out of the click handler so a test can walk n = 1000 from 20 rows to all of them in 20 clicks; a raw f returning NaN now has its own test (the compiled f throws first, so this guard is otherwise unreachable from the page). Worst-case run time, measured with the real compiler: a bounded f that never settles (sin(1000y) + cos x, n = 1000) takes about 0.5 s at the default N_max = 1000 and about 5 s at the caps n = 1000, N_max = 10 000. That is a known limit, reached only when both caps are typed in.

## Spec Change Log

## Review Triage Log

Review pass 1 (2026-12-07; quick lens). Verdicts: 0 high, 0 medium, 3 low, 1 false.

| #   | Finding                                                                                                                                               | Verdict | Evidence                                                                                                                                                                                                                  | Route    |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 1   | When f(x₀, y₀) fails at node 1, the message names (x₁, y[m − 1, 1]) as the point, where f may be defined                                              | low     | Real: the `i === 1` branch evaluates f at x₀ and x₁ in one `try`. The matrix fixes the node as i = 1 (the y[m, i] being computed), so the fix is wording only: name the node computed, not a point where f failed (EN/RO) | patch    |
| 2   | The comment on `PICARD_NODE_LIMIT` and the catalog say "at most 10⁷" evaluations; it is (n + 1)·N_max ≈ 1.001·10⁷                                     | low     | Real: f is evaluated at n + 1 nodes per iteration (locked by a test). Direct wording fix, caps unchanged                                                                                                                  | patch    |
| 3   | Manual browser checks not done, including the 3-row `ex1` card at 768 px                                                                              | false   | No code defect named: the checks are this spec's pending manual step, done in the browser before closing (as for Lab 9). The 3-row card uses the existing `CARD_LAYOUT`, as Lab 8's 3-row cards do                        | rejected |
| 4   | `lab10.method.picard.chart` says "first/second/third chart", but the convergence chart is absent on runs that fail in iteration 1 or have all diffs 0 | low     | Real: `buildConvergenceChart` returns null with no positive diff. Direct copy fix: name the charts by content (EN/RO)                                                                                                     | patch    |

## Verification Results

**Results (2026-12-07):**

- `bun run typecheck` clean; `bun run test` 51 files, 1194 tests pass; `bun run format:check` clean; `bun run build` succeeds.
- `next start` smoke on a spare port (killed by PID): `/`, `/labs/picard`, `/labs/runge-kutta-4` 200, `/labs/boundary-value` 404; the hub links `/labs/picard`; with the `lang=ro` cookie the Lab 10 page shows "Metoda aproximațiilor succesive pentru problema Cauchy de ordinul întâi".
- Not done yet: the browser checks (every preset and comparison in EN and RO by eye; no horizontal scroll at 360, 768 and 1024 px).
- After review pass 1 patches: `bun run typecheck` clean; `bun run test` 51 files, 1194 tests pass; `bun run format:check` clean; `bun run build` succeeds. Nothing deferred.

**Results (2026-12-13):**

- After the browser feedback and the validation: `bun run typecheck` clean; `bun run test` 51 files, 1200 tests pass, none skipped; `bun run format:check` clean; `bun run build` succeeds. There is no e2e suite (Vitest only).
- Coverage of the files this build touched: `successive-approximations.ts`, `lab-10.ts`, `shared-fields.ts`, `lab-state.ts`, `registry.ts`, `status.tsx`, `types.ts` 100%. `cauchy-node-table.tsx` 93% lines: the two button click handlers, which only call the state setter (the tests render static HTML, with no DOM to click). `cauchy-results-panel.tsx` 100% lines, 88% branches: `?? 0` fallbacks for an error object the types allow to be absent but a run always sets. The rest (`charts.ts` 412, 433; `comparison-panel.tsx` 283, 298; `iteration-table.tsx` 129) predates this branch.
- Matrix audit: every I/O row is locked by a test that ran (`lab10.test.ts`, `lab-10.test.ts`). Acceptance criteria: hub card (`hub.test.tsx`, `page.test.tsx`), preset runs (`cauchy-results-panel.test.tsx`, `lab-page.test.tsx`), comparison order, m in headers and notes (`comparison-panel.test.tsx`, `lab-10.test.ts`), RO strings (`i18n.test.ts` key parity, the Lab 10 RO render, and no Lab 10 RO string left equal to EN except the three notation-only preset labels). Inputs kept across a language switch hold by design (the language lives in the provider, the inputs in the page reducer) and are not tested separately, as for Labs 7–9.
- Browser checks: done by the user (2026-12-13), which led to the explanation, load-more table and stop-reason changes above.
