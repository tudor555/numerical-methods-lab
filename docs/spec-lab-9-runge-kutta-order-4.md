---
title: "Lab 9 (Runge–Kutta methods of order 4)"
type: "feature"
created: "2026-11-30"
status: "done"
baseline_commit: "d577527f4f2a0f111cf331c978d82c17c1a5c93e"
route: "dispatch"
review_loop_iteration: 0
context:
  - "{project-root}/docs/SPEC.md"
  - "{project-root}/docs/labs-catalog.md"
  - "{project-root}/docs/spec-lab-8-runge-kutta.md"
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Lab 9 is a "coming soon" card. The Cauchy-problem path (node driver, results panel, node comparison, comparison-only methods) is ready from Labs 7–8, but no order-4 step exists.

**Approach:** Ship Lab 9 on the Lab 8 path at `/labs/runge-kutta-4`: two steps (9a classic RK4 by Kutta, 9b the "3/8 type" RK4), the handout's three numerical examples as presets, the comparisons the handout asks for (Lab 8's four methods as comparison-only rows), EN/RO explanations, and the hub card live.

## Boundaries & Constraints

**Always:**

- Follow the lab text. Same nodes, inputs, limits and errors as Labs 7–8 (h = T/n, xᵢ = x₀ + i·h; x₀, y₀, T, n, f, optional exact y(x)). With x, y = xᵢ₋₁, yᵢ₋₁:
  - 9a: K₁ = h f(x, y), K₂ = h f(x + h/2, y + K₁/2), K₃ = h f(x + h/2, y + K₂/2), K₄ = h f(x + h, y + K₃), yᵢ = y + (K₁ + 2K₂ + 2K₃ + K₄)/6 (the K's include h, as the handout writes them)
  - 9b: K₁ = f(x, y), K₂ = f(x + h/3, y + (h/3)K₁), K₃ = f(x + 2h/3, y + h(−K₁/3 + K₂)), K₄ = f(x + h, y + h(K₁ − K₂ + K₃)), yᵢ = y + (h/8)(K₁ + 3K₂ + 3K₃ + K₄)
- Lab names. EN: "Classic Runge–Kutta method of order 4 (Kutta)", "Runge–Kutta method of order 4, 3/8 type". RO: "Metoda clasică Runge–Kutta de ordinul 4 (a lui Kutta)", "Metoda Runge–Kutta „de tipul 3/8”, de ordinul 4". Short names: "Classic Runge–Kutta method" / "Metoda Runge–Kutta clasică", "3/8 rule" / "Regula 3/8". Tabs: "9a · RK4 (Kutta)", "9b · 3/8 rule" / "9b · Regula 3/8". The intro has no lab number. Each card has its "Cerința" line.
- Labs 1–8 keep their behavior, counts and copy.

**Decisions:**

- Presets. 9a: `ex1` (y′ = y + x, y(0) = 1, T = 1, n = 10, exact 2eˣ − x − 1; tab default) and `ex2` (y′ = 1/(1 + x²) − 2y², y(0) = 0, T = 4, n = 16, exact x/(1 + x²); the handout's "y′(0) = 0" means y(0) = 0). 9b: `example` (same problem as `ex1`; tab default), labelled "Numerical example" / "Exemplu numeric" without a number, since the 3/8 section has only one.
- Comparison-only: Lab 8's 8a–8d with presets `example-heun`, `example-rk2`, `example-simpson`, `example-runge` (the `ex1` problem). "Metoda lui Heun" is Lab 8's 8a (Lab 7's 7c is "Euler–Heun"); "RK of order 2" is then 8b, "of order 3" 8c and 8d.
- The "compare with the exact solution" parts are answered by the preset runs, whose tables show y(xᵢ) and the error; no card of their own (as in Lab 8).
- Comparison `ex1` (9a ex. 1): rows 9a `ex1`, 8a, 8b, 8c, 8d. Comparison `example` (9b): rows 9b `example`, 8a, 8b, 8c, 8d, 9a `ex1`, in the handout's order ("Heun, orders 2, 3 and 4"). Notes say why the pairs (8a, 8b), (8c, 8d) and (9a, 9b) give the same values on y′ = y + x.
- Comparison `ex2` (9a ex. 2, user's choice 2026-11-30): a one-row card, row 9a `ex2`, with its "Cerința" line and a note on the error: it grows until x = 0.75, then shrinks about 80-fold by x = 4, because −2y² damps errors. Card order: `ex1`, `ex2`, `example`.
- Chart colors (user's choice 2026-11-30): `seriesStyle` gets a sixth color, so all six lines of the `example` card differ in color. The first five colors stay as they are.

**Never:** Implement Labs 10–13, add dependencies or e2e tests, or add methods, presets or comparisons the lab doesn't ask for (no Euler rows, no Lab 7 rows).

## I/O & Edge-Case Matrix

| Scenario          | Input / State                           | Expected Output / Behavior                                                                     | Error Handling         |
| ----------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------- | ---------------------- |
| 9a, 9b example    | y′ = y + x, (0, 1), T = 1, n = 10       | both y₁ = 1.1103417, y₁₀ = 3.4365595; error at 1: 4.1686478·10⁻⁶                               | N/A                    |
| Methods differ    | y′ = x² − y, (0, 1), T = 4, n = 16      | y₁₆: 9a 9.9817717, 9b 9.9817416                                                                | N/A                    |
| 9a ex. 2          | 1/(1 + x²) − 2y², (0, 0), T = 4, n = 16 | y₁₆ = 0.2352916; \|error\| peaks at x = 0.75 (2.1060·10⁻⁴), then falls to 2.5234·10⁻⁶ at x = 4 | N/A                    |
| `ex1` compare     | 9a, Heun, RK2, Simpson, Runge           | 10 node rows, y(xᵢ) and five yᵢ with errors                                                    | N/A                    |
| `example` compare | 9b, Heun, RK2, Simpson, Runge, 9a       | 10 node rows, six runs, six error lines                                                        | N/A                    |
| n = 1             | y′ = y + x, (0, 1), T = 1, n = 1        | 9a, 9b y₁ = 3.4166667                                                                          | N/A                    |
| Divergence        | f = y², (0, 1), T = 10, n = 10          | 9a: `diverged` at i = 3 (y₃ ≈ 1.5·10¹⁷⁵), rows 0–3 kept                                        | Message names the node |
| Undefined value   | f = sqrt(y − 2), (0, 1), T = 1, n = 10  | `undefined-value` from node 0, row 0 kept                                                      | Message names the node |

</frozen-after-approval>

## Code Map

- `src/lib/methods/cauchy.ts` -- `solveCauchy`, `CauchyStep`: reuse unchanged.
- `src/lib/methods/lab8/runge-kutta.ts` -- pattern for new `src/lib/methods/lab9/runge-kutta-4.ts` (`rungeKutta4`, `threeEighths`).
- `src/labs/lab-8.ts` -- template for `lab-9.ts`. Export `heunMethod`, `rungeKutta2Method`, `rungeSimpsonMethod`, `rungeMethod` for Lab 9's `comparisonOnly`, as Lab 8 imports `eulerMethod`.
- New `src/labs/cauchy-method.ts` -- move `NODES_TEX`, `stepTex` (now in `lab-7.ts`) and the shared `prepare` body (copied in Labs 7, 8) here as `prepareCauchy(step)`; Labs 7, 8, 9 use it. Per-lab `cauchyMethod` factories stay, for their typed i18n keys (Lab 8 triage row 7).
- `src/labs/compare.ts` -- resolves `comparisonOnly` already; no change.
- `src/labs/registry.ts` -- `lab9` replaces `planned(9, …)`; `PlannedNumber` drops 9.
- `src/components/lab/charts.ts:690` -- add a sixth entry to `SERIES_COLORS` (distinct from the five, readable in both themes); fix the "30 runs" comment and `charts.test.ts`. Check which other charts call `seriesStyle` with k ≥ 5.
- `src/components/lab/comparison-panel.tsx:360` -- `wide` at ≥ 4 rows: both cards stack per node below `lg`, as Lab 8's `order-3`. Turned out to need no change (see Implementation Notes).
- `src/i18n/{en,ro}.ts` -- `lab9.title`/`topic` exist. Add `lab9.intro`, `lab9.method.{rk4,threeEighths}.{tab,title,name,idea,steps,failure,chart}`, `lab9.preset.{ex1,ex2,example}`, `lab9.compare.{ex1,ex2,example}` + `.task` + `.note`. Copy style follows `lab8.*`.
- Tests with Lab 9 as the unbuilt lab, move to `picard` (Lab 10): `src/labs/lab-1.test.ts:34`, `src/app/labs/[slug]/page.test.tsx:76,169`, `src/components/lab/lab-page.test.tsx:102`, `src/components/hub.test.tsx`, `src/labs/lab-8.test.ts`.
- `docs/labs-catalog.md` -- Lab 9 section as built.

## Tasks & Acceptance

**Execution:**

- [x] `src/lib/methods/lab9/runge-kutta-4.ts` + `lab9.test.ts` -- both steps; lock every method-level matrix row, plus an observed-order check on x² − y
- [x] `src/labs/cauchy-method.ts` + `lab-7.ts`, `lab-8.ts` -- shared helpers; Labs 7–8 tests still pass unchanged
- [x] `src/labs/{lab-9,registry}.ts` + `lab-9.test.ts` -- methods, presets, comparison-only Lab 8 methods, comparisons; lock preset/comparison ids and row order
- [x] `src/components/lab/charts.ts` + `charts.test.ts` -- sixth series color; six consecutive runs differ in color
- [x] `src/i18n/{en,ro}.ts` -- all keys above, native RO
- [x] tests listed in the Code Map -- Lab 9 ready, Lab 10 unbuilt
- [x] `docs/labs-catalog.md` -- Lab 9 as built

**Acceptance Criteria:**

- Given the hub, when it loads, then the Lab 9 card is live and opens `/labs/runge-kutta-4`.
- Given Lab 9, when each preset runs, then yₙ, h, n, the node table with exact value and error, and both charts appear.
- Given the `ex1` or `example` card, when it runs, then the rows follow the handout's order and the note explains the equal pairs. Given the `ex2` card, when it runs, then its note matches the error trend in its table.
- Given filled inputs, when switching to RO, then every Lab 9 string is Romanian and inputs are kept.

## Design Notes

On y′ = y + x every step multiplies u = y + x + 1 by a polynomial in h: 1 + h + h²/2 (8a, 8b), + h³/6 (8c, 8d), + h⁴/24 (9a, 9b). So each pair matches at every node; the x² − y row proves 9a and 9b really differ. Tests use `toBeCloseTo` for pairs.

## Implementation Notes

- `src/labs/cauchy-method.ts` holds `NODES_TEX`, `stepTex` and `prepareCauchy(step)`; Labs 7, 8 and 9 use it, and each keeps its own `cauchyMethod` factory. Lab 8 exports `heunMethod`, `rungeKutta2Method`, `rungeSimpsonMethod` and `rungeMethod`; Lab 9 lists them in `comparisonOnly` with presets `example-heun`, `example-rk2`, `example-simpson`, `example-runge` on the `ex1` problem.
- Sixth series color: pink `#FF7AB8`. With six colors and six dashes, `k % 6` would pair each color with one dash, so the (color, dash) pairs would repeat from run 7 on. `seriesStyle` now shifts the dashes by one more each round of six: runs 0–5 keep their old dashes (Labs 7–8 unchanged, all their cards have ≤ 5 rows), the pairs stay distinct for 36 runs and neighbours still never share a dash. Only `buildCauchyErrorChart` calls `seriesStyle`.
- Equal pairs and markers: in the `example` card the equal pair 9b/9a sits on lines 1 and 6 (not adjacent), but one is even and one odd, so the ring still circles the dot, as for (8a, 8b) and (8c, 8d) in both cards.
- `comparison-panel.tsx` needed no change: `wide` (≥ 4 rows) already stacks `ex1` (5 rows) and `example` (6 rows) below `lg`; `ex2` (1 row) stays a table. Tested in `comparison-panel.test.tsx`.
- `ex2` task (open point in the lab): the lab says to watch how the error "grows" with the distance from x₀, but on this problem it grows only up to x = 0.75 and then falls. The "Cerința" line says "follow how the error behaves as the distance from x₀ = 0 grows", and the note gives the actual trend (peak 2.1·10⁻⁴ at 0.75, 2.5·10⁻⁶ at 4, about 80-fold less) and the reason (the difference of two solutions changes at rate −2(y + ỹ)(y − ỹ)).
- `lab-8.test.ts` gains one test locking the four exports; its existing assertions are unchanged. Lab 9 page and comparison-card tests were added to `lab-page.test.tsx` and `comparison-panel.test.tsx`, as for Lab 8.
- Prettier realigned the frozen matrix table (spacing only) so `format:check` passes.
- Lab text audit (2026-12-06): every item of the lab was checked against the build: both algorithms (inputs, h = T/n, xᵢ = x₀ + i·h, the K and yᵢ formulas, the yᵢ output), ex. 1 and its comparison with Heun and orders 2 and 3, ex. 2 with xᵢ = h·i, h = 1/4, n = 16 and the trend away from x₀, and the 3/8 example with its comparison with Heun and orders 2, 3 and 4. Nothing is missing. The 3/8 example says only "order 4" for the method to run; since it sits in the 3/8 section, it runs 9b, and 9a is its order-4 comparison row.

## Spec Change Log

## Review Triage Log

Review pass 1 (2026-12-02; blind = B, edge-case = E, verification-gap = VG: no gaps found).

| #   | Source | Finding                                                                                                            | Verdict     | Evidence                                                                                                                                              | Route    |
| --- | ------ | ------------------------------------------------------------------------------------------------------------------ | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 1   | E      | Opposite-sign infinities in a stage give NaN, so the run reports undefined-value, not overflow                     | low         | Real in `solveCauchy` (NaN checked first), but Labs 7–8 steps behave the same; needs one step to jump past 10³⁰⁸ while \|y\| < 10¹⁰⁰. Fix adds guards | rejected |
| 2   | E      | Spec task says Lab 8 tests "unchanged", but `lab-8.test.ts` gained a test                                          | low         | Only the import and one new test changed; Implementation Notes say so. Fix edits this build's spec                                                    | rejected |
| 3   | B      | `ex2` note: "y stays positive", but y(0) = 0                                                                       | low         | y = x/(1 + x²) is 0 at x₀ and positive for x > 0. Direct copy fix (EN/RO)                                                                             | patch    |
| 4   | B      | `ex2` note explains the decay but not the early growth; "fades out instead of building up" reads against the table | low         | Errors rise at nodes 1–3 (test locks it). Near x₀, y ≈ 0 so the damping −4y is weak. Direct copy fix (EN/RO)                                          | patch    |
| 5   | B      | Dot/ring parity of equal pairs untested at the comparison level                                                    | false       | `lab-9.test.ts` locks the row order and `charts.test.ts` the alternation: reordering or adding a row fails a test                                     | rejected |
| 6   | B      | Pink `#FF7AB8` too close to orange where 9b and 9a overlap                                                         | maybe-false | Hues about 50° apart, and the ring circles the dot; settled by the pending browser check. If true, low                                                | rejected |
| 7   | B      | 9b divergence untested                                                                                             | low         | The divergence check lives in `solveCauchy`, step-independent, covered by `cauchy.test.ts:89` (as Lab 8 triage row 6)                                 | rejected |
| 8   | B      | No text says 9a and 9b differ on a nonlinear f                                                                     | low         | Both notes scope the equality to "a linear f such as y + x"; the lab asks for no such comparison                                                      | rejected |
| 9   | B      | `lab9.intro` omits that the 3/8 rule is compared with the classic method                                           | low         | The intro lists only orders 2 and 3. Direct copy fix (EN/RO)                                                                                          | patch    |
| 10  | B      | `ex1` note names the 3/8 rule, which is not a row of that card                                                     | low         | `lab9.compare.ex1.note` says "like the 3/8 rule". Direct copy fix plus its test assertion                                                             | patch    |
| 11  | B      | Code Map still lists a `comparison-panel.tsx` change that never happened                                           | low         | Fix edits this build's spec                                                                                                                           | rejected |
| 12  | B      | Six-consecutive-colors test is near-tautological                                                                   | false       | It fails if `SERIES_COLORS` loses an entry or repeats one, which is the requirement                                                                   | rejected |
| 13  | B      | UI does not flag the handout's "y′(0) = 0"                                                                         | low         | The task states y(0) = 0 as fact; the user asked (2026-11-15) never to phrase lab choices as gaps in the lab                                          | rejected |
| 14  | B      | EN card titles say "Heun" instead of "Heun's method"                                                               | false       | Lab 8's EN titles use the same short form ("Heun, Runge–Kutta of order 2 and Euler")                                                                  | rejected |

## Verification

**Commands:**

- `bun run typecheck` -- no errors
- `bun run test` -- all suites pass
- `bun run format:check` -- clean
- `bun run build` -- succeeds

**Manual checks:**

- Run every Lab 9 preset and comparison in EN and RO. In the 3/8 card, all six error lines can be told apart. No horizontal scroll at 360, 768 and 1024 px.

**Results (2026-11-30):**

- `bun run typecheck` clean; `bun run test` 49 files, 1129 tests pass; `bun run format:check` clean; `bun run build` succeeds.
- `next start` smoke on a spare port (killed by PID): `/`, `/labs/runge-kutta-4`, `/labs/runge-kutta-2-3`, `/labs/euler` 200, `/labs/picard` 404; with the `lang=ro` cookie the Lab 9 page shows "Metode Runge–Kutta de ordinul 4".
- Not done yet: the browser checks (360/768/1024 px, six error lines told apart by eye).

**Results (2026-12-02):**

- After review pass 1 (four copy patches, triage rows 3, 4, 9, 10): `bun run typecheck` clean; `bun run test` 49 files, 1129 tests pass; `bun run format:check` clean; `bun run build` succeeds. Nothing deferred.
- Still not done: the browser checks (360/768/1024 px, six error lines told apart by eye, which also settles triage row 6).

**Results (2026-12-06):**

- `bun run typecheck` clean; `bun run test` 49 files, 1129 tests pass; `bun run format:check` clean; `bun run build` succeeds (run beside the dev server, which writes to `.next/dev`).
- Coverage of the files this build touched (`lab9/runge-kutta-4.ts`, `cauchy.ts`, `cauchy-method.ts`, `lab-7.ts`, `lab-8.ts`, `lab-9.ts`, `registry.ts`): 100% statements, branches, functions and lines. `charts.ts`: 100% lines, one branch at line 405 (`finiteAt`, from Lab 6) not taken.
- Browser checks: the user reported the UI looks good (2026-12-06), which closes triage row 6 (pink and orange tell apart). The Code Map entry for `comparison-panel.tsx` now says it needed no change (triage row 11).
