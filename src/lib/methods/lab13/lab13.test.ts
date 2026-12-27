import { describe, expect, it } from "vitest";
import { compile } from "@/lib/expressions/compile";
import { finiteDifferences, type FiniteDifferencesInput } from "./finite-differences";

/** The example: −x″ + x = 2e⁻ᵗcos t + e⁻ᵗsin t on [0, π], n = 10, with x = e⁻ᵗsin t. */
const example: FiniteDifferencesInput = {
  r: compile("1", ["t"]),
  f: compile("2 e^(-t) cos(t) + e^(-t) sin(t)", ["t"]),
  a: 0,
  b: Math.PI,
  n: 10,
};
const exact = (t: number) => Math.exp(-t) * Math.sin(t);

/** The interior errors x(tᵢ) − vᵢ, i = 1…n − 1. */
const interiorErrors = (input: FiniteDifferencesInput) =>
  finiteDifferences(input)
    .rows.slice(1, -1)
    .map((row) => exact(row.x) - row.y);

/** Solves the same system with a full matrix and row pivoting, sharing no code with the sweep. */
function denseSolve({ r, f, a, b, n }: FiniteDifferencesInput): number[] {
  const h = (b - a) / n;
  const size = n - 1;
  const rows = Array.from({ length: size }, (_, k) => {
    const t = a + (k + 1) * h;
    const row = new Array<number>(size + 1).fill(0);
    row[k] = 2 + r(t) * h * h;
    if (k > 0) row[k - 1] = -1;
    if (k < size - 1) row[k + 1] = -1;
    row[size] = f(t) * h * h;
    return row;
  });
  for (let c = 0; c < size; c++) {
    let pivot = c;
    for (let k = c + 1; k < size; k++) {
      if (Math.abs(rows[k][c]) > Math.abs(rows[pivot][c])) pivot = k;
    }
    [rows[c], rows[pivot]] = [rows[pivot], rows[c]];
    for (let k = 0; k < size; k++) {
      if (k === c) continue;
      const factor = rows[k][c] / rows[c][c];
      for (let j = c; j <= size; j++) rows[k][j] -= factor * rows[c][j];
    }
  }
  return rows.map((row, k) => row[size] / row[k]);
}

const expectDenseSolution = (input: FiniteDifferencesInput) => {
  const result = finiteDifferences(input);
  expect(result.status).toBe("completed");
  denseSolve(input).forEach((value, k) => {
    expect(Math.abs(result.rows[k + 1].y - value), `v${k + 1}`).toBeLessThan(1e-12);
  });
};

