import { EvaluationError } from "@/lib/expressions/compile";
import type { CauchyFunction } from "../cauchy";
import {
  DIVERGENCE_LIMIT,
  type CauchyErrorCode,
  type CauchyRunResult,
  type GridIterationRow,
} from "../types";

/** The Cauchy problem y′ = f(x, y), y(a) = y₀ on [a, b], with n steps and the precision ε. */
export interface PicardInput {
  f: CauchyFunction;
  a: number;
  /** Right end, b > a. */
  b: number;
  y0: number;
  eps: number;
  /** Number of steps (≥ 1). */
  n: number;
  /** Most iterations m to compute (≥ 1). */
  maxIter: number;
}

/**
 * Successive approximations (Picard) with the trapezoidal rule, over the whole grid at once:
 * h = (b − a)/n, xᵢ = a + i·h, y[0, i] = y₀, and
 * y[m, i] = y₀ + ((b − a)/(2n)) Σⱼ₌₁ⁱ [f(xⱼ₋₁, y[m − 1, j − 1]) + f(xⱼ, y[m − 1, j])].
 * Stops at the first m ≥ 1 with maxᵢ₌₁..ₙ |y[m, i] − y[m − 1, i]| < ε.
 *
 * A NaN or ±∞ while computing y[m, i] stops the run and keeps the rows of iteration m − 1. An
 * |y[m, i]| above {@link DIVERGENCE_LIMIT} stops it as `diverged` and keeps iteration m.
 */
export function picardTrapezoid(input: PicardInput): CauchyRunResult {
  const { f, a, b, y0, eps, n, maxIter } = input;
  const h = (b - a) / n;
  // From i, not by adding h n times, so rounding does not build up along the nodes.
  const xs = Array.from({ length: n + 1 }, (_, i) => a + i * h);
  // (b − a)/(2n), the trapezoid weight as the lab writes it.
  const weight = h / 2;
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

  let previous: number[] = new Array<number>(n + 1).fill(y0);

  for (let m = 1; m <= maxIter; m++) {
    const next = [y0];
    let diverged: number | null = null;
    let failure: { code: CauchyErrorCode; i: number } | null = null;
    // f(xⱼ, y[m − 1, j]) is evaluated once per node and reused by both sums it belongs to.
    let left = 0;
    let sum = 0;

    for (let i = 1; i <= n; i++) {
      let right: number;
      try {
        if (i === 1) left = f(xs[0], previous[0]);
        right = f(xs[i], previous[i]);
      } catch (error) {
        if (!(error instanceof EvaluationError)) throw error;
        failure = { code: error.code, i };
        break;
      }
      sum += left + right;
      left = right;
      const y = y0 + weight * sum;
      if (Number.isNaN(y)) failure = { code: "undefined-value", i };
      else if (!Number.isFinite(y)) failure = { code: "overflow", i };
      if (failure) break;
      next.push(y);
      if (diverged === null && Math.abs(y) > DIVERGENCE_LIMIT) diverged = i;
    }

    if (failure && diverged === null) {
      const { code, i } = failure;
      return finish("error", previous, { code, m, i, x: xs[i], y: previous[i] });
    }

    let diff = 0;
    for (let i = 1; i < next.length; i++) {
      diff = Math.max(diff, Math.abs(next[i] - previous[i]));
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
}
