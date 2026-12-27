import { EvaluationError } from "@/lib/expressions/compile";
import type { CauchyFunction } from "../cauchy";
import {
  DIVERGENCE_LIMIT,
  type CauchyErrorCode,
  type CauchyRunResult,
  type GridIterationRow,
} from "../types";

/** The Cauchy problem y″ = f(x, y), y(a) = y₀, y′(a) = y₀′ on [a, b], with n steps and the precision ε. */
export interface SecondOrderCauchyInput {
  /** f(x, y), the right-hand side of y″ = f(x, y). */
  f: CauchyFunction;
  a: number;
  /** Right end, b > a. */
  b: number;
  /** y(a) = y₀. */
  y0: number;
  /** y′(a) = y₀′. */
  dy0: number;
  eps: number;
  /** Number of steps (≥ 1). */
  n: number;
  /** Most iterations m to compute (≥ 1). */
  maxIter: number;
}

/**
 * Successive approximations for y″ = f(x, y), y(a) = y₀, y′(a) = y₀′, through the integral equation
 * y(x) = y₀ + (x − a)y₀′ + ∫ₐˣ (x − s) f(s, y(s)) ds and the trapezoidal rule: h = (b − a)/n,
 * xᵢ = a + i·h, y[0, i] = y₀ + (xᵢ − x₀)y₀′, and for m ≥ 1, y[m, 0] = y₀ and
 * y[m, i] = y[0, i] + (h/2) Σⱼ₌₁ⁱ [(xᵢ − xⱼ₋₁)Fⱼ₋₁ + (xᵢ − xⱼ)Fⱼ], with Fⱼ = f(xⱼ, y[m − 1, j]).
 * Stops at the first m ≥ 1 with maxᵢ₌₁..ₙ |y[m, i] − y[m − 1, i]| < ε.
 *
 * A NaN or ±∞ from f, or in a sum, stops the run and keeps the rows of iteration m − 1. An
 * |y[m, i]| above {@link DIVERGENCE_LIMIT} stops it as `diverged` and keeps iteration m.
 */
export function secondOrderSuccessiveApproximations(
  input: SecondOrderCauchyInput,
): CauchyRunResult {
  const { f, a, b, y0, dy0, eps, n, maxIter } = input;
  const h = (b - a) / n;
  // From i, not by adding h n times, so rounding does not build up along the nodes.
  const xs = Array.from({ length: n + 1 }, (_, i) => a + i * h);
  // xₙ is b itself, so the value at b and the exact solution there meet at the same point.
  xs[n] = b;
  // (b − a)/(2n), the trapezoid weight as the lab writes it.
  const weight = h / 2;
  const start = xs.map((x) => y0 + (x - a) * dy0);
  const iterations: GridIterationRow[] = [];

  const finish = (
    status: CauchyRunResult["status"],
    ys: readonly number[],
    error?: CauchyRunResult["error"],
  ): CauchyRunResult => ({
    status,
    result: status === "error" ? null : ys[n],
    n,
    h,
    rows: ys.map((y, i) => ({ i, x: xs[i], y })),
    iterations,
    error,
  });

  let previous: number[] = start;
  const values = new Array<number>(n + 1);
  // Σⱼ₌₁ⁱ [(xᵢ − xⱼ₋₁)Fⱼ₋₁ + (xᵢ − xⱼ)Fⱼ] = (xᵢ − a)·sums[i] − moments[i], with
  // sums[i] = Σⱼ₌₁ⁱ (Fⱼ₋₁ + Fⱼ) and moments[i] = Σⱼ₌₁ⁱ [(xⱼ₋₁ − a)Fⱼ₋₁ + (xⱼ − a)Fⱼ]: O(n), not O(n²).
  const sums = new Array<number>(n + 1);
  const moments = new Array<number>(n + 1);

  for (let m = 1; m <= maxIter; m++) {
    for (let j = 0; j <= n; j++) {
      // y[m, 0] = y₀ is never computed: f at x₀ first serves y[m, 1], so that is the node that
      // fails, as in Lab 10.
      const node = Math.max(j, 1);
      let value: number;
      try {
        value = f(xs[j], previous[j]);
      } catch (error) {
        if (!(error instanceof EvaluationError)) throw error;
        return fail(error.code, m, node);
      }
      if (Number.isNaN(value)) return fail("undefined-value", m, node);
      if (!Number.isFinite(value)) return fail("overflow", m, node);
      values[j] = value;
    }

    sums[0] = 0;
    moments[0] = 0;
    for (let j = 1; j <= n; j++) {
      sums[j] = sums[j - 1] + values[j - 1] + values[j];
      moments[j] = moments[j - 1] + (xs[j - 1] - a) * values[j - 1] + (xs[j] - a) * values[j];
    }

    const next = [y0];
    for (let i = 1; i <= n; i++) {
      const y = start[i] + weight * ((xs[i] - a) * sums[i] - moments[i]);
      if (Number.isNaN(y)) return fail("undefined-value", m, i);
      if (!Number.isFinite(y)) return fail("overflow", m, i);
      next.push(y);
    }

    let diff = 0;
    let diverged: number | null = null;
    for (let i = 1; i <= n; i++) {
      diff = Math.max(diff, Math.abs(next[i] - previous[i]));
      if (diverged === null && Math.abs(next[i]) > DIVERGENCE_LIMIT) diverged = i;
    }
    iterations.push({ m, diff });

    if (diverged !== null) {
      return finish("error", next, {
        code: "diverged",
        m,
        i: diverged,
        x: xs[diverged],
        y: next[diverged],
      });
    }
    if (diff < eps) return finish("converged", next);
    previous = next;
  }

  return finish("max-iterations", previous);

  /** Iteration m could not be computed at node i: keep iteration m − 1. */
  function fail(code: CauchyErrorCode, m: number, i: number): CauchyRunResult {
    return finish("error", previous, { code, m, i, x: xs[i], y: previous[i] });
  }
}