describe("finite differences for −x″ + r(t)x = f(t)", () => {
  it("A1: gives the example's v₁, v₅ and the largest error 4.2145·10⁻³ at i = 4", () => {
    const result = finiteDifferences(example);
    expect(result.status).toBe("completed");
    expect(result.error).toBeUndefined();
    expect(result.iterations).toBeUndefined();
    expect(result.h).toBe(Math.PI / 10);
    expect(result.rows.map((row) => row.i)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(result.rows[1].y).toBeCloseTo(0.223765833, 9);
    expect(result.rows[5].y).toBeCloseTo(0.204004053, 9);
    const errors = interiorErrors(example).map(Math.abs);
    const largest = Math.max(...errors);
    expect(largest).toBeCloseTo(4.2145e-3, 7);
    expect(errors.indexOf(largest) + 1).toBe(4);
  });

  it("lies below e⁻ᵗsin t at every interior node, with an error that rises to i = 4, then falls", () => {
    const errors = interiorErrors(example);
    errors.forEach((error) => expect(error).toBeGreaterThan(0));
    for (let k = 1; k < errors.length; k++) {
      if (k <= 3) expect(errors[k]).toBeGreaterThan(errors[k - 1]);
      else expect(errors[k]).toBeLessThan(errors[k - 1]);
    }
  });

  it("is of order two in h", () => {
    const largest = (n: number) => Math.max(...interiorErrors({ ...example, n }).map(Math.abs));
    expect(largest(40) / largest(80)).toBeCloseTo(4, 1);
  });

  it.each([
    ["the example", example],
    ["an interval where a + n·h misses b", { ...example, a: 0.1, b: 1, n: 3 }],
    ["n = 2", { ...example, n: 2 }],
    ["n = 10 000", { ...example, n: 10000 }],
  ])("A2: keeps v₀ = vₙ = 0 and tₙ = b exactly for %s", (_, input) => {
    const { rows, result, n } = finiteDifferences(input);
    expect(rows).toHaveLength(n + 1);
    expect(rows[0]).toEqual({ i: 0, x: input.a, y: 0 });
    expect(rows[n]).toEqual({ i: n, x: input.b, y: 0 });
    expect(result).toBe(0);
  });

  it("has an A2 interval where a + n·h really misses b", () => {
    expect(0.1 + 3 * ((1 - 0.1) / 3)).not.toBe(1);
  });

  it("A3: solves the single equation of n = 2", () => {
    const { status, rows } = finiteDifferences({ ...example, n: 2 });
    expect(status).toBe("completed");
    expect(rows).toHaveLength(3);
    expect(rows[1].y).toBeCloseTo(0.114814471, 9);
  });

  it("A4: equals a direct dense solve, for a variable r and for the example", () => {
    expectDenseSolution({ ...example, r: (t) => t * t, n: 12 });
    expectDenseSolution(example);
    // With p₁ = ff₁/2 this r would miss by far more than 10⁻¹².
    expectDenseSolution({ ...example, r: (t) => 5 + Math.sin(t), a: -1, b: 2, n: 25 });
  });

  it("A5: never evaluates r and f at the ends", () => {
    const result = finiteDifferences({
      r: compile("1/t", ["t"]),
      f: compile("1", ["t"]),
      a: 0,
      b: 1,
      n: 10,
    });
    expect(result.status).toBe("completed");
    const seen: number[] = [];
    const spy = (t: number) => {
      seen.push(t);
      return 1;
    };
    finiteDifferences({ r: spy, f: spy, a: 0, b: 1, n: 4 });
    expect(seen).toEqual([0.25, 0.25, 0.5, 0.5, 0.75, 0.75]);
  });
});

describe("finite differences, failed runs", () => {
  const t = (source: string) => compile(source, ["t"]);
  const h = Math.PI / 10;

  it.each([
    ["E1", { ...example, f: t("sqrt(t - 2)") }, "undefined-value", 1, h],
    ["E2", { ...example, f: t("e^(1000 t)") }, "overflow", 3, 3 * h],
    ["E3", { r: t("-2"), f: t("1"), a: 0, b: 2, n: 2 }, "zero-pivot", 1, 1],
    ["E4", { r: t("-1"), f: t("1"), a: 0, b: 3, n: 3 }, "zero-pivot", 2, 2],
    ["r undefined", { ...example, r: t("ln(t - 1)") }, "undefined-value", 1, h],
  ] as const)("%s: stops with the node and no rows", (_, input, code, i, x) => {
    const result = finiteDifferences(input);
    expect(result.status).toBe("error");
    expect(result.result).toBeNull();
    expect(result.rows).toEqual([]);
    expect(result.error).toEqual({ code, i, x });
  });

  it.each([
    [{ r: t("-50"), f: t("t"), a: 0, b: 1, n: 5 }, 1],
    [{ r: t("-100"), f: t("t"), a: 0, b: 1, n: 10 }, 2],
  ])("stops at a pivot that is 0 only to rounding", (input, i) => {
    const result = finiteDifferences(input);
    expect(result.error).toMatchObject({ code: "zero-pivot", i });
    expect(result.rows).toEqual([]);
  });

  it.each([
    ["n = 10 000", { ...example, n: 10000 }],
    ["r = 10¹²", { ...example, r: t("1e12") }],
    ["r = −1", { ...example, r: t("-1") }],
  ])("does not take a pivot for zero with %s", (_, input) => {
    expect(finiteDifferences(input).status).toBe("completed");
  });

  it("measures a pivot against the terms that cancel in it, here over 100", () => {
    const hSquared = (0.6 / 3) ** 2;
    const r1 = (-2 + 9e-3) / hSquared;
    const y1 = 2 + r1 * hSquared;
    // y₂ = 1/y₁, so w₂ = y₂ − 1/y₁ is only the rounding of y₂.
    const r2 = (1 / y1 - 2) / hSquared;
    const w2 = 2 + r2 * hSquared - 1 / y1;
    expect(Math.abs(w2)).toBeGreaterThan(32 * Number.EPSILON);
    const result = finiteDifferences({
      r: (x) => (x < 0.3 ? r1 : r2),
      f: () => 1,
      a: 0,
      b: 0.6,
      n: 3,
    });
    expect(result.error).toMatchObject({ code: "zero-pivot", i: 2 });
  });

  it("still solves with a small pivot that is not rounding", () => {
    // y₁ = 10⁻⁵ and y₂ = 2 with h = 1: y₁v₁ − v₂ = 1, −v₁ + 2v₂ = 1.
    const result = finiteDifferences({
      r: (x) => (x < 1.5 ? -2 + 1e-5 : 0),
      f: () => 1,
      a: 0,
      b: 3,
      n: 3,
    });
    expect(result.status).toBe("completed");
    const v1 = 3 / (2e-5 - 1);
    expect(result.rows[1].y).toBeCloseTo(v1, 9);
    expect(result.rows[2].y).toBeCloseTo((1 + v1) / 2, 9);
  });

  it("checks the values of a plain function too: NaN, ±∞, and a product with h² that overflows", () => {
    const base = { ...example, r: () => 1, f: () => 1 };
    expect(finiteDifferences({ ...base, f: () => Number.NaN }).error?.code).toBe("undefined-value");
    expect(finiteDifferences({ ...base, r: () => -Infinity }).error?.code).toBe("overflow");
    expect(finiteDifferences({ ...base, b: 1000, f: () => 1e306 }).error).toMatchObject({
      code: "overflow",
      i: 1,
    });
  });

  it("names the node where the forward or the backward sweep overflows", () => {
    // y₁ = 1/2, so p₁ = 1.5·10³⁰⁸/(1/2) is past the largest double.
    const forward = { r: () => -1.5, f: () => 1.5e308, a: 0, b: 2, n: 2 };
    expect(finiteDifferences(forward).error).toMatchObject({ code: "overflow", i: 1 });
    // w₁ = 1/2 and w₂ = 1/2: p₁ stays finite, and v₁ = p₁ + 2v₂ overflows on the way back.
    const backward = {
      r: (x: number) => (x < 1.5 ? -1.5 : 0.5),
      f: (x: number) => (x < 1.5 ? 0 : 0.8e308),
      a: 0,
      b: 3,
      n: 3,
    };
    expect(finiteDifferences(backward).error).toMatchObject({ code: "overflow", i: 1 });
  });

  it("does not hide an error that is not about a value", () => {
    const broken = () => {
      throw new TypeError("bug");
    };
    expect(() => finiteDifferences({ ...example, r: broken })).toThrow(TypeError);
  });
});
