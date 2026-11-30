import { describe, expect, it } from "vitest";
import { compile } from "@/lib/expressions/compile";
import { solveCauchy, type CauchyStep } from "../cauchy";
import { heun, runge, rungeKutta2, rungeSimpson } from "./runge-kutta";

const xy = ["x", "y"];

/** The numerical examples: y′ = y + x, y(0) = 1 on [0, 1], with y = 2eˣ − x − 1. */
const example = { f: compile("y + x", xy), x0: 0, y0: 1, T: 1 };
const exact = (x: number) => 2 * Math.exp(x) - x - 1;

const orderTwo = [
  ["8a", heun],
  ["8b", rungeKutta2],
] as const;
const orderThree = [
  ["8c", rungeSimpson],
  ["8d", runge],
] as const;

describe("8a Heun and 8b Runge–Kutta of order 2", () => {
  it.each(orderTwo)(
    "%s on the example gives y₁ = 1.11, y₁₀ = 3.4281617, error 8.4019637·10⁻³",
    (_, step) => {
      const r = solveCauchy({ ...example, n: 10 }, step);
      expect(r.status).toBe("completed");
      expect(r.rows).toHaveLength(11);
      expect(r.rows[1].y).toBeCloseTo(1.11, 12);
      expect(r.result).toBeCloseTo(3.4281617, 7);
      expect(exact(1) - (r.result ?? Number.NaN)).toBeCloseTo(8.4019637e-3, 10);
    },
  );

  it.each(orderTwo)("%s takes one step for n = 1: y₁ = 3", (_, step) => {
    expect(solveCauchy({ ...example, n: 1 }, step).result).toBeCloseTo(3, 12);
  });

  it("agree at every node on y′ = y + x, where each step multiplies y + x + 1 by 1 + h + h²/2", () => {
    const a = solveCauchy({ ...example, n: 10 }, heun).rows;
    const b = solveCauchy({ ...example, n: 10 }, rungeKutta2).rows;
    a.forEach((row, i) => {
      expect(b[i].y).toBeCloseTo(row.y, 12);
      expect(row.y + row.x + 1).toBeCloseTo(2 * 1.105 ** i, 12);
    });
  });

  it("8a diverges at i = 5 for f = y² on [0, 10] (y₅ ≈ 1.2·10¹¹⁶), keeping rows 0–5", () => {
    const r = solveCauchy({ f: compile("y^2", xy), x0: 0, y0: 1, T: 10, n: 10 }, heun);
    expect(r.status).toBe("error");
    expect(r.error?.code).toBe("diverged");
    expect(r.error?.i).toBe(5);
    expect(r.error?.x).toBe(5);
    expect((r.error?.y ?? 0) / 1e116).toBeCloseTo(1.195, 3);
    expect(r.rows).toHaveLength(6);
  });

  it("evaluate K₂ at (xᵢ₋₁ + 2h/3, yᵢ₋₁ + (2h/3)K₁) and (xᵢ₋₁ + 3h/4, yᵢ₋₁ + (3h/4)K₁)", () => {
    const calls: number[][] = [];
    const f = (x: number, y: number) => {
      calls.push([x, y]);
      return 4;
    };
    // h = 0.75: 2h/3 = 0.5 and 3h/4 = 0.5625, both exact in binary.
    expect(heun(f, 1, 2, 0.75)).toBe(5);
    expect(calls).toEqual([
      [1, 2],
      [1.5, 4],
    ]);
    calls.length = 0;
    expect(rungeKutta2(f, 1, 2, 0.75)).toBe(5);
    expect(calls).toEqual([
      [1, 2],
      [1.5625, 4.25],
    ]);
  });
});

