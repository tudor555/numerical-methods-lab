import { describe, expect, it } from "vitest";
import { compile } from "@/lib/expressions/compile";
import { solveCauchy, type CauchyStep } from "../cauchy";
import { rungeKutta4, threeEighths } from "./runge-kutta-4";

const xy = ["x", "y"];

/** Ex. 1 and the 3/8 example: y′ = y + x, y(0) = 1 on [0, 1], with y = 2eˣ − x − 1. */
const example = { f: compile("y + x", xy), x0: 0, y0: 1, T: 1 };
const exact = (x: number) => 2 * Math.exp(x) - x - 1;

const orderFour = [
  ["9a", rungeKutta4],
  ["9b", threeEighths],
] as const;

describe("9a classic Runge–Kutta and 9b the 3/8 rule on y′ = y + x", () => {
  it.each(orderFour)(
    "%s gives y₁ = 1.1103417, y₁₀ = 3.4365595, error 4.1686478·10⁻⁶",
    (_, step) => {
      const r = solveCauchy({ ...example, n: 10 }, step);
      expect(r.status).toBe("completed");
      expect(r.rows).toHaveLength(11);
      expect(r.rows[1].y).toBeCloseTo(1.1103417, 7);
      expect(r.result).toBeCloseTo(3.4365595, 7);
      expect(exact(1) - (r.result ?? Number.NaN)).toBeCloseTo(4.1686478e-6, 12);
    },
  );

  it.each(orderFour)("%s takes one step for n = 1: y₁ = 41/12", (_, step) => {
    expect(solveCauchy({ ...example, n: 1 }, step).result).toBeCloseTo(41 / 12, 12);
    expect(41 / 12).toBeCloseTo(3.4166667, 7);
  });

  it("agree at every node, where each step multiplies y + x + 1 by 1 + h + h²/2 + h³/6 + h⁴/24", () => {
    const a = solveCauchy({ ...example, n: 10 }, rungeKutta4).rows;
    const b = solveCauchy({ ...example, n: 10 }, threeEighths).rows;
    const factor = 1 + 0.1 + 0.01 / 2 + 0.001 / 6 + 0.0001 / 24;
    a.forEach((row, i) => {
      expect(b[i].y).toBeCloseTo(row.y, 12);
      expect(row.y + row.x + 1).toBeCloseTo(2 * factor ** i, 12);
    });
  });
});

describe("9a and 9b stage points", () => {
  it("9a evaluates f at the node, twice at the midpoint and at the end, with K's that include h", () => {
    const calls: number[][] = [];
    const f = (x: number, y: number) => {
      calls.push([x, y]);
      return calls.length;
    };
    // f returns 1, 2, 3, 4, so with h = 0.5: K₁ = 0.5, K₂ = 1, K₃ = 1.5, K₄ = 2.
    expect(rungeKutta4(f, 1, 2, 0.5)).toBeCloseTo(2 + (0.5 + 2 + 3 + 2) / 6, 12);
    expect(calls).toEqual([
      [1, 2],
      [1.25, 2.25],
      [1.25, 2.5],
      [1.5, 3.5],
    ]);
  });

  it("9b evaluates f at xᵢ₋₁, xᵢ₋₁ + h/3, xᵢ₋₁ + 2h/3 and xᵢ₋₁ + h, with the 3/8 weights", () => {
    const calls: number[][] = [];
    const f = (x: number, y: number) => {
      calls.push([x, y]);
      return calls.length;
    };
    // K₁ = 1, K₂ = 2, K₃ = 3, K₄ = 4, with x = 1, y = 2, h = 0.75.
    expect(threeEighths(f, 1, 2, 0.75)).toBeCloseTo(2 + (0.75 / 8) * (1 + 6 + 9 + 4), 12);
    expect(calls).toEqual([
      [1, 2],
      [1.25, 2.25],
      [1.5, 2 + 0.75 * (-1 / 3 + 2)],
      [1.75, 2 + 0.75 * (1 - 2 + 3)],
    ]);
  });
});

