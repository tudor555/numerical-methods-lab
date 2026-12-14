import { describe, expect, it } from "vitest";
import { compile } from "@/lib/expressions/compile";
import {
  boundaryValueSuccessiveApproximations as solve,
  type BoundaryValueInput,
} from "./successive-approximations";

const tx = ["t", "x"];

/** Ex. 1: x″ = (2/3)eᵗ + (1/3)x, x(0) = 1, x(1) = e, n = 10, ε = 10⁻¹⁴, with x = eᵗ. */
const ex1: BoundaryValueInput = {
  f: compile("(2/3) e^t + (1/3) x", tx),
  a: 0,
  b: 1,
  alpha: 1,
  beta: Math.E,
  eps: 1e-14,
  n: 10,
  maxIter: 1000,
};

/** Ex. 2: x″ = −(1/2)cos t − (1/2)x, x(0) = 1, x(π/4) = √2/2, n = 10, with x = cos t. */
const ex2: BoundaryValueInput = {
  f: compile("-(1/2) cos(t) - (1/2) x", tx),
  a: 0,
  b: Math.PI / 4,
  alpha: 1,
  beta: Math.SQRT2 / 2,
  eps: 1e-14,
  n: 10,
  maxIter: 1000,
};

const lastM = (r: ReturnType<typeof solve>) => r.iterations?.at(-1)?.m;

/** The largest |x(tᵢ) − xᵢ| and the node it falls at. */
const largestError = (r: ReturnType<typeof solve>, exact: (t: number) => number) => {
  const errors = r.rows.map((row) => Math.abs(exact(row.x) - row.y));
  const value = Math.max(...errors);
  return { value, i: errors.indexOf(value) };
};

/** The lab's formula for x[m + 1, i], written out term by term, with no prefix sums. */
function labIteration(input: BoundaryValueInput, previous: readonly number[]): number[] {
  const { f, a, b, alpha, beta, n } = input;
  const t = (i: number) => a + (i * (b - a)) / n;
  const line = (ti: number) => ((ti - a) / (b - a)) * beta + ((b - ti) / (b - a)) * alpha;
  const weight = (b - a) / (2 * n);
  const next = [alpha];
  for (let i = 1; i < n; i++) {
    let left = 0;
    for (let j = 1; j <= i; j++) {
      left +=
        (((t(j - 1) - a) * (b - t(i))) / (b - a)) * f(t(j - 1), previous[j - 1]) +
        (((t(j) - a) * (b - t(i))) / (b - a)) * f(t(j), previous[j]);
    }
    let right = 0;
    for (let j = i + 1; j <= n; j++) {
      right +=
        (((t(i) - a) * (b - t(j - 1))) / (b - a)) * f(t(j - 1), previous[j - 1]) +
        (((t(i) - a) * (b - t(j))) / (b - a)) * f(t(j), previous[j]);
    }
    next.push(line(t(i)) - weight * left - weight * right);
  }
  next.push(beta);
  return next;
}