describe("8c Runge–Simpson and 8d Runge", () => {
  it.each(orderThree)(
    "%s on the example gives y₁ = 1.1103333, y₁₀ = 3.4363545, error 2.0913195·10⁻⁴",
    (_, step) => {
      const r = solveCauchy({ ...example, n: 10 }, step);
      expect(r.status).toBe("completed");
      expect(r.rows).toHaveLength(11);
      expect(r.rows[1].y).toBeCloseTo(1.1103333, 7);
      expect(r.result).toBeCloseTo(3.4363545, 7);
      expect(exact(1) - (r.result ?? Number.NaN)).toBeCloseTo(2.0913195e-4, 11);
    },
  );

  it.each(orderThree)("%s takes one step for n = 1: y₁ = 10/3", (_, step) => {
    expect(solveCauchy({ ...example, n: 1 }, step).result).toBeCloseTo(10 / 3, 12);
  });

  it("agree at every node on y′ = y + x, where each step multiplies y + x + 1 by 1 + h + h²/2 + h³/6", () => {
    const c = solveCauchy({ ...example, n: 10 }, rungeSimpson).rows;
    const d = solveCauchy({ ...example, n: 10 }, runge).rows;
    const factor = 1 + 0.1 + 0.01 / 2 + 0.001 / 6;
    c.forEach((row, i) => {
      expect(d[i].y).toBeCloseTo(row.y, 12);
      expect(row.y + row.x + 1).toBeCloseTo(2 * factor ** i, 12);
    });
  });

  it("evaluate K₂ at the midpoint, then K₃ (and Runge's K₄) at xᵢ₋₁ + h", () => {
    const calls: number[][] = [];
    const f = (x: number, y: number) => {
      calls.push([x, y]);
      return calls.length;
    };
    // K₁ = 1, K₂ = 2, K₃ = 3 (Runge's K₄ = 4), with x = 1, y = 2, h = 0.5.
    expect(rungeSimpson(f, 1, 2, 0.5)).toBeCloseTo(2 + (0.5 / 6) * (1 + 8 + 3), 12);
    expect(calls).toEqual([
      [1, 2],
      [1.25, 2.25],
      [1.5, 3.5],
    ]);
    calls.length = 0;
    expect(runge(f, 1, 2, 0.5)).toBeCloseTo(2 + (0.5 / 6) * (1 + 8 + 4), 12);
    expect(calls).toEqual([
      [1, 2],
      [1.25, 2.25],
      [1.5, 2.5],
      [1.5, 3.5],
    ]);
  });
});

describe("Lab 8 steps on a nonlinear f", () => {
  it.each([
    ["8a", heun, 10.0040917],
    ["8b", rungeKutta2, 10.0070105],
    ["8c", rungeSimpson, 9.9802988],
    ["8d", runge, 9.9788551],
  ] as const)("%s on y′ = x² − y, y(0) = 1, T = 4, n = 16 reaches y₁₆ = %f", (_, step, yn) => {
    const r = solveCauchy({ f: compile("x^2 - y", xy), x0: 0, y0: 1, T: 4, n: 16 }, step);
    expect(r.status).toBe("completed");
    expect(r.result).toBeCloseTo(yn, 7);
  });
});

describe("Lab 8 orders of accuracy", () => {
  /** y′ = x² − y, y(0) = 1 on [0, 4], with y = x² − 2x + 2 − e⁻ˣ. */
  const errorAtFour = (step: CauchyStep, n: number) => {
    const r = solveCauchy({ f: compile("x^2 - y", xy), x0: 0, y0: 1, T: 4, n }, step);
    return Math.abs(16 - 8 + 2 - Math.exp(-4) - (r.result ?? Number.NaN));
  };

  it.each([
    ["8a", heun, 4],
    ["8b", rungeKutta2, 4],
    ["8c", rungeSimpson, 8],
    ["8d", runge, 8],
  ] as const)(
    "%s cuts the error at x = 4 about %i times each time h halves (n = 16 → 32 → 64)",
    (_, step, factor) => {
      const [e16, e32, e64] = [16, 32, 64].map((n) => errorAtFour(step, n));
      for (const ratio of [e16 / e32, e32 / e64]) {
        expect(ratio).toBeGreaterThan(factor * 0.95);
        expect(ratio).toBeLessThan(factor * 1.1);
      }
    },
  );
});

describe("Lab 8 errors", () => {
  it.each([...orderTwo, ...orderThree])(
    "%s stops with undefined-value from the node whose inner stage leaves the domain of f",
    (_, step) => {
      // f = √(0.42 − x) is defined at the node x = 0.4, but every method's later stages lie past
      // x = 0.42 (at 0.4 + 2h/3, 0.4 + 3h/4 or 0.4 + h/2 with h = 0.1).
      const f = compile("sqrt(0.42 - x)", xy);
      const r = solveCauchy({ f, x0: 0, y0: 1, T: 1, n: 10 }, step);
      expect(r.status).toBe("error");
      expect(r.error?.code).toBe("undefined-value");
      expect(r.error?.i).toBe(4);
      expect(r.error?.x).toBeCloseTo(0.4, 12);
      expect(r.error?.y).toBe(r.rows[4].y);
      expect(r.rows).toHaveLength(5);
      expect(r.rows.map((row) => row.i)).toEqual([0, 1, 2, 3, 4]);
    },
  );

  it.each([...orderTwo, ...orderThree])(
    "%s stops with undefined-value from node 0 for f = √(y − 2), keeping row 0",
    (_, step) => {
      const r = solveCauchy({ f: compile("sqrt(y - 2)", xy), x0: 0, y0: 1, T: 1, n: 10 }, step);
      expect(r.status).toBe("error");
      expect(r.error).toEqual({ code: "undefined-value", i: 0, x: 0, y: 1 });
      expect(r.rows).toHaveLength(1);
    },
  );
});
