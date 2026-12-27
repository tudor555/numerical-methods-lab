# Labs catalog

The methods, inputs, algorithm steps and worked examples for each of the 13 labs.

## Shared rules

- **Stopping rule (iterative methods):** keep iterating while |xₙ − xₙ₋₁| ≥ ε. For systems, keep going while _any_ component difference is ≥ ε. Output n and xₙ.
- **First iterate:** most algorithms compute x₁ from x₀ as a separate step, then loop from n = 1. Iteration counts depend on this, so keep it.
- **Rule R0 (choosing x₀):** x₀ = a if f(a)·f″(a) > 0, otherwise x₀ = b. Here f″(a) is either the input value `dda` or the expression `ddf` evaluated at a.
- **Cauchy problem nodes (Labs 7–9):** inputs x₀, y₀, T, n; h = T/n; xᵢ = x₀ + i·h; output yᵢ for i = 1..n.
- **ε presets:** "ε ∈ {10⁻⁴, 10⁻⁸, 10⁻¹²}" means run once per value and compare the iteration counts (CAP-7).
- **Input limits:** interval ends and starting values (including Lab 5's x₀ and y₀) lie in [−10⁶, 10⁶]; ε in [10⁻¹⁵, 1]; the iteration cap is an integer from 1 to 100 000. Values outside are rejected next to the field. A value used only for its sign (`dda`) has no limit. In Lab 1, c is in (0, 10⁶] and k is an integer from 2 to 100. In Lab 4, 4b's a is in (0, 10⁶]. In Labs 7–9, x₀ and y₀ lie in [−10⁶, 10⁶], T is in (0, 10⁶] and n is an integer from 1 to 10 000; there is no ε and no iteration cap. In Lab 10, a, b and y₀ lie in [−10⁶, 10⁶] with a < b, n is an integer from 1 to 1000 and the iteration cap N_max an integer from 1 to 10 000 (default 1000), so a run evaluates f at most (n + 1)·N_max times, about 10⁷. Lab 11 has the same limits, with α and β in place of y₀ and n from 2 (with n = 1 there is no interior node for the stop rule). Lab 12 keeps them too: 12a takes y₀ and y₀′ in [−10⁶, 10⁶] with n from 1, 12b takes c, d, w and r in [−10⁶, 10⁶] with n from 2. At the caps (n = 1000, N_max = 10 000) a run that never settles takes about 5 s, as in Lab 10. In Lab 13, a and b lie in [−10⁶, 10⁶] with a < b and n is an integer from 2 to 10 000; there is no ε and no iteration cap, and the boundary values are fixed at 0. The limits live in `src/labs/shared-fields.ts`.

---

## Lab 1: Newton (tangent) method; computing roots

**1a. Newton.** xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ). Inputs: a, b, f, f′, ε, dda = f″(a). x₀ comes from R0, and the user can also enter x₀ directly (needed for the Kepler example).
**1b. k-th root of c.** f(x) = xᵏ − c, f′ = k·xᵏ⁻¹, so xₙ = [(k−1)·xₙ₋₁ + c / xₙ₋₁ᵏ⁻¹] / k. x₀ = c if c > 1, otherwise x₀ = 1. Inputs: c, k, ε.
**1c. Successive approximations (scalar, for comparison).** xₙ₊₁ = φ(xₙ). Inputs: φ, x₀, ε.

Examples (ε ∈ {10⁻⁴, 10⁻⁸, 10⁻¹²} unless stated):

1. x³ − x − 1 = 0 on [1, 2].
2. x⁵ − 5x + 1 = 0, root in (−1, 1).
3. Kepler: x = sin x + 0.25 on (π/4, π/2), so f = x − sin x − 0.25. Start at x₀ = 3π/8 ≈ 1.1781 with ε = 10⁻⁴. Compare with 1c using φ(x) = sin x + 0.25.
4. √2, √3, √5 with 1b (k = 2), compared with 1c. ∛2, ∛3, ∛(1/2) with 1b (k = 3); ∛(1/2) is the lab's c < 1 case, so x₀ = 1.

## Lab 2: Secant and Steffensen methods

**2a. Secant.** xₙ₊₁ = xₙ − f(xₙ)(xₙ − xₙ₋₁) / (f(xₙ) − f(xₙ₋₁)). Inputs: a, b, f, ε, x₀, x₁ (the loop starts at n = 1).
**2b. Steffensen.** xₙ₊₁ = xₙ − f(xₙ)² / (f(xₙ + f(xₙ)) − f(xₙ)). Inputs: a, b, f, ε, dda. x₀ comes from R0.

Examples (ε ∈ {10⁻⁴, 10⁻⁸, 10⁻¹²}, compare with Newton):