describe("Lab 9 steps on a nonlinear f", () => {
  /** y′ = x² − y, y(0) = 1 on [0, 4], with y = x² − 2x + 2 − e⁻ˣ. */
  const run = (step: CauchyStep, n: number) =>
    solveCauchy({ f: compile("x^2 - y", xy), x0: 0, y0: 1, T: 4, n }, step);

  it.each([
    ["9a", rungeKutta4, 9.9817717],
    ["9b", threeEighths, 9.9817416],
  ] as const)("%s on y′ = x² − y, y(0) = 1, T = 4, n = 16 reaches y₁₆ = %f", (_, step, yn) => {
    const r = run(step, 16);
    expect(r.status).toBe("completed");
    expect(r.result).toBeCloseTo(yn, 7);
  });

  it.each(orderFour)(
    "%s cuts the error at x = 4 about 16 times each time h halves (n = 16 → 32 → 64)",
    (_, step) => {
      const errorAtFour = (n: number) =>
        Math.abs(16 - 8 + 2 - Math.exp(-4) - (run(step, n).result ?? Number.NaN));
      const [e16, e32, e64] = [16, 32, 64].map(errorAtFour);
      for (const ratio of [e16 / e32, e32 / e64]) {
        expect(ratio).toBeGreaterThan(16 * 0.95);
        expect(ratio).toBeLessThan(16 * 1.1);
      }
    },
  );
});

describe("9a on y′ = 1/(1 + x²) − 2y², y(0) = 0 (the lab's second example)", () => {
  const r = solveCauchy(
    { f: compile("1/(1 + x^2) - 2 y^2", xy), x0: 0, y0: 0, T: 4, n: 16 },
    rungeKutta4,
  );
  const errors = r.rows.map((row) => Math.abs(row.x / (1 + row.x ** 2) - row.y));

  it("reaches y₁₆ = 0.2352916", () => {
    expect(r.status).toBe("completed");
    expect(r.rows).toHaveLength(17);
    expect(r.result).toBeCloseTo(0.2352916, 7);
  });

  it("has its largest error at x = 0.75 (2.1060·10⁻⁴), which then falls to 2.5234·10⁻⁶ at x = 4", () => {
    const peak = errors.indexOf(Math.max(...errors));
    expect(r.rows[peak].x).toBe(0.75);
    expect(errors[peak]).toBeCloseTo(2.106e-4, 8);
    expect(errors[16]).toBeCloseTo(2.5234e-6, 10);
    // It grows up to the peak and shrinks at every node after it.
    for (let i = 1; i <= 16; i++) {
      if (i <= peak) expect(errors[i], `x = ${r.rows[i].x}`).toBeGreaterThan(errors[i - 1]);
      else expect(errors[i], `x = ${r.rows[i].x}`).toBeLessThan(errors[i - 1]);
    }
    expect(errors[peak] / errors[16]).toBeGreaterThan(80);
  });
});

describe("Lab 9 errors", () => {
  it("9a diverges at i = 3 for f = y² on [0, 10] (y₃ ≈ 1.5·10¹⁷⁵), keeping rows 0–3", () => {
    const r = solveCauchy({ f: compile("y^2", xy), x0: 0, y0: 1, T: 10, n: 10 }, rungeKutta4);
    expect(r.status).toBe("error");
    expect(r.error?.code).toBe("diverged");
    expect(r.error?.i).toBe(3);
    expect(r.error?.x).toBe(3);
    expect((r.error?.y ?? 0) / 1e175).toBeCloseTo(1.528, 3);
    expect(r.rows).toHaveLength(4);
  });

  it.each(orderFour)(
    "%s stops with undefined-value from the node whose inner stage leaves the domain of f",
    (_, step) => {
      // f = √(0.42 − x) is defined at the node x = 0.4, but both methods' later stages lie past
      // x = 0.42 (at 0.4 + h/2 or 0.4 + h/3 with h = 0.1).
      const f = compile("sqrt(0.42 - x)", xy);
      const r = solveCauchy({ f, x0: 0, y0: 1, T: 1, n: 10 }, step);
      expect(r.status).toBe("error");
      expect(r.error?.code).toBe("undefined-value");
      expect(r.error?.i).toBe(4);
      expect(r.error?.x).toBeCloseTo(0.4, 12);
      expect(r.error?.y).toBe(r.rows[4].y);
      expect(r.rows).toHaveLength(5);
    },
  );

  it.each(orderFour)(
    "%s stops with undefined-value from node 0 for f = √(y − 2), keeping row 0",
    (_, step) => {
      const r = solveCauchy({ f: compile("sqrt(y - 2)", xy), x0: 0, y0: 1, T: 1, n: 10 }, step);
      expect(r.status).toBe("error");
      expect(r.error).toEqual({ code: "undefined-value", i: 0, x: 0, y: 1 });
      expect(r.rows).toHaveLength(1);
    },
  );
});
