---
title: "Lab 8 (Runge–Kutta methods of order 2 and 3)"
type: "feature"
created: "2026-11-26"
status: "done"
baseline_commit: "cc4d65f2eceff1e93738dce47bbca04724f2390e"
route: "dispatch"
review_loop_iteration: 0
context:
  - "{project-root}/docs/SPEC.md"
  - "{project-root}/docs/labs-catalog.md"
  - "{project-root}/docs/spec-lab-7-euler.md"
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Lab 8 is a "coming soon" card. The Cauchy-problem path built for Lab 7 (node driver, results panel, node comparison) is ready, but no Runge–Kutta step exists.

**Approach:** Ship Lab 8 on the Lab 7 path at `/labs/runge-kutta-2-3`: four steps (8a Heun 1900, 8b RK of order 2, 8c Runge–Simpson, 8d Runge 1895), the lab's three numerical examples as presets, the two comparisons the lab asks for (with Euler as a comparison-only method), EN/RO explanations, and the hub card live.

## Boundaries & Constraints

**Always:**

- Follow the lab text. Same nodes, inputs, limits and errors as Lab 7 (h = T/n, xᵢ = x₀ + i·h, x₀, y₀, T, n, f, optional exact y(x)). With x, y = xᵢ₋₁, yᵢ₋₁ and K₁ = f(x, y):
  - 8a: K₂ = f(x + 2h/3, y + (2h/3)K₁), yᵢ = y + (h/4)(K₁ + 3K₂)
  - 8b: K₂ = f(x + 3h/4, y + (3h/4)K₁), yᵢ = y + (h/3)(K₁ + 2K₂)
  - 8c: K₂ = f(x + h/2, y + hK₁/2), K₃ = f(x + h, y + h(2K₂ − K₁)), yᵢ = y + (h/6)(K₁ + 4K₂ + K₃)
  - 8d: K₂ as 8c, K₃ = f(x + h, y + hK₁), K₄ = f(x + h, y + hK₃), yᵢ = y + (h/6)(K₁ + 4K₂ + K₄)
- Lab names. EN: "Heun's method (1900)", "Runge–Kutta method of order 2", "Runge–Simpson method", "Runge's method (1895)". RO: "Metoda lui K. Heun", "Metoda Runge–Kutta de ordinul 2", "Metoda Runge–Simpson", "Metoda lui C. Runge". Every example is the unnumbered "Numerical example" / "Exemplu numeric". The intro has no lab number. Each card has its "Cerința" line.
- Labs 1–7 keep their behavior, counts and copy.

**Decisions:**

