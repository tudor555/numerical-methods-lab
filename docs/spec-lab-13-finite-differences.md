---
title: "Lab 13 (finite differences for the linear second-order boundary-value problem)"
type: "feature"
ticket: ""
created: "2026-12-26"
status: "built"
baseline_revision: "ae07fdd955dca4ebc3e157bcb811aad2baf7775c"
route: "full"
route_source: "auto"
risk: "medium"
review: "quick"
review_source: "pinned"
lenses_ran: ["quick"]
review_loop_iteration: 0
context:
  - "docs/SPEC.md"
  - "docs/labs-catalog.md"
  - "docs/spec-lab-12-green-function.md"
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Lab 13 is the last "coming soon" card. Nothing solves −x″ + r(t)x = f(t), x(a) = x(b) = 0.

**Approach:** Ship Lab 13 at `/labs/finite-differences` with one tab: the lab's finite-difference scheme, solved by its tridiagonal (Thomas) sweep, in the t/x view of Labs 11 and 12b. It gets the lab's numerical example as a preset and as a one-row node card against the exact solution, EN/RO explanations, and a live hub card. Success signal: the example (n = 10) gives v₅ ≈ 0.204004053 with the largest error ≈ 4.2145·10⁻³ at t = 2π/5.

## Boundaries & Constraints

**Always:**

- Follow the lab's steps (`labs-catalog.md`, Lab 13): h = (b − a)/n, z = −1, tᵢ = a + ih; rrᵢ = r(tᵢ)h², ffᵢ = f(tᵢ)h², yᵢ = 2 + rrᵢ for i = 1…n − 1; the u, w sweep; the p sweep; v₀ = vₙ = 0 and back-substitution. Output vᵢ, i = 0…n.
- p₁ = ff₁/y₁ (SPEC assumption, Errata). The formula shows it; the page does not comment on the source.
- r and f are functions of t only and are evaluated only at interior nodes. a < b, both in [−10⁶, 10⁶]; n is an integer from 2 to 10 000. No ε, no iteration cap. The boundary values are fixed at 0 and are not form fields. The exact x(t) is an optional input.
- A run ends `completed` or `error`. On an error no vᵢ is known (they come from the backward sweep), so there are no node rows, and the message names the node.
- Names. Tab "13 · Finite differences" / "13 · Diferențe finite". Method title "Finite differences for the linear second-order boundary-value problem" / "Metoda diferențelor finite pentru problema bilocală liniară de ordinul doi". The hub title and topic stay. The intro has no lab number.
- Preset and comparison are both `example`, labelled "Numerical example" / "Exemplu numeric": r = 1, f = 2e⁻ᵗcos t + e⁻ᵗsin t, [0, π], n = 10, exact e⁻ᵗsin t. The card has a "Cerința" line (n = 10) and a note on the error that matches the run.
- The explanation uses the lab's v, u, w, p and says that the results show vᵢ as xᵢ, the shared t/x notation.
- Labs 1–12 keep their behavior, results and copy.

**Never:** Nonzero boundary values, a table of the sweep's coefficients, runs or comparisons the lab doesn't ask for (no n = 20, no other method), new dependencies, e2e tests, the README (deferred).

## I/O & Edge-Case Matrix

| ID  | Scenario         | Input / State                    | Expected Output / Behavior                                                          | Error Handling                         |
| --- | ---------------- | -------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------- |
| A1  | example          | preset `example`                 | `completed`, v₁ ≈ 0.223765833, v₅ ≈ 0.204004053, largest error ≈ 4.2145·10⁻³, i = 4 | N/A                                    |
| A2  | ends             | any completed run                | v₀ = vₙ = 0 and tₙ = b exactly                                                      | N/A                                    |
| A3  | smallest n       | example, n = 2                   | `completed`, v₁ ≈ 0.114814471                                                       | N/A                                    |
| A4  | variable r       | r = t², n = 12                   | equals a direct dense solve of the same system to 10⁻¹²                             | N/A                                    |
| A5  | undefined at end | r = 1/t, f = 1 on [0, 1]         | `completed`: r(a) is never evaluated                                                | N/A                                    |
| E1  | undefined value  | f = sqrt(t − 2), rest of example | `undefined-value`, node 1, no rows                                                  | names the node; check r and f          |
| E2  | overflow         | f = e^(1000t), rest of example   | `overflow`, node 3, no rows                                                         | names the node                         |
| E3  | zero pivot       | r = −2, f = 1, [0, 2], n = 2     | `zero-pivot`, node 1, no rows                                                       | wᵢ = 0, the sweep would divide by zero |
| E4  | later zero pivot | r = −1, f = 1, [0, 3], n = 3     | `zero-pivot`, node 2, no rows                                                       | as E3                                  |
| F1  | form             | n = 1; b ≤ a; r typed with x     | field errors on n, b and r                                                          | shared messages                        |

</frozen-after-approval>

## Code Map

