import { describe, expect, it } from "vitest";
import { compile } from "@/lib/expressions/compile";
import { greenFunction, greenH, greenK, type GreenFunctionInput } from "./green-function";
import {
  secondOrderSuccessiveApproximations,
  type SecondOrderCauchyInput,
} from "./successive-approximations";

const xy = ["x", "y"];
const tx = ["t", "x"];

/** 12a's example: y″ = (2/3)eˣ + (1/3)y, y(0) = y′(0) = 1 on [0, 1], n = 10, with y = eˣ. */
const cauchy: SecondOrderCauchyInput = {
  f: compile("(2/3) e^x + (1/3) y", xy),
  a: 0,
  b: 1,
  y0: 1,
  dy0: 1,
  eps: 1e-14,
  n: 10,
  maxIter: 1000,
};

/** 12b's example: x⁗ = 23/(t + 1)⁵ + x⁵, x(0) = 1, x(1) = 1/2, x′(0) = −1, x′(1) = −1/4, n = 10. */
const green: GreenFunctionInput = {
  f: compile("23/(t + 1)^5 + x^5", tx),
  a: 0,
  b: 1,
  c: 1,
  d: 0.5,
  w: -1,
  r: -0.25,
  eps: 1e-14,
  n: 10,
  maxIter: 1000,
};

const inverse = (t: number) => 1 / (t + 1);

const lastM = (r: { iterations?: { m: number }[] }) => r.iterations?.at(-1)?.m;

/** The largest |x(tᵢ) − xᵢ| and the node it falls at. */
const largestError = (
  r: ReturnType<typeof greenFunction>,
  exact: (t: number) => number,
): { value: number; i: number } => {
  const errors = r.rows.map((row) => Math.abs(exact(row.x) - row.y));
  const value = Math.max(...errors);
  return { value, i: errors.indexOf(value) };
};

/** 12a's formula for y[m, i], written out term by term, with no prefix sums. */
function labCauchyIteration(input: SecondOrderCauchyInput, previous: readonly number[]): number[] {
  const { f, a, b, y0, dy0, n } = input;
  const h = (b - a) / n;
  const x = (i: number) => a + i * h;
  const next = [y0];
  for (let i = 1; i <= n; i++) {
    let sum = 0;
    for (let j = 1; j <= i; j++) {
      sum +=
        (x(i) - x(j - 1)) * f(x(j - 1), previous[j - 1]) + (x(i) - x(j)) * f(x(j), previous[j]);
    }
    next.push(y0 + (x(i) - x(0)) * dy0 + (h / 2) * sum);
  }
  return next;
}

/** 12b's gᵢ as the lab writes it. */
function labG({ a, b, c, d, w, r }: GreenFunctionInput, t: number): number {
  const length = b - a;
  return (
    (((b - t) ** 2 * (2 * (t - a) + length)) / length ** 3) * c +
    (((t - a) ** 2 * (2 * (b - t) + length)) / length ** 3) * d +
    (((b - t) ** 2 * (t - a)) / length ** 2) * w -
    (((t - a) ** 2 * (b - t)) / length ** 2) * r
  );
}

/** 12b's formula for x[m, i], with H and K at every pair of nodes: the lab's O(n²) sums. */
function labGreenIteration(input: GreenFunctionInput, previous: readonly number[]): number[] {
  const { f, a, b, c, d, n } = input;
  const t = (i: number) => a + (i * (b - a)) / n;
  const weight = (b - a) / (2 * n);
  const next = [c];
  for (let i = 1; i < n; i++) {
    let left = 0;
    for (let j = 1; j <= i; j++) {
      left +=
        greenH(a, b, t(i), t(j - 1)) * f(t(j - 1), previous[j - 1]) +
        greenH(a, b, t(i), t(j)) * f(t(j), previous[j]);
    }
    let right = 0;
    for (let j = i + 1; j <= n; j++) {
      right +=
        greenK(a, b, t(i), t(j - 1)) * f(t(j - 1), previous[j - 1]) +
        greenK(a, b, t(i), t(j)) * f(t(j), previous[j]);
    }
    next.push(labG(input, t(i)) + weight * left + weight * right);
  }
  next.push(d);
  return next;
}

