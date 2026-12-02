import { describe, expect, it } from "vitest";
import { en } from "@/i18n/en";
import { ro } from "@/i18n/ro";
import { cauchyRun, cauchyView } from "@/test/runs";
import { findComparisonMethod, findComparisonPreset, runNodeComparison } from "./compare";
import { heunMethod, lab8, rungeKutta2Method, rungeMethod, rungeSimpsonMethod } from "./lab-8";
import { lab9 } from "./lab-9";
import { initialLabState, labReducer, toRunView } from "./lab-state";
import { findReadyLab } from "./registry";
import type { FieldValues, NodeComparison } from "./types";

const method = (id: string) => {
  const m = lab9.methods.find((x) => x.id === id);
  if (!m) throw new Error(id);
  return m;
};

const prepare = (id: string, patch: FieldValues = {}) => {
  const m = method(id);
  const prepared = m.prepare({ ...m.defaults, ...patch });
  if (!prepared.ok) throw new Error(JSON.stringify(prepared.errors));
  return cauchyRun(prepared.prepared);
};

const comparison = (id: string): NodeComparison => {
  const found = lab9.comparisons.find((c) => c.id === id);
  if (found?.kind !== "nodes") throw new Error(id);
  return found;
};

const lab9Texts = (messages: Record<string, string>) =>
  Object.entries(messages).filter(([key]) => key.startsWith("lab9."));

const ex1Values = {
  x0: "0",
  y0: "1",
  T: "1",
  n: "10",
  f: "y + x",
  exact: "2 e^x - x - 1",
};

const ex2Values = {
  x0: "0",
  y0: "0",
  T: "4",
  n: "16",
  f: "1/(1 + x^2) - 2 y^2",
  exact: "x/(1 + x^2)",
};

const EX1_TEX = "h = \\frac{1}{10},\\ n = 10";

describe("Lab 9 registry", () => {
  it("is ready at /labs/runge-kutta-4 with the 9a and 9b tabs", () => {
    expect(findReadyLab("runge-kutta-4")).toBe(lab9);
    expect(lab9.number).toBe(9);
    expect(lab9.methods.map((m) => m.id)).toEqual(["9a", "9b"]);
  });

  it("borrows Lab 8's four methods for the comparisons only, with no tab or preset button", () => {
    expect(lab9.comparisonOnly?.methods).toEqual([
      heunMethod,
      rungeKutta2Method,
      rungeSimpsonMethod,
      rungeMethod,
    ]);
    expect(lab9.comparisonOnly?.methods).toEqual(lab8.methods);
    expect(lab9.comparisonOnly?.presets).toEqual([
      { id: "example-heun", methodId: "8a", tex: EX1_TEX, values: ex1Values },
      { id: "example-rk2", methodId: "8b", tex: EX1_TEX, values: ex1Values },
      { id: "example-simpson", methodId: "8c", tex: EX1_TEX, values: ex1Values },
      { id: "example-runge", methodId: "8d", tex: EX1_TEX, values: ex1Values },
    ]);
    expect(lab9.presets.every((p) => p.methodId.startsWith("9"))).toBe(true);
    expect(findComparisonMethod(lab9, "8c")).toBe(rungeSimpsonMethod);
    expect(findComparisonPreset(lab9, "example-runge")?.values).toEqual(ex1Values);
  });

  it("keeps its title and topic, and opens in the course's register", () => {
    expect(en[lab9.titleKey]).toBe("Runge–Kutta methods of order 4");
    expect(ro[lab9.titleKey]).toBe("Metode Runge–Kutta de ordinul 4");
    expect(en[lab9.topicKey]).toBe("Classic RK4 and the 3/8 rule");
    expect(ro[lab9.topicKey]).toBe("Metoda Runge–Kutta clasică și regula 3/8");
    expect(ro[lab9.introKey]).toMatch(/^Rezolvă problema Cauchy /);
    expect(ro[lab9.introKey]).toMatch(/Compară apoi /);
  });

  it("names the methods and tabs as the lab does", () => {
    expect(lab9.methods.map((m) => en[m.titleKey])).toEqual([
      "Classic Runge–Kutta method of order 4 (Kutta)",
      "Runge–Kutta method of order 4, 3/8 type",
    ]);
    expect(lab9.methods.map((m) => ro[m.titleKey])).toEqual([
      "Metoda clasică Runge–Kutta de ordinul 4 (a lui Kutta)",
      "Metoda Runge–Kutta „de tipul 3/8”, de ordinul 4",
    ]);
    expect(lab9.methods.map((m) => [en[m.nameKey], ro[m.nameKey]])).toEqual([
      ["Classic Runge–Kutta method", "Metoda Runge–Kutta clasică"],
      ["3/8 rule", "Regula 3/8"],
    ]);
    expect(lab9.methods.map((m) => en[m.tabKey])).toEqual(["9a · RK4 (Kutta)", "9b · 3/8 rule"]);
    expect(lab9.methods.map((m) => ro[m.tabKey])).toEqual(["9a · RK4 (Kutta)", "9b · Regula 3/8"]);
  });
});

