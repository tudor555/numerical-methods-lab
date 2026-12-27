import { EvaluationError } from "@/lib/expressions/compile";
import type { CauchyFunction } from "../cauchy";
import {
  DIVERGENCE_LIMIT,
  type CauchyErrorCode,
  type CauchyRunResult,
  type GridIterationRow,
} from "../types";

/** The boundary-value problem x″ = f(t, x), x(a) = α, x(b) = β, with n steps and the precision ε. */
export interface BoundaryValueInput {
  /** f(t, x), the right-hand side of x″ = f(t, x). */
  f: CauchyFunction;
  a: number;
  /** Right end, b > a. */
  b: number;
  /** x(a) = α. */
  alpha: number;
  /** x(b) = β. */
  beta: number;
  eps: number;
  /** Number of steps (≥ 2, so there is an interior node to measure). */
  n: number;
  /** Most iterations m to compute (≥ 1). */
  maxIter: number;
}

/**
 * Successive approximations for x″ = f(t, x), x(a) = α, x(b) = β, through the Green's function of
 * x″ on [a, b] and the trapezoidal rule: tᵢ = a + i(b − a)/n, x[0, i] = L(tᵢ), the straight line
 * through (a, α) and (b, β), and for i = 1…n − 1
 * x[m + 1, i] = L(tᵢ) − ((b − a)/(2n)) [Σⱼ₌₁ⁱ (b − tᵢ)/(b − a)·((tⱼ₋₁ − a)Fⱼ₋₁ + (tⱼ − a)Fⱼ)
 *   + Σⱼ₌ᵢ₊₁ⁿ (tᵢ − a)/(b − a)·((b − tⱼ₋₁)Fⱼ₋₁ + (b − tⱼ)Fⱼ)], with Fⱼ = f(tⱼ, x[m, j]),
 * and x[m + 1, 0] = α, x[m + 1, n] = β. Stops at the first m ≥ 1 with
 * maxᵢ₌₁..ₙ₋₁ |x[m, i] − x[m − 1, i]| < ε.
 *
 * The result reuses the Cauchy shape: a row is (tᵢ, x[m, i]) as (x, y). A NaN or ±∞ from f, or in
 * a sum, stops the run and keeps the rows of iteration m − 1. An |x[m, i]| above
 * {@link DIVERGENCE_LIMIT} stops it as `diverged` and keeps iteration m.
 */
export function boundaryValueSuccessiveApproximations(input: BoundaryValueInput): CauchyRunResult {
  const { f, a, b, alpha, beta, eps, n, maxIter } = input;
  const length = b - a;
  const h = length / n;
  // From i, not by adding h n times, so rounding does not build up along the nodes.
  const ts = Array.from({ length: n + 1 }, (_, i) => a + i * h);
  // tₙ is b itself (a + n·h can miss π/4 by a rounding), so the last row sits exactly at b.
  ts[n] = b;
  // (b − a)/(2n), the trapezoid weight as the lab writes it.
  const weight = h / 2;
  const line = ts.map((t) => ((t - a) / length) * beta + ((b - t) / length) * alpha);
  const iterations: GridIterationRow[] = [];

  const finish = (
    status: CauchyRunResult["status"],
    xs: readonly number[],
    error?: CauchyRunResult["error"],
  ): CauchyRunResult => ({
    status,
    result: status === "error" ? null : xs[n],
    n,
    h,
    rows: xs.map((x, i) => ({ i, x: ts[i], y: x })),
    iterations,
    error,
  });

  let previous: number[] = line;
  const values = new Array<number>(n + 1);
  // prefix[i] = Σⱼ₌₁ⁱ [(tⱼ₋₁ − a)Fⱼ₋₁ + (tⱼ − a)Fⱼ], suffix[i] = Σⱼ₌ᵢ₊₁ⁿ [(b − tⱼ₋₁)Fⱼ₋₁ + (b − tⱼ)Fⱼ].
  const prefix = new Array<number>(n + 1);
  const suffix = new Array<number>(n + 1);

  for (let m = 1; m <= maxIter; m++) {
    // f(tⱼ, x[m − 1, j]) once per node; both sums reuse it.
    for (let j = 0; j <= n; j++) {
      let value: number;
      try {
        value = f(ts[j], previous[j]);
      } catch (error) {
        if (!(error instanceof EvaluationError)) throw error;
        return fail(error.code, m, j);
      }
      if (Number.isNaN(value)) return fail("undefined-value", m, j);
      if (!Number.isFinite(value)) return fail("overflow", m, j);
      values[j] = value;
    }

    prefix[0] = 0;
    for (let j = 1; j <= n; j++) {
      prefix[j] = prefix[j - 1] + (ts[j - 1] - a) * values[j - 1] + (ts[j] - a) * values[j];
    }
    suffix[n] = 0;
    for (let j = n; j >= 1; j--) {
      suffix[j - 1] = suffix[j] + (b - ts[j - 1]) * values[j - 1] + (b - ts[j]) * values[j];
    }

    const next = [alpha];
    for (let i = 1; i < n; i++) {
      const sums = ((b - ts[i]) / length) * prefix[i] + ((ts[i] - a) / length) * suffix[i];
      const x = line[i] - weight * sums;
      if (Number.isNaN(x)) return fail("undefined-value", m, i);
      if (!Number.isFinite(x)) return fail("overflow", m, i);
      next.push(x);
    }
    next.push(beta);

    let diff = 0;
    let diverged: number | null = null;
    for (let i = 1; i < n; i++) {
      diff = Math.max(diff, Math.abs(next[i] - previous[i]));
      if (diverged === null && Math.abs(next[i]) > DIVERGENCE_LIMIT) diverged = i;
    }
    iterations.push({ m, diff });

    if (diverged !== null) {
      return finish("error", next, {
        code: "diverged",
        m,
        i: diverged,
        x: ts[diverged],
        y: next[diverged],
      });
    }
    if (diff < eps) return finish("converged", next);
    previous = next;
  }

  return finish("max-iterations", previous);

  /** Iteration m could not be computed at node i: keep iteration m − 1. */
  function fail(code: CauchyErrorCode, m: number, i: number): CauchyRunResult {
    return finish("error", previous, { code, m, i, x: ts[i], y: previous[i] });
  }
}