describe("successive approximations for the boundary-value problem, ex. 1", () => {
  it("stops at m = 11 with x₅ = 1.648890587 and the largest error 1.6932·10⁻⁴ at i = 5", () => {
    const r = solve(ex1);
    expect(r.status).toBe("converged");
    expect(lastM(r)).toBe(11);
    expect(r.iterations?.map((it) => it.m)).toEqual(Array.from({ length: 11 }, (_, k) => k + 1));
    expect(r.rows).toHaveLength(11);
    expect(r.h).toBeCloseTo(0.1, 15);
    expect(r.rows[5].y).toBeCloseTo(1.648890587, 9);
    const error = largestError(r, Math.exp);
    expect(error.i).toBe(5);
    expect(error.value).toBeCloseTo(1.6932e-4, 8);
  });

  it("keeps the boundary values exactly: x[m, 0] = α and x[m, n] = β", () => {
    for (const input of [ex1, ex2, { ...ex1, maxIter: 3 }]) {
      const r = solve(input);
      expect(r.rows[0]).toEqual({ i: 0, x: input.a, y: input.alpha });
      expect(r.rows[input.n]).toEqual({ i: input.n, x: input.b, y: input.beta });
      expect(r.result).toBe(input.beta);
    }
  });

  it("starts from the straight line L(tᵢ) and follows the lab's formula at every iteration", () => {
    const line = Array.from({ length: 11 }, (_, i) => 1 + (Math.E - 1) * (i / 10));
    let expected = line;
    for (let m = 1; m <= 4; m++) {
      expected = labIteration(ex1, expected);
      const r = solve({ ...ex1, maxIter: m });
      r.rows.forEach((row, i) => expect(row.y, `m = ${m}, i = ${i}`).toBeCloseTo(expected[i], 14));
    }
  });

  it("measures the stop rule over the interior nodes and stops at the first diff < ε", () => {
    const r = solve(ex1);
    const diffs = r.iterations ?? [];
    expect(diffs.slice(0, -1).every((it) => it.diff >= 1e-14)).toBe(true);
    expect(diffs.at(-1)?.diff).toBeLessThan(1e-14);
    const first = solve({ ...ex1, maxIter: 1 });
    const line = (t: number) => 1 + (Math.E - 1) * t;
    const firstDiff = Math.max(
      ...first.rows.slice(1, -1).map((row) => Math.abs(row.y - line(row.x))),
    );
    expect(diffs[0].diff).toBeCloseTo(firstDiff, 15);
  });

  it("evaluates f once per node and iteration", () => {
    let calls = 0;
    const f = (t: number, x: number) => {
      calls++;
      return (2 / 3) * Math.exp(t) + x / 3;
    };
    const r = solve({ ...ex1, f, maxIter: 3 });
    expect(r.status).toBe("max-iterations");
    expect(calls).toBe(3 * 11);
  });

  it("stops at the cap: N_max = 5 gives m = 5 and x[5, 5] = 1.648890577", () => {
    const r = solve({ ...ex1, maxIter: 5 });
    expect(r.status).toBe("max-iterations");
    expect(lastM(r)).toBe(5);
    expect(r.rows[5].y).toBeCloseTo(1.648890577, 9);
    expect(r.rows).toHaveLength(11);
    expect(r.error).toBeUndefined();
  });

  it("converges with the smallest grid, n = 2, at m = 11 with x₁ = 1.6528776", () => {
    const r = solve({ ...ex1, n: 2 });
    expect(r.status).toBe("converged");
    expect(lastM(r)).toBe(11);
    expect(r.rows.map((row) => row.x)).toEqual([0, 0.5, 1]);
    expect(r.rows[1].y).toBeCloseTo(1.6528776, 7);
  });
});

describe("successive approximations for the boundary-value problem, ex. 2", () => {
  it("stops at m = 10 with x₅ = 0.9239169 and the largest error 3.7369·10⁻⁵ at i = 5", () => {
    const r = solve(ex2);
    expect(r.status).toBe("converged");
    expect(lastM(r)).toBe(10);
    expect(r.h).toBeCloseTo(Math.PI / 40, 15);
    expect(r.rows[5].y).toBeCloseTo(0.9239169, 7);
    const error = largestError(r, Math.cos);
    expect(error.i).toBe(5);
    expect(error.value).toBeCloseTo(3.7369e-5, 9);
  });

  it("lies slightly above the exact solution at every interior node", () => {
    for (const [input, exact] of [
      [ex1, Math.exp],
      [ex2, Math.cos],
    ] as const) {
      const interior = solve(input).rows.slice(1, -1);
      expect(interior.every((row) => row.y > exact(row.x))).toBe(true);
    }
  });
});