describe("Lab 9 messages", () => {
  it("never names a lab number, nor an example the lab does not have", () => {
    for (const messages of [en, ro]) {
      for (const [key, text] of lab9Texts(messages)) {
        expect(text, key).not.toMatch(/\blab(oratorul)? ?\d/i);
        expect(text, key).not.toMatch(/\bex\. ?[3-9]/i);
      }
    }
  });

  it("keeps the examples out of the method explanations: the presets name them", () => {
    for (const messages of [en, ro]) {
      for (const key of Object.keys(messages).filter((k) => k.startsWith("lab9.method."))) {
        if (/\.(tab|title|name)$/.test(key)) continue;
        expect(messages[key as keyof typeof messages], key).not.toMatch(
          /\bex\.|exempl|example|preset/i,
        );
      }
    }
  });

  it("uses the course's terms in Romanian", () => {
    expect(ro["lab9.intro"]).toContain("problema Cauchy");
    expect(ro["lab9.method.rk4.steps"]).toContain("pasul $h$");
    expect(ro["lab9.compare.ex1.task"]).toContain("soluției exacte");
    expect(ro["lab9.compare.example.task"]).toContain("„de tipul 3/8”");
  });

  it("explains in the y + x comparisons why the methods of one order match", () => {
    for (const id of ["ex1", "example"] as const) {
      expect(comparison(id).noteKey).toBe(`lab9.compare.${id}.note`);
      for (const messages of [en, ro]) {
        const note = messages[`lab9.compare.${id}.note`];
        // Each factor on its own: order 2 stops at h²/2, order 3 at h³/6, order 4 at h⁴/24.
        expect(note).toMatch(/1 \+ h \+ h²\/2(?! \+)/);
        expect(note).toMatch(/1 \+ h \+ h²\/2 \+ h³\/6(?! \+)/);
        expect(note).toContain("1 + h + h²/2 + h³/6 + h⁴/24");
      }
    }
    expect(en["lab9.compare.example.note"]).toContain("4.2·10⁻⁶");
    expect(ro["lab9.compare.example.note"]).toContain("4,2·10⁻⁶");
  });

  it("tells, in the ex. 2 note, where the error peaks and how far it falls", () => {
    expect(comparison("ex2").noteKey).toBe("lab9.compare.ex2.note");
    expect(en["lab9.compare.ex2.note"]).toMatch(/x = 0\.75 .*2\.1·10⁻⁴.*2\.5·10⁻⁶ at x = 4.*80/);
    expect(ro["lab9.compare.ex2.note"]).toMatch(/x = 0,75.*2,1·10⁻⁴.*2,5·10⁻⁶ în x = 4.*80/);
  });
});

