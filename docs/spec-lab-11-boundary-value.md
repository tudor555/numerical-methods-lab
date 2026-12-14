---
title: "Lab 11 (successive approximations for second-order boundary-value problems)"
type: "feature"
ticket: ""
created: "2026-12-13"
status: "built"
baseline_revision: "14a01c2b0110f2f81c53f4355d09deb56980ae5e"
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
  - "{project-root}/docs/spec-lab-10-picard-trapezoidal.md"
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Lab 11 is a "coming soon" card. Lab 10 iterates a first-order Cauchy problem over the whole grid until ε is met, but nothing solves a second-order two-point boundary-value problem x″ = f(t, x), x(a) = α, x(b) = β.

**Approach:** Ship Lab 11 at `/labs/boundary-value`: one method (11 · successive approximations with the Green's function and the trapezoidal rule), the handout's two examples as presets, EN/RO explanations, the hub card live. It reuses Lab 10's grid-iteration result (m, the diff history, converged/cap statuses). Success signal: ex. 1 stops at m = 11 with a largest node error of 1.6932·10⁻⁴, and ex. 2 stops at m = 10 with 3.7369·10⁻⁵.

## Boundaries & Constraints

**Always:**

- Follow the lab text. Inputs a, b, α, β, ε, n, f(t, x), plus the optional exact x(t) and the cap N_max (default 1000, as in Lab 10). tᵢ = a + i(b − a)/n; x[0, i] = L(tᵢ) = ((tᵢ − a)/(b − a))·β + ((b − tᵢ)/(b − a))·α; x[m+1, 0] = α, x[m+1, n] = β, and x[m+1, i] for i = 1…n−1 by the lab's formula (the `labs-catalog.md` Lab 11 block), with f evaluated on x[m, ·]. Stop at the first m ≥ 1 with maxᵢ₌₁..ₙ₋₁ |x[m, i] − x[m−1, i]| < ε. Output m and x[m, i], i = 0…n.
- n ≥ 2: with n = 1 there is no interior node, so the stop rule has nothing to measure.
- Names. EN title "Successive approximations for the second-order boundary-value problem", RO "Metoda aproximațiilor succesive pentru problema bilocală de ordinul doi". Tab "11 · Successive approximations" / "11 · Aproximații succesive". The intro has no lab number.
- Presets (n = 10, ε = 10⁻¹⁴): `ex1` (f = (2/3)eᵗ + (1/3)x, [0, 1], α = 1, β = e, exact eᵗ; tab default), `ex2` (f = −(1/2)cos t − (1/2)x, [0, π/4], α = 1, β = √2/2, exact cos t).
- Labs 1–10 keep their behavior, counts and copy.

**Decisions:**

- Notation (user's choice 2026-12-13): the lab's t and x everywhere. The form takes f(t, x) and x(t); the stats, node table, comparison card, chart axes, trace names and convergence title read tᵢ, xᵢ, x(tᵢ), |x(tᵢ) − xᵢ|, maxᵢ |x[m, i] − x[m − 1, i]|. The value-at-b stats (always β) are hidden. One optional flag on the cauchy run view drives this; Labs 7–10 render exactly as before.
- Comparisons (user's choice 2026-12-13): two one-row node cards, `ex1` and `ex2` (in that order), each with its "Cerința" line (giving n and ε) and a short note on the error size that matches its table, as Lab 10 did for its ex. 2.

**Never:** Implement Labs 12–13, add dependencies or e2e tests, or add methods, presets or comparisons the lab doesn't ask for (no n = 20 run, no other method).

## I/O & Edge-Case Matrix

| Scenario        | Input / State                                     | Expected Output / Behavior                                               | Error Handling                         |
| --------------- | ------------------------------------------------- | ------------------------------------------------------------------------ | -------------------------------------- |
| ex. 1           | (2/3)eᵗ + x/3, [0, 1], α = 1, β = e, n = 10       | converged, m = 11, x₅ = 1.648890587, largest error 1.6932·10⁻⁴ at i = 5  | N/A                                    |
| ex. 2           | −cos t/2 − x/2, [0, π/4], α = 1, β = √2/2, n = 10 | converged, m = 10, x₅ = 0.9239169, largest error 3.7369·10⁻⁵ at i = 5    | N/A                                    |
| Boundary nodes  | any run                                           | x[m, 0] = α and x[m, n] = β exactly                                      | N/A                                    |
| n = 2           | ex. 1, n = 2                                      | converged, m = 11, x₁ = 1.6528776                                        | N/A                                    |
| Cap reached     | ex. 1 with N_max = 5                              | `max-iterations`, m = 5, x₅ = 1.648890577 (x[5, 5])                      | Warning status, rows of x[5, i]        |
| Blow-up         | f = 20x, [0, 1], α = 0, β = 1, n = 10             | `diverged` (some \|x[m, i]\| > 10¹⁰⁰)                                    | Message names m and the node           |
| Undefined value | f = sqrt(x − 2), ex. 1's interval and ends        | `undefined-value` at m = 1, at node 0 (f(t₀, α) is NaN); rows of x[0, i] | Message names m and the node           |
| n < 2, b ≤ a    | n = 1; a = 1, b = 0                               | form errors on n and on b                                                | "at least 2", "must be greater than a" |

</frozen-after-approval>

## Code Map

- `src/lib/methods/types.ts` -- reuse `CauchyRunResult` (`converged` / `max-iterations`, `iterations`, `error.m`) and `GridIterationRow`; update doc comments to name Lab 11.
- New `src/lib/methods/lab11/successive-approximations.ts` -- `boundaryValueSuccessiveApproximations({ f, a, b, alpha, beta, eps, n, maxIter })`. Per iteration evaluate F[j] = f(tⱼ, x[m, j]) once for j = 0…n, then form both sums in O(n) with a prefix sum of (tⱼ₋₁ − a)F[j−1] + (tⱼ − a)F[j] and a suffix sum of (b − tⱼ₋₁)F[j−1] + (b − tⱼ)F[j], multiplied by (b − tᵢ)/(b − a) and (tᵢ − a)/(b − a). NaN/±∞ from f → `undefined-value` / `overflow` naming m and the node j whose f failed (rows = x[m − 1, ·]); |x| > `DIVERGENCE_LIMIT` → `diverged` (rows = that iterate). Template: `lab10/successive-approximations.ts`.
- `src/labs/shared-fields.ts` -- new `boundaryValueFields`: a, b (`intervalFields`), α, β (`valueRule`), n (integer 2…`PICARD_NODE_LIMIT`), f(t, x) (variables `["t", "x"]`), ε, N_max (as `picardFields`), exact x(t) (variables `["t"]`). Reuse `checkInterval`.
- New `src/labs/lab-11.ts` -- template `lab-10.ts`; `prepare` returns `kind: "cauchy"` with `eps`. `src/labs/registry.ts` -- `lab11` replaces `planned(11, …)`; `PlannedNumber` drops 11.
- `src/components/lab/{cauchy-results-panel,cauchy-node-table,comparison-panel,charts}.tsx?`, `status.tsx`, `results-common.tsx` -- an optional `boundaryValue: true` on `CauchyPreparedRun` (`src/labs/types.ts`) and the cauchy `RunView` (`src/labs/lab-state.ts`) switches symbols to t/x and hides the value-at-b stats; the comparison node card reads it from its runs. Chart axis titles and hover text in `charts.ts` (lines ~241, 296, 525, 683, 697, 790) take the notation; trace names and chart titles get boundary-value i18n variants via `useChartLabels`.
- `src/i18n/{en,ro}.ts` -- `lab11.{title,topic,intro}`, `lab11.method.boundary.{tab,title,name,idea,steps,failure,chart}`, `lab11.preset.{ex1,ex2}`, field labels for α, β, `run.boundaryError.*`, `lab11.compare.{ex1,ex2}` + `.task` + `.note`, and the t/x variants of the result, table and chart strings.
- Tests with Lab 11 as the unbuilt lab move to `green-function` (Lab 12): `src/labs/lab-1.test.ts`, `src/app/labs/[slug]/page.test.tsx`, `src/components/lab/lab-page.test.tsx`, `src/components/hub.test.tsx` (grep `boundary-value`).
- `docs/labs-catalog.md` -- Lab 11 section as built.

## Tasks & Acceptance

**Execution:**

- [x] `src/lib/methods/lab11/successive-approximations.ts` + `lab11.test.ts` -- the method; lock every method-level matrix row
- [x] `src/labs/{shared-fields,lab-11,registry}.ts` + `lab-11.test.ts` -- fields, prepare, presets, comparisons; lock preset and comparison ids
- [x] `src/components/lab/*` + their tests -- t/x notation and hidden value-at-b stats for boundary-value runs; Lab 7–10 output unchanged (existing tests stay green)
- [x] `src/i18n/{en,ro}.ts` -- all keys, native RO
- [x] tests listed in the Code Map -- Lab 11 ready, Lab 12 unbuilt
- [x] `docs/labs-catalog.md` -- Lab 11 as built

**Acceptance Criteria:**

- WHEN the hub loads, the system shall show the Lab 11 card live, opening `/labs/boundary-value`.
- WHEN a Lab 11 preset runs, the system shall show the status, h, n, the last iteration m, the largest node error, the convergence chart with ε, the solution and error charts and the node table of x[m, i] with exact value and error.
- WHEN a Lab 11 comparison card runs, the system shall show its "Cerința" line, the node table with t/x headers and a note that matches the table.
- WHEN the user switches to RO with filled inputs, the system shall show every Lab 11 string in Romanian and keep the inputs.
- WHILE a Lab 7–10 page is open, the system shall show the same results, symbols and copy as before this change.

## Implementation Notes

- `boundaryValueSuccessiveApproximations` (`src/lib/methods/lab11/successive-approximations.ts`) evaluates every F[j] = f(tⱼ, x[m − 1, j]) of an iteration, j = 0…n, before any sum, so a failing f is reported at the node j where it failed (node 0 for f = √(x − 2), whose f(t₀, α) is NaN) and keeps x[m − 1, ·]. A sum that turns NaN or ±∞ though every F is finite is reported at the node i whose x[m, i] it spoils, with the same rows. Divergence is checked last, on a fully finite iterate, so a `diverged` run always keeps a whole iteration (Lab 10 could keep a partial one). tₙ is set to b exactly, so the last row and the exact solution meet at b (π/4 in ex. 2).
- The blow-up row of the matrix (f = 20x on [0, 1], α = 0, β = 1, n = 10) diverges at m = 324, node 3 (t = 0.3): the iteration multiplies the error by about 20·(b − a)²/π² ≈ 2 per step, so it takes a few hundred iterations to pass 10¹⁰⁰. The test locks m and the node.
- The t/x notation is one flag, `boundaryValue: true`, set by Lab 11's `prepare` on `CauchyPreparedRun` and carried into the cauchy `RunView` (`toRunView`) and `NodeComparisonCell` (`runNodeComparison`); Labs 7–10 never set it, and their views stay equal to what they were. `charts.ts` gets `NodeNotation` (`CAUCHY_NOTATION` x/y, `BOUNDARY_NOTATION` t/x, `nodeNotation(flag)`) for axis titles and hover text, and `BOUNDARY_CONVERGENCE` for the convergence trace, which is notation, the same in every language (as Lab 10's `GRID_CONVERGENCE`). `CauchyNodeTable` takes a `notation` prop for its TeX headers; `useChartLabels(boundaryValue)` swaps the three node trace names.
- Keys beyond the Code Map list: `field.ftx` (f(t, x)), `field.boundaryAlpha`, `field.boundaryBeta`, `result.boundary.{converged,maxIterations}`, `chart.boundaryConvergence`, `chart.boundaryError`, `chart.trace.boundary{Approximation,ExactSolution,NodeError}` and `compare.boundaryNodesHint`. n reuses `field.picardSteps` ("h = (b − a)/n") and the exact solution reuses `field.exactY` ("Exact solution"), whose text has no symbol. `lab11.title` (hub card) changed to the lab's name, and `lab11.topic` to the trapezoidal rule between the two boundary values, x(a) = α and x(b) = β.
- The value-at-b stats are hidden, so a boundary-value run shows h, n, m and, with an exact solution, the largest node error in one row (the error tile is twice as wide on a desktop and spans the row below on a tablet). Without an exact solution, h, n and m sit in three equal columns (review pass 1, row 1).
- The variable lists `T = ["t"]` (the exact solution x(t)) and `TX = ["t", "x"]` (f(t, x)) sit beside `X`, `XY` and `XYZ` at the top of `shared-fields.ts` (review pass 1, row 5).
- n = 1 is rejected by the shared integer rule, so the message reads "Must be a whole number between 2 and 1000." (the matrix's "at least 2", with the cap n ≤ 1000 every Lab 10 run has).
- The comparison cards list t₁ … tₙ, as Lab 10's list x₁ … xₙ (`sharedNodes` is unchanged), so the last row shows β with error 0; both notes say the ends hold exactly. The card's input list writes β as `\beta = x(b) = e`, through `comparisonInputs`, which already reads the α and β fields by their symbols.
- Lab text audit (2026-12-14): every item of the lab was checked against the build: the inputs a, b, α, β, ε, n and f of two real arguments; the output m ("last iteration") and x[m, i] for i = 0…n; t[i] = a + i(b − a)/n; x[0, i] = L(tᵢ) with L written in the lab's order; the loop from m ≥ 1 while maxᵢ₌₁..ₙ₋₁ |x[m, i] − x[m − 1, i]| ≥ ε, with x[m + 1, 0] = α, x[m + 1, n] = β and the formula for i = 1…n − 1, term by term (the page states the equivalent stop rule < ε, as Lab 10 does). Ex. 1 and ex. 2: the problem, the interval, f, a, b, α, β, n = 10, ε = 10⁻¹⁴ and the comparison with the exact solution, in each preset and each "Cerința" line. Nothing is missing. The lab writes the exact solution x*(t); the task lines say "exact solution x = eᵗ", as Labs 9 and 10 do.

## Spec Change Log

## Review Triage Log

Review pass 1 (2026-12-13; quick lens). Verdicts: 0 high, 0 medium, 4 low, 1 false.

| #   | Finding                                                                                                                              | Verdict | Evidence                                                                                                                                                                                                                                           | Route    |
| --- | ------------------------------------------------------------------------------------------------------------------------------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 1   | A boundary-value run with no exact solution leaves the 2fr fourth track of the desktop stats grid empty                              | low     | Real: the max-error tile renders only with `exact`, the grid always had four tracks. Direct fix: the four-track grid only with an exact solution, three equal columns otherwise (test added)                                                       | patch    |
| 2   | The RO switch with filled inputs and the browser checks (Lab 10 x/y, no scroll at 360/768/1024 px) are not verified                  | false   | No code defect named: the browser checks are this spec's manual step, done by the user before closing, as for Lab 10. Inputs kept across a language switch hold by design (language in the provider, inputs in the page reducer), as for Labs 7–10 | rejected |
| 3   | n = 1 reads "Must be a whole number between 2 and 1000." where the matrix says "at least 2"                                          | low     | The row's behavior holds (form error on n, none on the other fields); the shared message states the same lower bound plus the cap n ≤ 1000 every grid run has. A separate min-only message would add a key for a rare input                        | rejected |
| 4   | `lab11.topic` leads with "Green's function", Lab 12's title and not the handout's wording; the note says the topic is the lab's name | low     | Real: the hub card sits next to Lab 12's "Green's function method". Direct copy fix: "The trapezoidal rule between x(a) = α and x(b) = β" / "Formula trapezelor între x(a) = α și x(b) = β"; note corrected                                        | patch    |
| 5   | `TX` exported mid-file and the exact field's inline `["t"]`, unlike `X`, `XY`, `XYZ`                                                 | low     | Real, developer-facing: the variable lists are read at the top of the file. Direct fix: `T` and `TX` beside `XY`                                                                                                                                   | patch    |

## Design Notes

Lab 11 reuses the `cauchy` run kind and Lab 10's grid-iteration fields instead of a new kind: rows of (tᵢ, xᵢ), n, h, m and the diff history are all the same shape. The value at b is β by construction, so "approximation at b" and the error there say nothing for this problem. The Green's function form makes the sums O(n) per iteration, so the Lab 10 caps (n ≤ 1000, N_max ≤ 10 000) keep runs at about 10⁷ evaluations. Lab 12b (fourth-order BVP, t and x again) will reuse whatever this lab adds for its notation.

## Verification

**Commands:**

- `bun run typecheck` -- no errors
- `bun run test` -- all suites pass
- `bun run format:check` -- clean
- `bun run build` -- succeeds

**Manual checks:**

- Run both Lab 11 presets and cards in EN and RO; every symbol reads t/x. Lab 10's page still reads x/y. No horizontal scroll at 360, 768 and 1024 px.

## Verification Results

**Results (2026-12-13):**

- `bun run typecheck` clean; `bun run test` 53 files, 1268 tests pass; `bun run format:check` clean; `bun run build` succeeds.
- `next start` smoke on a spare port (stopped by PID): `/`, `/labs/boundary-value`, `/labs/picard` 200, `/labs/green-function` 404; the hub links `/labs/boundary-value`; with the `lang=ro` cookie the Lab 11 page shows "Metoda aproximațiilor succesive pentru problema bilocală de ordinul doi"; no `katex-error` on the page.
- Matrix audit: every I/O row is locked by a test (`lab11.test.ts` for the method rows, `lab-11.test.ts` for the form rows n = 1 and b ≤ a, and the presets through the page's `prepare`). Lab 7–10 output is held by their existing tests, which pass unchanged.
- After review pass 1 patches (rows 1, 4, 5): `bun run typecheck` clean; `bun run test` 53 files, 1269 tests pass; `bun run format:check` clean; `bun run build` succeeds. Nothing deferred.
- Not done yet: the browser checks (both presets and both cards in EN and RO by eye; Lab 10 still reading x/y; no horizontal scroll at 360, 768 and 1024 px). The iteration formula is wide and relies on the formula box's shrink-then-scroll on a phone.

**Results (2026-12-14):**

- Validation run: `bun run typecheck` clean (exit 0); `bun run test` 53 files, 1270 tests pass, none skipped; `bun run format:check` clean; `bun run build` succeeds. There is no e2e suite (Vitest only).
- Coverage of the files this branch touched: `successive-approximations.ts`, `lab-11.ts`, `shared-fields.ts`, `registry.ts`, `lab-state.ts`, `status.tsx`, `results-common.tsx` 100%. The validation found one untested branch in new code, a NaN from the sums though every f value is finite: the left sum reaches +∞ and the right one −∞ on a long interval (b = 10⁶, f = ±10³⁰⁴). It is reachable from the form, ends `undefined-value` at m = 1, node 1, and is now locked in `lab11.test.ts`. The rest predates this branch: `cauchy-node-table.tsx` 141–149 (the load-more click handlers; the tests render static HTML), `cauchy-results-panel.tsx` `?? 0` / `?? NaN` fallbacks for an error a failed run always sets and the empty-charts guard, `charts.ts` 418, 439, `comparison-panel.tsx` 283, 298, `compare.ts` 93.
- Acceptance criteria: hub card live (`hub.test.tsx`, `page.test.tsx`); a preset run's status, h, n, m, largest error, convergence chart with ε, solution and error charts and t/x node table (`cauchy-results-panel.test.tsx`, `lab-page.test.tsx`); comparison cards with their "Cerința" line, t/x headers and notes that match the runs (`comparison-panel.test.tsx`, `lab-11.test.ts`); every Lab 11 string in RO (`i18n.test.ts` key parity and the "every Lab 11 string translated" test). Inputs kept across a language switch hold by design (the language lives in the provider, the inputs in the page reducer) and are not tested separately, as for Labs 7–10. Labs 7–10 unchanged: no existing assertion was removed or loosened; the only removed test lines moved the "not built yet" checks from Lab 11 to Lab 12.
- Matrix audit: every I/O row is locked by a test that ran. The n = 1 row reads "Must be a whole number between 2 and 1000." rather than "at least 2" (review pass 1, row 3).
- Worst-case run time, measured with the real compiler on a bounded f that never settles (sin(1000x) + cos t on [0, 10], n = 1000): about 0.2 s at the default N_max = 1000 and about 2.1 s at the caps n = 1000, N_max = 10 000, below Lab 10's 5 s since each iteration is O(n).
- Browser checks: done by the user (2026-12-14), who reported the UI looks good. The lab text audit above found nothing missing.