- `src/lib/methods/types.ts` -- reuse `CauchyRunResult` (tᵢ in `x`, vᵢ in `y`, no `iterations`). Add `zero-pivot` for this lab only; the other families' key functions in `status.tsx` must still type-check without new messages of their own. Update the doc comments that list labs.
- New `src/lib/methods/lab13/finite-differences.ts` -- `finiteDifferences({ r, f, a, b, n })`. Evaluate all rrᵢ, ffᵢ first, then sweep; O(n). Error handling as in `lab11/successive-approximations.ts` (`EvaluationError`, NaN, ±∞).
- `src/labs/shared-fields.ts` -- `finiteDifferenceFields`: `intervalFields`, n (`NODE_LIMIT`, min 2, `field.picardSteps`), r(t), f(t), optional exact x(t); variables `T`. Reuse `checkInterval`.
- New `src/labs/lab-13.ts` -- template `lab-11.ts`; kind `cauchy`, `boundaryValue: true`, no `eps`. `src/labs/registry.ts` -- `lab13` replaces `planned(13, …)`; drop `planned` and `PlannedNumber`.
- `src/labs/types.ts`, `src/components/hub.tsx` -- with no planned lab left, `PlannedLab`, the "coming soon" card and `hub.comingSoon` are dead: remove them.
- `src/components/lab/cauchy-results-panel.tsx` -- today `boundary` implies an iterating run. A boundary run with `m === null` needs its own completed message (t/x), its own error messages without "nodes are kept below", and a stats grid of h, n and the largest error (no m).
- `src/components/lab/{status,comparison-panel}.tsx` -- a key function for the new errors; `stoppedKey` needs `compare.stopped.zero-pivot`. `cauchy-node-table.tsx`, `lab-state.ts`, `compare.ts` work unchanged.
- `src/components/lab/charts.ts` -- `buildCauchyErrorChart` skips node 0 because its value is given. In a boundary run the value at b is given too, so skip node n there when its error is only rounding (review row 2). Otherwise this example's rounding dust at t = π (5.3·10⁻¹⁸) stretches the log axis by 15 decades. The presets of Labs 11 and 12b have an error of exactly 0 at b, so their charts do not change.
- `src/i18n/{en,ro}.ts` -- `lab13.*`, `field.*` for r and f, `result.*`, `run.*`, `compare.stopped.zero-pivot`.
- Tests that use Lab 13 as the unbuilt lab: `src/labs/lab-1.test.ts:38`, `src/app/labs/[slug]/page.test.tsx:111,216`, `src/components/lab/lab-page.test.tsx:106`, `src/components/hub.test.tsx` (coming-soon cases, 13 links). Use an unknown slug instead.

## Tasks & Acceptance

**Execution:**

- [x] `src/lib/methods/types.ts`, `src/lib/methods/lab13/{finite-differences,lab13.test}.ts` -- the method; lock A1–A5, E1–E4, and that every interior error in A1 has the sign the note claims
- [x] `src/labs/{shared-fields,lab-13,registry,types}.ts`, `src/labs/lab-13.test.ts` -- fields, preset, comparison; lock ids, names and F1
- [x] `src/components/lab/{cauchy-results-panel,status,comparison-panel}.tsx` + tests -- the non-iterating boundary run
- [x] `src/i18n/{en,ro}.ts` -- all keys, native RO in the course's terms ("problema bilocală", "sistem tridiagonal", "metoda eliminării a lui Gauss")
- [x] `src/components/hub.tsx` and the tests in the Code Map -- 13 live labs
- [x] `docs/labs-catalog.md` -- Lab 13 as built (limits, measured values, checks)

**Acceptance Criteria:**

- WHEN the hub loads, the system shall show 13 live cards, Lab 13 opening `/labs/finite-differences`.
- WHEN the preset runs, the system shall show the completed status, h, n, the largest node error, the solution and error charts and the node table in t/x, with no m, no convergence chart and no value at b.
- WHEN the comparison card runs, the system shall show its "Cerința" line, the node table and a note that matches the table.
- IF a run fails, THEN the system shall show the reason and the node, with no table or chart.
- WHEN the user switches to RO, the system shall show every Lab 13 string in Romanian and keep the inputs.

## Implementation Notes

- `finiteDifferences` evaluates every rrᵢ and ffᵢ first, then sweeps. `FiniteDifferenceErrorCode` adds `zero-pivot`, and `CauchyMethodError.y` is optional, since a failed run knows no vᵢ.
- `PlannedLab`, `LabDefinition` and the "coming soon" card are gone: all 13 labs are live.
- A negative r can make the whole system singular while the last pivot stays above rounding level on a fine grid. The values are then huge, and the run still ends `completed`.
- Lab text audit (2026-12-26): every item of the lab was checked against the build. Inputs a, b, n, r(t) and f(t); output vᵢ at the nodes, with both ends as step 7 prints them; steps 2–6 (h, z, tᵢ; rrᵢ, ffᵢ, yᵢ; uᵢ, wᵢ; pᵢ; back-substitution). A separate transcription of those steps gives the same values as the page on the example and on three other problems (difference 0). The lab's one numerical example is the preset and the comparison card: r, f, [0, π], n = 10 and the comparison with e⁻ᵗsin t. Nothing is missing. The only departure is p₁ = ff₁/y₁ in place of ff₁/2 (Errata). With ff₁/2 the example gives v₁ = 0.229508820 and v₅ = 0.205580677, largest error 3.8020·10⁻³ at i = 1, but the values do not satisfy the system: a residual of 7.9·10⁻³, against 7·10⁻¹⁷ with ff₁/y₁.