/** A small deterministic generator, so the "random" F is the same on every run. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
}

describe("successive approximations for the second-order Cauchy problem (12a)", () => {
  it("stops at m = 7 with y₁₀ ≈ 2.7159100 and the error ≈ 2.37·10⁻³ at x = 1", () => {
    const r = secondOrderSuccessiveApproximations(cauchy);
    expect(r.status).toBe("converged");
    expect(lastM(r)).toBe(7);
    expect(r.iterations?.map((it) => it.m)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(r.h).toBeCloseTo(0.1, 15);
    expect(r.rows).toHaveLength(11);
    expect(r.rows[10].x).toBe(1);
    expect(r.result).toBe(r.rows[10].y);
    expect(r.rows[10].y).toBeCloseTo(2.71591, 7);
    expect(Math.abs(Math.E - r.rows[10].y)).toBeCloseTo(2.3718e-3, 7);
    expect(largestError(r, Math.exp).i).toBe(10);
  });

  it("lies below eˣ at every node after x₀, with an error that grows along the interval", () => {
    const r = secondOrderSuccessiveApproximations(cauchy);
    const errors = r.rows.map((row) => Math.exp(row.x) - row.y);
    expect(errors.slice(1).every((error) => error > 0)).toBe(true);
    for (let i = 2; i <= 10; i++) expect(errors[i], `i = ${i}`).toBeGreaterThan(errors[i - 1]);
    expect(errors[1]).toBeCloseTo(1.71e-4, 6);
  });

  it("starts from y₀ + (xᵢ − x₀)y₀′ and follows the lab's formula at every iteration", () => {
    let expected = Array.from({ length: 11 }, (_, i) => 1 + i / 10);
    for (let m = 1; m <= 4; m++) {
      expected = labCauchyIteration(cauchy, expected);
      const r = secondOrderSuccessiveApproximations({ ...cauchy, maxIter: m });
      r.rows.forEach((row, i) => expect(row.y, `m = ${m}, i = ${i}`).toBeCloseTo(expected[i], 14));
    }
  });

  it("matches the lab's literal sum on a random f, from a > 0", () => {
    const random = seeded(7);
    const table = Array.from({ length: 41 }, () => 20 * random() - 10);
    const input: SecondOrderCauchyInput = {
      ...cauchy,
      // f depends on the node only, so it is the same F[j] for both computations.
      f: (x) => table[Math.round((x - 2) / 0.075)],
      a: 2,
      b: 5,
      y0: -1.5,
      dy0: 0.75,
      n: 40,
      maxIter: 1,
    };
    const start = Array.from({ length: 41 }, (_, i) => -1.5 + i * 0.075 * 0.75);
    const expected = labCauchyIteration(input, start);
    const r = secondOrderSuccessiveApproximations(input);
    r.rows.forEach((row, i) =>
      expect(Math.abs(row.y - expected[i]), `i = ${i}`).toBeLessThan(1e-13),
    );
  });

  it("measures the stop rule over i = 1…n and stops at the first diff < ε", () => {
    const diffs = secondOrderSuccessiveApproximations(cauchy).iterations ?? [];
    expect(diffs.slice(0, -1).every((it) => it.diff >= 1e-14)).toBe(true);
    expect(diffs.at(-1)?.diff).toBeLessThan(1e-14);
    const first = secondOrderSuccessiveApproximations({ ...cauchy, maxIter: 1 });
    const firstDiff = Math.max(...first.rows.slice(1).map((row) => Math.abs(row.y - (1 + row.x))));
    expect(diffs[0].diff).toBeCloseTo(firstDiff, 15);
  });

  it("evaluates f once per node and iteration", () => {
    let calls = 0;
    const f = (x: number, y: number) => {
      calls++;
      return (2 / 3) * Math.exp(x) + y / 3;
    };
    secondOrderSuccessiveApproximations({ ...cauchy, f, maxIter: 3 });
    expect(calls).toBe(3 * 11);
  });

  it("converges with one step, n = 1, at m = 2 with y₁ = 2.5", () => {
    const r = secondOrderSuccessiveApproximations({ ...cauchy, n: 1 });
    expect(r.status).toBe("converged");
    expect(lastM(r)).toBe(2);
    expect(r.rows.map((row) => row.x)).toEqual([0, 1]);
    expect(r.rows[1].y).toBe(2.5);
  });

  it("stops at the cap: N_max = 5 gives m = 5 and the rows of y[5, i]", () => {
    const r = secondOrderSuccessiveApproximations({ ...cauchy, maxIter: 5 });
    expect(r.status).toBe("max-iterations");
    expect(lastM(r)).toBe(5);
    expect(r.error).toBeUndefined();
    expect(r.rows).toHaveLength(11);
    let expected = Array.from({ length: 11 }, (_, i) => 1 + i / 10);
    for (let m = 1; m <= 5; m++) expected = labCauchyIteration(cauchy, expected);
    r.rows.forEach((row, i) => expect(row.y).toBeCloseTo(expected[i], 14));
  });

  it("stops with undefined-value at m = 1, node 1, for f = √(y − 2), keeping y[0, i]", () => {
    const r = secondOrderSuccessiveApproximations({ ...cauchy, f: compile("sqrt(y - 2)", xy) });
    expect(r.status).toBe("error");
    expect(r.result).toBeNull();
    expect(r.error).toEqual({ code: "undefined-value", m: 1, i: 1, x: 0.1, y: 1.1 });
    expect(r.iterations).toEqual([]);
    r.rows.forEach((row) => expect(row.y).toBeCloseTo(1 + row.x, 14));
  });

  it("diverges for f = y² on [0, 10], n = 10 (m = 11, node 9), keeping that iteration", () => {
    const r = secondOrderSuccessiveApproximations({ ...cauchy, f: compile("y^2", xy), b: 10 });
    expect(r.status).toBe("error");
    expect(r.error).toMatchObject({ code: "diverged", m: 11, i: 9, x: 9 });
    expect(lastM(r)).toBe(11);
    expect(Math.abs(r.error?.y ?? 0)).toBeGreaterThan(1e100);
    expect(r.error?.y).toBe(r.rows[9].y);
    expect(r.rows).toHaveLength(11);
  });

  it("stops with overflow when f overflows, and when a sum does", () => {
    const fromF = secondOrderSuccessiveApproximations({ ...cauchy, f: () => Infinity });
    expect(fromF.error).toMatchObject({ code: "overflow", m: 1, i: 1 });
    const fromSum = secondOrderSuccessiveApproximations({ ...cauchy, f: () => 1e300, b: 1e6 });
    expect(fromSum.error).toMatchObject({ code: "overflow", m: 1, i: 1, y: 1e5 + 1 });
    expect(fromSum.iterations).toEqual([]);
  });

  it("stops with undefined-value when a plain f returns NaN at a later node", () => {
    const r = secondOrderSuccessiveApproximations({
      ...cauchy,
      f: (x) => (x > 0.45 ? Number.NaN : 0),
    });
    expect(r.error).toMatchObject({ code: "undefined-value", m: 1, i: 5, y: 1.5 });
  });

  it("stops with undefined-value when both partial sums overflow, though each f value is finite", () => {
    // (x₁ − a)·(F₀ + F₁) and the moment sum (x₁ − a)F₁ both reach +∞, so their difference is NaN.
    const r = secondOrderSuccessiveApproximations({ ...cauchy, f: () => 1e308, b: 1e6 });
    expect(r.error).toMatchObject({ code: "undefined-value", m: 1, i: 1, y: 1e5 + 1 });
    expect(r.iterations).toEqual([]);
  });

  it("lets an error that is not an evaluation error through", () => {
    const f = () => {
      throw new Error("boom");
    };
    expect(() => secondOrderSuccessiveApproximations({ ...cauchy, f })).toThrow("boom");
  });
});

describe("the Green's function of x⁗ (12b)", () => {
  it("is the lab's H and K, with the (b − a)³/6 factor: 1/6 on [0, 1]", () => {
    expect(greenH(0, 1, 0.5, 0.25)).toBeCloseTo((0.0625 * 0.25 * (0.25 + 2 * 0.75 * 0.5)) / 6, 15);
    expect(greenK(0, 1, 0.25, 0.5)).toBeCloseTo((0.0625 * 0.25 * (0.25 + 2 * 0.75 * 0.5)) / 6, 15);
    expect(greenH(2, 4, 3, 2.5)).toBeCloseTo(8 * greenH(0, 1, 0.5, 0.25), 15);
  });

  it("agrees on the diagonal and is symmetric, H(t, s) = K(s, t)", () => {
    for (const [t, s] of [
      [0.3, 0.3],
      [0.7, 0.2],
      [0.9, 0.55],
    ]) {
      expect(greenH(0, 2, 2 * t, 2 * t)).toBeCloseTo(greenK(0, 2, 2 * t, 2 * t), 15);
      expect(greenH(0, 2, 2 * t, 2 * s)).toBeCloseTo(greenK(0, 2, 2 * s, 2 * t), 15);
    }
  });
});

describe("the Green's function method for the fourth-order boundary-value problem (12b)", () => {
  it("stops at m = 6 with x₅ ≈ 0.6666595 and the largest error ≈ 8.68·10⁻⁶", () => {
    const r = greenFunction(green);
    expect(r.status).toBe("converged");
    expect(lastM(r)).toBe(6);
    expect(r.h).toBeCloseTo(0.1, 15);
    expect(r.rows).toHaveLength(11);
    expect(r.rows[5].y).toBeCloseTo(0.6666595, 7);
    const error = largestError(r, inverse);
    expect(error.value).toBeCloseTo(8.68e-6, 8);
    expect(error.i).toBe(3);
  });

  it("lies below 1/(t + 1) at every interior node, with the error largest at t = 0.3", () => {
    const errors = greenFunction(green).rows.map((row) => inverse(row.x) - row.y);
    expect(errors.slice(1, -1).every((error) => error > 0)).toBe(true);
    // It rises up to t = 0.3, then falls off toward t = 1.
    for (let i = 1; i <= 3; i++) expect(errors[i], `i = ${i}`).toBeGreaterThan(errors[i - 1]);
    for (let i = 4; i <= 10; i++) expect(errors[i], `i = ${i}`).toBeLessThan(errors[i - 1]);
  });

  it("keeps the ends exactly: x[m, 0] = c and x[m, n] = d", () => {
    for (const input of [green, { ...green, maxIter: 2 }, { ...green, b: 0.7, d: 3, n: 7 }]) {
      const r = greenFunction(input);
      expect(r.rows[0]).toEqual({ i: 0, x: input.a, y: input.c });
      expect(r.rows[input.n]).toEqual({ i: input.n, x: input.b, y: input.d });
    }
  });

  it("starts from gᵢ and follows the lab's literal formula at every iteration", () => {
    const ts = Array.from({ length: 11 }, (_, i) => i / 10);
    let expected = ts.map((t) => labG(green, t));
    const start = greenFunction({ ...green, f: () => 0, maxIter: 1 });
    start.rows.forEach((row, i) => expect(row.y).toBeCloseTo(expected[i], 15));
    for (let m = 1; m <= 4; m++) {
      expected = labGreenIteration(green, expected);
      const r = greenFunction({ ...green, maxIter: m });
      r.rows.forEach((row, i) => expect(row.y, `m = ${m}, i = ${i}`).toBeCloseTo(expected[i], 14));
    }
  });

  it("matches the lab's literal O(n²) sums to 1e-13 on a random F, on another interval", () => {
    const random = seeded(12);
    const n = 37;
    const table = Array.from({ length: n + 1 }, () => 20 * random() - 10);
    const input: GreenFunctionInput = {
      f: (t) => table[Math.round(((t + 1) * n) / 3)],
      a: -1,
      b: 2,
      c: 0.4,
      d: -1.2,
      w: 2,
      r: 0.5,
      eps: 1e-14,
      n,
      maxIter: 1,
    };
    const ts = Array.from({ length: n + 1 }, (_, i) => -1 + (i * 3) / n);
    const expected = labGreenIteration(
      input,
      ts.map((t) => labG(input, t)),
    );
    const r = greenFunction(input);
    r.rows.forEach((row, i) =>
      expect(Math.abs(row.y - expected[i]), `i = ${i}`).toBeLessThan(1e-13),
    );
  });

  it("holds on another interval thanks to the (b − a)³ factor: [0, 0.5] errs by ≤ 3·10⁻⁷", () => {
    const r = greenFunction({ ...green, b: 0.5, d: 1 / 1.5, r: -1 / 2.25 });
    expect(r.status).toBe("converged");
    expect(r.rows[10].x).toBe(0.5);
    expect(largestError(r, inverse).value).toBeLessThanOrEqual(3e-7);
  });

  it("evaluates f once per node and iteration", () => {
    let calls = 0;
    const f = (t: number, x: number) => {
      calls++;
      return 23 / (t + 1) ** 5 + x ** 5;
    };
    greenFunction({ ...green, f, maxIter: 3 });
    expect(calls).toBe(3 * 11);
  });

  it("measures the stop rule over the interior nodes and stops at the first diff < ε", () => {
    const diffs = greenFunction(green).iterations ?? [];
    expect(diffs.slice(0, -1).every((it) => it.diff >= 1e-14)).toBe(true);
    expect(diffs.at(-1)?.diff).toBeLessThan(1e-14);
  });

  it("converges with the smallest grid, n = 2, at m = 6 with x₁ ≈ 0.6644749", () => {
    const r = greenFunction({ ...green, n: 2 });
    expect(r.status).toBe("converged");
    expect(lastM(r)).toBe(6);
    expect(r.rows.map((row) => row.x)).toEqual([0, 0.5, 1]);
    expect(r.rows[1].y).toBeCloseTo(0.6644749, 7);
  });

  it("stops at the cap with the last iteration", () => {
    const r = greenFunction({ ...green, maxIter: 3 });
    expect(r.status).toBe("max-iterations");
    expect(lastM(r)).toBe(3);
    expect(r.error).toBeUndefined();
  });

  it("stops with undefined-value at m = 1, node 0, for f = √(x − 2), keeping x[0, i]", () => {
    const r = greenFunction({ ...green, f: compile("sqrt(x - 2)", tx) });
    expect(r.status).toBe("error");
    expect(r.error).toEqual({ code: "undefined-value", m: 1, i: 0, x: 0, y: 1 });
    expect(r.iterations).toEqual([]);
    r.rows.forEach((row) => expect(row.y).toBeCloseTo(labG(green, row.x), 14));
  });

  it("diverges for f = 1000x, c = w = r = 0, d = 1 (m = 333, node 3), keeping that iteration", () => {
    const r = greenFunction({ ...green, f: compile("1000 x", tx), c: 0, d: 1, w: 0, r: 0 });
    expect(r.status).toBe("error");
    expect(r.result).toBeNull();
    expect(r.error).toMatchObject({ code: "diverged", m: 333, i: 3 });
    expect(r.error?.x).toBeCloseTo(0.3, 15);
    expect(lastM(r)).toBe(333);
    expect(Math.abs(r.error?.y ?? 0)).toBeGreaterThan(1e100);
    expect(r.error?.y).toBe(r.rows[3].y);
  });

  it("stops with overflow when f overflows, and when a sum does", () => {
    expect(greenFunction({ ...green, f: () => -Infinity }).error).toMatchObject({
      code: "overflow",
      m: 1,
      i: 0,
    });
    const fromSum = greenFunction({ ...green, f: () => 1e300, b: 1e6 });
    expect(fromSum.error).toMatchObject({ code: "overflow", m: 1, i: 1 });
  });

  it("stops with undefined-value when the split sums overflow, though each f value is finite", () => {
    // The suffix sums of u²F and u³F both reach +∞, and their combination is ∞ − ∞.
    const r = greenFunction({ ...green, f: () => 1e308 });
    expect(r.error).toMatchObject({ code: "undefined-value", m: 1 });
    expect(r.iterations).toEqual([]);
  });

  it("stops with undefined-value when a plain f returns NaN at a later node", () => {
    const r = greenFunction({ ...green, f: (t) => (t > 0.45 ? Number.NaN : 0) });
    expect(r.error).toMatchObject({ code: "undefined-value", m: 1, i: 5 });
    expect(r.rows[5].y).toBeCloseTo(labG(green, 0.5), 14);
  });

  it("lets an error that is not an evaluation error through", () => {
    const f = () => {
      throw new Error("boom");
    };
    expect(() => greenFunction({ ...green, f })).toThrow("boom");
  });
});
