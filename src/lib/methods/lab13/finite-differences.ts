import { EvaluationError } from "@/lib/expressions/compile";
import type { CauchyRunResult, FiniteDifferenceErrorCode } from "../types";

/** The boundary-value problem −x″ + r(t)x = f(t), x(a) = x(b) = 0, with n steps. */
export interface FiniteDifferencesInput {
  /** r(t), the coefficient of x. */
  r: (t: number) => number;
  /** f(t), the right-hand side. */
  f: (t: number) => number;
  a: number;
  /** Right end, b > a. */
  b: number;
  /** Number of steps (≥ 2, so there is an interior node). */
  n: number;
}

/**
 * Finite differences for −x″ + r(t)x = f(t), x(a) = x(b) = 0: with h = (b − a)/n, tᵢ = a + ih and
 * z = −1, the values vᵢ ≈ x(tᵢ) solve the tridiagonal system z·vᵢ₋₁ + yᵢvᵢ + z·vᵢ₊₁ = ffᵢ,
 * i = 1…n − 1, where yᵢ = 2 + r(tᵢ)h², ffᵢ = f(tᵢ)h² and v₀ = vₙ = 0. The Thomas algorithm sweeps
 * forward, w₁ = y₁, wᵢ = yᵢ − uᵢ₋₁z, uᵢ = z/wᵢ, p₁ = ff₁/w₁, pᵢ = (ffᵢ − z·pᵢ₋₁)/wᵢ, then back,
 * vₙ₋₁ = pₙ₋₁, vᵢ = pᵢ − uᵢvᵢ₊₁.
 *
 * The result reuses the Cauchy shape: a row is (tᵢ, vᵢ) as (x, y). The vᵢ only come out of the
 * backward sweep, so a run that fails (a NaN, ±∞, or a wᵢ that is 0 to rounding)
 * has no rows.
 */
export function finiteDifferences(input: FiniteDifferencesInput): CauchyRunResult {
  const { r, f, a, b, n } = input;
  const h = (b - a) / n;
  const z = -1;
  const ts = Array.from({ length: n + 1 }, (_, i) => a + i * h);
  // tₙ is b itself: a + n·h can miss it by a rounding.
  ts[n] = b;

  const fail = (code: FiniteDifferenceErrorCode, i: number): CauchyRunResult => ({
    status: "error",
    result: null,
    n,
    h,
    rows: [],
    error: { code, i, x: ts[i] },
  });

  const y = new Array<number>(n);
  const ff = new Array<number>(n);
  for (let i = 1; i < n; i++) {
    try {
      y[i] = 2 + r(ts[i]) * h ** 2;
      ff[i] = f(ts[i]) * h ** 2;
    } catch (error) {
      if (!(error instanceof EvaluationError)) throw error;
      return fail(error.code, i);
    }
    const code = valueError(y[i]) ?? valueError(ff[i]);
    if (code) return fail(code, i);
  }

  const u = new Array<number>(n);
  const p = new Array<number>(n);
  for (let i = 1; i < n; i++) {
    const w = i === 1 ? y[1] : y[i] - u[i - 1] * z;
    // A wᵢ that is 0 in exact arithmetic often rounds to about 10⁻¹⁶ instead, giving wrong vᵢ.
    const scale = Math.max(2, Math.abs(y[i] - 2), i === 1 ? 0 : Math.abs(u[i - 1]));
    if (Math.abs(w) <= 16 * Number.EPSILON * scale) return fail("zero-pivot", i);
    u[i] = z / w;
    p[i] = i === 1 ? ff[1] / w : (ff[i] - z * p[i - 1]) / w;
    const code = valueError(p[i]);
    if (code) return fail(code, i);
  }

  const v = new Array<number>(n + 1);
  v[0] = 0;
  v[n] = 0;
  v[n - 1] = p[n - 1];
  for (let i = n - 2; i >= 1; i--) {
    v[i] = p[i] - u[i] * v[i + 1];
    const code = valueError(v[i]);
    if (code) return fail(code, i);
  }

  return {
    status: "completed",
    result: v[n],
    n,
    h,
    rows: v.map((value, i) => ({ i, x: ts[i], y: value })),
  };
}

function valueError(value: number): "undefined-value" | "overflow" | null {
  if (Number.isNaN(value)) return "undefined-value";
  return Number.isFinite(value) ? null : "overflow";
}