describe("Lab 9 presets", () => {
  it("lists ex. 1 and ex. 2 for the classic method, and the numerical example for the 3/8 rule", () => {
    expect(lab9.presets.map((p) => [p.id, p.methodId, p.tex, p.values])).toEqual([
      ["ex1", "9a", EX1_TEX, ex1Values],
      ["ex2", "9a", "h = \\frac{1}{4},\\ n = 16", ex2Values],
      ["example", "9b", EX1_TEX, ex1Values],
    ]);
    expect(lab9.presets.map((p) => en[p.labelKey])).toEqual([
      "Ex. 1: y′ = y + x, h = 0.1",
      "Ex. 2: y′ = 1/(1 + x²) − 2y², h = 1/4",
      "Numerical example: y′ = y + x, h = 0.1",
    ]);
    expect(lab9.presets.map((p) => ro[p.labelKey])).toEqual([
      "Ex. 1: y′ = y + x, h = 0,1",
      "Ex. 2: y′ = 1/(1 + x²) − 2y², h = 1/4",
      "Exemplu numeric: y′ = y + x, h = 0,1",
    ]);
  });

  it("opens 9a on ex. 1 and 9b on the numerical example", () => {
    expect(initialLabState(lab9).presetIds).toEqual({ "9a": "ex1", "9b": "example" });
  });
});

describe("Lab 9 runs", () => {
  it.each(lab9.presets.map((p) => [p.id, p] as const))(
    "preset %s, picked on its method's tab, fills the form, which then runs at every node",
    (_id, p) => {
      const onTab = labReducer(initialLabState(lab9), { type: "select", methodId: p.methodId });
      const state = labReducer(onTab, { type: "preset", preset: p });
      expect(state.presetIds[p.methodId]).toBe(p.id);
      const prepared = method(p.methodId).prepare(state.values[p.methodId]);
      if (!prepared.ok) throw new Error(JSON.stringify(prepared.errors));
      const view = cauchyView(toRunView(prepared.prepared));
      expect(view.result.status).toBe("completed");
      expect(view.result.rows).toHaveLength(Number(p.values.n) + 1);
      expect(view.result.h).toBe(Number(p.values.T) / Number(p.values.n));
      expect(view.exact).toBeDefined();
    },
  );

  it.each(["9a", "9b"])(
    "%s gives y₁ = 1.1103417, y₁₀ = 3.4365595, error 4.1686478·10⁻⁶ at x = 1",
    (methodId) => {
      const run = prepare(methodId);
      const r = run.run();
      expect(r.rows[1].y).toBeCloseTo(1.1103417, 7);
      expect(r.result).toBeCloseTo(3.4365595, 7);
      expect((run.exact?.(1) ?? Number.NaN) - (r.result ?? 0)).toBeCloseTo(4.1686478e-6, 12);
    },
  );

  it("9a on ex. 2 reaches y₁₆ = 0.2352916, with error 2.5234·10⁻⁶ at x = 4", () => {
    const run = prepare("9a", ex2Values);
    const r = run.run();
    expect(r.result).toBeCloseTo(0.2352916, 7);
    expect(Math.abs((run.exact?.(4) ?? Number.NaN) - (r.result ?? 0))).toBeCloseTo(2.5234e-6, 10);
  });

  it.each([
    ["9a", 9.9817717],
    ["9b", 9.9817416],
  ])("%s differs from the other on y′ = x² − y, T = 4, n = 16: y₁₆ = %f", (methodId, yn) => {
    const prepared = prepare(methodId, { f: "x^2 - y", T: "4", n: "16", exact: "" });
    expect(prepared.exact).toBeUndefined();
    expect(prepared.run().result).toBeCloseTo(yn, 7);
  });

  it.each(["9a", "9b"])("%s takes one step for n = 1: y₁ = 3.4166667", (methodId) => {
    expect(prepare(methodId, { n: "1" }).run().result).toBeCloseTo(41 / 12, 12);
  });

  it("9a diverges at i = 3 for f = y² on [0, 10] with n = 10, keeping rows 0–3", () => {
    const r = prepare("9a", { f: "y^2", T: "10" }).run();
    expect(r.error?.code).toBe("diverged");
    expect(r.error?.i).toBe(3);
    expect(r.rows).toHaveLength(4);
  });

  it.each(["9a", "9b"])(
    "%s stops with undefined-value from node 0 for f = √(y − 2)",
    (methodId) => {
      const r = prepare(methodId, { f: "sqrt(y - 2)" }).run();
      expect(r.error).toEqual({ code: "undefined-value", i: 0, x: 0, y: 1 });
      expect(r.rows).toHaveLength(1);
    },
  );

  it("asks for the lab's inputs x₀, y₀, T, n, f, then the optional exact solution", () => {
    for (const m of lab9.methods) {
      expect(m.fields.map((f) => f.id)).toEqual(["x0", "y0", "T", "n", "f", "exact"]);
    }
  });
});