1. Secant: approximate √2 with f = x² − 2, [1, 2], x₀ = 2, x₁ = 1.4.
2. Secant, f = x³ − x − 1, [1, 2], x₀ = 2, x₁ = 1.5.
3. Steffensen (the lab's unnumbered "numerical example"), f = x³ − x − 1, [1, 2], x₀ = 2.

## Lab 3: Halley and Chebyshev methods

**3a. Halley.** xₙ₊₁ = xₙ − 2f f′ / (2f′² − f f″), all evaluated at xₙ. Inputs: a, b, f, df, ddf, ε, where f′ and f″ are both typed expressions (ddf, not the number dda). x₀ comes from R0 using ddf(a), or the user enters it directly.
**3b. Chebyshev.** xₙ₊₁ = xₙ − f/f′ − f² f″ / (2f′³). Inputs: a, b, f, df, ddf, ε, x₀ (entered directly; there is no R0, and a, b only set the chart range).

Examples (ε ∈ {10⁻⁴, 10⁻⁸, 10⁻¹²}, compare with Newton):

1. Halley, approximate √2: f = x² − 2, f′ = 2x, f″ = 2, [1, 2], x₀ = 2.
2. Halley, the real root of x³ − x − 1 = 0: f′ = 3x² − 1, f″ = 6x, [1, 2], x₀ = 2.

Numerical example (Chebyshev, unnumbered in the lab): f = x³ − x − 1 (same derivatives), [1, 2], x₀ = 2.

## Lab 4: Third-order iterative methods

**4a. Combined tangent method.** xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ) − f(xₙ − f(xₙ)/f′(xₙ)) / f′(xₙ). Inputs: a, b, f, f′, ε, x₀ (entered directly, chosen so that f(x₀)f″(x₀) > 0; there is no R0, and a, b only set the chart range).
**4b. Third-order square root.** xₙ₊₁ = xₙ(xₙ² + 3a) / (3xₙ² + a) → √a. x₀ = a. Inputs: a, ε.

4a examples (ε ∈ {10⁻⁴, 10⁻⁸, 10⁻¹²}, compare with Newton):

1. Approximate √2: f = x² − 2, f′ = 2x, [1, 2], x₀ = 2.
2. The real root of x³ − x − 1 = 0: f′ = 3x² − 1, [1, 2], x₀ = 2.

4b examples (ε ∈ {10⁻⁴, 10⁻⁸, 10⁻¹²}, compare with 1b):

1. √2 (a = 2).
2. √3 (a = 3) and √5 (a = 5), in one comparison. See Errata.

## Lab 5: Newton's method for 2×2 nonlinear systems