describe("successive approximations for the boundary-value problem, errors", () => {
  it("diverges for f = 20x on [0, 1], α = 0, β = 1 (m = 324, node 3), keeping that iteration", () => {
    const r = solve({ ...ex1, f: compile("20 x", tx), alpha: 0, beta: 1 });
    expect(r.status).toBe("error");
    expect(r.result).toBeNull();
    expect(r.error).toMatchObject({ code: "diverged", m: 324, i: 3 });
    expect(r.error?.x).toBeCloseTo(0.3, 15);
    const { m, i, y } = r.error ?? {};
    expect(lastM(r)).toBe(m);
    expect(i).toBeGreaterThanOrEqual(1);
    expect(i).toBeLessThan(10);
    expect(Math.abs(y ?? 0)).toBeGreaterThan(1e100);
    expect(y).toBe(r.rows[i ?? 0].y);
    expect(r.rows.slice(0, i).every((row) => Math.abs(row.y) <= 1e100)).toBe(true);
    expect(r.rows).toHaveLength(11);
  });

  it("stops with undefined-value at m = 1, node 0, for f = √(x − 2), keeping x[0, i]", () => {
    const r = solve({ ...ex1, f: compile("sqrt(x - 2)", tx) });
    expect(r.status).toBe("error");
    expect(r.error).toEqual({ code: "undefined-value", m: 1, i: 0, x: 0, y: 1 });
    expect(r.iterations).toEqual([]);
    r.rows.forEach((row) => expect(row.y).toBeCloseTo(1 + (Math.E - 1) * row.x, 14));
  });

  it("names the node whose f fails in a later iteration and keeps the previous iteration", () => {
    // f = −8√(1.2 − x) with α = β = 1: f is the constant −8√0.2 on the line x[0, i] = 1, so
    // x[1, i] = 1 + 4√0.2·tᵢ(1 − tᵢ) exactly, which passes 1.2 from t₂ = 0.2 on.
    const r = solve({ ...ex1, f: compile("-8 sqrt(1.2 - x)", tx), beta: 1 });
    expect(r.error).toMatchObject({ code: "undefined-value", m: 2, i: 2 });
    expect(r.error?.x).toBeCloseTo(0.2, 15);
    expect(r.rows[1].y).toBeLessThan(1.2);
    expect(r.rows[2].y).toBeCloseTo(1 + 4 * Math.sqrt(0.2) * 0.16, 14);
    expect(r.error?.y).toBe(r.rows[2].y);
    expect(r.iterations?.map((it) => it.m)).toEqual([1]);
  });

  it("stops with overflow when f overflows, keeping the previous iteration", () => {
    const r = solve({ ...ex1, f: compile("exp(1000 * x)", tx) });
    expect(r.status).toBe("error");
    expect(r.error).toMatchObject({ code: "overflow", m: 1, i: 0, y: 1 });
  });

  it("stops with undefined-value when a plain f returns NaN, keeping the previous iteration", () => {
    // The page's compiled f throws on NaN itself; this guards a raw function.
    const r = solve({ ...ex1, f: (t) => (t > 0.45 ? Number.NaN : 0) });
    expect(r.error).toMatchObject({ code: "undefined-value", m: 1, i: 5 });
    expect(r.rows[5].y).toBeCloseTo(1 + (Math.E - 1) * 0.5, 14);
  });

  it("stops with overflow when a raw f returns ±∞", () => {
    const r = solve({ ...ex1, f: () => -Infinity });
    expect(r.error).toMatchObject({ code: "overflow", m: 1, i: 0 });
  });

  it("stops with overflow when a sum overflows though each f value is finite", () => {
    const r = solve({ ...ex1, f: () => 1e308, maxIter: 1 });
    expect(r.error).toMatchObject({ code: "overflow", m: 1, i: 1 });
    expect(r.iterations).toEqual([]);
  });

  it("stops with undefined-value when the two sums overflow with opposite signs", () => {
    // Every f value is finite, but on a long interval the left sum reaches +∞ and the right one −∞.
    const r = solve({
      f: (t) => (t < 1.5e5 ? 1e304 : -1e304),
      a: 0,
      b: 1e6,
      alpha: 0,
      beta: 0,
      eps: 1e-14,
      n: 10,
      maxIter: 5,
    });
    expect(r.error).toMatchObject({ code: "undefined-value", m: 1, i: 1, x: 1e5, y: 0 });
    expect(r.rows.map((row) => row.y)).toEqual(new Array(11).fill(0));
    expect(r.iterations).toEqual([]);
  });

  it("lets an error that is not an evaluation error through", () => {
    const f = () => {
      throw new Error("boom");
    };
    expect(() => solve({ ...ex1, f })).toThrow("boom");
  });
});
