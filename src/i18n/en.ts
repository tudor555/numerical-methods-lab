/**
 * English dictionary. The source of truth for message keys: `ro.ts` must have exactly these keys.
 * Text may contain inline TeX between `$…$` and `{param}` placeholders.
 */
export const en = {
  "app.name": "Numerical Methods Lab",
  "app.tagline": "Watch numerical methods converge, one iterate at a time.",
  "lang.label": "Language",
  "lang.en": "English",
  "lang.ro": "Romanian",

  "notFound.title": "Page not found",
  "notFound.body": "This page does not exist, or its lab is not available yet.",
  "notFound.back": "Back to all labs",

  "hub.title": "Labs",
  "hub.intro":
    "Pick a method, type your own function or load a worked example, and see every step unfold: each iterate, how fast the error shrinks, and how the methods stack up against each other.",
  "hub.lab": "Lab {n}",
  "hub.open": "Open lab",

  "lab1.title": "Newton's method and k-th roots",
  "lab1.topic": "Tangent method, k-th root of c, successive approximations",
  "lab2.title": "Secant and Steffensen methods",
  "lab2.topic": "Derivative-free methods for f(x) = 0",
  "lab3.title": "Halley's method and Chebyshev-type methods",
  "lab3.topic": "Generalizations of the tangent method",
  "lab4.title": "Third-order iterative methods",
  "lab4.topic": "Combined tangent method and third-order square roots",
  "lab5.title": "Newton's method for 2×2 systems",
  "lab5.topic": "Newton and modified Newton for nonlinear systems",
  "lab6.title": "Successive approximations and Gauss–Seidel",
  "lab6.topic": "Fixed-point iteration for 2-D and 3-D nonlinear systems",
  "lab7.title": "Euler-type methods",
  "lab7.topic": "Euler, modified Euler and Euler–Heun for y′ = f(x, y)",
  "lab8.title": "Runge–Kutta methods of order 2 and 3",
  "lab8.topic": "Heun, RK2, Runge–Simpson and Runge (1895)",
  "lab9.title": "Runge–Kutta methods of order 4",
  "lab9.topic": "Classic RK4 and the 3/8 rule",
  "lab10.title": "Successive approximations for the first-order Cauchy problem",
  "lab10.topic": "Picard iteration with the trapezoidal rule",
  "lab11.title": "Successive approximations for the second-order boundary-value problem",
  "lab11.topic": "The trapezoidal rule between x(a) = α and x(b) = β",
  "lab12.title": "Green's function method",
  "lab12.topic": "Second-order Cauchy and fourth-order boundary-value problems",
  "lab13.title": "Finite differences",
  "lab13.topic": "Linear second-order boundary-value problems, Thomas algorithm",

  "lab.back": "All labs",
  "lab.number": "Lab {n}",
  "lab.section.explanation": "How it works",
  "lab.section.parameters": "Parameters",
  "lab.section.results": "Results",
  "lab.section.comparison": "Comparisons",
  "lab.presets": "Worked examples",
  "lab.methods": "Methods",

  "common.stopping":
    "Stopping rule: the first step, from $x_0$ to $x_1$, is always taken. Then, from $n = 1$, the iteration continues while $|x_n - x_{n-1}| \\ge \\varepsilon$, that is, until two consecutive iterates differ by less than $\\varepsilon$. The output is $n$ and $x_n$.",
  "common.systemStopping":
    "Stopping rule: the first step, from $(x_0, y_0)$ to $(x_1, y_1)$, is always taken. Then, from $n = 1$, the iteration continues while $|x_n - x_{n-1}| \\ge \\varepsilon$ or $|y_n - y_{n-1}| \\ge \\varepsilon$, that is, until both coordinates change by less than $\\varepsilon$. The output is $n$ and $(x_n, y_n)$.",
  "common.system3Stopping":
    "Stopping rule: the first step, from $(x_0, y_0, z_0)$ to $(x_1, y_1, z_1)$, is always taken. Then, from $n = 1$, the iteration continues while $|x_n - x_{n-1}| \\ge \\varepsilon$, $|y_n - y_{n-1}| \\ge \\varepsilon$ or $|z_n - z_{n-1}| \\ge \\varepsilon$, that is, until all three coordinates change by less than $\\varepsilon$. The output is $n$ and $(x_n, y_n, z_n)$.",

  "math.if": "if",

  "form.run": "Run",
  "form.blocked": "Fix the highlighted fields to run.",
  "form.derive": "Derive from {source}",
  "form.exprHint":
    "Variables: {vars}. Functions such as sin, cos, exp, ln, lg, sqrt. Constants: pi, e.",
  "form.numberHint": "A number or a constant expression, e.g. 3*pi/8 or 1e-4.",

  "field.f": "Function",
  "field.df": "Derivative",
  "field.a": "Left end of the interval",
  "field.b": "Right end of the interval",
  "field.x0Mode": "Starting value",
  "field.x0Mode.r0": "Rule R0",
  "field.x0Mode.manual": "Enter x₀",
  "field.dda": "Second derivative at a",
  "field.ddf": "Second derivative",
  "field.x0": "Starting value",
  "field.x1": "Second starting value",
  "field.eps": "Tolerance",
  "field.maxIter": "Maximum number of iterations",
  "field.c": "Radicand",
  "field.k": "Root order",
  "field.phi": "Iteration function",
  "field.F": "Function F",
  "field.G": "Function G",
  "field.partial": "Partial derivative",
  "field.startX": "Starting point, x",
  "field.startY": "Starting point, y",
  "field.F1": "Function F₁",
  "field.F2": "Function F₂",
  "field.F3": "Function F₃",
  "field.startZ": "Starting point, z",
  "field.cauchyX0": "Initial point",
  "field.cauchyY0": "Initial value",
  "field.T": "Length of the interval",
  "field.steps": "Number of steps, h = T/n",
  "field.fxy": "Right-hand side of y′ = f(x, y)",
  "field.exactY": "Exact solution",
  "field.picardY0": "Initial value, at a",
  "field.picardSteps": "Number of steps, h = (b − a)/n",
  "field.boundaryAlpha": "Boundary value at a",
  "field.boundaryBeta": "Boundary value at b",
  "field.ftx": "Right-hand side of x″ = f(t, x)",
  "field.initialDerivative": "Initial derivative, at a",
  "field.boundaryDerivativeA": "Derivative at a",
  "field.boundaryDerivativeB": "Derivative at b",
  "field.fxySecondOrder": "Right-hand side of y″ = f(x, y)",
  "field.ftxFourthOrder": "Right-hand side of x⁗ = f(t, x)",
  "field.linearCoefficient": "Coefficient of x in −x″ + r(t)x = f(t)",
  "field.linearRightSide": "Right-hand side of −x″ + r(t)x = f(t)",
  "field.optional": "optional",

  "field.error.empty": "Required.",
  "field.error.syntax": "Cannot read this expression. Check the operators and parentheses.",
  "field.error.unknown-symbol": "Unknown symbol “{name}”. Allowed: {allowed}.",
  "field.error.unknown-function": "Unknown function “{name}”.",
  "field.error.forbidden":
    "“{name}” is not allowed. Use arithmetic, the listed functions and the declared variables.",
  "field.error.not-finite": "The value must be a finite number.",
  "field.error.not-differentiable": "This expression cannot be differentiated automatically.",
  "field.error.positive": "Must be greater than 0.",
  "field.error.min": "Must be at least {min}.",
  "field.error.range": "Must be between {min} and {max}.",
  "field.error.positive-max": "Must be greater than 0 and at most {max}.",
  "field.error.integer-min": "Must be a whole number, at least {min}.",
  "field.error.integer-range": "Must be a whole number between {min} and {max}.",
  "field.error.greater-than": "Must be greater than {other}.",
  "field.error.different-from": "Must differ from {other}.",
  "field.error.derive-failed":
    "Fix the function (and the point) first, or enter the value by hand.",
  "field.error.derive-undefined":
    "The derivative is undefined at this point. Enter the value by hand.",

  "result.empty": "Load a worked example or edit the parameters, then press Run.",
  "result.status.converged": "Converged",
  "result.status.max-iterations": "Max iterations reached",
  "result.status.error": "Error",
  "result.value": "Result",
  "result.iterations": "Iterations",
  "result.start": "Starting value",
  "result.startRule": "chosen by R0 (x₀ = {end})",
  "result.exact": "Exact value",
  "result.error": "Error",
  "result.converged": "|xₙ − xₙ₋₁| < ε after n = {n} iterations.",
  "result.maxIterations":
    "Stopped at the cap of {n} iterations while |xₙ − xₙ₋₁| was still ≥ ε. The last iterate is shown, but it does not meet the tolerance.",
  "result.partial": "The iterations computed before the error are kept below.",
  "result.system.converged": "|xₙ − xₙ₋₁| < ε and |yₙ − yₙ₋₁| < ε after n = {n} iterations.",
  "result.system.maxIterations":
    "Stopped at the cap of {n} iterations while |xₙ − xₙ₋₁| or |yₙ − yₙ₋₁| was still ≥ ε. The last iterate is shown, but it does not meet the tolerance.",
  "result.system3.converged":
    "|xₙ − xₙ₋₁| < ε, |yₙ − yₙ₋₁| < ε and |zₙ − zₙ₋₁| < ε after n = {n} iterations.",
  "result.system3.maxIterations":
    "Stopped at the cap of {n} iterations while |xₙ − xₙ₋₁|, |yₙ − yₙ₋₁| or |zₙ − zₙ₋₁| was still ≥ ε. The last iterate is shown, but it does not meet the tolerance.",
  "result.startPoint": "Starting point",
  "result.exactSolution": "Exact solution",
  "result.status.completed": "Completed",
  "result.cauchy.completed":
    "Computed y₁, …, yₙ at the nodes x₁, …, xₙ with the step h = {h} (n = {n}).",
  "result.cauchy.partial": "The nodes computed before the error are kept below.",
  "result.stepH": "Step",
  "result.steps": "Number of steps",
  "result.valueAtEnd": "Approximation at x₀ + T",
  "result.maxError": "Largest error at the nodes",
  "result.picard.converged":
    "maxᵢ |y[m, i] − y[m − 1, i]| < ε at iteration m = {m}, with the step h = {h} (n = {n}).",
  "result.picard.maxIterations":
    "Stopped at the cap of {m} iterations while maxᵢ |y[m, i] − y[m − 1, i]| was still ≥ ε. The last iteration is shown, but it does not meet the tolerance.",
  "result.picard.valueAtEnd": "Approximation at b",
  "result.lastIteration": "Last iteration",
  "result.boundary.converged":
    "maxᵢ |x[m, i] − x[m − 1, i]| < ε at iteration m = {m}, with the step h = {h} (n = {n}).",
  "result.boundary.maxIterations":
    "Stopped at the cap of {m} iterations while maxᵢ |x[m, i] − x[m − 1, i]| was still ≥ ε. The last iteration is shown, but it does not meet the tolerance.",
  "result.boundary.completed":
    "Computed x₁, …, xₙ₋₁ at the interior nodes with the step h = {h} (n = {n}); at the ends, x₀ = xₙ = 0.",

  "run.error.zero-derivative":
    "The derivative is zero at n = {n}, xₙ = {x}. The step divides by zero, so xₙ₊₁ is undefined.",
  "run.error.zero-denominator":
    "The denominator is zero at n = {n}, xₙ = {x}: f takes the same value at both points, so xₙ₊₁ is undefined.",
  "run.error.undefined-value":
    "A value is undefined (NaN) in the step from n = {n}, xₙ = {x}. Check the domain of the functions (√ of a negative number, ln of a non-positive one).",
  "run.error.overflow": "A value overflowed to ±∞ in the step from n = {n}, xₙ = {x}.",
  "run.error.diverged": "The iteration diverges: |xₙ| passed 10¹⁰⁰ at n = {n} (xₙ = {x}).",
  "run.systemError.zero-jacobian":
    "The Jacobian J is zero at n = {n}, (xₙ, yₙ) = {point}. The step divides by zero, so (xₙ₊₁, yₙ₊₁) is undefined.",
  "run.systemError.undefined-value":
    "A value is undefined (NaN) in the step from n = {n}, (xₙ, yₙ) = {point}. Check the domain of the functions (√ of a negative number, ln of a non-positive one).",
  "run.systemError.overflow":
    "A value overflowed to ±∞ in the step from n = {n}, (xₙ, yₙ) = {point}.",
  "run.systemError.diverged":
    "The iteration diverges: at n = {n}, (xₙ, yₙ) = {point}, |xₙ| or |yₙ| passed 10¹⁰⁰.",
  "run.system3Error.undefined-value":
    "A value is undefined (NaN) in the step from n = {n}, (xₙ, yₙ, zₙ) = {point}. Check the domain of the functions (√ of a negative number, ln of a non-positive one).",
  "run.system3Error.overflow":
    "A value overflowed to ±∞ in the step from n = {n}, (xₙ, yₙ, zₙ) = {point}.",
  "run.system3Error.diverged":
    "The iteration diverges: at n = {n}, (xₙ, yₙ, zₙ) = {point}, |xₙ|, |yₙ| or |zₙ| passed 10¹⁰⁰.",
  "run.cauchyError.undefined-value":
    "A value is undefined (NaN) in the step from node i = {i}, where xᵢ = {x} and yᵢ = {y}. Check the domain of f (√ of a negative number, ln of a non-positive one).",
  "run.cauchyError.overflow":
    "A value overflowed to ±∞ in the step from node i = {i}, where xᵢ = {x} and yᵢ = {y}.",
  "run.cauchyError.diverged":
    "The approximation blows up: |yᵢ| passed 10¹⁰⁰ at node i = {i} (xᵢ = {x}, yᵢ = {y}).",
  "run.picardError.undefined-value":
    "Computing y[m, i] failed at iteration m = {m}, node i = {i} (xᵢ = {x}): a value is undefined (NaN). Check the domain of f (√ of a negative number, ln of a non-positive one). The previous iteration is kept below.",
  "run.picardError.overflow":
    "Computing y[m, i] failed at iteration m = {m}, node i = {i} (xᵢ = {x}): a value overflowed to ±∞. The previous iteration is kept below.",
  "run.picardError.diverged":
    "The iterations blow up: at iteration m = {m}, |y[m, i]| passed 10¹⁰⁰ at node i = {i} (xᵢ = {x}, y[m, i] = {y}). That iteration is kept below.",
  "run.boundaryError.undefined-value":
    "Iteration m = {m} could not be computed: at node i = {i} (tᵢ = {x}) a value is undefined (NaN). Check the domain of f (√ of a negative number, ln of a non-positive one). The previous iteration is kept below.",
  "run.boundaryError.overflow":
    "Iteration m = {m} could not be computed: at node i = {i} (tᵢ = {x}) a value overflowed to ±∞. The previous iteration is kept below.",
  "run.boundaryError.diverged":
    "The iterations blow up: at iteration m = {m}, |x[m, i]| passed 10¹⁰⁰ at node i = {i} (tᵢ = {x}, x[m, i] = {y}). That iteration is kept below.",
  "run.finiteDifferenceError.undefined-value":
    "The solution could not be computed: at node i = {i} (tᵢ = {x}) a value is undefined (NaN). Check the domains of r and f (√ of a negative number, ln of a non-positive one).",
  "run.finiteDifferenceError.overflow":
    "The solution could not be computed: at node i = {i} (tᵢ = {x}) a value overflowed to ±∞.",
  "run.finiteDifferenceError.zero-pivot":
    "The solution could not be computed: at node i = {i} (tᵢ = {x}) wᵢ = 0, so the next step of the elimination would divide by zero.",

  "table.title": "Iterations",
  "table.hidden": "Hidden iterations: {count}",
  "table.showAll": "Show all",
  "table.showMore": "Show {count} more",
  "table.hiddenNodes": "Hidden nodes: {count}",
  "table.node": "Values at the nodes",

  "chart.tangent": "f(x) with the tangent steps",
  "chart.secant": "f(x) with the secant lines",
  "chart.steffensen": "f(x) with the Steffensen steps",
  "chart.halley": "f(x) with Halley's tangent hyperbolas",
  "chart.chebyshev": "f(x) with Chebyshev's tangent parabolas",
  "chart.combinedTangent": "f(x) with the combined tangent steps",
  "chart.cobweb": "φ(x), y = x and the iteration path",
  "chart.convergence": "Convergence: |xₙ − xₙ₋₁| on a log scale",
  "chart.path": "F = 0 and G = 0 with the iteration path",
  "chart.systemConvergence": "Convergence: |xₙ − xₙ₋₁| and |yₙ − yₙ₋₁| on a log scale",
  "chart.fixedPointPath": "x = F(x, y) and y = G(x, y) with the iteration path",
  "chart.components": "xₙ, yₙ and zₙ at each iteration",
  "chart.system3Convergence":
    "Convergence: |xₙ − xₙ₋₁|, |yₙ − yₙ₋₁| and |zₙ − zₙ₋₁| on a log scale",
  "chart.cauchySolution": "The approximate solution at the nodes",
  "chart.cauchyError": "Error |y(xᵢ) − yᵢ| at the nodes, on a log scale",
  "chart.picardConvergence": "Convergence: maxᵢ |y[m, i] − y[m − 1, i]| on a log scale",
  "chart.boundaryConvergence": "Convergence: maxᵢ |x[m, i] − x[m − 1, i]| on a log scale",
  "chart.boundaryError": "Error |x(tᵢ) − xᵢ| at the nodes, on a log scale",
  "chart.toolbar": "Chart tools",
  "chart.tool.zoom": "Zoom to an area",
  "chart.tool.pan": "Pan",
  "chart.tool.zoomIn": "Zoom in",
  "chart.tool.zoomOut": "Zoom out",
  "chart.tool.reset": "Reset view",
  "chart.tool.download": "Download as PNG",
  "chart.trace.f": "f(x)",
  "chart.trace.iterates": "Iterates",
  "chart.trace.tangents": "Tangent steps",
  "chart.trace.secants": "Secant lines",
  "chart.trace.steffensenSteps": "Steffensen steps",
  "chart.trace.halleySteps": "Tangent hyperbolas",
  "chart.trace.chebyshevSteps": "Tangent parabolas",
  "chart.trace.combinedSteps": "Combined tangent steps",
  "chart.trace.phi": "φ(x)",
  "chart.trace.identity": "y = x",
  "chart.trace.path": "Iteration path",
  "chart.trace.diff": "|xₙ − xₙ₋₁|",
  "chart.trace.eps": "ε",
  "chart.trace.error": "|xₙ − exact value|",
  "chart.trace.curveF": "F(x, y) = 0",
  "chart.trace.curveG": "G(x, y) = 0",
  "chart.trace.diffY": "|yₙ − yₙ₋₁|",
  "chart.trace.systemError": "max(|xₙ − x*|, |yₙ − y*|)",
  "chart.trace.curveFixedX": "x = F(x, y)",
  "chart.trace.curveFixedY": "y = G(x, y)",
  "chart.trace.diffZ": "|zₙ − zₙ₋₁|",
  "chart.trace.componentX": "xₙ",
  "chart.trace.componentY": "yₙ",
  "chart.trace.componentZ": "zₙ",
  "chart.trace.approximation": "Approximation yᵢ",
  "chart.trace.exactSolution": "Exact solution y(x)",
  "chart.trace.nodeError": "|y(xᵢ) − yᵢ|",
  "chart.trace.boundaryApproximation": "Approximation xᵢ",
  "chart.trace.boundaryExactSolution": "Exact solution x(t)",
  "chart.trace.boundaryNodeError": "|x(tᵢ) − xᵢ|",

  "compare.run": "Run comparison",
  "compare.method": "Method",
  "compare.hint": "Each cell shows the number of iterations n and the final xₙ.",
  "compare.systemHint": "Each cell shows the number of iterations n and the final point (xₙ, yₙ).",
  "compare.cell.error": "Error",
  "compare.cell.max": "Cap reached",
  "compare.inputs": "Inputs",
  "compare.precisions": "Precision",
  "compare.stopped.diverged": "the iterations diverge",
  "compare.stopped.undefined-value": "undefined value (NaN)",
  "compare.stopped.overflow": "value overflowed (±∞)",
  "compare.stopped.zero-pivot": "zero pivot (wᵢ = 0)",
  "compare.nodesHint":
    "Each row is a node xᵢ: the exact value y(xᵢ), then each run's yᵢ with its error |y(xᵢ) − yᵢ| below it.",
  "compare.boundaryNodesHint":
    "Each row is a node tᵢ: the exact value x(tᵢ), then each run's xᵢ with its error |x(tᵢ) − xᵢ| below it.",

  "lab1.intro":
    "Solve f(x) = 0 with Newton's tangent method, compute k-th roots with the same idea, and see how both compare with successive approximations.",
  "lab1.method.newton.tab": "1a · Newton",
  "lab1.method.newton.title": "Newton's (tangent) method",
  "lab1.method.newton.name": "Tangent method",
  "lab1.method.newton.idea":
    "Near $x_n$, $f$ is replaced by its tangent line. The point where the tangent crosses the x-axis is the next iterate:",
  "lab1.method.newton.start":
    "The starting value comes from rule R0, which checks the sign of $f(a)\\,f''(a)$. You enter $f''(a)$, the second derivative at the left end $a$, in the field dda. To start from another point, choose “Enter x₀” and type $x_0$ directly.",
  "lab1.method.newton.failure":
    "If $f'(x_n) = 0$ the tangent is horizontal and the method stops with an error.",

  "lab1.method.kthRoot.tab": "1b · k-th root",
  "lab1.method.kthRoot.title": "k-th root of c",
  "lab1.method.kthRoot.name": "Tangent method",
  "lab1.method.kthRoot.idea":
    "Newton's method applied to $f(x) = x^k - c$, with $f'(x) = k\\,x^{k-1}$, gives an iteration that needs only arithmetic:",
  "lab1.method.kthRoot.start": "Starting value: $x_0 = c$ if $c > 1$, otherwise $x_0 = 1$.",

  "lab1.method.fixedPoint.tab": "1c · Successive approximations",
  "lab1.method.fixedPoint.title": "Successive approximations",
  "lab1.method.fixedPoint.name": "Successive approx.",
  "lab1.method.fixedPoint.idea":
    "Write the equation as $x = \\varphi(x)$ and iterate from a starting value $x_0$:",
  "lab1.method.fixedPoint.convergence":
    "The iteration converges near a fixed point where $|\\varphi'(x)| < 1$, and the smaller $|\\varphi'|$, the faster. Convergence is linear, while Newton's is quadratic, as the comparisons show.",

  "lab1.preset.ex1": "Ex. 1: x³ − x − 1 = 0 on [1, 2]",
  "lab1.preset.ex2R0": "Ex. 2: x⁵ − 5x + 1 = 0, R0 on [−1, 1]",
  "lab1.preset.ex2Manual": "Ex. 2: x⁵ − 5x + 1 = 0, x₀ = 0",
  "lab1.preset.kepler": "Ex. 3: Kepler, x = sin x + 0.25",
  "lab1.preset.sqrt2": "√2",
  "lab1.preset.sqrt3": "√3",
  "lab1.preset.sqrt5": "√5",
  "lab1.preset.cbrt2": "∛2",
  "lab1.preset.cbrt3": "∛3",
  "lab1.preset.cbrtHalf": "∛(1/2)",
  "lab1.preset.keplerFp": "Ex. 3: Kepler, φ = sin x + 0.25",
  "lab1.preset.sqrt2Fp": "√2: φ = (x + 2)/(x + 1)",
  "lab1.preset.sqrt3Fp": "√3: φ = (x + 3)/(x + 1)",
  "lab1.preset.sqrt5Fp": "√5: φ = (x + 5)/(x + 1)",

  "compare.task": "Lab task",
  "lab1.compare.ex1.task":
    "Approximate the real root with ε = 10⁻⁴, 10⁻⁸ and 10⁻¹², and see how many iterations each precision needs.",
  "lab1.compare.ex2.task":
    "Approximate the root in (−1, 1) with ε = 10⁻⁴, 10⁻⁸ and 10⁻¹², and compare the iteration counts. Rule R0 fails on this interval (f′(1) = 0), so a start at x₀ = 0 is shown as well.",
  "lab1.compare.kepler.task":
    "Start from x₀ = 3π/8 with ε = 10⁻⁴ and compare the tangent method with successive approximations, φ(x) = sin x + 0.25.",
  "lab1.compare.sqrt.task":
    "Approximate √2, √3 and √5 with the tangent method and compare the results with successive approximations. It uses the same three precisions as ex. 1–2.",
  "lab1.compare.ex1": "Ex. 1: x³ − x − 1 = 0",
  "lab1.compare.ex2": "Ex. 2: x⁵ − 5x + 1 = 0 on (−1, 1)",
  "lab1.compare.kepler": "Ex. 3: Kepler's equation, x = sin x + 0.25",
  "lab1.compare.sqrt": "Computing roots: √2, √3, √5",

  "lab2.intro":
    "Solve f(x) = 0 without a derivative: the secant method replaces the tangent with the secant line through the last two iterates, and Steffensen's method approximates the derivative from values of f alone. Then compare the results and iteration counts with the tangent method.",
  "lab2.method.secant.tab": "2a · Secant",
  "lab2.method.secant.title": "Secant method",
  "lab2.method.secant.name": "Secant method",
  "lab2.method.secant.idea":
    "The secant method needs no derivative: each step computes just one new value of $f$, and convergence is superlinear, of order $(1 + \\sqrt{5})/2 \\approx 1.618$, so faster than successive approximations but slower than the tangent method. Near the root, the graph of $f$ is approximated by the secant line through $(x_{n-1}, f(x_{n-1}))$ and $(x_n, f(x_n))$. The next iterate, $x_{n+1}$, is where this line crosses the x-axis:",
  "lab2.method.secant.start":
    "The method starts from two values: you enter both $x_0$ and $x_1$, and they must differ. The interval $[a, b]$ only sets the range of the chart.",
  "lab2.method.secant.stopping":
    "Stopping rule: $x_0$ and $x_1$ are both given. Then, from $n = 1$, the iteration continues while $|x_n - x_{n-1}| \\ge \\varepsilon$, that is, until two consecutive iterates differ by less than $\\varepsilon$. The output is $n$ and $x_n$.",
  "lab2.method.secant.failure":
    "If $f(x_n) = 0$, $x_n$ is the exact root and the iteration stays there. Otherwise, if $f(x_n) = f(x_{n-1})$, the chord is parallel to the x-axis and the method stops with an error.",

  "lab2.method.steffensen.tab": "2b · Steffensen",
  "lab2.method.steffensen.title": "Steffensen's method",
  "lab2.method.steffensen.name": "Steffensen's method",
  "lab2.method.steffensen.idea":
    "The tangent method without a derivative: $f'(x_n)$ is replaced by the slope of the chord through $(x_n, f(x_n))$ and $(x_n + f(x_n), f(x_n + f(x_n)))$. Each step costs two values of $f$, and close to the root it converges quadratically, like the tangent method:",
  "lab2.method.steffensen.start":
    "The starting value $x_0$ must satisfy $f(x_0)\\,f''(x_0) > 0$. The algorithm picks it with rule R0, from the sign of $f(a)\\,f''(a)$: enter $f''(a)$, the second derivative at the left end $a$, in the field dda, or derive it from f.",
  "lab2.method.steffensen.failure":
    "If $f(x_n) = 0$, $x_n$ is the exact root and the iteration stays there. Otherwise, if $f(x_n + f(x_n)) = f(x_n)$, the denominator is zero and the method stops with an error. $f$ must also be defined at the helper point $x_n + f(x_n)$: a domain error or an overflow can come from there, not only from $x_n$.",
  "lab2.method.steffensen.chart":
    "Far from the root, the helper point $x_n + f(x_n)$ can land well outside $[a, b]$ (from $x_0 = 2$ in the numerical example it is 7). The slope estimate is then poor and the first steps are slow, which is why the numerical example needs more iterations than the tangent method. The chart draws each step straight from $(x_n, f(x_n))$ to $(x_{n+1}, 0)$.",

  "lab2.preset.ex1": "Ex. 1: √2, f(x) = x² − 2, x₀ = 2, x₁ = 1.4",
  "lab2.preset.ex2": "Ex. 2: x³ − x − 1 = 0, x₀ = 2, x₁ = 1.5",
  "lab2.preset.steffensen": "Numerical example: x³ − x − 1 = 0, x₀ = 2",

  "lab2.compare.ex1": "Ex. 1: √2 with the secant method",
  "lab2.compare.ex2": "Ex. 2: x³ − x − 1 = 0 with the secant method",
  "lab2.compare.steffensen": "Numerical example: x³ − x − 1 = 0 with Steffensen's method",
  "lab2.compare.ex1.task":
    "Approximate the number √2 with the secant method and compare the results with the tangent method. The tangent method derives f′ from f and takes x₀ from rule R0.",
  "lab2.compare.ex2.task":
    "Approximate the real root of x³ − x − 1 = 0 with the secant method and compare the results with the tangent method. The tangent method derives f′ from f and takes x₀ from rule R0.",
  "lab2.compare.steffensen.task":
    "Approximate the real root of x³ − x − 1 = 0 with Steffensen's method and compare the results with the tangent method. The tangent method derives f′ from f and takes x₀ from rule R0.",

  "lab3.intro":
    "Solve f(x) = 0 with Halley's method and Chebyshev's method, two generalizations of the tangent method that also use the second derivative. Then compare the results and iteration counts with the tangent method.",
  "lab3.method.halley.tab": "3a · Halley",
  "lab3.method.halley.title": "Halley's method",
  "lab3.method.halley.name": "Halley's method",
  "lab3.method.halley.idea":
    "As in the tangent method, near $x_n$ the graph of $f$ is replaced by a simple curve, and $x_{n+1}$ is where that curve crosses the x-axis. Halley's method uses the tangent hyperbola, which matches the value and slope of $f$ at $x_n$, and its curvature too. That is why, close to a simple root, the convergence is cubic rather than quadratic:",
  "lab3.method.halley.start":
    "The starting value $x_0$ must satisfy $f(x_0)\\,f''(x_0) > 0$. With “Rule R0”, the algorithm picks it from the ends $a$ and $b$; with “Enter x₀”, you type it directly.",
  "lab3.method.halley.failure":
    "If $f(x_n) = 0$, $x_n$ is the exact root and the iteration stays there. Otherwise, if $2f'(x_n)^2 - f(x_n)\\,f''(x_n) = 0$, the denominator is zero and the method stops with an error. If $f'(x_n) = 0$ while $f(x_n) \\ne 0$, the step would leave $x_n$ unchanged without reaching a root, so the method stops with an error as well.",
  "lab3.method.halley.chart":
    "The chart follows each step along its tangent hyperbola, from $(x_n, f(x_n))$ to $(x_{n+1}, 0)$. When $2f'(x_n)^2 - f(x_n)\\,f''(x_n) < 0$, the hyperbola's vertical asymptote lies between these two points, so that step is drawn as a straight segment.",
  "lab3.method.halley.error.zero-denominator":
    "The denominator 2f′(xₙ)² − f(xₙ)f″(xₙ) is zero at n = {n}, xₙ = {x}, so xₙ₊₁ is undefined.",

  "lab3.method.chebyshev.tab": "3b · Chebyshev",
  "lab3.method.chebyshev.title": "Chebyshev's method",
  "lab3.method.chebyshev.name": "Chebyshev's method",
  "lab3.method.chebyshev.idea":
    "As in the tangent method, near $x_n$ the graph of $f$ is replaced by a simple curve, and $x_{n+1}$ is where that curve crosses the x-axis. Chebyshev's method uses the tangent parabola, with its axis parallel to the x-axis and the same value, slope and curvature as $f$ at $x_n$. The convergence is cubic as well, like Halley's:",
  "lab3.method.chebyshev.start":
    "The starting value $x_0$ must satisfy $f(x_0)\\,f''(x_0) > 0$, and you enter it directly: this algorithm has no rule R0. The interval $[a, b]$ only sets the range of the chart.",
  "lab3.method.chebyshev.failure":
    "If $f(x_n) = 0$, $x_n$ is the exact root and the iteration stays there. Otherwise, if $f'(x_n) = 0$, both fractions divide by zero and the method stops with an error.",
  "lab3.method.chebyshev.chart":
    "The chart follows each step along its tangent parabola, from $(x_n, f(x_n))$ to $(x_{n+1}, 0)$.",

  "lab3.preset.ex1": "Ex. 1: √2, f(x) = x² − 2, x₀ = 2",
  "lab3.preset.ex2": "Ex. 2: x³ − x − 1 = 0, x₀ = 2",
  "lab3.preset.chebyshev": "Numerical example: x³ − x − 1 = 0, x₀ = 2",

  "lab3.compare.ex1": "Ex. 1: √2 with Halley's method",
  "lab3.compare.ex2": "Ex. 2: x³ − x − 1 = 0 with Halley's method",
  "lab3.compare.chebyshev": "Numerical example: x³ − x − 1 = 0 with Chebyshev's method",
  "lab3.compare.ex1.task":
    "Approximate the number √2 with Halley's method and compare the results with the tangent method.",
  "lab3.compare.ex2.task":
    "Approximate the real root of x³ − x − 1 = 0 with Halley's method and compare the results with the tangent method.",
  "lab3.compare.chebyshev.task":
    "Approximate the real root of x³ − x − 1 = 0 with Chebyshev's method and compare the results with the tangent method.",

  "lab4.intro":
    "Solve f(x) = 0 with the combined tangent method, which follows each tangent step with a second step of the same slope, and compute square roots with a third-order iteration. Then compare the results and iteration counts with the tangent method.",
  "lab4.method.combinedTangent.tab": "4a · Combined tangent",
  "lab4.method.combinedTangent.title": "Combined tangent method",
  "lab4.method.combinedTangent.name": "Combined tangent method",
  "lab4.method.combinedTangent.idea":
    "Each step has two stages with the same slope $f'(x_n)$. The first is a tangent-method step, to $y_n = x_n - f(x_n)/f'(x_n)$. The second starts from $(y_n, f(y_n))$ on a line parallel to that tangent and crosses the x-axis at $x_{n+1}$. The derivative is evaluated once per step, and close to a simple root the convergence is cubic:",
  "lab4.method.combinedTangent.start":
    "The starting value $x_0$ must satisfy $f(x_0)\\,f''(x_0) > 0$, and you enter it directly: this algorithm has no rule R0. The interval $[a, b]$ only sets the range of the chart.",
  "lab4.method.combinedTangent.failure":
    "If $f(x_n) = 0$, $x_n$ is the exact root and the iteration stays there. Otherwise, if $f'(x_n) = 0$, the tangent is horizontal and the method stops with an error. $f$ must also be defined at the helper point $y_n$: a domain error or an overflow can come from there, not only from $x_n$.",
  "lab4.method.combinedTangent.chart":
    "The chart draws both stages of each step: the tangent from $(x_n, f(x_n))$ to $(y_n, 0)$, a dotted line to $(y_n, f(y_n))$, and the parallel line from there to $(x_{n+1}, 0)$.",

  "lab4.method.thirdOrderRoot.tab": "4b · Square roots",
  "lab4.method.thirdOrderRoot.title": "Square roots with the third-order method",
  "lab4.method.thirdOrderRoot.name": "Third-order method",
  "lab4.method.thirdOrderRoot.idea":
    "To approximate $\\sqrt{a}$, with $a > 0$, the method builds the sequence below, using only arithmetic. It is Halley's method applied to $f(x) = x^2 - a$, which is why it converges cubically close to $\\sqrt{a}$:",
  "lab4.method.thirdOrderRoot.start": "Starting value: $x_0 = a$.",
  "lab4.method.thirdOrderRoot.chart":
    "The chart shows $f(x) = x^2 - a$ and follows each step along Halley's tangent hyperbola, from $(x_n, x_n^2 - a)$ to $(x_{n+1}, 0)$.",

  "lab4.preset.combinedEx1": "Ex. 1: √2, f(x) = x² − 2, x₀ = 2",
  "lab4.preset.combinedEx2": "Ex. 2: x³ − x − 1 = 0, x₀ = 2",
  "lab4.preset.rootEx1": "Ex. 1: √2, a = 2",
  "lab4.preset.rootEx2Sqrt3": "Ex. 2: √3, a = 3",
  "lab4.preset.rootEx2Sqrt5": "Ex. 2: √5, a = 5",

  "lab4.compare.combinedEx1": "Ex. 1: √2 with the combined tangent method",
  "lab4.compare.combinedEx2": "Ex. 2: x³ − x − 1 = 0 with the combined tangent method",
  "lab4.compare.rootEx1": "Ex. 1: √2 with the third-order method",
  "lab4.compare.rootEx2": "Ex. 2: √3 and √5 with the third-order method",
  "lab4.compare.combinedEx1.task":
    "Approximate the number √2 with the combined tangent method and compare the results with the tangent method.",
  "lab4.compare.combinedEx2.task":
    "Approximate the real root of x³ − x − 1 = 0 with the combined tangent method and compare the results with the tangent method.",
  "lab4.compare.rootEx1.task":
    "Approximate √2 with the third-order method and compare the results with the iterative method adapted from the tangent method.",
  "lab4.compare.rootEx2.task":
    "Approximate √3 and √5 with the third-order method and compare the results with the iterative method adapted from the tangent method. The method converges to √a, so a = 3 and a = 5 respectively.",

  "lab5.intro":
    "Solve a nonlinear system F(x, y) = 0, G(x, y) = 0 with Newton's method, which linearizes both equations at every step, and with modified Newton, which keeps the partial derivatives of the starting point. Then compare the results and iteration counts of the two methods.",
  "lab5.method.newton.tab": "5a · Newton",
  "lab5.method.newton.title": "Newton's method for nonlinear systems",
  "lab5.method.newton.name": "Newton's method",
  "lab5.method.newton.idea":
    "Around $(x_n, y_n)$, each of $F$ and $G$ is approximated by its tangent plane. The next iterate $(x_{n+1}, y_{n+1})$ is the point where both tangent planes reach zero, which is the solution of a 2×2 linear system. Solving that system with Cramer's rule gives the formulas below, where $F$, $G$ and the partial derivatives $F_x = \\partial F/\\partial x$, $F_y$, $G_x$, $G_y$ are evaluated at $(x_n, y_n)$, and $J$ is the Jacobian:",
  "lab5.method.newton.start":
    "The starting point $(x_0, y_0)$ has to be close enough to the solution, otherwise the method may not converge. Near a simple solution the convergence is quadratic: each step roughly doubles the number of correct digits.",
  "lab5.method.newton.failure":
    "If the Jacobian is zero at an iterate, the linear system has no unique solution, the next step cannot be computed and the method stops with an error. The exception is when $F$ and $G$ are both exactly 0 at $(x_n, y_n)$: the point is already the solution, and the iteration stays there.",
  "lab5.method.newton.chart":
    "The first chart draws the curves $F(x, y) = 0$ and $G(x, y) = 0$. The solution of the system is where they cross, and the path of the iterates shows how the method approaches it. The second chart shows, on a log scale, how the differences $|x_n - x_{n-1}|$ and $|y_n - y_{n-1}|$ shrink from step to step until they fall below $\\varepsilon$.",

  "lab5.method.modified.tab": "5b · Modified Newton",
  "lab5.method.modified.title": "Modified Newton's method",
  "lab5.method.modified.name": "Modified Newton",
  "lab5.method.modified.idea":
    "The method uses the same formulas as Newton's method, with one difference: the partial derivatives, and with them the Jacobian, are computed only once, at the starting point ($F_x^0 = F_x(x_0, y_0)$, and likewise for the others). Each step re-evaluates only $F$ and $G$ at $(x_n, y_n)$:",
  "lab5.method.modified.start":
    "Each step is therefore cheaper, but the convergence becomes linear and it takes more iterations than Newton's method. The starting point $(x_0, y_0)$ matters twice here: it has to be close enough to the solution, and it supplies the derivatives used for the whole run.",
  "lab5.method.modified.failure":
    "Since $J_0$ never changes, a zero Jacobian at the starting point stops the method with an error at the very first step. The exception is when $F$ and $G$ are both exactly 0 at an iterate $(x_n, y_n)$: the point is already the solution, and the iteration stays there.",
  "lab5.method.modified.chart":
    "The first chart draws the curves $F(x, y) = 0$ and $G(x, y) = 0$. The solution of the system is where they cross, and the path of the iterates shows how the method approaches it. The second chart shows, on a log scale, how the differences $|x_n - x_{n-1}|$ and $|y_n - y_{n-1}|$ shrink from step to step until they fall below $\\varepsilon$.",

  "lab5.preset.ex1": "Ex. 1: 2x³ − y² − 1 = 0, xy³ − y − 4 = 0, from (1.2, 1.7)",
  "lab5.preset.ex2First": "Ex. 2: x² + y² = 10, √(x + y) = 2, from (0.9, 3.1)",
  "lab5.preset.ex2Second": "Ex. 2: x² + y² = 10, √(x + y) = 2, from (2.9, 1.1)",
  "lab5.preset.ex3First": "Ex. 3: x² + y² = 10, √(x + y) = 2, from (0.9, 3.1)",
  "lab5.preset.ex3Second": "Ex. 3: x² + y² = 10, √(x + y) = 2, from (2.9, 1.1)",

  "lab5.compare.ex3": "Ex. 3: modified Newton on x² + y² = 10, √(x + y) = 2",
  "lab5.compare.ex3.task":
    "Apply modified Newton to the system x² + y² = 10, √(x + y) = 2 and compare the result and the number of iterations with Newton's method. It starts from (0.9, 3.1) and from (2.9, 1.1), each with three precisions.",

  "lab6.intro":
    "Solve nonlinear systems written as x = F(x, y), y = G(x, y) with successive approximations, and with the Gauss–Seidel method, which puts each new coordinate to work as soon as it is computed, for systems of three and of two equations. Then compare the iteration counts of the two methods.",
  "lab6.method.successive.tab": "6a · Successive approximations",
  "lab6.method.successive.title": "Successive approximations for nonlinear systems",
  "lab6.method.successive.name": "Successive approximations",
  "lab6.method.successive.idea":
    "The system is first rewritten as $x = F(x, y)$, $y = G(x, y)$, so its solution is a point that $F$ and $G$ leave unchanged. Starting from $(x_0, y_0)$, each step evaluates both functions at the current point:",
  "lab6.method.successive.start":
    "The first step, $(x_1, y_1) = (F(x_0, y_0), G(x_0, y_0))$, uses only the starting point. The method converges when, in a neighbourhood of the solution that contains $(x_0, y_0)$, the map $(x, y) \\mapsto (F(x, y), G(x, y))$ is a contraction with a constant $M < 1$. The convergence is linear: each step shrinks the error by a factor of about $M$, so the smaller $M$, the fewer iterations it takes.",
  "lab6.method.successive.failure":
    "If $F$ or $G$ is undefined at an iterate, such as a square root of a negative number, the method stops with an error. If the map is not a contraction near the solution, the iterates can drift away from it, and once a coordinate passes $10^{100}$ the method stops: the iteration diverges.",
  "lab6.method.successive.chart":
    "The first chart draws the curves $x = F(x, y)$ and $y = G(x, y)$. The solution of the system is where they cross, and the path of the iterates shows how the method approaches it. The second chart shows, on a log scale, how the differences $|x_n - x_{n-1}|$ and $|y_n - y_{n-1}|$ shrink from step to step until they fall below $\\varepsilon$.",

  "lab6.method.gaussSeidel3.tab": "6b · Gauss–Seidel, 3 equations",
  "lab6.method.gaussSeidel3.title": "The Gauss–Seidel method for three equations",
  "lab6.method.gaussSeidel3.name": "Gauss–Seidel, 3 equations",
  "lab6.method.gaussSeidel3.idea":
    "The system is written as $x = F_1(x, y, z)$, $y = F_2(x, y, z)$, $z = F_3(x, y, z)$. Gauss–Seidel works like successive approximations with one change: each new coordinate is used as soon as it is known. So $y_{n+1}$ already takes $x_{n+1}$, and $z_{n+1}$ takes both $x_{n+1}$ and $y_{n+1}$:",
  "lab6.method.gaussSeidel3.start":
    "The first step uses only the starting point: $x_1$, $y_1$ and $z_1$ are $F_1$, $F_2$ and $F_3$ evaluated at $(x_0, y_0, z_0)$. From $n = 1$ on, the formulas above apply. As with successive approximations, the method converges when the map is a contraction near the solution and the starting point is close enough, and the convergence is linear. Using the newest values usually saves iterations.",
  "lab6.method.gaussSeidel3.failure":
    "If $F_1$, $F_2$ or $F_3$ is undefined at an iterate, such as a square root of a negative number or the logarithm of a non-positive one, the method stops with an error. If the iterates drift away from the solution and a coordinate passes $10^{100}$, the method stops: the iteration diverges.",
  "lab6.method.gaussSeidel3.chart":
    "With three unknowns the path no longer fits on a plane, so the first chart follows $x_n$, $y_n$ and $z_n$ from step to step as they settle on the solution. The second chart shows, on a log scale, how the three differences shrink until all of them fall below $\\varepsilon$.",

  "lab6.method.gaussSeidel2.tab": "6c · Gauss–Seidel, 2 equations",
  "lab6.method.gaussSeidel2.title": "The Gauss–Seidel method for two equations",
  "lab6.method.gaussSeidel2.name": "Gauss–Seidel method",
  "lab6.method.gaussSeidel2.idea":
    "The system is written as $x = F(x, y)$, $y = G(x, y)$, as for successive approximations, with one change: $y_{n+1}$ is computed from the new $x_{n+1}$ instead of $x_n$. The newest value is put to work at once:",
  "lab6.method.gaussSeidel2.start":
    "The first step uses only the starting point, $(x_1, y_1) = (F(x_0, y_0), G(x_0, y_0))$, as in successive approximations. From $n = 1$ on, the formulas above apply. The method converges under the same contraction condition near the solution and the convergence is still linear, but usually with a smaller factor, so it takes fewer iterations.",
  "lab6.method.gaussSeidel2.failure":
    "If $F$ or $G$ is undefined at an iterate, such as a square root of a negative number, the method stops with an error. If the iterates drift away from the solution and a coordinate passes $10^{100}$, the method stops: the iteration diverges.",
  "lab6.method.gaussSeidel2.chart":
    "The first chart draws the curves $x = F(x, y)$ and $y = G(x, y)$. The solution of the system is where they cross, and the path of the iterates shows how the method approaches it. The second chart shows, on a log scale, how the differences $|x_n - x_{n-1}|$ and $|y_n - y_{n-1}|$ shrink from step to step until they fall below $\\varepsilon$.",

  "lab6.preset.ex1": "Ex. 1: 2x² − xy − 5x + 1 = 0, x + 3 lg x − y² = 0, from (3.5, 2.2)",
  "lab6.preset.ex2Near21": "Ex. 2: x² + y² = 5, xy = 2, near (2, 1)",
  "lab6.preset.ex2Near12": "Ex. 2: x² + y² = 5, xy = 2, near (1, 2)",
  "lab6.preset.ex2NearMinus1Minus2": "Ex. 2: x² + y² = 5, xy = 2, near (−1, −2)",
  "lab6.preset.ex2NearMinus2Minus1": "Ex. 2: x² + y² = 5, xy = 2, near (−2, −1)",
  "lab6.preset.ex3":
    "Ex. 3: 2x² − yz − 5x + 1 = 0, y² − 2x − ln z = 0, z² − xy − 2z − 8 = 0, from (10, 10, 10)",
  "lab6.preset.ex4": "Ex. 4: x² + y² = 5, xy = 2, near (2, 1)",

  "lab6.compare.ex4": "Ex. 4: Gauss–Seidel on x² + y² = 5, xy = 2",
  "lab6.compare.ex4.task":
    "Apply the Gauss–Seidel method to the system x² + y² = 5, xy = 2 near (2, 1), starting from (1.5, 1.5), and compare the number of iterations with successive approximations. Both methods run with three precisions.",

  "lab7.intro":
    "Solve the Cauchy problem y′ = f(x, y), y(x₀) = y₀ step by step on equally spaced nodes, with Euler's method, the modified Euler (midpoint) method and the Euler–Heun method. Then compare the approximations with the exact solution, node by node.",
  "lab7.method.euler.tab": "7a · Euler",
  "lab7.method.euler.title": "Euler's method",
  "lab7.method.euler.name": "Euler's method",
  "lab7.method.euler.idea":
    "From the node $(x_{i-1}, y_{i-1})$, the solution is followed along its tangent line. Its slope there is $f(x_{i-1}, y_{i-1})$, and one step of length $h$ along it gives $y_i$:",
  "lab7.method.euler.steps":
    "The interval $[x_0, x_0 + T]$ is split into $n$ equal steps, and the formula runs for $i = 1, \\dots, n$, starting from $y_0 = y(x_0)$. The output is $y_1, \\dots, y_n$, the approximations of $y(x_1), \\dots, y(x_n)$. Each step costs one value of $f$, and the method is of order one: halving $h$ roughly halves the error at a given $x$.",
  "lab7.method.euler.failure":
    "If $f$ is undefined at a node, such as a square root of a negative number, the method stops with an error and keeps the nodes computed so far. If $|y_i|$ passes $10^{100}$, the approximation has blown up, and the method stops as well.",
  "lab7.method.euler.chart":
    "The first chart shows the computed values $y_i$ at each node. If you enter the exact solution $y(x)$, it is drawn on the same chart, so you can see how close the points stay to the curve. A second chart then shows the error $|y(x_i) - y_i|$ at each node. Its vertical axis is logarithmic, so even very small errors stay visible.",
  "lab7.method.modified.tab": "7b · Modified Euler",
  "lab7.method.modified.title": "The modified Euler method (midpoint method)",
  "lab7.method.modified.name": "Modified Euler method",
  "lab7.method.modified.idea":
    "Euler's method uses only the slope at the start of the step. The modified method first takes half a step along that slope, to the midpoint $x_{i-1} + h/2$, and then uses the slope $U$ found there for the whole step:",
  "lab7.method.modified.steps":
    "As in Euler's method, the interval $[x_0, x_0 + T]$ is split into $n$ equal steps, and the step runs for $i = 1, \\dots, n$, starting from $y_0 = y(x_0)$. Each step costs two values of $f$, and the method is of order two: halving $h$ cuts the error about fourfold.",
  "lab7.method.modified.failure":
    "If $f$ is undefined at a node or at the midpoint $(x_{i-1} + h/2, y_{i-1} + (h/2)K)$, such as a square root of a negative number, the method stops with an error and keeps the nodes computed so far. If $|y_i|$ passes $10^{100}$, the approximation has blown up, and the method stops as well.",
  "lab7.method.modified.chart":
    "The first chart shows the computed values $y_i$ at each node. If you enter the exact solution $y(x)$, it is drawn on the same chart, so you can see how close the points stay to the curve. A second chart then shows the error $|y(x_i) - y_i|$ at each node. Its vertical axis is logarithmic, so even very small errors stay visible.",
  "lab7.method.heun.tab": "7c · Euler–Heun",
  "lab7.method.heun.title": "The Euler–Heun method",
  "lab7.method.heun.name": "Euler–Heun method",
  "lab7.method.heun.idea":
    "An Euler step first predicts the value at the end of the step, and the slope $K_2$ is computed there. The step then uses the mean of the two slopes, $K_1$ at the start and $K_2$ at the end, as the trapezoidal rule does:",
  "lab7.method.heun.steps":
    "As in Euler's method, the interval $[x_0, x_0 + T]$ is split into $n$ equal steps, and the step runs for $i = 1, \\dots, n$, starting from $y_0 = y(x_0)$. Each step costs two values of $f$, and the method is of order two: halving $h$ cuts the error about fourfold.",
  "lab7.method.heun.failure":
    "If $f$ is undefined at a node or at the predicted point $(x_{i-1} + h, y_{i-1} + hK_1)$, such as a square root of a negative number, the method stops with an error and keeps the nodes computed so far. If $|y_i|$ passes $10^{100}$, the approximation has blown up, and the method stops as well.",
  "lab7.method.heun.chart":
    "The first chart shows the computed values $y_i$ at each node. If you enter the exact solution $y(x)$, it is drawn on the same chart, so you can see how close the points stay to the curve. A second chart then shows the error $|y(x_i) - y_i|$ at each node. Its vertical axis is logarithmic, so even very small errors stay visible.",
  "lab7.preset.ex1H4": "Ex. 1: y′ = x² − y, h = 1/4",
  "lab7.preset.ex1H8": "Ex. 1: y′ = x² − y, h = 1/8",
  "lab7.preset.ex1H16": "Ex. 1: y′ = x² − y, h = 1/16",
  "lab7.preset.ex2": "Ex. 2: y′ = y + x, h = 0.1",
  "lab7.preset.exampleModified": "Numerical example: y′ = y + x, h = 0.1",
  "lab7.preset.exampleHeun": "Numerical example: y′ = y + x, h = 0.1",
  "lab7.compare.ex1": "Ex. 1: y′ = x² − y with h = 1/4, 1/8 and 1/16",
  "lab7.compare.ex1.task":
    "Solve y′ = x² − y, y(0) = 1 on [0, 4] with Euler's method for h = 1/4, 1/8 and 1/16, and show the exact value y = x² − 2x + 2 − e⁻ˣ, the approximation and the error at each node. The table lists the nodes all three steps share, x = 0.25, 0.5, …, 4.",
  "lab7.compare.ex1.note":
    "The error halves each time h is halved: at x = 4 it is about 0.239 for h = 1/4, 0.119 for h = 1/8 and 0.059 for h = 1/16. This is what an order-one method does. In all three runs the error is largest at the last node, x = 4.",
  "lab7.compare.example": "Numerical example: Euler, modified Euler and Euler–Heun on y′ = y + x",
  "lab7.compare.example.task":
    "Solve y′ = y + x, y(0) = 1 on [0, 1] with h = 0.1 by Euler's method, the modified Euler method and the Euler–Heun method, and compare the three approximations with the exact solution y = 2eˣ − x − 1 at each node.",
  "lab7.compare.example.note":
    "The modified Euler and Euler–Heun columns match, as they should: for a linear f such as y + x, both methods multiply y + x + 1 by 1 + h + h²/2 at every step, so they give the same yᵢ.",
  "lab8.intro":
    "Solve the Cauchy problem y′ = f(x, y), y(x₀) = y₀ on equally spaced nodes with four Runge–Kutta methods: Heun's method and the Runge–Kutta method of order 2, and the Runge–Simpson method and Runge's method, both of order 3. Then compare the approximations with the exact solution and with Euler's method, node by node.",
  "lab8.method.heun.tab": "8a · Heun",
  "lab8.method.heun.title": "Heun's method (1900)",
  "lab8.method.heun.name": "Heun's method",
  "lab8.method.heun.idea":
    "The step uses two slopes. $K_1$ is the slope at the node. An Euler step of length $2h/3$ along it gives the point where the second slope, $K_2$, is computed. The step then weighs the two slopes $1 : 3$:",
  "lab8.method.heun.steps":
    "The interval $[x_0, x_0 + T]$ is split into $n$ equal steps, and the step runs for $i = 1, \\dots, n$, starting from $y_0 = y(x_0)$. The output is $y_1, \\dots, y_n$, the approximations of $y(x_1), \\dots, y(x_n)$. Each step costs two values of $f$, and the method is of order two: halving $h$ cuts the error about fourfold.",
  "lab8.method.heun.failure":
    "If $f$ is undefined at a node or at the point $(x_{i-1} + 2h/3, y_{i-1} + (2h/3)K_1)$, such as a square root of a negative number, the method stops with an error and keeps the nodes computed so far. If $|y_i|$ passes $10^{100}$, the approximation has blown up, and the method stops as well.",
  "lab8.method.heun.chart":
    "The first chart shows the computed values $y_i$ at each node. If you enter the exact solution $y(x)$, it is drawn on the same chart, so you can see how close the points stay to the curve. A second chart then shows the error $|y(x_i) - y_i|$ at each node. Its vertical axis is logarithmic, so even very small errors stay visible.",
  "lab8.method.rk2.tab": "8b · RK order 2",
  "lab8.method.rk2.title": "Runge–Kutta method of order 2",
  "lab8.method.rk2.name": "Runge–Kutta method of order 2",
  "lab8.method.rk2.idea":
    "This method also uses two slopes per step, placed differently. The second slope, $K_2$, is computed after an Euler step of length $3h/4$ along $K_1$, and the step weighs the two slopes $1 : 2$:",
  "lab8.method.rk2.steps":
    "As in Heun's method, the interval $[x_0, x_0 + T]$ is split into $n$ equal steps, and the step runs for $i = 1, \\dots, n$, starting from $y_0 = y(x_0)$. Each step costs two values of $f$, and the method is of order two: halving $h$ cuts the error about fourfold.",
  "lab8.method.rk2.failure":
    "If $f$ is undefined at a node or at the point $(x_{i-1} + 3h/4, y_{i-1} + (3h/4)K_1)$, such as a square root of a negative number, the method stops with an error and keeps the nodes computed so far. If $|y_i|$ passes $10^{100}$, the approximation has blown up, and the method stops as well.",
  "lab8.method.rk2.chart":
    "The first chart shows the computed values $y_i$ at each node. If you enter the exact solution $y(x)$, it is drawn on the same chart, so you can see how close the points stay to the curve. A second chart then shows the error $|y(x_i) - y_i|$ at each node. Its vertical axis is logarithmic, so even very small errors stay visible.",
  "lab8.method.simpson.tab": "8c · Runge–Simpson",
  "lab8.method.simpson.title": "Runge–Simpson method",
  "lab8.method.simpson.name": "Runge–Simpson method",
  "lab8.method.simpson.idea":
    "Three slopes per step: $K_1$ at the node, $K_2$ at the midpoint and $K_3$ at the end of the step. They are combined with the weights $1, 4, 1$ of Simpson's rule, which gives the method its name:",
  "lab8.method.simpson.steps":
    "As in the order-two methods, the interval $[x_0, x_0 + T]$ is split into $n$ equal steps, and the step runs for $i = 1, \\dots, n$, starting from $y_0 = y(x_0)$. Each step costs three values of $f$, and the method is of order three: halving $h$ cuts the error about eightfold.",
  "lab8.method.simpson.failure":
    "If $f$ is undefined at a node or at one of the points where $K_2$ and $K_3$ are computed, such as a square root of a negative number, the method stops with an error and keeps the nodes computed so far. If $|y_i|$ passes $10^{100}$, the approximation has blown up, and the method stops as well.",
  "lab8.method.simpson.chart":
    "The first chart shows the computed values $y_i$ at each node. If you enter the exact solution $y(x)$, it is drawn on the same chart, so you can see how close the points stay to the curve. A second chart then shows the error $|y(x_i) - y_i|$ at each node. Its vertical axis is logarithmic, so even very small errors stay visible.",
  "lab8.method.runge.tab": "8d · Runge",
  "lab8.method.runge.title": "Runge's method (1895)",
  "lab8.method.runge.name": "Runge's method",
  "lab8.method.runge.idea":
    "Runge's method also uses Simpson's weights $1, 4, 1$, but it reaches the slope at the end of the step in two stages. An Euler step along $K_1$ gives $K_3$, and a second step from the node, along $K_3$, gives $K_4$, which stands where the Runge–Simpson method has $K_3$:",
  "lab8.method.runge.steps":
    "As in the order-two methods, the interval $[x_0, x_0 + T]$ is split into $n$ equal steps, and the step runs for $i = 1, \\dots, n$, starting from $y_0 = y(x_0)$. Each step costs four values of $f$, one more than the Runge–Simpson method, and the method is of order three: halving $h$ cuts the error about eightfold.",
  "lab8.method.runge.failure":
    "If $f$ is undefined at a node or at one of the points where $K_2$, $K_3$ and $K_4$ are computed, such as a square root of a negative number, the method stops with an error and keeps the nodes computed so far. If $|y_i|$ passes $10^{100}$, the approximation has blown up, and the method stops as well.",
  "lab8.method.runge.chart":
    "The first chart shows the computed values $y_i$ at each node. If you enter the exact solution $y(x)$, it is drawn on the same chart, so you can see how close the points stay to the curve. A second chart then shows the error $|y(x_i) - y_i|$ at each node. Its vertical axis is logarithmic, so even very small errors stay visible.",
  "lab8.preset.exampleHeun": "Numerical example: y′ = y + x, h = 0.1",
  "lab8.preset.exampleRk2": "Numerical example: y′ = y + x, h = 0.1",
  "lab8.preset.exampleSimpson": "Numerical example: y′ = y + x, h = 0.1",
  "lab8.preset.exampleRunge": "Numerical example: y′ = y + x, h = 0.1",
  "lab8.compare.order2": "Numerical example: Heun, Runge–Kutta of order 2 and Euler on y′ = y + x",
  "lab8.compare.order2.task":
    "Approximate the solution of y′ = y + x, y(0) = 1 at the nodes xᵢ, i = 1, …, 10, by Heun's method and the Runge–Kutta method of order 2 with h = 0.1, and compare the values with the exact solution y = 2eˣ − x − 1 at these nodes. Then compare the results with Euler's method.",
  "lab8.compare.order2.note":
    "The Heun and Runge–Kutta columns match, as they should: for a linear f such as y + x, both methods multiply y + x + 1 by 1 + h + h²/2 at every step, so they give the same yᵢ. At x = 1 their error is about 0.0084, while Euler's is about 0.249, some 30 times larger.",
  "lab8.compare.order3":
    "Numerical example: Runge–Simpson and Runge against Euler and the order-2 methods on y′ = y + x",
  "lab8.compare.order3.task":
    "Approximate the solution of y′ = y + x, y(0) = 1 at the nodes xᵢ, i = 1, …, 10, by the Runge–Kutta methods of order 3 (Runge–Simpson and Runge) with h = 0.1, and compare the values with the exact solution y = 2eˣ − x − 1 at these nodes. Then compare the results with Euler's method and with the Runge–Kutta methods of order 2 (Heun's method and the Runge–Kutta method of order 2).",
  "lab8.compare.order3.note":
    "The Runge–Simpson and Runge columns match, and so do Heun's and the Runge–Kutta method of order 2: for a linear f such as y + x, both order-3 methods multiply y + x + 1 by 1 + h + h²/2 + h³/6 at every step, and both order-2 methods by 1 + h + h²/2. At x = 1 the error is about 0.00021 for the order-3 methods, 0.0084 for the order-2 methods and 0.249 for Euler's method: with h = 0.1, each order gained cuts the error 30 to 40 times.",
  "lab9.intro":
    "Solve the Cauchy problem y′ = f(x, y), y(x₀) = y₀ on equally spaced nodes with two Runge–Kutta methods of order 4: Kutta's classic method and the 3/8 rule. Then compare the approximations with the exact solution, with each other and with the Runge–Kutta methods of orders 2 and 3, node by node.",
  "lab9.method.rk4.tab": "9a · RK4 (Kutta)",
  "lab9.method.rk4.title": "Classic Runge–Kutta method of order 4 (Kutta)",
  "lab9.method.rk4.name": "Classic Runge–Kutta method",
  "lab9.method.rk4.idea":
    "The step samples the slope of the solution four times: at the node, twice at the midpoint and at the end of the step. Each $K$ is that slope times $h$, the change in $y$ it would give over a whole step. $K_2$ is computed half a step along $K_1$, $K_3$ half a step along $K_2$ and $K_4$ a full step along $K_3$. The step then weighs them $1, 2, 2, 1$, Simpson's weights with the midpoint split in two:",
  "lab9.method.rk4.steps":
    "The interval $[x_0, x_0 + T]$ is split into $n$ equal steps, and the step runs for $i = 1, \\dots, n$, starting from $y_0 = y(x_0)$. The output is $y_1, \\dots, y_n$, the approximations of $y(x_1), \\dots, y(x_n)$. Each step costs four values of $f$, and the method is of order four: halving $h$ cuts the error about sixteenfold.",
  "lab9.method.rk4.failure":
    "If $f$ is undefined at a node or at one of the points where $K_2$, $K_3$ and $K_4$ are computed, such as a square root of a negative number, the method stops with an error and keeps the nodes computed so far. If $|y_i|$ passes $10^{100}$, the approximation has blown up, and the method stops as well.",
  "lab9.method.rk4.chart":
    "The first chart shows the computed values $y_i$ at each node. If you enter the exact solution $y(x)$, it is drawn on the same chart, so you can see how close the points stay to the curve. A second chart then shows the error $|y(x_i) - y_i|$ at each node. Its vertical axis is logarithmic, so even very small errors stay visible.",
  "lab9.method.threeEighths.tab": "9b · 3/8 rule",
  "lab9.method.threeEighths.title": "Runge–Kutta method of order 4, 3/8 type",
  "lab9.method.threeEighths.name": "3/8 rule",
  "lab9.method.threeEighths.idea":
    "This method also uses four slopes per step, as the classic method does, but places them at the thirds of the step: $K_1$ at the node, $K_2$ at $x_{i-1} + h/3$, $K_3$ at $x_{i-1} + 2h/3$ and $K_4$ at the end. Here the $K$'s are plain slopes, and $h$ multiplies them in the formulas. Each stage starts from the node and follows a mix of the slopes found so far, and the step weighs the four $1, 3, 3, 1$, the weights of the 3/8 rule for integrals, which gives the method its name:",
  "lab9.method.threeEighths.steps":
    "As in the classic method, the interval $[x_0, x_0 + T]$ is split into $n$ equal steps, and the step runs for $i = 1, \\dots, n$, starting from $y_0 = y(x_0)$. Each step costs four values of $f$, and the method is of order four: halving $h$ cuts the error about sixteenfold.",
  "lab9.method.threeEighths.failure":
    "If $f$ is undefined at a node or at one of the points where $K_2$, $K_3$ and $K_4$ are computed, such as a square root of a negative number, the method stops with an error and keeps the nodes computed so far. If $|y_i|$ passes $10^{100}$, the approximation has blown up, and the method stops as well.",
  "lab9.method.threeEighths.chart":
    "The first chart shows the computed values $y_i$ at each node. If you enter the exact solution $y(x)$, it is drawn on the same chart, so you can see how close the points stay to the curve. A second chart then shows the error $|y(x_i) - y_i|$ at each node. Its vertical axis is logarithmic, so even very small errors stay visible.",
  "lab9.preset.ex1": "Ex. 1: y′ = y + x, h = 0.1",
  "lab9.preset.ex2": "Ex. 2: y′ = 1/(1 + x²) − 2y², h = 1/4",
  "lab9.preset.example": "Numerical example: y′ = y + x, h = 0.1",
  "lab9.compare.ex1":
    "Ex. 1: the classic method against Heun and the Runge–Kutta methods of orders 2 and 3 on y′ = y + x",
  "lab9.compare.ex1.task":
    "Approximate the solution of y′ = y + x, y(0) = 1 at the nodes xᵢ, i = 1, …, 10, by the classic Runge–Kutta method of order 4 with h = 0.1, and compare the values with the exact solution y = 2eˣ − x − 1 at these nodes. Then compare the results with Heun's method, the Runge–Kutta method of order 2 and the Runge–Kutta methods of order 3 (Runge–Simpson and Runge).",
  "lab9.compare.ex1.note":
    "Heun's and the order-2 columns match, and so do Runge–Simpson's and Runge's: for a linear f such as y + x, both order-2 methods multiply y + x + 1 by 1 + h + h²/2 at every step, both order-3 methods by 1 + h + h²/2 + h³/6, and the classic method by 1 + h + h²/2 + h³/6 + h⁴/24. At x = 1 the error is about 4.2·10⁻⁶ for the classic method, 0.00021 for the order-3 methods and 0.0084 for the order-2 methods: with h = 0.1, going from order 3 to order 4 cuts the error about 50 times.",
  "lab9.compare.ex2": "Ex. 2: the classic method on y′ = 1/(1 + x²) − 2y²",
  "lab9.compare.ex2.task":
    "Approximate the solution of y′ = 1/(1 + x²) − 2y², y(0) = 0 on [0, 4] by the classic Runge–Kutta method of order 4 with h = 1/4, compare the values with the exact solution y = x/(1 + x²) at the nodes, and follow how the error behaves as the distance from x₀ = 0 grows.",
  "lab9.compare.ex2.note":
    "The error grows over the first nodes, peaks at x = 0.75 at about 2.1·10⁻⁴, then shrinks at every node, down to about 2.5·10⁻⁶ at x = 4, some 80 times less. The term −2y² explains both: the difference of two nearby solutions y and ỹ changes at the rate −2(y + ỹ)(y − ỹ), about −4y times the difference. Near x₀, y ≈ 0, so this damping is weak and the errors of the first steps add up; once y has grown, it pulls nearby solutions together, since y is positive for x > 0. So past the peak, the error made early on fades out instead of building up further.",
  "lab9.compare.example":
    "Numerical example: the 3/8 rule against Heun and the Runge–Kutta methods of orders 2, 3 and 4 on y′ = y + x",
  "lab9.compare.example.task":
    "Approximate the solution of y′ = y + x, y(0) = 1 at the nodes xᵢ, i = 1, …, 10, by the Runge–Kutta method of order 4, 3/8 type, with h = 0.1, and compare the values with the exact solution y = 2eˣ − x − 1 at these nodes. Then compare the results with Heun's method and with the Runge–Kutta methods of orders 2, 3 and 4 (the Runge–Kutta method of order 2, Runge–Simpson and Runge, then the classic method).",
  "lab9.compare.example.note":
    "Three pairs of columns match: Heun's and the order-2 method, Runge–Simpson's and Runge's, and the 3/8 rule and the classic method. For a linear f such as y + x, the methods of one order multiply y + x + 1 by the same factor at every step: 1 + h + h²/2 for order 2, 1 + h + h²/2 + h³/6 for order 3 and 1 + h + h²/2 + h³/6 + h⁴/24 for order 4. At x = 1 the error is about 0.0084 for order 2, 0.00021 for order 3 and 4.2·10⁻⁶ for order 4.",
  "lab10.intro":
    "Solve the Cauchy problem y′ = f(x, y), y(a) = y₀ on [a, b] by successive approximations: each iteration rebuilds the approximate solution at all the nodes from the previous one, integrating f with the trapezoidal rule, until two iterations differ by less than ε. Then compare the result, node by node, with the exact solution and with the classic Runge–Kutta method.",
  "lab10.method.picard.tab": "10 · Successive approximations",
  "lab10.method.picard.title": "Successive approximations for the first-order Cauchy problem",
  "lab10.method.picard.name": "Successive approximations",
  "lab10.method.picard.idea":
    "The Cauchy problem $y' = f(x, y)$, $y(a) = y_0$ can be written as the integral equation $y(x) = y_0 + \\int_a^x f(t, y(t))\\,dt$. Successive approximations put one approximation into the right-hand side to get the next. Each iteration gives the values at all the nodes, $y[m, i] \\approx y(x_i)$, and the integral is computed with the trapezoidal rule:",
  "lab10.method.picard.steps":
    "The interval $[a, b]$ is split into $n$ equal steps, and the iterations start from $y[0, i] = y_0$. The method stops at the first $m$ where two consecutive iterations differ by less than $\\varepsilon$ at every node. The output is $m$ and $y[m, i]$:",
  "lab10.method.picard.failure":
    "If $f$ grows fast in $y$, as $y^2$ does, the iterations can blow up, first at the nodes far from $a$. The method stops when some $|y[m, i]|$ passes $10^{100}$ or when $f$ is undefined or infinite, and the message names the iteration $m$ and the node. If the cap $N_{\\max}$ comes first, the last iteration does not meet the precision.",
  "lab10.method.picard.chart":
    "The convergence chart shows how the largest change over the nodes shrinks from one iteration to the next, down to the line $\\varepsilon$. The solution chart shows the values $y[m, i]$ of the last iteration. If you enter the exact solution $y(x)$, it is drawn on the same chart, and the error chart shows $|y(x_i) - y[m, i]|$ at each node.",
  "lab10.preset.ex1": "Ex. 1: y′ = y + x, n = 10",
  "lab10.preset.ex1-n20": "Ex. 1: y′ = y + x, n = 20",
  "lab10.preset.ex2": "Ex. 2: y′ = 1/(1 + x²) − 2y², n = 16",
  "lab10.compare.ex1":
    "Ex. 1: successive approximations with n = 10 and n = 20, against the classic Runge–Kutta method, on y′ = y + x",
  "lab10.compare.ex1.task":
    "Solve y′ = y + x, y(0) = 1 on [0, 1] by successive approximations with ε = 10⁻¹⁴, first with h = 0.1 (n = 10), then with n = 20. Give the iteration m at which each run stops and its error against the exact solution y = 2eˣ − x − 1, and compare the results with the classic Runge–Kutta method of order 4. The table lists the nodes the runs share, x = 0.1, 0.2, …, 1.",
  "lab10.compare.ex1.note":
    "Both runs stop after almost the same number of iterations, m = 18 for n = 10 and m = 17 for n = 20, but the error at x = 1 drops from about 4.5·10⁻³ to 1.1·10⁻³, about 4 times less. The iterations settle on the trapezoidal approximation, whose error is of order two in h, and ε only decides when they stop. The classic Runge–Kutta method is far closer with n = 10 already: its error at x = 1 is about 4.2·10⁻⁶, some thousand times less.",
  "lab10.compare.ex2": "Ex. 2: successive approximations on y′ = 1/(1 + x²) − 2y²",
  "lab10.compare.ex2.task":
    "Solve y′ = 1/(1 + x²) − 2y², y(0) = 0 on [0, 4] by successive approximations with h = 1/4 (n = 16) and ε = 10⁻¹⁴, compare the values with the exact solution y = x/(1 + x²) at the nodes, and follow how they behave as the distance from x₀ = 0 grows.",
  "lab10.compare.ex2.note":
    "On [0, 4] the iterations do not settle. The run stops at iteration m = 10, when |y[10, i]| passes 10¹⁰⁰ at x = 3.25, and the table shows that iteration. The nodes near x₀ settle first: up to x = 1.5 the error stays below 6·10⁻³, and up to x = 1 the values barely change from one iteration to the next. Further out they still swing, with errors up to 0.07 at x = 2.5, and from x = 2.75 on they blow up. The sum at each node collects f over all the nodes before it, so the far nodes take the largest changes; once an iteration overshoots there and turns negative, the term −2y² makes the next one more negative still, about squaring its size every iteration. On a shorter interval the iterations do settle: on [0, 2.5] with n = 10 they stop at m = 38.",
  "lab11.intro":
    "Solve the boundary-value problem x″ = f(t, x), x(a) = α, x(b) = β by successive approximations: each iteration rebuilds the approximate solution at all the nodes from the previous one, through the Green's function and the trapezoidal rule, until two iterations differ by less than ε. Then compare the result, node by node, with the exact solution.",
  "lab11.method.boundary.tab": "11 · Successive approximations",
  "lab11.method.boundary.title":
    "Successive approximations for the second-order boundary-value problem",
  "lab11.method.boundary.name": "Successive approximations",
  "lab11.method.boundary.idea":
    "The boundary-value problem $x'' = f(t, x)$, $x(a) = \\alpha$, $x(b) = \\beta$ can be written as the integral equation $x(t) = L(t) - \\int_a^b G(t, s)\\,f(s, x(s))\\,ds$, where $L$ is the straight line through $(a, \\alpha)$ and $(b, \\beta)$ and $G$ is the Green's function, $G(t, s) = \\frac{(s - a)(b - t)}{b - a}$ for $s \\le t$ and $\\frac{(t - a)(b - s)}{b - a}$ for $s \\ge t$. Successive approximations put one approximation into the right-hand side to get the next. Each iteration gives the values at all the nodes, $x[m, i] \\approx x(t_i)$, and the integral is computed with the trapezoidal rule:",
  "lab11.method.boundary.steps":
    "The interval $[a, b]$ is split into $n$ equal steps, and the iterations start from the straight line, $x[0, i] = L(t_i)$. The ends keep the boundary values $\\alpha$ and $\\beta$. The method stops at the first $m$ where two consecutive iterations differ by less than $\\varepsilon$ at every interior node. The output is $m$ and $x[m, i]$:",
  "lab11.method.boundary.failure":
    "If $f$ grows fast in $x$ or the interval is long, the iterations can blow up instead of settling. The method stops when some $|x[m, i]|$ passes $10^{100}$ or when $f$ is undefined or infinite, and the message names the iteration $m$ and the node. If the cap $N_{\\max}$ comes first, the last iteration does not meet the precision.",
  "lab11.method.boundary.chart":
    "The convergence chart shows how the largest change over the interior nodes shrinks from one iteration to the next, down to the line $\\varepsilon$. The solution chart shows the values $x[m, i]$ of the last iteration. If you enter the exact solution $x(t)$, it is drawn on the same chart, and the error chart shows $|x(t_i) - x[m, i]|$ at each node.",
  "lab11.preset.ex1": "Ex. 1: x″ = (2/3)eᵗ + (1/3)x",
  "lab11.preset.ex2": "Ex. 2: x″ = −(1/2)cos t − (1/2)x",
  "lab11.compare.ex1": "Ex. 1: successive approximations on x″ = (2/3)eᵗ + (1/3)x",
  "lab11.compare.ex1.task":
    "Solve x″ = (2/3)eᵗ + (1/3)x, x(0) = 1, x(1) = e on [0, 1] by successive approximations with n = 10 and ε = 10⁻¹⁴, and compare the values with the exact solution x = eᵗ at the nodes.",
  "lab11.compare.ex1.note":
    "The iterations stop at m = 11. Every interior xᵢ lies slightly above eᵗ: the error is largest in the middle of the interval, about 1.7·10⁻⁴ at t = 0.5, and falls off toward both ends, where x(0) = 1 and x(1) = e hold exactly. It is the error of the trapezoidal rule, of order two in h; ε only decides when the iterations stop.",
  "lab11.compare.ex2": "Ex. 2: successive approximations on x″ = −(1/2)cos t − (1/2)x",
  "lab11.compare.ex2.task":
    "Solve x″ = −(1/2)cos t − (1/2)x, x(0) = 1, x(π/4) = √2/2 on [0, π/4] by successive approximations with n = 10 and ε = 10⁻¹⁴, and compare the values with the exact solution x = cos t at the nodes.",
  "lab11.compare.ex2.note":
    "The iterations stop at m = 10. Every interior xᵢ lies slightly above cos t: the error is largest in the middle of the interval, about 3.7·10⁻⁵ at t = π/8 ≈ 0.39, and falls off toward both ends, where x(0) = 1 and x(π/4) = √2/2 hold exactly.",
  "lab12.intro":
    "Solve two problems by successive approximations, through the Green's function and the trapezoidal rule: first the Cauchy problem y″ = f(x, y), y(a) = y₀, y′(a) = y₀′, then the fourth-order boundary-value problem x⁗ = f(t, x), x(a) = c, x(b) = d, x′(a) = w, x′(b) = r. Each iteration rebuilds the approximate solution at all the nodes from the previous one, until two iterations differ by less than ε. Then compare each result, node by node, with the exact solution.",
  "lab12.method.cauchy.tab": "12a · Successive approximations",
  "lab12.method.cauchy.title": "Successive approximations for the second-order Cauchy problem",
  "lab12.method.cauchy.name": "Successive approximations",
  "lab12.method.cauchy.idea":
    "The Cauchy problem $y'' = f(x, y)$, $y(a) = y_0$, $y'(a) = y_0'$ can be written as the integral equation $y(x) = y_0 + (x - a)\\,y_0' + \\int_a^x (x - s)\\,f(s, y(s))\\,ds$. The factor $x - s$ is the Green's function of $y''$ with both conditions at $a$: it comes from integrating $f$ twice. Successive approximations put one approximation into the right-hand side to get the next. Each iteration gives the values at all the nodes, $y[m, i] \\approx y(x_i)$, and the integral is computed with the trapezoidal rule:",
  "lab12.method.cauchy.steps":
    "The interval $[a, b]$ is split into $n$ equal steps, and the iterations start from the tangent line at $a$, $y[0, i] = y_0 + (x_i - x_0)\\,y_0'$. The value at $a$ stays $y_0$. The method stops at the first $m$ where two consecutive iterations differ by less than $\\varepsilon$ at every node. The output is $m$ and $y[m, i]$:",
  "lab12.method.cauchy.failure":
    "If $f$ grows fast in $y$ or the interval is long, the iterations can blow up, first at the nodes far from $a$. The method stops when some $|y[m, i]|$ passes $10^{100}$ or when $f$ is undefined or infinite, and the message names the iteration $m$ and the node. If the cap $N_{\\max}$ comes first, the last iteration does not meet the precision.",
  "lab12.method.cauchy.chart":
    "The convergence chart shows how the largest change over the nodes shrinks from one iteration to the next, down to the line $\\varepsilon$. The solution chart shows the values $y[m, i]$ of the last iteration. If you enter the exact solution $y(x)$, it is drawn on the same chart, and the error chart shows $|y(x_i) - y[m, i]|$ at each node.",
  "lab12.method.green.tab": "12b · Green's function",
  "lab12.method.green.title": "Green's function method for the fourth-order boundary-value problem",
  "lab12.method.green.name": "Green's function method",
  "lab12.method.green.idea":
    "The problem becomes the integral equation $x(t) = g(t) + \\int_a^b G(t, s)\\,f(s, x(s))\\,ds$, where the Green's function $G$ is $H$ for $s \\le t$ and $K$ for $s \\ge t$:",
  "lab12.method.green.steps":
    "Each iteration puts the previous one into the right-hand side and computes the integral with the trapezoidal rule. The ends keep the values $c$ and $d$:",
  "lab12.method.green.start":
    "The iterations start from the cubic $g$, which meets the four end conditions, and stop when two consecutive iterations differ by less than $\\varepsilon$ at every interior node:",
  "lab12.method.green.failure":
    "If the iterations blow up, past $|x[m, i]| = 10^{100}$, or $f$ is undefined, the method stops and names the iteration $m$ and the node.",
  "lab12.method.green.chart":
    "The charts show the convergence down to $\\varepsilon$, the last iteration and, if you enter the exact solution $x(t)$, the error at each node.",
  "lab12.preset.example-cauchy": "Numerical example: y″ = (2/3)eˣ + (1/3)y",
  "lab12.preset.example-green": "Numerical example: x⁗ = 23/(t + 1)⁵ + x⁵",
  "lab12.compare.example-cauchy":
    "Numerical example: successive approximations on y″ = (2/3)eˣ + (1/3)y",
  "lab12.compare.example-cauchy.task":
    "Solve y″ = (2/3)eˣ + (1/3)y, y(0) = 1, y′(0) = 1 on [0, 1] by successive approximations with n = 10 and ε = 10⁻¹⁴, and compare the values with the exact solution y = eˣ at the nodes.",
  "lab12.compare.example-cauchy.note":
    "The iterations stop at m = 7. Every yᵢ lies slightly below eˣ, and the error grows along the interval, from about 1.7·10⁻⁴ at x = 0.1 to about 2.4·10⁻³ at x = 1: the sum at each node collects the trapezoid errors of all the nodes before it. It is the error of the trapezoidal rule, of order two in h; ε only decides when the iterations stop.",
  "lab12.compare.example-green":
    "Numerical example: the Green's function method on x⁗ = 23/(t + 1)⁵ + x⁵",
  "lab12.compare.example-green.task":
    "Solve x⁗ = 23/(t + 1)⁵ + x⁵, x(0) = 1, x(1) = 1/2, x′(0) = −1, x′(1) = −1/4 on [0, 1] by the Green's function method with n = 10 and ε = 10⁻¹⁴, and compare the values with the exact solution x = 1/(t + 1) at the nodes.",
  "lab12.compare.example-green.note":
    "The iterations stop at m = 6. Every interior xᵢ lies slightly below 1/(t + 1): the error is largest at t = 0.3, about 8.7·10⁻⁶, and falls off toward both ends, where x(0) = 1 and x(1) = 1/2 hold exactly.",
  "lab13.intro":
    "Solve the linear boundary-value problem −x″ + r(t)x = f(t), x(a) = x(b) = 0 by finite differences: the equation, written at every interior node, becomes a tridiagonal linear system that Gaussian elimination solves in a single pass forward and back. Then compare the result, node by node, with the exact solution.",
  "lab13.method.differences.tab": "13 · Finite differences",
  "lab13.method.differences.title":
    "Finite differences for the linear second-order boundary-value problem",
  "lab13.method.differences.name": "Finite differences",
  "lab13.method.differences.idea":
    "At each interior node $t_i$ of $-x'' + r(t)\\,x = f(t)$, $x(a) = x(b) = 0$, the derivative $x''(t_i)$ is replaced by $\\frac{v_{i-1} - 2v_i + v_{i+1}}{h^2}$, with $v_i \\approx x(t_i)$. Multiplied by $h^2$, the equations form a tridiagonal linear system:",
  "lab13.method.differences.elimination":
    "Gaussian elimination needs only a few operations per row here, because each equation has at most three unknowns. Going down the rows, it removes $v_{i-1}$ from equation $i$:",
  "lab13.method.differences.substitution":
    "The last equation then gives $v_{n-1}$, and going back up gives the other values. The results show $v_i$ as $x_i$, the approximation of $x(t_i)$:",
  "lab13.method.differences.failure":
    "If $r(t) \\ge 0$ on $[a, b]$, the problem has a unique solution and every $w_i$ is greater than 1. For a negative $r$ some $w_i$ can be 0; the method then stops and names the node, as it does when $r$ or $f$ is undefined or infinite.",
  "lab13.method.differences.chart":
    "The solution chart shows the values at the nodes. If you enter the exact solution $x(t)$, it is drawn on the same chart, and the error chart shows $|x(t_i) - x_i|$ at each node.",
  "lab13.preset.example": "Numerical example: −x″ + x = 2e⁻ᵗcos t + e⁻ᵗsin t",
  "lab13.compare.example":
    "Numerical example: finite differences on −x″ + x = 2e⁻ᵗcos t + e⁻ᵗsin t",
  "lab13.compare.example.task":
    "Solve −x″ + x = 2e⁻ᵗcos t + e⁻ᵗsin t, x(0) = x(π) = 0 on [0, π] by finite differences with n = 10, and compare the values with the exact solution x = e⁻ᵗsin t at the nodes.",
  "lab13.compare.example.note":
    "Every interior xᵢ lies slightly below e⁻ᵗsin t: the error rises to about 4.2·10⁻³ at t = 2π/5 ≈ 1.26, then falls toward t = π, where x(π) = 0 holds exactly. It comes from replacing x″ with a finite difference and is of order two in h.",
} as const;

export type MessageKey = keyof typeof en;