Solves F(x, y) = 0, G(x, y) = 0. Inputs: x₀, y₀, F, G, Fₓ, F_y, Gₓ, G_y, ε.
**5a. Newton.** J = Fₓ G_y − F_y Gₓ.
xₙ₊₁ = xₙ − (F·G_y − G·F_y)/J, yₙ₊₁ = yₙ − (Fₓ·G − Gₓ·F)/J, with everything evaluated at (xₙ, yₙ).
**5b. Modified Newton** (the lab's step 4′, unnumbered). Same as 5a, except the partial derivatives and J stay fixed at (x₀, y₀). F and G are still evaluated at (xₙ, yₙ). For both methods, F = G = 0 exactly at (xₙ, yₙ) keeps the point, and J = 0 otherwise stops the run.

Examples (ε = 10⁻⁴):

1. F = 2x³ − y² − 1, G = xy³ − y − 4. Fₓ = 6x², F_y = −2y, Gₓ = y³, G_y = 3xy² − 1. Start at (1.2, 1.7).
2. x² + y² = 10, √(x+y) = 2: F = x² + y² − 10, G = √(x+y) − 2. Fₓ = 2x, F_y = 2y, Gₓ = G_y = 1/(2√(x+y)). Start at (0.9, 3.1), which should reach exactly (1, 3), and at (2.9, 1.1), which should reach exactly (3, 1).
3. 5b on the system of example 2, from both of its starting points. Compare the result and the iteration count with 5a, over ε ∈ {10⁻⁴, 10⁻⁸, 10⁻¹²}, as Labs 1–4 compare.

## Lab 6: Successive approximations and Gauss–Seidel for nonlinear systems

**6a. Successive approximations (2-D).** The system is written as x = F(x, y), y = G(x, y). xₙ₊₁ = F(xₙ, yₙ), yₙ₊₁ = G(xₙ, yₙ). Inputs: x₀, y₀, F, G, ε.
**6b. Gauss–Seidel (3-D).** x = F₁, y = F₂, z = F₃.
Step 1 (as written in the lab) uses only the starting values: x₁ = F₁(x₀,y₀,z₀), y₁ = F₂(x₀,y₀,z₀), z₁ = F₃(x₀,y₀,z₀).
For n ≥ 1: xₙ₊₁ = F₁(xₙ,yₙ,zₙ), yₙ₊₁ = F₂(xₙ₊₁,yₙ,zₙ), zₙ₊₁ = F₃(xₙ₊₁,yₙ₊₁,zₙ). Stop when all three differences are below ε.
**6c. Gauss–Seidel (2-D).** x₁ = F(x₀,y₀), y₁ = G(x₀,y₀). Then xₙ₊₁ = F(xₙ,yₙ), yₙ₊₁ = G(xₙ₊₁,yₙ).

Examples:

1. 6a: 2x² − xy − 5x + 1 = 0, x + 3 lg x − y² = 0 (lg = log₁₀). F = √((x(y+5) − 1)/2), G = √(x + 3 lg x). Start at (3.5, 2.2), ε = 10⁻⁴ (see Errata). The lab says (x₆, y₆) ≈ (3.487, 2.262) already has 4 correct significant digits; that is the solution rounded, since the computed (x₆, y₆) is (3.48677, 2.26131). With ε = 10⁻⁴ the stopping rule stops at n = 9, at ≈ (3.48727, 2.26155). The neighbourhood V = {|x−x₀| ≤ 0.1, |y−y₀| ≤ 0.1} has contraction constant M = 0.81 < 1.
2. 6a: x² + y² = 5, xy = 2, with solutions (±2, ±1) and (±1, ±2) (same signs). Near (2, 1): F = √(5 − y²), G = 2/x. Near (1, 2): F = 2/y, G = √(5 − x²). Near (−1, −2): F = 2/y, G = −√(5 − x²). Near (−2, −1): F = −√(5 − y²), G = 2/x. One preset per form, each with ε = 10⁻⁴; the forms near (2, 1) and (1, 2) start at (1.5, 1.5), those near (−1, −2) and (−2, −1) at (−1.5, −1.5) (see Errata). Each stays in its solution's quadrant and reaches it in n = 14. While F and G are one of these four forms, 6a and 6c show that form's exact solution, whatever the start.
3. 6b (the lab's Gauss–Seidel example): 2x² − yz − 5x + 1 = 0, y² − 2x − ln z = 0, z² − xy − 2z − 8 = 0. F₁ = √(0.5(yz + 5x − 1)), F₂ = √(2x + ln z), F₃ = √(xy + 2z + 8). Start at (10, 10, 10), ε = 0.001. Converges to ≈ (4.52985, 3.29135, 5.88978) in n = 14.
4. 6c (the lab's remark on Gauss–Seidel with two equations) on the system of example 2 near (2, 1), starting at (1.5, 1.5) with ε = 10⁻⁴: n = 9. Compare the iteration count with 6a, over ε ∈ {10⁻⁴, 10⁻⁸, 10⁻¹²}, as Labs 1–5 compare: 6c takes n = 9/16/22, 6a n = 14/27/40.

## Lab 7: Euler-type methods (Cauchy problem y′ = f(x, y))

Uses the shared node rules for the Cauchy problem.
**7a. Euler.** yᵢ = yᵢ₋₁ + h f(xᵢ₋₁, yᵢ₋₁).
**7b. Modified Euler (midpoint).** K = f(xᵢ₋₁, yᵢ₋₁), U = f(xᵢ₋₁ + h/2, yᵢ₋₁ + (h/2)K), yᵢ = yᵢ₋₁ + hU.
**7c. Euler–Heun.** K₁ = f(xᵢ₋₁, yᵢ₋₁), K₂ = f(xᵢ₋₁ + h, yᵢ₋₁ + hK₁), yᵢ = yᵢ₋₁ + (h/2)(K₁ + K₂).

Examples (show exact value, approximation and error at each node). The exact solution is an optional input y(x); the presets fill it with the lab's solution, and a blank field leaves out the exact value, the error and the error chart.

1. 7a: y′ = x² − y, y(0) = 1, x ∈ [0, 4], h ∈ {1/4, 1/8, 1/16} (n = 16, 32, 64; one preset each). Exact y = x² − 2x + 2 − e⁻ˣ. y₁₆ = 9.7424831, y₃₂ = 9.8628026, y₆₄ = 9.9224293; the error at x = 4 is 0.2392 / 0.1189 / 0.0593. Compared as one card at the nodes the three runs share, x = 0.25, 0.5, …, 4; the card's note gives the analysis the lab asks for: the error halves with h, as an order-one method should, and is largest at x = 4 for every h.
2. 7a: y′ = y + x, y(0) = 1, x ∈ [0, 1], h = 0.1 (n = 10). Exact y = 2eˣ − x − 1. y₁ = 1.1, y₁₀ = 3.1874849, error 0.2490787.

Numerical example (7b and 7c, unnumbered in the lab): the problem of ex. 2. Both give y₁ = 1.11, y₁₀ = 3.4281617, error 0.0084020; on this linear f every two-stage second-order method gives the same yᵢ. Its last request, comparing all three methods, is one card: 7a ex. 2, 7b and 7c at x₁ … x₁₀, with the exact value.

## Lab 8: Runge–Kutta methods of order 2 and 3

All methods use K₁ = f(xᵢ₋₁, yᵢ₋₁) and the shared node rules.
**8a. Heun (1900).** K₂ = f(x + 2h/3, y + (2h/3)K₁). yᵢ = yᵢ₋₁ + (h/4)(K₁ + 3K₂).
**8b. RK order 2.** K₂ = f(x + 3h/4, y + (3h/4)K₁). yᵢ = yᵢ₋₁ + (h/3)(K₁ + 2K₂).
**8c. Runge–Simpson (order 3).** K₂ = f(x + h/2, y + (h/2)K₁), K₃ = f(x + h, y + h(2K₂ − K₁)). yᵢ = yᵢ₋₁ + (h/6)(K₁ + 4K₂ + K₃).
**8d. Runge (1895, order 3).** K₂ = f(x + h/2, y + (h/2)K₁), K₃ = f(x + h, y + hK₁), K₄ = f(x + h, y + hK₃). yᵢ = yᵢ₋₁ + (h/6)(K₁ + 4K₂ + K₄).
Here x and y mean xᵢ₋₁ and yᵢ₋₁.

Numerical examples (unnumbered in the lab), all on y′ = y + x, y(0) = 1, [0, 1], h = 0.1 (n = 10), exact y = 2eˣ − x − 1. One preset per method: `example-heun` (8a), `example-rk2` (8b), `example-simpson` (8c), `example-runge` (8d), each its tab's default.

1. 8a alone against the exact solution: the `example-heun` run, whose node table already shows y(xᵢ) and the error. y₁ = 1.11, y₁₀ = 3.4281617, error 8.4019637·10⁻³.
2. 8a and 8b against the exact solution, then against Euler: comparison `order-2`, rows Heun, RK2, Euler (Lab 7's 7a, comparison-only, preset `example-euler`). 8b matches 8a; Euler's error at x = 1 is 0.2490787.
3. 8c and 8d against the exact solution, then against Euler and the order-2 methods: comparison `order-3`, rows Simpson, Runge, Euler, Heun, RK2. Both give y₁ = 1.1103333, y₁₀ = 3.4363545, error 2.0913195·10⁻⁴.

On this linear f, every step multiplies y + x + 1 by 1 + h + h²/2 (8a, 8b, as Lab 7's 7b, 7c) or 1 + h + h²/2 + h³/6 (8c, 8d), so each pair gives the same yᵢ; both cards' notes say so. On y′ = x² − y, y(0) = 1, T = 4, n = 16 the four differ: y₁₆ = 10.0040917 / 10.0070105 / 9.9802988 / 9.9788551.

## Lab 9: Runge–Kutta methods of order 4

Uses the shared node rules for the Cauchy problem; x and y mean xᵢ₋₁ and yᵢ₋₁.
**9a. Classic RK4 (Kutta).** K₁ = h f(x, y), K₂ = h f(x + h/2, y + K₁/2), K₃ = h f(x + h/2, y + K₂/2), K₄ = h f(x + h, y + K₃). yᵢ = yᵢ₋₁ + (K₁ + 2K₂ + 2K₃ + K₄)/6. The K's include h, as the lab writes them.
**9b. RK "3/8 rule".** K₁ = f(x, y), K₂ = f(x + h/3, y + (h/3)K₁), K₃ = f(x + 2h/3, y + h(−K₁/3 + K₂)), K₄ = f(x + h, y + h(K₁ − K₂ + K₃)). yᵢ = yᵢ₋₁ + (h/8)(K₁ + 3K₂ + 3K₃ + K₄).

Examples:

1. 9a: y′ = y + x, y(0) = 1, [0, 1], h = 0.1 (n = 10), exact y = 2eˣ − x − 1. Preset `ex1`, 9a's default. y₁ = 1.1103417, y₁₀ = 3.4365595, error 4.1686478·10⁻⁶. Compared with Heun and with RK of orders 2 and 3 in comparison `ex1`: rows 9a, then Lab 8's 8a, 8b, 8c, 8d (comparison-only, presets `example-heun`, `example-rk2`, `example-simpson`, `example-runge`, the same problem).
2. 9a: y′ = 1/(1 + x²) − 2y², y(0) = 0 (the lab writes "y′(0) = 0"), [0, 4], h = 1/4 (n = 16). Exact y = x/(1 + x²). Preset `ex2`. y₁₆ = 0.2352916. The lab asks to watch the error with the distance from x₀; comparison `ex2` (one row, 9a `ex2`) answers it: |error| grows to 2.1060·10⁻⁴ at x = 0.75, then shrinks at every node to 2.5234·10⁻⁶ at x = 4, about 80-fold, because −2y² draws nearby solutions together.

Numerical example (9b, the only example of the 3/8 section, unnumbered): the problem of ex. 1. Preset `example`, 9b's default; same y₁, y₁₀ and error as 9a. Comparison `example`: rows 9b, 8a, 8b, 8c, 8d, 9a `ex1`, in the lab's order ("Heun, orders 2, 3 and 4"). Its six error lines each get their own color.

On this linear f, every step multiplies y + x + 1 by 1 + h + h²/2 (8a, 8b), + h³/6 (8c, 8d) or + h⁴/24 (9a, 9b), so each pair gives the same yᵢ; the `ex1` and `example` notes say so. On y′ = x² − y, y(0) = 1, T = 4, n = 16 the two differ: y₁₆ = 9.9817717 (9a) / 9.9817416 (9b). Card order: `ex1`, `ex2`, `example`.

## Lab 10: Successive approximations (Picard with the trapezoidal rule) for first-order Cauchy problems

Inputs: a, b, y₀, ε, n, f, plus the iteration cap N_max and the optional exact y(x). h = (b − a)/n, xᵢ = a + ih.
y[0, i] = y₀ for all i. y[1, 0] = y₀, and y[1, i] = y₀ + ((b−a)/(2n)) Σⱼ₌₁ⁱ [f(xⱼ₋₁, y₀) + f(xⱼ, y₀)].
Starting at m = 1, keep going while maxᵢ₌₁..ₙ |y[m, i] − y[m−1, i]| ≥ ε:
y[m+1, 0] = y₀, y[m+1, i] = y₀ + ((b−a)/(2n)) Σⱼ₌₁ⁱ [f(xⱼ₋₁, y[m, j−1]) + f(xⱼ, y[m, j])].
Output: the last iteration m and y[m, i].

Each iteration evaluates f once per node. A NaN or ±∞ while computing y[m, i] stops the run (`undefined-value`, `overflow`) and keeps y[m − 1, i]; an |y[m, i]| above 10¹⁰⁰ stops it as `diverged` and keeps iteration m. The messages name m and the node. Reaching N_max ends the run as `max-iterations` with the last iteration. The page shows m beside yₙ, a convergence chart of maxᵢ |y[m, i] − y[m − 1, i]| against m with the ε line, and the usual Cauchy charts and node table.

Examples (ε = 10⁻¹⁴):

1. y′ = y + x, y(0) = 1, [0, 1], n = 10, then n = 20. Exact y = 2eˣ − x − 1. Compare with RK4, and report the iteration where it stops and the error. Presets `ex1` (n = 10, the tab's default) and `ex1-n20`. n = 10 stops at m = 18 with y₁₀ = 3.4411028, error 4.5392·10⁻³ at x = 1; n = 20 stops at m = 17 with y₂₀ = 3.4376968, error 1.1332·10⁻³, about a quarter (the trapezoid fixed point is of order two). Comparison `ex1`: rows `ex1`, Lab 9's 9a (comparison-only, preset `ex1-rk4`, the same problem, y₁₀ = 3.4365595, error 4.1686·10⁻⁶) and `ex1-n20`, on the n = 10 nodes; each successive-approximations header shows its m.
2. y′ = 1/(1 + x²) − 2y², y(0) = 0, [0, 4], n = 16. Exact y = x/(1 + x²). Preset `ex2`. Run as the lab states, the iterations do not settle: the run ends `diverged` at m = 10, node 13 (x = 3.25), and keeps that iteration. Comparison `ex2` (one row) shows it: up to x = 1.5 the error stays below 6·10⁻³, from x = 2.75 on the values blow up. On [0, 2.5] with n = 10 the same f converges at m = 38. Card order: `ex1`, `ex2`.

Other checks: N_max = 5 on ex. 1 gives `max-iterations`, m = 5, y₁₀ = 3.4390319; n = 1 on ex. 1 converges at m = 49 to the trapezoid fixed point y₁ = 4; f = √(y − 2) stops with `undefined-value` at m = 1, node 1; f = y² on [0, 10], n = 10 diverges at m = 8, node 5.

## Lab 11: Successive approximations for second-order boundary-value problems

Solves x″ = f(t, x), x(a) = α, x(b) = β. Inputs: a, b, α, β, ε, n, f. tᵢ = a + i(b − a)/n.
Let L(tᵢ) = ((tᵢ − a)/(b − a))·β + ((b − tᵢ)/(b − a))·α. Start with x[0, i] = L(tᵢ).
Starting at m = 1, keep going while maxᵢ₌₁..ₙ₋₁ |x[m, i] − x[m−1, i]| ≥ ε:
x[m+1, 0] = α, x[m+1, n] = β, and for i = 1..n−1:

```text
x[m+1, i] = L(tᵢ)
  − ((b−a)/(2n)) Σⱼ₌₁ⁱ   [ (tⱼ₋₁−a)(b−tᵢ)/(b−a) · f(tⱼ₋₁, x[m, j−1]) + (tⱼ−a)(b−tᵢ)/(b−a) · f(tⱼ, x[m, j]) ]
  − ((b−a)/(2n)) Σⱼ₌ᵢ₊₁ⁿ [ (tᵢ−a)(b−tⱼ₋₁)/(b−a) · f(tⱼ₋₁, x[m, j−1]) + (tᵢ−a)(b−tⱼ)/(b−a) · f(tⱼ, x[m, j]) ]
```

Output: m and x[m, i] for i = 0..n.

The inputs also take the iteration cap N_max (default 1000) and the optional exact x(t). The page reads the lab's t and x everywhere (form, stats, node table, charts, comparison cards) and leaves out the value at b, which is β by construction. Each iteration evaluates f once per node, F[j] = f(tⱼ, x[m, j]) for j = 0..n, and forms both sums for every i in O(n) with a prefix sum of (tⱼ₋₁ − a)F[j−1] + (tⱼ − a)F[j] and a suffix sum of (b − tⱼ₋₁)F[j−1] + (b − tⱼ)F[j]. A NaN or ±∞ from f, or in a sum, stops the run (`undefined-value`, `overflow`) and keeps x[m − 1, i]; an |x[m, i]| above 10¹⁰⁰ stops it as `diverged` and keeps iteration m. The messages name m and the node. Reaching N_max ends the run as `max-iterations` with the last iteration. The page shows h, n, m and the largest node error, a convergence chart of maxᵢ |x[m, i] − x[m − 1, i]| against m with the ε line, the solution and error charts and the node table.

Examples (n = 10, ε = 10⁻¹⁴):

1. f = (2/3)eᵗ + (1/3)x, [0, 1], α = 1, β = e. Exact x = eᵗ. Preset `ex1`, the tab's default. Stops at m = 11 with x₅ = 1.648890587; the largest error is 1.6932·10⁻⁴, at t = 0.5.
2. f = −(1/2)cos t − (1/2)x, [0, π/4], α = 1, β = √2/2. Exact x = cos t. Preset `ex2`. Stops at m = 10 with x₅ = 0.9239169; the largest error is 3.7369·10⁻⁵, at t = π/8.

Comparisons `ex1` and `ex2` (in that order) are one-row node cards: the preset's run at t₁ … tₙ against the exact solution, with its "Cerința" line (n and ε) and a note on the error size. Every interior xᵢ lies slightly above the exact value, and the error is largest mid-interval and falls off toward both ends.

Other checks: N_max = 5 on ex. 1 gives `max-iterations`, m = 5, x[5, 5] = 1.648890577; n = 2 on ex. 1 converges at m = 11 with x₁ = 1.6528776; f = √(x − 2) on ex. 1's interval and ends stops with `undefined-value` at m = 1, node 0 (f(t₀, α) is NaN); f = 20x on [0, 1], α = 0, β = 1, n = 10 diverges at m = 324, node 3.

## Lab 12: Green's function method for boundary-value and higher-order Cauchy problems

**12a. Successive approximations, second-order Cauchy problem** y″ = f(x, y), y(a) = y₀, y′(a) = y₀′. Inputs: a, b, y₀, y₀′, ε, n, f. h = (b − a)/n.
y[0, i] = y₀ + (xᵢ − x₀)·y₀′. For m ≥ 1: y[m, 0] = y₀, and
y[m, i] = y[0, i] + (h/2) Σⱼ₌₁ⁱ [ (xᵢ − xⱼ₋₁) f(xⱼ₋₁, y[m−1, j−1]) + (xᵢ − xⱼ) f(xⱼ, y[m−1, j]) ],
until |y[m, i] − y[m−1, i]| < ε for every i = 1..n.
Example: f = (2/3)eˣ + (1/3)y, [0, 1], y₀ = y₀′ = 1, n = 10, ε = 10⁻¹⁴. Exact y = eˣ.

The inputs also take the iteration cap N_max (default 1000) and the optional exact y(x); n runs from 1 to 1000, N_max from 1 to 10 000. The page reads x and y, as Lab 10 does, and shows the value at b with its error. Each iteration evaluates f once per node, F[j] = f(xⱼ, y[m − 1, j]) for j = 0..n, and forms the sum for every i in O(n): Σ = (xᵢ − a)·P[i] − Q[i], with P a prefix sum of F[j−1] + F[j] and Q one of (xⱼ₋₁ − a)F[j−1] + (xⱼ − a)F[j]. Failures as in Labs 10–11: a NaN or ±∞ from f, or in a sum, ends `undefined-value` / `overflow` and keeps y[m − 1, i]; an |y[m, i]| above 10¹⁰⁰ ends `diverged` and keeps iteration m; the messages name m and the node. Preset `example-cauchy` (n = 10, ε = 10⁻¹⁴, the tab's default) stops at m = 7 with y₁₀ = 2.7159100; the error grows along the interval, from 1.71·10⁻⁴ at x = 0.1 to 2.3718·10⁻³ at x = 1, and every yᵢ lies below eˣ. It is the trapezoid's error, of order two: n = 20 gives 5.93·10⁻⁴ at x = 1.

Other checks: n = 1 converges at m = 2 with y₁ = 2.5; N_max = 5 gives `max-iterations`, m = 5; f = √(y − 2) stops with `undefined-value` at m = 1, node 1 (f(x₀, y₀) is NaN; as in Lab 10, a failure at x₀ is named at the node it first serves, since y[m, 0] = y₀ is never computed); f = y² on [0, 10], n = 10 diverges at m = 11, node 9.

**12b. Green's function, fourth-order boundary-value problem** x⁗ = f(t, x), x(a) = c, x(b) = d, x′(a) = w, x′(b) = r. Inputs: a, b, c, d, w, r, ε, n, f. tᵢ = a + i(b − a)/n.
Let τ = (t − a)/(b − a) and σ = (s − a)/(b − a).
H(t, s) = ((b − a)³/6)·σ²·(1 − τ)²·((τ − σ) + 2(1 − σ)τ). Used for s ≤ t.
K(t, s) = ((b − a)³/6)·τ²·(1 − σ)²·((σ − τ) + 2(1 − τ)σ). Used for s ≥ t.
The lab writes the factor as 1/6, which is the same thing on [0, 1]. The (b − a)³ factor makes it correct on any interval: with the example's f and exact x = 1/(t + 1), n = 10, the largest error on [0, 0.5] drops from 9.7·10⁻³ (with 1/6) to 2.8·10⁻⁷, and on [0, 1.5] from 2.1·10⁻² to 6.1·10⁻⁵.
gᵢ = (b−tᵢ)²[2(tᵢ−a) + (b−a)]/(b−a)³ · c + (tᵢ−a)²[2(b−tᵢ) + (b−a)]/(b−a)³ · d + (b−tᵢ)²(tᵢ−a)/(b−a)² · w − (tᵢ−a)²(b−tᵢ)/(b−a)² · r.
x[0, i] = gᵢ. For m ≥ 1: x[m, 0] = c, x[m, n] = d, and for i = 1..n−1:

```text
x[m, i] = gᵢ
  + ((b−a)/(2n)) Σⱼ₌₁ⁱ   [ H(tᵢ, tⱼ₋₁) f(tⱼ₋₁, x[m−1, j−1]) + H(tᵢ, tⱼ) f(tⱼ, x[m−1, j]) ]
  + ((b−a)/(2n)) Σⱼ₌ᵢ₊₁ⁿ [ K(tᵢ, tⱼ₋₁) f(tⱼ₋₁, x[m−1, j−1]) + K(tᵢ, tⱼ) f(tⱼ, x[m−1, j]) ]
```

Stop when |x[m, i] − x[m−1, i]| < ε for every i = 1..n−1.

Example: x⁗ = 23/(t+1)⁵ + x⁵, [0, 1], c = 1, d = 1/2, w = −1, r = −1/4, n = 10, ε = 10⁻¹⁴. Exact x = 1/(t + 1).

H and K are not form fields: they follow from the problem (the Green's function of x⁗ with x and x′ fixed at both ends), so the explanation shows them and the method computes them. The inputs also take N_max (default 1000) and the optional exact x(t); n runs from 2 to 1000 (n = 1 leaves no interior node to measure), N_max from 1 to 10 000. The page reads t and x, as Lab 11 does, and leaves out the value at b, which is d by construction. tₙ is b exactly. Each iteration evaluates f once per node and forms both sums in O(n): split into factors, H(tᵢ, s) = k(1 − τ)²[3τσ² − (1 + 2τ)σ³] and K(tᵢ, s) = kτ²[3(1 − τ)u² − (3 − 2τ)u³] with u = 1 − σ and k = (b − a)³/6, so the method keeps prefix sums of σ²F and σ³F and suffix sums of u²F and u³F. A test checks them against the lab's literal O(n²) sums to 10⁻¹³. Failures and messages as in 12a. Preset `example-green` (the tab's default) stops at m = 6 with x₅ = 0.6666595; every interior xᵢ lies below 1/(t + 1), and the largest error is 8.68·10⁻⁶, at t = 0.3.

Comparisons `example-cauchy` and `example-green` (in that order) are one-row node cards: the preset's run at the nodes against the exact solution, with its "Cerința" line (n and ε) and a note on the error that matches the table.

Other checks: n = 2 converges at m = 6 with x₁ = 0.6644749; f = √(x − 2) stops with `undefined-value` at m = 1, node 0; f = 1000x on [0, 1], c = w = r = 0, d = 1, n = 10 diverges at m = 333, node 3.

## Lab 13: Finite differences for linear second-order boundary-value problems

Solves −x″ + r(t)x = f(t), x(a) = x(b) = 0. Inputs: a, b, n, r, f. The tridiagonal system is solved with the Thomas algorithm.
h = (b − a)/n, z = −1, tᵢ = a + ih.
For i = 1..n−1: rrᵢ = r(tᵢ)h², ffᵢ = f(tᵢ)h², yᵢ = 2 + rrᵢ.
u₁ = z/y₁. For i = 2..n−2: wᵢ = yᵢ − uᵢ₋₁z, uᵢ = z/wᵢ. Then w_{n−1} = y_{n−1} − u_{n−2}z.
p₁ = ff₁/y₁ (see Errata). For i = 2..n−1: pᵢ = (ffᵢ − z·pᵢ₋₁)/wᵢ.
v₀ = vₙ = 0, v_{n−1} = p_{n−1}, and for i = n−2 down to 1: vᵢ = pᵢ − uᵢvᵢ₊₁. Output vᵢ for i = 0..n.
Example: r = 1, f = 2e⁻ᵗ cos t + e⁻ᵗ sin t, [0, π], n = 10. Exact x = e⁻ᵗ sin t.

The inputs also take the optional exact x(t). r and f are functions of t only, evaluated once at each interior node and never at a or b; tₙ is b exactly. All rrᵢ and ffᵢ are computed first, then the sweep, O(n) in all. The page reads t and x, as Labs 11 and 12b do, so vᵢ appears as xᵢ; it shows h, n and the largest node error, the solution and error charts and the node table, with no m, no convergence chart and no value at b. The error chart of a boundary-value run leaves out node n when the error there is only rounding, at most 10⁻¹² of the largest |xᵢ|: here the rounding of e⁻ᵗ sin t at t = π (about 5·10⁻¹⁸) would stretch the log axis. An exact solution that misses the value at b still shows its error there. A run ends `completed` or `error`. A NaN or ±∞ stops it (`undefined-value`, `overflow`), and so does a wᵢ that is zero to rounding (`zero-pivot`); the message names the node, and there are no rows, since the vᵢ only come out of the backward sweep. For r ≥ 0 every wᵢ > 1, so the sweep cannot fail; a negative r is accepted.

Preset `example` (the tab's default) gives v₁ = 0.223765833 and v₅ = 0.204004053. Every interior vᵢ lies below e⁻ᵗ sin t; the error rises to 4.2145·10⁻³ at i = 4 (t = 2π/5), then falls toward b. It is of order two in h. Comparison `example` is a one-row node card: the preset's run at t₁ … tₙ against the exact solution, with its "Cerința" line (n) and a note on the error.

Other checks: n = 2 gives v₁ = 0.114814471; r = t² with n = 12 equals a direct dense solve of the same system to 10⁻¹²; r = 1/t, f = 1 on [0, 1] completes, since r(a) is never evaluated; f = √(t − 2) stops with `undefined-value` at node 1; f = e^(1000t) with `overflow` at node 3; r = −2, f = 1 on [0, 2] with n = 2 has `zero-pivot` at node 1, and r = −1, f = 1 on [0, 3] with n = 3 at node 2.

---

## Errata (source vs. implementation)

| Lab | Source says                               | Implement                                                                                 | Why                                                                                                                                                                                   |
| --- | ----------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4   | Ex. 2: "approximate √5 taking a = 3"      | √3 (a = 3) and √5 (a = 5), as presets and one comparison card                             | 4b converges to √a, so the source is inconsistent                                                                                                                                     |
| 13  | Step 5: p[1] = ff[1]/2                    | p[1] = ff[1]/y[1] (with w₁ = y₁)                                                          | Standard Thomas forward sweep. The source value is only right when r(t₁) = 0. Test against a direct tridiagonal solve: the exact-solution error is ≈ 4·10⁻³ either way                |
| 12  | H and K carry the factor 1/6              | (b − a)³/6, shown in the H and K formula, with no further comment on the page             | The two agree on [0, 1], where both examples run; only (b − a)³/6 is the Green's function on another interval (with 1/6 the error on [0, 0.5] is 9.7·10⁻³ instead of 2.8·10⁻⁷)        |
| 1   | Ex. 1: no interval given                  | [1, 2]                                                                                    | Same equation and interval as Labs 2–4                                                                                                                                                |
| 1   | Ex. 2: root in (−1, 1) with rule R0       | Keep [−1, 1] (R0 stops at f′(1) = 0) and add a preset with x₀ = 0                         | f″ changes sign inside the interval, so R0 picks b = 1, where the tangent is horizontal                                                                                               |
| 6   | Ex. 1 gives no ε, ex. 2 no starting point | ε = 10⁻⁴ for both; ex. 2 starts at (1.5, 1.5), or (−1.5, −1.5) for the negative solutions | ε = 10⁻⁴ is the precision ex. 2 and ex. 4 use; (1.5, 1.5) is the start ex. 4 gives for ex. 2's system, and its mirror keeps each negative form near its own solution, as the lab asks |
