import { describe, expect, it } from "vitest";
import { compile } from "@/lib/expressions/compile";
import { solveCauchy } from "../cauchy";
import { rungeKutta4 } from "../lab9/runge-kutta-4";
import { picardTrapezoid, type PicardInput } from "./successive-approximations";

const xy = ["x", "y"];

/** Ex. 1: y′ = y + x, y(0) = 1 on [0, 1], ε = 10⁻¹⁴, with y = 2eˣ − x − 1. */
const ex1: PicardInput = {
  f: compile("y + x", xy),
  a: 0,
  b: 1,
  y0: 1,
  eps: 1e-14,
  n: 10,
  maxIter: 1000,
};
const exact1 = (x: number) => 2 * Math.exp(x) - x - 1;

/** Ex. 2: y′ = 1/(1 + x²) − 2y², y(0) = 0 on [0, 4], n = 16, with y = x/(1 + x²). */
const ex2: PicardInput = {
  f: compile("1/(1 + x^2) - 2 y^2", xy),
  a: 0,
  b: 4,
  y0: 0,
  eps: 1e-14,
  n: 16,
  maxIter: 1000,
};
const exact2 = (x: number) => x / (1 + x ** 2);

const lastM = (r: ReturnType<typeof picardTrapezoid>) => r.iterations?.at(-1)?.m;

describe("successive approximations with the trapezoidal rule on ex. 1", () => {
  it("stops at m = 18 for n = 10: y₁₀ = 3.4411028, error 4.5392·10⁻³ at x = 1", () => {
    const r = picardTrapezoid(ex1);
    expect(r.status).toBe("converged");
    expect(lastM(r)).toBe(18);
    expect(r.iterations?.map((it) => it.m)).toEqual(Array.from({ length: 18 }, (_, k) => k + 1));
    expect(r.rows).toHaveLength(11);
    expect(r.h).toBeCloseTo(0.1, 15);
    expect(r.result).toBeCloseTo(3.4411028, 7);
    expect(r.result).toBe(r.rows[10].y);
    expect((r.result ?? 0) - exact1(1)).toBeCloseTo(4.5392e-3, 7);
  });

  it("stops at m = 17 for n = 20: y₂₀ = 3.4376968, error 1.1332·10⁻³, about a quarter", () => {
    const r = picardTrapezoid({ ...ex1, n: 20 });
    expect(r.status).toBe("converged");
    expect(lastM(r)).toBe(17);
    expect(r.result).toBeCloseTo(3.4376968, 7);
    const error20 = (r.result ?? 0) - exact1(1);
    expect(error20).toBeCloseTo(1.1332e-3, 7);
    const error10 = (picardTrapezoid(ex1).result ?? 0) - exact1(1);
    expect(error10 / error20).toBeGreaterThan(3.9);
    expect(error10 / error20).toBeLessThan(4.1);
  });

  it("is about a thousand times less accurate than classic RK4 with the same n", () => {
    const rk4 = solveCauchy({ f: ex1.f, x0: 0, y0: 1, T: 1, n: 10 }, rungeKutta4);
    expect(rk4.result).toBeCloseTo(3.4365595, 7);
    expect(exact1(1) - (rk4.result ?? 0)).toBeCloseTo(4.1686e-6, 10);
    const ratio =
      ((picardTrapezoid(ex1).result ?? 0) - exact1(1)) / (exact1(1) - (rk4.result ?? 0));
    expect(ratio).toBeGreaterThan(1000);
  });

  it("follows the lab's formula: y[1, i] uses f at (xⱼ, y₀), and the stop is the first diff < ε", () => {
    const r = picardTrapezoid({ ...ex1, maxIter: 1 });
    expect(r.status).toBe("max-iterations");
    // y[1, i] = 1 + (0.1/2) Σⱼ₌₁ⁱ [(1 + xⱼ₋₁) + (1 + xⱼ)] = 1 + xᵢ + xᵢ²/2.
    r.rows.forEach((row) => expect(row.y).toBeCloseTo(1 + row.x + row.x ** 2 / 2, 14));
    const full = picardTrapezoid(ex1).iterations ?? [];
    expect(full.slice(0, -1).every((it) => it.diff >= 1e-14)).toBe(true);
    expect(full.at(-1)?.diff).toBeLessThan(1e-14);
    expect(full[0].diff).toBeCloseTo(1.5, 14);
  });

  it("evaluates f once per node and iteration", () => {
    let calls = 0;
    const f = (x: number, y: number) => {
      calls++;
      return y + x;
    };
    const r = picardTrapezoid({ ...ex1, f, maxIter: 3 });
    expect(r.status).toBe("max-iterations");
    expect(calls).toBe(3 * 11);
  });

  it("stops at the cap: N_max = 5 gives m = 5, y₁₀ = 3.4390319, as max-iterations", () => {
    const r = picardTrapezoid({ ...ex1, maxIter: 5 });
    expect(r.status).toBe("max-iterations");
    expect(lastM(r)).toBe(5);
    expect(r.result).toBeCloseTo(3.4390319, 7);
    expect(r.rows).toHaveLength(11);
    expect(r.error).toBeUndefined();
  });

  it("reaches the trapezoid fixed point y₁ = 4 at m = 49 for n = 1", () => {
    const r = picardTrapezoid({ ...ex1, n: 1 });
    expect(r.status).toBe("converged");
    expect(lastM(r)).toBe(49);
    expect(r.result).toBeCloseTo(4, 12);
    expect(r.rows.map((row) => row.x)).toEqual([0, 1]);
  });
});