describe("Lab 9 comparisons", () => {
  it("are ex. 1, ex. 2 and the numerical example, rows in the lab's order", () => {
    expect(lab9.comparisons.map((c) => [c.id, c.kind])).toEqual([
      ["ex1", "nodes"],
      ["ex2", "nodes"],
      ["example", "nodes"],
    ]);
    const lab8Rows = [
      { methodId: "8a", presetId: "example-heun" },
      { methodId: "8b", presetId: "example-rk2" },
      { methodId: "8c", presetId: "example-simpson" },
      { methodId: "8d", presetId: "example-runge" },
    ];
    expect(comparison("ex1").rows).toEqual([{ methodId: "9a", presetId: "ex1" }, ...lab8Rows]);
    expect(comparison("ex2").rows).toEqual([{ methodId: "9a", presetId: "ex2" }]);
    expect(comparison("example").rows).toEqual([
      { methodId: "9b", presetId: "example" },
      ...lab8Rows,
      { methodId: "9a", presetId: "ex1" },
    ]);
  });

  const errorAtOne = (cell: ReturnType<typeof runNodeComparison>[number]) =>
    Math.abs((cell?.exact?.(1) ?? Number.NaN) - (cell?.result.result ?? Number.NaN));

  it("ex1 runs five methods at the 10 nodes; Heun matches RK2 and Runge–Simpson matches Runge", () => {
    const cells = runNodeComparison(lab9, comparison("ex1"));
    expect(cells.map((cell) => cell?.result.rows.length)).toEqual([11, 11, 11, 11, 11]);
    const [rk4, heun, rk2, simpson, runge] = cells;
    heun?.result.rows.forEach((row, i) => {
      expect(rk2?.result.rows[i].y).toBeCloseTo(row.y, 12);
      expect(runge?.result.rows[i].y).toBeCloseTo(simpson?.result.rows[i].y ?? Number.NaN, 12);
    });
    expect(errorAtOne(rk4)).toBeCloseTo(4.1686478e-6, 12);
    expect(errorAtOne(simpson)).toBeCloseTo(2.0913195e-4, 10);
    expect(errorAtOne(heun)).toBeCloseTo(8.4019637e-3, 9);
  });

  it("ex2 runs the classic method at 16 nodes, its error peaking at x = 0.75", () => {
    const [cell] = runNodeComparison(lab9, comparison("ex2"));
    const exact = cell?.exact;
    if (!cell || !exact) throw new Error("no exact solution");
    const errors = cell.result.rows.map((row) => Math.abs(exact(row.x) - row.y));
    expect(errors).toHaveLength(17);
    expect(cell.result.rows[errors.indexOf(Math.max(...errors))].x).toBe(0.75);
    expect(errors[16]).toBeCloseTo(2.5234e-6, 10);
  });

  it("example runs six methods with n = 10, in three matching pairs", () => {
    const cells = runNodeComparison(lab9, comparison("example"));
    expect(cells.every((cell) => cell?.result.status === "completed")).toBe(true);
    expect(cells.map((cell) => cell?.result.rows.length)).toEqual([11, 11, 11, 11, 11, 11]);
    const [threeEighths, heun, rk2, simpson, runge, rk4] = cells;
    threeEighths?.result.rows.forEach((row, i) => {
      expect(rk4?.result.rows[i].y).toBeCloseTo(row.y, 12);
      expect(rk2?.result.rows[i].y).toBeCloseTo(heun?.result.rows[i].y ?? Number.NaN, 12);
      expect(runge?.result.rows[i].y).toBeCloseTo(simpson?.result.rows[i].y ?? Number.NaN, 12);
    });
    expect(errorAtOne(threeEighths)).toBeCloseTo(4.1686478e-6, 12);
  });
});