## Plan Change Log

## Review Triage Log

Review pass 1 (2026-12-26; quick lens, rows 1–4, and the build session's own reading, rows 5–6). Verdicts: 0 high, 2 medium, 4 low, 0 false.

| #   | Finding                                                                                                     | Verdict | Evidence                                                                                                                                                              | Route |
| --- | ----------------------------------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| 1   | A wᵢ that is 0 in exact arithmetic can round to about 10⁻¹⁶, and the run ends `completed` with wrong values | medium  | Reproduced: r = −50, f = t, [0, 1], n = 5 gave v₁ = 0.015625 instead of 0.016. Such a wᵢ now counts as 0; tests cover nodes 1 and 2 and runs that must still complete | patch |
| 2   | The error chart drops node n of every boundary-value run, so Labs 11 and 12b hide a real mismatch at b      | medium  | Real for an exact solution the user types. Node n is now left out only when its error is at most 10⁻¹² of the largest value                                           | patch |
| 3   | The "largest error" stat can include an error at b that the chart leaves out                                | low     | Same cause as row 2, fixed with it                                                                                                                                    | patch |
| 4   | Doc comments that list labs are out of date or badly wrapped                                                | low     | Corrected in both `types.ts` files, `lab-state.ts`, `compare.ts`, `comparison-panel.tsx` and `results-common.tsx`                                                     | patch |
| 5   | The 404 text says a lab may not be available yet                                                            | low     | All 13 labs are live; the text now says only that the page does not exist (EN and RO)                                                                                 | patch |
| 6   | The zero-pivot message can name w₁, which the formulas did not define                                       | low     | The elimination formula now starts with w₁ = y₁                                                                                                                       | patch |

## Design Notes

For r ≥ 0 every wᵢ > 1, so the sweep cannot fail; the course assumes r ≥ 0. The form still accepts a negative r, since the lab's inputs don't restrict it, and a wᵢ that is 0 to rounding, |wᵢ| ≤ 16·ε·max(2, |rrᵢ|) with ε the machine epsilon, stops the run (review row 1). The explanation says r ≥ 0 guarantees a unique solution.

Measured for the note: every interior vᵢ lies below e⁻ᵗsin t; the error rises to 4.2·10⁻³ at t = 2π/5 ≈ 1.26, then falls toward b. It is of order two in h.

House rules: full-word names (the lab's notation is exempt); sparse why-comments; explanation paragraphs of one or two sentences; no commits by the implementer; no CLAUDE.md or AGENTS.md.

## Verification

**Commands:**

- `bun run typecheck` -- no errors
- `bun run test` -- all suites pass
- `bun run format:check` -- clean
- `bun run build` -- succeeds

**Manual checks:**

- The preset and the card in EN and RO; Labs 11 and 12b unchanged; no horizontal scroll at 360, 768 and 1024 px.

## Verification Results

**Results after review pass 1 (2026-12-26):**

- `bun run typecheck` clean; `bun run test` 57 files, 1414 tests pass; `bun run format:check` clean; `bun run build` succeeds. Nothing deferred.
- Matrix audit: rows A1–A5, E1–E4 and F1 are each locked by a test that ran and passed.
- Headless Chrome, before the review fixes: the preset and the card in EN and RO at 360, 768 and 1024 px, with no horizontal page scroll.
- Browser check: the user reported on 2026-12-26 that the Lab 13 page looks good.

**Validation run (2026-12-26):**

- `bun run typecheck` clean; `bun run test` 57 files, 1417 tests pass, none skipped; `bun run format:check` clean; `bun run build` succeeds. There is no e2e suite (Vitest only).
- Coverage, measured in a throwaway copy with `@vitest/coverage-v8` (not a project dependency): 100% of statements, branches, functions and lines for `finite-differences.ts`, `lab-13.ts`, `shared-fields.ts`, `registry.ts`, `hub.tsx` and `status.tsx`. The branches still uncovered in the shared components are not on lines this lab changed in `charts.ts`, `compare.ts` and `comparison-panel.tsx`; in `cauchy-results-panel.tsx` they were not traced one by one.
- Planted bugs: 16 deliberate changes to the method, the panel, the charts and the lab definition. The tests missed four in spite of the 100%. The A2 interval meant to have a + n·h ≠ b did not (now [0.1, 1], n = 3, with a guard); nothing tested a small valid pivot, nor a pivot whose cancelling terms are large (both added). The fourth showed that |uᵢ₋₁| in the pivot tolerance was redundant: near wᵢ = 0 it differs from |rrᵢ| by at most about 2, so it was removed. The 15 changes that still apply are now caught.
- Matrix audit: rows A1–A5, E1–E4 and F1 are each locked by a test that ran and passed.
- Accepted limits: a singular system on a fine grid can still end `completed` with huge values (negative r only); clicks and the language switch are not tested in a DOM, as in every lab.
