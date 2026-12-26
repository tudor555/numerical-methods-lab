---
title: "Lab 12 (Green's function method for boundary-value and higher-order Cauchy problems)"
type: "feature"
ticket: ""
created: "2026-12-15"
status: "built"
baseline_revision: "c614852404621e1e8fbe10e0e0fddfcf1d242a27"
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
  - "{project-root}/docs/spec-lab-11-boundary-value.md"
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Lab 12 is a "coming soon" card. Nothing solves a second-order Cauchy problem y″ = f(x, y), y(a) = y₀, y′(a) = y₀′, or a fourth-order boundary-value problem x⁗ = f(t, x), x(a) = c, x(b) = d, x′(a) = w, x′(b) = r.

**Approach:** Ship Lab 12 at `/labs/green-function` with the lab's two algorithms as two tabs. 12a is successive approximations for the second-order Cauchy problem, in Lab 10's x/y view. 12b is the Green's function method for the fourth-order problem, in Lab 11's t/x view. Each gets its numerical example as a preset and a one-row node card against the exact solution, plus EN/RO explanations, and the hub card goes live. Success signal: 12a's example stops at m = 7 with y₁₀ ≈ 2.7159100, error ≈ 2.37·10⁻³ at x = 1, and 12b's stops at m = 6 with x₅ ≈ 0.6666595, largest error ≈ 8.68·10⁻⁶.

## Boundaries & Constraints

**Always:**