describe("successive approximations on ex. 2", () => {
  it("diverges at m = 10, node 13 (x = 3.25), and keeps that whole iteration", () => {
    const r = picardTrapezoid(ex2);
    expect(r.status).toBe("error");
    expect(r.result).toBeNull();
    expect(r.error).toMatchObject({ code: "diverged", m: 10, i: 13, x: 3.25 });
    expect(Math.abs(r.error?.y ?? 0)).toBeGreaterThan(1e100);
    expect(r.error?.y).toBe(r.rows[13].y);
    expect(lastM(r)).toBe(10);
    expect(r.rows).toHaveLength(17);
  });

  it("settles near x₀ while the far nodes blow up", () => {
    const r = picardTrapezoid(ex2);
    const before = picardTrapezoid({ ...ex2, maxIter: 9 });
    const errors = r.rows.map((row) => Math.abs(exact2(row.x) - row.y));
    // Up to x = 1 the nodes barely change between iterations 9 and 10; at x = 2.5 they still swing.
    for (let i = 1; i <= 4; i++) {
      expect(Math.abs(r.rows[i].y - before.rows[i].y), `i = ${i}`).toBeLessThan(2e-4);
    }
    expect(Math.abs(r.rows[10].y - before.rows[10].y)).toBeGreaterThan(0.1);
    // Up to x = 1.5 the error stays below 6·10⁻³, up to 2.5 below 0.07; from 2.75 on it blows up.
    expect(Math.max(...errors.slice(0, 7))).toBeLessThan(6e-3);
    expect(Math.max(...errors.slice(0, 11))).toBeLessThan(0.07);
    expect(errors[10]).toBeGreaterThan(0.069);
    for (let i = 11; i <= 16; i++) expect(errors[i], `i = ${i}`).toBeGreaterThan(1e40);
  });

  it("converges on the shorter interval [0, 2.5] with n = 10, at m = 38", () => {
    const r = picardTrapezoid({ ...ex2, b: 2.5, n: 10 });
    expect(r.status).toBe("converged");
    expect(lastM(r)).toBe(38);
  });
});

describe("successive approximations errors", () => {
  it("stops with undefined-value at m = 1, node 1, for f = √(y − 2), keeping y[0, i]", () => {
    const r = picardTrapezoid({ ...ex1, f: compile("sqrt(y - 2)", xy) });
    expect(r.status).toBe("error");
    expect(r.error).toEqual({ code: "undefined-value", m: 1, i: 1, x: 0.1, y: 1 });
    expect(r.iterations).toEqual([]);
    expect(r.rows).toHaveLength(11);
    expect(r.rows.every((row) => row.y === 1)).toBe(true);
  });

  it("names the node whose value fails and keeps the previous iteration", () => {
    // f = √(1.5 − y): y[1, i] = 1 + xᵢ·√0.5 passes 1.5 from x = 0.8, so iteration 2 fails there.
    const r = picardTrapezoid({ ...ex1, f: compile("sqrt(1.5 - y)", xy) });
    expect(r.error?.code).toBe("undefined-value");
    expect(r.error?.m).toBe(2);
    expect(r.error?.i).toBe(8);
    expect(r.error?.x).toBeCloseTo(0.8, 15);
    expect(r.rows[8].y).toBeCloseTo(1 + 0.8 * Math.sqrt(0.5), 14);
    expect(r.error?.y).toBe(r.rows[8].y);
    expect(r.iterations?.map((it) => it.m)).toEqual([1]);
  });

  it("stops with overflow when f overflows, keeping the previous iteration", () => {
    const r = picardTrapezoid({ ...ex1, f: compile("exp(1000 * y)", xy) });
    expect(r.status).toBe("error");
    expect(r.error).toMatchObject({ code: "overflow", m: 1, i: 1, y: 1 });
    expect(r.rows.every((row) => row.y === 1)).toBe(true);
  });

  it("stops with undefined-value when a plain f returns NaN, keeping the previous iteration", () => {
    // The page's compiled f throws on NaN itself; this guards a step that is handed a raw function.
    const r = picardTrapezoid({ ...ex1, f: () => Number.NaN });
    expect(r.error).toMatchObject({ code: "undefined-value", m: 1, i: 1 });
    expect(r.rows.every((row) => row.y === 1)).toBe(true);
  });

  it("stops with overflow when a sum overflows though each f value is finite", () => {
    const r = picardTrapezoid({ ...ex1, f: () => 1e308, maxIter: 1 });
    expect(r.error).toMatchObject({ code: "overflow", m: 1, i: 1 });
  });

  it("diverges at m = 8, node 5, for f = y² on [0, 10] with n = 10", () => {
    const r = picardTrapezoid({ ...ex1, f: compile("y^2", xy), b: 10 });
    expect(r.status).toBe("error");
    expect(r.error).toMatchObject({ code: "diverged", m: 8, i: 5, x: 5 });
    expect(r.rows).toHaveLength(11);
  });

  it("reports the divergence first when a later node of that iteration fails", () => {
    // Iteration 1 passes 10¹⁰⁰ at node 1 (f ≈ 10¹⁰², h = 0.1), then f is undefined at node 2.
    const r = picardTrapezoid({ ...ex1, f: compile("1e102 + sqrt(0.15 - x)", xy) });
    expect(r.error).toMatchObject({ code: "diverged", m: 1, i: 1 });
    expect(r.rows).toHaveLength(2);
  });

  it("lets an error that is not an evaluation error through", () => {
    const f = () => {
      throw new Error("boom");
    };
    expect(() => picardTrapezoid({ ...ex1, f })).toThrow("boom");
  });
});
