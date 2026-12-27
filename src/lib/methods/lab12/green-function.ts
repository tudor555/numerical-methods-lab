import { EvaluationError } from "@/lib/expressions/compile";
import type { CauchyFunction } from "../cauchy";
import {
  DIVERGENCE_LIMIT,
  type CauchyErrorCode,
  type CauchyRunResult,
  type GridIterationRow,
} from "../types";

/**
 * The boundary-value problem x⁗ = f(t, x), x(a) = c, x(b) = d, x′(a) = w, x′(b) = r, with n steps
 * and the precision ε.
 */
export interface GreenFunctionInput {
  /** f(t, x), the right-hand side of x⁗ = f(t, x). */
  f: CauchyFunction;
  a: number;
  /** Right end, b > a. */
  b: number;
  /** x(a) = c. */
  c: number;
  /** x(b) = d. */
  d: number;
  /** x′(a) = w. */
  w: number;
  /** x′(b) = r. */
  r: number;
  eps: number;
  /** Number of steps (≥ 2, so there is an interior node to measure). */
  n: number;
  /** Most iterations m to compute (≥ 1). */
  maxIter: number;
}

/**
 * The Green's function of x⁗ on [a, b] with x and x′ fixed at both ends, for s ≤ t:
 * H(t, s) = ((b − a)³/6)·σ²(1 − τ)²[(τ − σ) + 2(1 − σ)τ], with τ = (t − a)/(b − a), σ = (s − a)/(b − a).
 */
export function greenH(a: number, b: number, t: number, s: number): number {
  const length = b - a;
  const tau = (t - a) / length;
  const sigma = (s - a) / length;
  return (length ** 3 / 6) * sigma ** 2 * (1 - tau) ** 2 * (tau - sigma + 2 * (1 - sigma) * tau);
}

/** The Green's function for s ≥ t: K(t, s) = ((b − a)³/6)·τ²(1 − σ)²[(σ − τ) + 2(1 − τ)σ]. */
export function greenK(a: number, b: number, t: number, s: number): number {
  const length = b - a;
  const tau = (t - a) / length;
  const sigma = (s - a) / length;
  return (length ** 3 / 6) * tau ** 2 * (1 - sigma) ** 2 * (sigma - tau + 2 * (1 - tau) * sigma);
}

/**
 * The Green's function method for x⁗ = f(t, x), x(a) = c, x(b) = d, x′(a) = w, x′(b) = r, with the
 * trapezoidal rule: tᵢ = a + i(b − a)/n, x[0, i] = gᵢ, the cubic that meets the four end conditions,
 * and for m ≥ 1, x[m, 0] = c, x[m, n] = d and, for i = 1…n − 1,
 * x[m, i] = gᵢ + ((b − a)/(2n)) [Σⱼ₌₁ⁱ (H(tᵢ, tⱼ₋₁)Fⱼ₋₁ + H(tᵢ, tⱼ)Fⱼ)
 *   + Σⱼ₌ᵢ₊₁ⁿ (K(tᵢ, tⱼ₋₁)Fⱼ₋₁ + K(tᵢ, tⱼ)Fⱼ)], with Fⱼ = f(tⱼ, x[m − 1, j]).
 * Stops at the first m ≥ 1 with maxᵢ₌₁..ₙ₋₁ |x[m, i] − x[m − 1, i]| < ε.
 *
 * The result reuses the Cauchy shape: a row is (tᵢ, x[m, i]) as (x, y). A NaN or ±∞ from f, or in
 * a sum, stops the run and keeps the rows of iteration m − 1. An |x[m, i]| above
 * {@link DIVERGENCE_LIMIT} stops it as `diverged` and keeps iteration m.
 */
export function greenFunction(input: GreenFunctionInput): CauchyRunResult {
  const { f, a, b, c, d, w, r, eps, n, maxIter } = input;
  const length = b - a;
  const h = length / n;
  // From i, not by adding h n times, so rounding does not build up along the nodes.
  const ts = Array.from({ length: n + 1 }, (_, i) => a + i * h);
  // tₙ is b itself, so the last row and the exact solution meet at b.
  ts[n] = b;
  // τᵢ = σᵢ = (tᵢ − a)/(b − a) = i/n.
  const taus = Array.from({ length: n + 1 }, (_, i) => i / n);
  // (b − a)/(2n), the trapezoid weight, times the kernels' (b − a)³/6.
  const weight = (h / 2) * (length ** 3 / 6);
  const start = taus.map(
    (tau) =>
      (1 - tau) ** 2 * (2 * tau + 1) * c +
      tau ** 2 * (2 * (1 - tau) + 1) * d +
      length * (1 - tau) ** 2 * tau * w -
      length * tau ** 2 * (1 - tau) * r,
  );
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

  let previous: number[] = start;
  const values = new Array<number>(n + 1);
  // H(tᵢ, s) = k(1 − τ)²[3τσ² − (1 + 2τ)σ³] and K(tᵢ, s) = kτ²[3(1 − τ)u² − (3 − 2τ)u³] with
  // u = 1 − σ split into a factor in τ times one in σ, so each sum is a prefix (H) or suffix (K) sum
  // of σ²F, σ³F, u²F and u³F: O(n) per iteration, not O(n²).
  const left2 = new Array<number>(n + 1);
  const left3 = new Array<number>(n + 1);
  const right2 = new Array<number>(n + 1);
  const right3 = new Array<number>(n + 1);

  for (let m = 1; m <= maxIter; m++) {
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

    left2[0] = 0;
    left3[0] = 0;
    for (let j = 1; j <= n; j++) {
      const before = taus[j - 1];
      const here = taus[j];
      left2[j] = left2[j - 1] + before ** 2 * values[j - 1] + here ** 2 * values[j];
      left3[j] = left3[j - 1] + before ** 3 * values[j - 1] + here ** 3 * values[j];
    }
    right2[n] = 0;
    right3[n] = 0;
    for (let j = n; j >= 1; j--) {
      const before = 1 - taus[j - 1];
      const here = 1 - taus[j];
      right2[j - 1] = right2[j] + before ** 2 * values[j - 1] + here ** 2 * values[j];
      right3[j - 1] = right3[j] + before ** 3 * values[j - 1] + here ** 3 * values[j];
    }

    const next = [c];
    for (let i = 1; i < n; i++) {
      const tau = taus[i];
      const sums =
        (1 - tau) ** 2 * (3 * tau * left2[i] - (1 + 2 * tau) * left3[i]) +
        tau ** 2 * (3 * (1 - tau) * right2[i] - (3 - 2 * tau) * right3[i]);
      const x = start[i] + weight * sums;
      if (Number.isNaN(x)) return fail("undefined-value", m, i);
      if (!Number.isFinite(x)) return fail("overflow", m, i);
      next.push(x);
    }
    next.push(d);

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