- Follow the lab text (`labs-catalog.md`, Lab 12 block). 12a: h = (b − a)/n, xᵢ = a + ih, y[0, i] = y₀ + (xᵢ − x₀)y₀′; for m ≥ 1, y[m, 0] = y₀ and y[m, i] = y[0, i] + (h/2) Σⱼ₌₁ⁱ [(xᵢ − xⱼ₋₁) f(xⱼ₋₁, y[m−1, j−1]) + (xᵢ − xⱼ) f(xⱼ, y[m−1, j])], i = 1…n. Stop at the first m with maxᵢ₌₁..ₙ |y[m, i] − y[m−1, i]| < ε. 12b: tᵢ, gᵢ, H, K and the iteration as in the catalog, x[m, 0] = c, x[m, n] = d, stop on i = 1…n−1. Output m and the last iteration, i = 0…n.
- H and K carry the factor (b − a)³/6. That equals the lab's 1/6 on [0, 1] and makes the method correct on any interval. The formula shows it; the explanation does not argue for it or mention the lab's 1/6 (user's choice 2026-12-26).
- Limits as Labs 10–11: values in [−10⁶, 10⁶], a < b, n an integer from 1 (12a) or 2 (12b) to 1000, N_max from 1 to 10 000 (default 1000). Each iteration evaluates f once per node and costs O(n).
- Names. Tabs "12a · Successive approximations" / "12a · Aproximații succesive" and "12b · Green's function" / "12b · Funcția Green". Titles "Successive approximations for the second-order Cauchy problem" / "Metoda aproximațiilor succesive pentru problema Cauchy de ordinul doi" and "Green's function method for the fourth-order boundary-value problem" / "Metoda funcției Green pentru problema bilocală de ordinul patru". The intro has no lab number.
- Presets (n = 10, ε = 10⁻¹⁴, the lab's unnumbered "Numerical example" of each section): `example-cauchy` (12a: f = (2/3)eˣ + (1/3)y, [0, 1], y₀ = y₀′ = 1, exact eˣ) and `example-green` (12b: f = 23/(t + 1)⁵ + x⁵, [0, 1], c = 1, d = 1/2, w = −1, r = −1/4, exact 1/(t + 1)). Each is its tab's default.
- Comparisons `example-cauchy` and `example-green`, in that order: one-row node cards with a "Cerința" line (n, ε) and a note on the error that matches the table.
- Labs 1–11 keep their behavior, counts and copy.

**Decisions:**

- H and K (user's choice 2026-12-15): fixed, not form fields. They follow from the problem (the Green's function of x⁗ with the four end conditions), so the explanation shows them as formulas and the method computes them. The lab lists them among the inputs because a program has to define them.

**Never:** Implement Lab 13, add dependencies or e2e tests, add runs or comparisons the lab doesn't ask for (no n = 20, no other method), or make the value at b a stat for 12b (it is d by construction).

## I/O & Edge-Case Matrix

| ID  | Scenario         | Input / State                                   | Expected Output / Behavior                                    | Error Handling           |
| --- | ---------------- | ----------------------------------------------- | ------------------------------------------------------------- | ------------------------ |
| A1  | 12a example      | preset `example-cauchy`                         | converged, m = 7, y₁₀ ≈ 2.7159100, error ≈ 2.37·10⁻³ at x = 1 | N/A                      |
| A2  | 12a n = 1        | example, n = 1                                  | converged, m = 2, y₁ = 2.5                                    | N/A                      |
| A3  | 12a cap          | example, N_max = 5                              | `max-iterations`, m = 5, rows of y[5, i]                      | warning status           |
| A4  | 12a undefined    | f = sqrt(y − 2), example data                   | `undefined-value` at m = 1, node 1; rows of y[0, i]           | message names m and node |
| A5  | 12a blow-up      | f = y² on a long interval                       | `diverged` (\|y[m, i]\| > 10¹⁰⁰), keeps iteration m           | message names m and node |
| B1  | 12b example      | preset `example-green`                          | converged, m = 6, x₅ ≈ 0.6666595, largest error ≈ 8.68·10⁻⁶   | N/A                      |
| B2  | 12b ends         | any run                                         | x[m, 0] = c, x[m, n] = d exactly                              | N/A                      |
| B3  | 12b other [a, b] | exact 1/(t + 1) on [0, 0.5], n = 10             | error ≤ 3·10⁻⁷ (the (b − a)³ factor holds)                    | N/A                      |
| B4  | 12b n = 2        | example, n = 2                                  | converged, m = 6, x₁ ≈ 0.6644749                              | N/A                      |
| B5  | 12b undefined    | f = sqrt(x − 2), example data                   | `undefined-value` at m = 1, node 0                            | message names m and node |
| B6  | 12b blow-up      | f = 1000x, [0, 1], c = w = r = 0, d = 1, n = 10 | `diverged`, keeps iteration m                                 | message names m and node |
| F1  | form             | 12b n = 1; b ≤ a                                | form errors on n and on b                                     | shared messages          |

</frozen-after-approval>

## Code Map

- `src/lib/methods/types.ts` -- reuse `CauchyRunResult`, `GridIterationRow`, `DIVERGENCE_LIMIT`; mention Lab 12 in the doc comments.
- New `src/lib/methods/lab12/successive-approximations.ts` -- `secondOrderSuccessiveApproximations({ f, a, b, y0, dy0, eps, n, maxIter })`. Per iteration, F[j] = f(xⱼ, y[m−1, j]) for j = 0…n first (failure → named at node j, or node 1 for j = 0 since y[m, 0] is never computed (review row 1); keeps y[m−1, ·]). Then the sum in O(n): Σ = (xᵢ − a)·P[i] − Q[i], with P a prefix sum of F[j−1] + F[j] and Q of (xⱼ₋₁ − a)F[j−1] + (xⱼ − a)F[j]. Template: `lab11/successive-approximations.ts` (same fail/finish/diverged order).
- New `src/lib/methods/lab12/green-function.ts` -- `greenFunction({ f, a, b, c, d, w, r, eps, n, maxIter })`. Exports `greenH`, `greenK` (for tests). The kernels split into products of τ and σ terms: for s ≤ t, H = k(1−τ)²[3τ·σ² − (1+2τ)·σ³], and for s ≥ t, K = kτ²[3(1−τ)·u² − (3−2τ)·u³] with u = 1 − σ. So the method keeps prefix sums of σ²F and σ³F, and suffix sums of u²F and u³F, with k = (b − a)³/6. A test checks the O(n) sums against the lab's literal O(n²) formula to 1e-13 on a random F. tₙ = b exactly.
- `src/labs/shared-fields.ts` -- `secondOrderCauchyFields` (a, b, y₀, y₀′ id `dy0`, n ≥ 1, f(x, y), ε, N_max, exact y(x)) and `greenFunctionFields` (a, b, c, d, w, r, n ≥ 2, f(t, x), ε, N_max, exact x(t)). Reuse `intervalFields`, `epsField`, `gridMaxIterField`, `valueRule`, `PICARD_NODE_LIMIT`, `XY`, `TX`, `T`, `checkInterval`.
- New `src/labs/lab-12.ts` -- template `lab-11.ts`; method ids `12a` (kind `cauchy`, no flag) and `12b` (`boundaryValue: true`); `src/labs/registry.ts` -- `lab12` replaces `planned(12, …)`, `PlannedNumber = 13`.
- `src/i18n/{en,ro}.ts` -- `lab12.{intro}` (keep the title, check the topic), `lab12.method.{cauchy,green}.{tab,title,name,idea,steps,failure,chart}` (plus `lab12.method.green.start`, 2026-12-26), `lab12.preset.*`, `lab12.compare.*.{task,note}`, field labels (`field.fxySecondOrder`, `field.ftxFourthOrder`, y₀′, c, d, w, r). The run, result, error and chart strings reuse Lab 10's `picard` keys (x/y) and Lab 11's `boundary` keys (t/x); none says the order of the equation.
- Tests that use Lab 12 as the unbuilt lab move to `finite-differences`: `src/labs/lab-1.test.ts:37`, `src/app/labs/[slug]/page.test.tsx:102,207`, `src/components/lab/lab-page.test.tsx:105`; `src/components/hub.test.tsx` (Lab 12 live).
- `docs/labs-catalog.md` -- Lab 12 block as built (measured values; the [0, 1.5] claim corrected).

## Tasks & Acceptance

**Execution:**

- [x] `src/lib/methods/lab12/{successive-approximations,green-function}.ts` + `lab12.test.ts` -- both methods; lock A1–A5, B1–B6 and the literal-formula cross-check
- [x] `src/labs/{shared-fields,lab-12,registry}.ts` + `lab-12.test.ts` -- fields, prepare, presets, comparisons; lock ids and F1
- [x] `src/i18n/{en,ro}.ts` -- all keys, native RO with the course's terms ("problema bilocală", "funcția Green", "aproximații succesive")
- [x] tests in the Code Map -- Lab 12 live, Lab 13 unbuilt
- [x] `docs/labs-catalog.md` -- Lab 12 as built

**Acceptance Criteria:**

- WHEN the hub loads, the system shall show the Lab 12 card live, opening `/labs/green-function`.
- WHEN the 12a preset runs, the system shall show the status, h, n, m, the value at b with its error, the convergence chart with ε, the solution and error charts and the node table in x/y.
- WHEN the 12b preset runs, the system shall show h, n, m, the largest node error, the convergence chart and the node table in t/x, with no value-at-b stat.
- WHEN a Lab 12 comparison card runs, the system shall show its "Cerința" line, the node table and a note that matches the table.
- WHEN the user switches to RO, the system shall show every Lab 12 string in Romanian and keep the inputs.

## Implementation Notes

- `secondOrderSuccessiveApproximations` and `greenFunction` follow `lab11/successive-approximations.ts`: every F[j] of an iteration first (a failing f is named at its node j, except that 12a names node 1 when f fails at x₀, review row 1; the run keeps iteration m − 1), then the sums, then divergence on a fully finite iterate. Both set the last node to b exactly. 12b uses τᵢ = σᵢ = i/n for the kernel factors.
- Measured: A5 (f = y² on [0, 10], n = 10) diverges at m = 11, node 9; B6 diverges at m = 333, node 3; A3's cap keeps y[5, ·]. The O(n) sums of both methods are checked against the lab's literal sums (12b to 10⁻¹³ on a random F on [−1, 2], n = 37; 12a on [2, 5], n = 40).
- The (b − a)³ factor, measured with the example's f and exact 1/(t + 1), n = 10: on [0, 0.5] the largest error is 2.8·10⁻⁷ (9.7·10⁻³ with the literal 1/6); on [0, 1.5] it is 6.1·10⁻⁵ (2.1·10⁻² with 1/6). The catalog's old "≤ 4·10⁻⁶ on [0, 1.5]" is corrected.
- Field labels: c and d reuse Lab 11's `field.boundaryAlpha` / `field.boundaryBeta` ("Boundary value at a/b"); new keys `field.initialDerivative`, `field.boundaryDerivativeA`, `field.boundaryDerivativeB`, `field.fxySecondOrder`, `field.ftxFourthOrder`. 12b's explanation had one extra paragraph, `lab12.method.green.kernel`, after the H/K formula, giving the reason for (b − a)³/6; it was removed on 2026-12-26 (see below). No UI component changed.
- Shorter 12b explanation (user feedback 2026-12-26, browser check): each 12b paragraph is one or two sentences, the paragraph on the (b − a)³/6 factor is gone, the text after the H and K box now introduces the iteration (`lab12.method.green.steps`) and the one after it the start and stop rule (`lab12.method.green.start`). 12a's failure paragraph no longer names y² as an example. A test keeps every 12b explanation paragraph under 260 characters and free of 1/6 and (b − a)³.
- Lab text audit (2026-12-26): every item of the lab was checked against the build. 12a: the inputs a, b, y₀, y₀′, ε, n and f; the output m and y[m, i] for i = 0…n; x[0] = a, h = (b − a)/n, x[i] = a + ih, y[0, i] = y₀ + (x[i] − x[0])y₀′, y[m, 0] = y₀ and the sum with (h/2), term by term (a test checks it against the literal formula); the stop rule |y[m, i] − y[m − 1, i]| < ε for every i = 1…n. 12b: the inputs a, b, c, d, w, r, ε, n and f, with H and K shown in the explanation and computed by the method (user's choice, not form fields); the output m and x[m, i] for i = 0…n; t[i], g[i] and x[0, i] = g[i]; x[m, 0] = c, x[m, n] = d and the H and K sums with (b − a)/(2n) for i = 1…n − 1 (a test checks them against the literal O(n²) sums); the stop rule on i = 1…n − 1. Both numerical examples: the problem, the interval, f, the end values, n = 10, ε = 10⁻¹⁴ and the comparison with the exact solution, in each preset and each "Cerința" line, labelled "Numerical example" / "Exemplu numeric" as the lab does. Nothing is missing. The only departure is the kernels' factor (b − a)³/6 in place of 1/6, equal on [0, 1] where both examples run.

## Review Triage Log

Review pass 1 (2026-12-15; quick lens). Verdicts: 0 high, 0 medium, 2 low, 1 false.

| #   | Finding                                                                                                                                                                    | Verdict | Evidence                                                                                                                                                                                                                                                                              | Route    |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 1   | 12a names node 0 when f fails at x₀, and Lab 10's message then reads "Computing y[m, i] failed … node i = 0", a value never computed                                       | low     | Real: the panel uses `picardErrorKey` for 12a, whose wording fits Lab 10, which names node 1 there. The user chose (2026-12-15) to name node 1, as Lab 10 does: one line in `successive-approximations.ts`, matrix row A4 updated with the user's approval, tests and catalog updated | patch    |
| 2   | The comparison notes claim every yᵢ below eˣ, error ≈ 1.7·10⁻⁴ at x = 0.1, every interior xᵢ below 1/(t + 1) and an error falling toward both ends, with no run-level test | low     | Real gap, as Lab 11 locked its note against a run. The claims hold: two tests added in `lab12.test.ts` lock the sign at every node, the growth of 12a's error, its value at x = 0.1, and 12b's rise to t = 0.3 then fall                                                              | patch    |
| 3   | The browser checks are not done                                                                                                                                            | false   | No code defect named: the browser checks are this spec's manual step, done by the user before closing, as for Lab 11                                                                                                                                                                  | rejected |

## Design Notes

12a has the same shape as Lab 10 (rows, n, h, m, diff history, value at b), so it reuses the `cauchy` kind unchanged. 12b has Lab 11's shape, so it reuses the `boundaryValue` flag. No UI component changes should be needed. If one is, keep it behind those two paths.

O(n) per iteration keeps the Labs 10–11 caps at about 10⁷ f-evaluations. A direct O(n²) sum would be about 10¹⁰ at the caps. Splitting the kernel into separate products is exact algebra, and the cross-check test shows it matches the lab's literal formula.

House rules: Bun only (`bun run …`, Vitest via `bun run test`); full-word file, folder and type names (the lab's notation is exempt); few comments, and only to explain why; Romanian written as a native speaker would, in the register of `lab11.*`; no lab number inside intros; the implementer makes no commits (the user commits after the build, in conventional, logical commits); no CLAUDE.md or AGENTS.md.

## Verification

**Commands:**

- `bun run typecheck` -- no errors
- `bun run test` -- all suites pass
- `bun run format:check` -- clean
- `bun run build` -- succeeds

**Manual checks:**

- Both presets and both cards in EN and RO; 12a reads x/y and 12b reads t/x; Labs 10 and 11 unchanged; no horizontal scroll at 360, 768 and 1024 px.

## Verification Results

**Results (2026-12-15):**

- `bun run typecheck` clean; `bun run test` 55 files, 1347 tests pass; `bun run format:check` clean; `bun run build` succeeds.
- `next start` smoke on a spare port (stopped by PID): `/`, `/labs/green-function`, `/labs/boundary-value`, `/labs/picard` 200, `/labs/finite-differences` 404; the hub links `/labs/green-function`; with `lang=ro` the page shows the RO 12a title and the "12b · Funcția Green" tab; no `katex-error`. Every 12a/12b explanation formula renders with KaTeX `throwOnError` (test).
- Not done yet: the browser checks (both presets and both cards in EN and RO by eye; no horizontal scroll at 360, 768 and 1024 px). 12b's g(t) and iteration formulas are wide and rely on the formula box's shrink-then-scroll, as Lab 11's do.

**Results after review pass 1 (2026-12-15):**

- Patches for rows 1 and 2, plus the labels "Numerical example" / "Exemplu numeric", as Labs 7–9 label their unnumbered examples. `bun run typecheck` clean; `bun run test` 55 files, 1349 tests pass; `bun run format:check` clean; `bun run build` succeeds. Nothing deferred.
- Matrix audit: every row A1–A5, B1–B6 and F1 is locked by a test that ran and passed.

**Validation run (2026-12-26):**

- `bun run typecheck` clean (exit 0); `bun run test` 55 files, 1355 tests pass, none skipped; `bun run format:check` clean; `bun run build` succeeds. There is no e2e suite (Vitest only).
- Coverage of the Lab 12 code (`lab12/successive-approximations.ts`, `lab12/green-function.ts`, `lab-12.ts`, `shared-fields.ts`, `registry.ts`), measured with a temporary `@vitest/coverage-v8` that was not saved to `package.json` or `bun.lock`: 100% of statements, branches, functions and lines. No shared UI component changed, so nothing else needs measuring.
- Gaps found and closed: every built lab had a `LabPage` first-render test except Lab 12. `lab-page.test.tsx` now renders Lab 12 in EN and RO (chip, title, intro, both tabs, the 12a fields and preset, both comparison cards, no `katex-error`) and the 12b tab (its fields, preset and the H, K, g and stop-rule formulas). No rendered test checked 12a's node-1 error message or 12b's missing value-at-b stat. `cauchy-results-panel.test.tsx` now checks both, plus the x/y and t/x symbols. `labs-catalog.md` gained Lab 12's input limits in the shared rules and an Errata row for the kernels' factor.
- Acceptance criteria: hub card live (`hub.test.tsx`, `page.test.tsx`). The 12a run's status, h, n, m, value at b, charts and x/y table, and the 12b run's m, largest error, no value at b and t/x table (`cauchy-results-panel.test.tsx`, with the Labs 10–11 tests of the same panel paths). The comparison cards' "Cerința" lines, and notes that match the runs (`lab-12.test.ts`, `lab12.test.ts`). Every Lab 12 string in RO (`lab-12.test.ts`, `i18n.test.ts`). Inputs kept across a language switch hold by design (the language lives in the provider, the inputs in the page reducer), as for Labs 7–11.
- Matrix audit: rows A1–A5, B1–B6 and F1 are each locked by a test that ran and passed.
- Worst-case run time, measured with the real compiler on an f that never settles (sin(1000y) + cos x, and its t/x twin, on [0, 10], n = 1000): about 0.5 s at the default N_max = 1000 and about 5 s at N_max = 10 000, for 12a and 12b alike. That matches Lab 10's 5 s at its caps. The run blocks the page meanwhile, as every lab's run does.
- Browser checks: done by the user (2026-12-26), who reported the UI looks good after the shorter 12b explanation.