- Presets, all on y′ = y + x, y(0) = 1, T = 1, n = 10, exact 2eˣ − x − 1: `example-heun` (8a), `example-rk2` (8b), `example-simpson` (8c), `example-runge` (8d). Each is its tab's default. Comparison-only: Lab 7's Euler method (id `7a`, no tab or button) with preset `example-euler`, the same problem.
- The first numerical example (Heun alone against the exact solution) is answered by the 8a preset run, whose table already shows y(xᵢ) and the error. It gets no card of its own.
- Comparison `order-2` (the second example): rows `example-heun`, `example-rk2`, `example-euler`, in the lab's order. Comparison `order-3` (the third example): rows `example-simpson`, `example-runge`, `example-euler`, `example-heun`, `example-rk2`. "RK methods of order 2" here means 8a and 8b.
- Tabs: "8a · Heun", "8b · RK order 2" / "8b · RK de ordinul 2", "8c · Runge–Simpson", "8d · Runge".
- Chart lines (user's choice 2026-11-27): the equal pairs sit on the 1st and 2nd lines of their chart, so the shared `seriesStyle` gives the 2nd line a dash and every line a dash unlike the one before it. Lab 7's 2nd lines (7b, h = 1/8) turn dashed; that is the one accepted change to Labs 1–7.

**Never:** Implement Labs 9–13, add dependencies or e2e tests, or add methods, presets or comparisons the lab doesn't ask for (no Lab 7 7b/7c rows).

## I/O & Edge-Case Matrix

| Scenario          | Input / State                          | Expected Output / Behavior                                                    | Error Handling         |
| ----------------- | -------------------------------------- | ----------------------------------------------------------------------------- | ---------------------- |
| 8a, 8b example    | y′ = y + x, (0, 1), T = 1, n = 10      | both y₁ = 1.11, y₁₀ = 3.4281617; error at 1: 8.4019637·10⁻³                   | N/A                    |
| 8c, 8d example    | same                                   | both y₁ = 1.1103333, y₁₀ = 3.4363545; error 2.0913195·10⁻⁴                    | N/A                    |
| Methods differ    | y′ = x² − y, (0, 1), T = 4, n = 16     | y₁₆: 8a 10.0040917, 8b 10.0070105, 8c 9.9802988, 8d 9.9788551                 | N/A                    |
| `order-2` compare | Heun, RK2, Euler                       | 10 node rows, y(xᵢ) and three yᵢ with errors; Euler's error at 1 is 0.2490787 | N/A                    |
| `order-3` compare | Simpson, Runge, Euler, Heun, RK2       | 10 node rows, five runs, five distinguishable error lines                     | N/A                    |
| n = 1             | same problem, n = 1                    | 8a, 8b y₁ = 3; 8c, 8d y₁ = 3.3333333                                          | N/A                    |
| Divergence        | f = y², (0, 1), T = 10, n = 10         | 8a: `diverged` at i = 5 (y₅ ≈ 1.2·10¹¹⁶), rows 0–5 kept                       | Message names the node |
| Undefined value   | f = sqrt(y − 2), (0, 1), T = 1, n = 10 | `undefined-value` from node 0, row 0 kept                                     | Message names the node |

</frozen-after-approval>

## Code Map

- `src/lib/methods/cauchy.ts` -- `solveCauchy` and `CauchyStep` reused unchanged.
- `src/lib/methods/lab7/euler.ts` -- pattern for the new `src/lib/methods/lab8/runge-kutta.ts` (`heun`, `rungeKutta2`, `rungeSimpson`, `runge`).
- `src/labs/lab-7.ts` -- template for `lab-8.ts` (`cauchyMethod`, `NODES_TEX`, `stepTex`). Export `eulerMethod` so Lab 8 can list it in `comparisonOnly`, like Lab 2 imports `newtonMethod` from `lab-1.ts`. Don't change Lab 7's behavior.
- `src/labs/compare.ts:20-25` -- already resolves `comparisonOnly` methods and presets. No change.
- `src/labs/registry.ts` -- `lab8` replaces `planned(8, …)`, `PlannedNumber` drops 8.
- `src/components/lab/charts.ts:689-705` -- `seriesStyle`: give every line a dash unlike the line before it (see the chart-lines decision). Keep 15 distinct styles and update `charts.test.ts`.
- `src/i18n/{en,ro}.ts` -- `lab8.title`/`lab8.topic` exist. Add `lab8.intro`, `lab8.method.{heun,rk2,simpson,runge}.{tab,title,name,idea,steps,failure,chart}`, `lab8.preset.{exampleHeun,exampleRk2,exampleSimpson,exampleRunge}`, `lab8.compare.{order2,order3}` + `.task` + `.note`. Copy style follows the `lab7.*` entries.
- Tests (Lab 8 ready, Lab 9 `runge-kutta-4` unbuilt): `src/labs/lab-1.test.ts:33`, `src/app/labs/[slug]/page.test.tsx:69,150`, `src/components/lab/lab-page.test.tsx:101`, `src/components/hub.test.tsx`, `src/i18n/i18n.test.ts` (key parity, KaTeX).
- `docs/labs-catalog.md` -- Lab 8 section: presets and comparisons as built.

## Tasks & Acceptance

**Execution:**

- [x] `src/lib/methods/lab8/runge-kutta.ts` + `lab8.test.ts` -- four steps; lock every method-level matrix row
- [x] `src/labs/{lab-7,lab-8,registry}.ts` + `lab-8.test.ts` -- methods, presets, comparison-only Euler, two comparisons; lock preset and comparison ids and row order
- [x] `src/components/lab/charts.ts` + `charts.test.ts` -- every line's dash differs from the previous one
- [x] `src/i18n/{en,ro}.ts` -- all keys above, native RO
- [x] tests listed in the Code Map -- Lab 8 ready, Lab 9 unbuilt
- [x] `docs/labs-catalog.md` -- Lab 8 as built

**Acceptance Criteria:**

- Given the hub, when it loads, then the Lab 8 card is live and opens `/labs/runge-kutta-2-3`.
- Given Lab 8, when each preset runs, then yₙ, h, n, the node table with exact value and error, and both charts appear.
- Given either comparison card, when it runs, then the rows follow the lab's order, and a note explains why Heun and RK2 (and Simpson and Runge) give the same values on y′ = y + x.
- Given filled inputs, when switching to RO, then every Lab 8 string is Romanian and inputs are kept.

## Design Notes

On y′ = y + x every step multiplies u = y + x + 1 by a polynomial in h. All four 2-stage order-2 methods give 1 + h + h²/2, and both order-3 methods give 1 + h + h²/2 + h³/6. So 8a = 8b (= Lab 7's 7b, 7c) and 8c = 8d at every node. The card notes say this, and the x² − y matrix row proves the steps really differ. Tests use `toBeCloseTo` for these pairs.

## Implementation Notes

- `lab-7.ts` now exports `eulerMethod`, `NODES_TEX` and `stepTex`; Lab 7 itself is unchanged. `lab-8.ts` has its own `cauchyMethod` (Lab 8 ids and keys), same shape as Lab 7's.
- The planned dash fix only separated the 4th and 5th lines; in the lab's row order the equal pairs are lines 1–2 in both cards. Raised with the user, who chose to dash the 2nd line. `seriesStyle` now draws solid, dash, dot, then cycles dashdot, longdash, longdashdot, dash, dot: no two consecutive lines share a dash and the first 15 stay distinct (tested). Superseded by the next note.
- After a look at the order-3 chart (2026-11-30): with three colors, Heun shared Runge–Simpson's orange and RK2 shared Runge's sky, and the equal pairs still read as one line. `seriesStyle` now gives five colors (adding green and violet), and six dashes; even runs get a small filled dot and odd runs a large ring, so where two runs give the same value the ring circles the dot. Varied marker shapes were tried and dropped: on review the colors helped and the shapes did not. A run with more than 20 error points draws its markers at 0.6 of their size (ring 7, dot 4), because on a phone Lab 7's h = 1/8 run (32 rings of 12 px) overlapped into a chain.
- Phone and tablet check (2026-11-30, headless Chrome at 360, 390, 768 and 1024 px, all four tabs and both comparisons run): no page scrolls sideways. Three fixes came out of it. A table with 4+ method columns (order-3) now stacks into one card per node below `lg`, not only on phones. Card labels may wrap, so a long name like "Metoda Runge–Kutta de ordinul 2" no longer pushes a 15-digit value past the card edge. The error-chart legend names h only when the runs differ in it, so the Lab 8 legends fit a phone; Lab 7's h-halving legends keep it.
- Effects on Lab 7 beyond the accepted dash change, all from the shared chart code and all asked for on Lab 8: its 2nd line draws rings, its dense runs draw smaller markers, and its `example` comparison (7a, 7b, 7c, all h = 0.1) drops ", h = 0.1" from the legend. Its colors, data, tables and copy are unchanged; both Lab 7 comparisons have 3 rows, so neither stacks on a tablet.
- RO copy (2026-11-30): the RK2 idea opened with "Și această metodă…"; it now reads "Metoda folosește tot două pante pe pas, ca metoda lui Heun, dar le așază altfel." No other Lab 8 text opens with "Și".
- iPad Mini check (2026-11-30): a DevTools screenshot looked zoomed and needed side scrolling. Puppeteer's exact iPad Mini profile (768 × 1024, DPR 2) gives scale 1, page width 768 and no element past the edge, before and after running everything; the screenshot was about 4× magnified (a pinch zoom), not a layout overflow. The user confirmed the page looks right.
- Handout check (2026-11-30): the four algorithms match the handout formula for formula (stage points 2h/3, 3h/4, h/2 and h; weights 1:3, 1:2, 1:4:1 with K₃ for Runge–Simpson and K₄ for Runge; xᵢ = x₀ + ih). Its three numerical examples are the Heun preset (Heun vs exact), the order-2 comparison (Heun, RK2, then Euler) and the order-3 comparison (Runge–Simpson, Runge, then Euler and both order-2 methods).
- Prettier realigned the frozen matrix table (spacing only) so `format:check` passes.
- Short comparison names come from `*.name` ("Heun's method", "Metoda lui Heun"); the full lab titles stay on the method headings.

## Review Triage Log

Review pass 1 (2026-11-27; blind = B, edge-case = E, verification-gap = VG: no gaps found).

| #   | Source | Finding                                                                                        | Verdict | Evidence                                                                                                                                     | Route    |
| --- | ------ | ---------------------------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 1   | E      | `seriesStyle` comment says no later run reuses its color's first-round dash; false from k = 16 | low     | k = 16 is secondary + `dash`, like k = 1. Direct comment fix                                                                                 | patch    |
| 2   | B      | Notes say "for a linear f such as y + x", but x² − y is also linear in y                       | false   | x² − y is not a linear function of (x, y); the notes mean f linear in both, as Lab 7's approved note does                                    | rejected |
| 3   | B      | First numerical example has no "Cerința" line                                                  | false   | Frozen decision: answered by the 8a preset run, no card                                                                                      | rejected |
| 4   | B      | x² − y reference values are snapshots; order claims ("fourfold", "eightfold") untested         | low     | Reviewer recomputed the values independently (they hold); an observed-order test against y = x² − 2x + 2 − e⁻ˣ is a small test-only addition | patch    |
| 5   | B      | No test for a failure at an inner stage point, which the failure copy promises                 | low     | Only f = √(y − 2) is tested, failing at K₁. Test-only addition                                                                               | patch    |
| 6   | B      | Divergence tested only for 8a                                                                  | low     | The divergence check lives in `solveCauchy`, step-independent and covered by `cauchy.test.ts`; matrix lists 8a only                          | rejected |
| 7   | B      | `lab-8.ts` copies Lab 7's `cauchyMethod`; shared pieces exported from `lab-7.ts`               | low     | ~30 duplicated lines; extracting a shared module adds public surface. Spec chose a per-lab factory; Lab 9's spec can extract it              | rejected |
| 8   | B      | `.chart` paragraph and preset labels repeated per method                                       | low     | Per-method keys are the Labs 1–7 pattern (Lab 7 triage row 10)                                                                               | rejected |
| 9   | B      | `heun` / `heunMethod` ambiguous next to Lab 7's Euler–Heun                                     | low     | Module-scoped names; the lab itself calls 8a "metoda lui K. Heun", Lab 7's step is `eulerHeun`                                               | rejected |
| 10  | B      | Test "keeps its title and topic" never checks the topic                                        | low     | `lab-8.test.ts` asserts title and intro only. Direct fix                                                                                     | patch    |
| 11  | B      | Topic/title years inconsistent (EN titles with years, RO without)                              | false   | Names fixed in the frozen block from the lab's headings; `lab8.topic` predates this change                                                   | rejected |
| 12  | B      | `order-3` panel test skips the Euler and RK2 cells                                             | low     | Only `last[2]`, `last[3]`, `last[5]` asserted. Direct fix                                                                                    | patch    |
| 13  | B      | `lab8.method.runge.idea` "which takes its place" is unclear; EN intro repeats "then … Then"    | low     | Whose place is never said; direct copy fix (EN/RO)                                                                                           | patch    |
| 14  | B      | Code Map lists `i18n.test.ts`, omits `comparison-panel.test.tsx`                               | false   | Fix would edit this build's spec                                                                                                             | rejected |
| 15  | B      | Lab 8 `aligned` formula blocks are never parsed by KaTeX in a test                             | low     | `Formula` renders `katex-error` on bad TeX, and no Lab 8 test asserts its absence. One assertion                                             | patch    |

## Verification

**Commands:**

- `bun run typecheck` -- no errors
- `bun run test` -- all suites pass
- `bun run format:check` -- clean
- `bun run build` -- succeeds

**Manual checks:**

- Run every Lab 8 preset and both comparisons in EN and RO. In `order-3`, all five error lines can be told apart. No horizontal scroll at phone width.

**Results (2026-11-27):**

- After review pass 1 (seven patches, triage rows 1, 4, 5, 10, 12, 13, 15): `bun run typecheck` clean; `bun run test` 47 files, 1066 tests pass; `bun run format:check` clean; `bun run build` succeeds. Nothing deferred.
- Before the review, a `next start` smoke on a spare port (killed by PID): `/`, `/labs/runge-kutta-2-3`, `/labs/euler` 200, `/labs/runge-kutta-4` 404; the RO page shows "Metode Runge–Kutta de ordinul 2 și 3".
- Not done at the time: the browser checks. Done on 2026-11-30, see below.

**Results (2026-11-30):**

- `bun run typecheck` clean; `bun run test` 47 files, 1069 tests pass; `bun run format:check` clean; `bun run build` succeeds.
- Browser: headless Chrome at 360, 390, 768 and 1024 px (RO, all tabs, both comparisons run) and the iPad Mini profile: no page or table scrolls sideways; the five order-3 lines are told apart by color, dash and dot/ring; Lab 7's comparison charts checked at 390 px after the marker change.
- Coverage (v8) of the files this change touches: `runge-kutta.ts`, `cauchy.ts`, `lab-7.ts`, `lab-8.ts`, `registry.ts`, `charts.ts`, `i18n/{en,ro}.ts` 100% of lines. Left uncovered, as in Labs 1–7: the `matchMedia` subscription in `table-layout.tsx` and the comparison cards' Run click handlers (tests render on the server, with no DOM), and `plotly-inner.tsx` (client-only Plotly). Both new layout branches (tablet stacking for 4+ methods, labels per screen) are tested with the screen hooks mocked; breaking the rule fails the test.
