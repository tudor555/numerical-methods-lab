import { describe, expect, it } from "vitest";
import { en } from "@/i18n/en";
import { ro } from "@/i18n/ro";
import { cauchyRun, cauchyView } from "@/test/runs";
import { findComparisonMethod, findComparisonPreset, runNodeComparison } from "./compare";
import { eulerMethod, lab7 } from "./lab-7";
import { heunMethod, lab8, rungeKutta2Method, rungeMethod, rungeSimpsonMethod } from "./lab-8";
import { initialLabState, labReducer, toRunView } from "./lab-state";
import { findReadyLab } from "./registry";
import type { FieldValues, NodeComparison } from "./types";

const method = (id: string) => {
  const m = lab8.methods.find((x) => x.id === id);
  if (!m) throw new Error(id);
  return m;
};

const prepare = (id: string, patch: FieldValues = {}) => {
  const m = method(id);
  const prepared = m.prepare({ ...m.defaults, ...patch });
  if (!prepared.ok) throw new Error(JSON.stringify(prepared.errors));
  return cauchyRun(prepared.prepared);
};

const preset = (id: string) => {
  const found = lab8.presets.find((p) => p.id === id);
  if (!found) throw new Error(id);
  return found;
};

const comparison = (id: string): NodeComparison => {
  const found = lab8.comparisons.find((c) => c.id === id);
  if (found?.kind !== "nodes") throw new Error(id);
  return found;
};

const lab8Texts = (messages: Record<string, string>) =>
  Object.entries(messages).filter(([key]) => key.startsWith("lab8."));

const exampleValues = {
  x0: "0",
  y0: "1",
  T: "1",
  n: "10",
  f: "y + x",
  exact: "2 e^x - x - 1",
};

describe("Lab 8 registry", () => {
  it("is ready at /labs/runge-kutta-2-3 with the 8a–8d tabs", () => {
    expect(findReadyLab("runge-kutta-2-3")).toBe(lab8);
    expect(lab8.number).toBe(8);
    expect(lab8.methods.map((m) => m.id)).toEqual(["8a", "8b", "8c", "8d"]);
  });

  it("exports its tab methods, so Lab 9 can compare with them", () => {
    expect(lab8.methods).toEqual([heunMethod, rungeKutta2Method, rungeSimpsonMethod, rungeMethod]);
  });

  it("borrows Lab 7's Euler method for the comparisons only, with no tab or preset button", () => {
    expect(lab8.comparisonOnly?.methods).toEqual([eulerMethod]);
    expect(lab7.methods[0]).toBe(eulerMethod);
    expect(lab8.comparisonOnly?.presets).toEqual([
      {
        id: "example-euler",
        methodId: "7a",
        tex: "h = \\frac{1}{10},\\ n = 10",
        values: exampleValues,
      },
    ]);
    expect(lab8.presets.some((p) => p.methodId === "7a")).toBe(false);
    expect(findComparisonMethod(lab8, "7a")).toBe(eulerMethod);
    expect(findComparisonPreset(lab8, "example-euler")?.values).toEqual(exampleValues);
  });

  it("keeps its title and topic, and opens in the course's register", () => {
    expect(en[lab8.titleKey]).toBe("Runge–Kutta methods of order 2 and 3");
    expect(ro[lab8.titleKey]).toBe("Metode Runge–Kutta de ordinul 2 și 3");
    expect(en[lab8.topicKey]).toBe("Heun, RK2, Runge–Simpson and Runge (1895)");
    expect(ro[lab8.topicKey]).toBe("Metoda lui Heun, RK2, Runge–Simpson și Runge (1895)");
    expect(ro[lab8.introKey]).toMatch(/^Rezolvă problema Cauchy /);
    expect(ro[lab8.introKey]).toMatch(/Compară apoi /);
  });

  it("names the methods and tabs as the lab does", () => {
    expect(lab8.methods.map((m) => en[m.titleKey])).toEqual([
      "Heun's method (1900)",
      "Runge–Kutta method of order 2",
      "Runge–Simpson method",
      "Runge's method (1895)",
    ]);
    expect(lab8.methods.map((m) => ro[m.titleKey])).toEqual([
      "Metoda lui K. Heun",
      "Metoda Runge–Kutta de ordinul 2",
      "Metoda Runge–Simpson",
      "Metoda lui C. Runge",
    ]);
    expect(lab8.methods.map((m) => en[m.tabKey])).toEqual([
      "8a · Heun",
      "8b · RK order 2",
      "8c · Runge–Simpson",
      "8d · Runge",
    ]);
    expect(lab8.methods.map((m) => ro[m.tabKey])).toEqual([
      "8a · Heun",
      "8b · RK de ordinul 2",
      "8c · Runge–Simpson",
      "8d · Runge",
    ]);
  });
});

describe("Lab 8 messages", () => {
  it("never names a lab number or a numbered example", () => {
    for (const messages of [en, ro]) {
      for (const [key, text] of lab8Texts(messages)) {
        expect(text, key).not.toMatch(/\blab(oratorul)? ?\d/i);
        expect(text, key).not.toMatch(/\bex\. ?\d/i);
      }
    }
  });

  it("keeps the examples out of the method explanations: the presets name them", () => {
    for (const messages of [en, ro]) {
      for (const key of Object.keys(messages).filter((k) => k.startsWith("lab8.method."))) {
        if (/\.(tab|title|name)$/.test(key)) continue;
        expect(messages[key as keyof typeof messages], key).not.toMatch(
          /\bex\.|exempl|example|preset/i,
        );
      }
    }
  });

  it("uses the course's terms in Romanian", () => {
    expect(ro["lab8.intro"]).toContain("problema Cauchy");
    expect(ro["lab8.method.heun.steps"]).toContain("pasul $h$");
    expect(ro["lab8.compare.order2.task"]).toContain("soluției exacte");
    expect(ro["lab8.compare.order3.task"]).toContain("metodele Runge–Kutta de ordinul 3");
  });

  it("explains in each comparison why the methods of one order match on y + x", () => {
    expect(comparison("order-2").noteKey).toBe("lab8.compare.order2.note");
    expect(comparison("order-3").noteKey).toBe("lab8.compare.order3.note");
    for (const messages of [en, ro]) {
      expect(messages["lab8.compare.order2.note"]).toContain("1 + h + h²/2");
      expect(messages["lab8.compare.order3.note"]).toContain("1 + h + h²/2 + h³/6");
      expect(messages["lab8.compare.order3.note"]).toContain("1 + h + h²/2.");
    }
    expect(en["lab8.compare.order3.note"]).toContain("0.00021");
    expect(ro["lab8.compare.order3.note"]).toContain("0,00021");
  });
});

describe("Lab 8 presets", () => {
  it("lists one numerical example per method, in the lab's order", () => {
    expect(lab8.presets.map((p) => [p.id, p.methodId])).toEqual([
      ["example-heun", "8a"],
      ["example-rk2", "8b"],
      ["example-simpson", "8c"],
      ["example-runge", "8d"],
    ]);
    for (const p of lab8.presets) {
      expect(en[p.labelKey]).toBe("Numerical example: y′ = y + x, h = 0.1");
      expect(ro[p.labelKey]).toBe("Exemplu numeric: y′ = y + x, h = 0,1");
      expect(p.values).toEqual(exampleValues);
      expect(p.tex).toBe("h = \\frac{1}{10},\\ n = 10");
    }
  });

  it("opens every tab on its numerical example", () => {
    expect(initialLabState(lab8).presetIds).toEqual({
      "8a": "example-heun",
      "8b": "example-rk2",
      "8c": "example-simpson",
      "8d": "example-runge",
    });
  });
});

describe("Lab 8 runs", () => {
  it.each(lab8.presets.map((p) => [p.id, p] as const))(
    "preset %s, picked on its method's tab, fills the form, which then runs at every node",
    (_id, p) => {
      const onTab = labReducer(initialLabState(lab8), { type: "select", methodId: p.methodId });
      const state = labReducer(onTab, { type: "preset", preset: p });
      expect(state.presetIds[p.methodId]).toBe(p.id);
      const prepared = method(p.methodId).prepare(state.values[p.methodId]);
      if (!prepared.ok) throw new Error(JSON.stringify(prepared.errors));
      const view = cauchyView(toRunView(prepared.prepared));
      expect(view.result.status).toBe("completed");
      expect(view.result.rows).toHaveLength(11);
      expect(view.result.h).toBe(0.1);
      expect(view.exact).toBeDefined();
    },
  );

  it.each([
    ["8a", 1.11, 3.4281617, 8.4019637e-3],
    ["8b", 1.11, 3.4281617, 8.4019637e-3],
    ["8c", 1.1103333, 3.4363545, 2.0913195e-4],
    ["8d", 1.1103333, 3.4363545, 2.0913195e-4],
  ])("%s gives y₁ = %f, y₁₀ = %f, error %f at x = 1", (methodId, y1, y10, error) => {
    const run = prepare(methodId);
    const r = run.run();
    expect(r.rows[1].y).toBeCloseTo(y1, 7);
    expect(r.result).toBeCloseTo(y10, 7);
    expect((run.exact?.(1) ?? Number.NaN) - (r.result ?? 0)).toBeCloseTo(error, 10);
  });

  it.each([
    ["8a", 10.0040917],
    ["8b", 10.0070105],
    ["8c", 9.9802988],
    ["8d", 9.9788551],
  ])("%s differs from the others on y′ = x² − y, T = 4, n = 16: y₁₆ = %f", (methodId, yn) => {
    const prepared = prepare(methodId, { f: "x^2 - y", T: "4", n: "16", exact: "" });
    // Without an exact solution the run still completes; it just has nothing to compare with.
    expect(prepared.exact).toBeUndefined();
    expect(prepared.run().result).toBeCloseTo(yn, 7);
  });

  it.each([
    ["8a", 3],
    ["8b", 3],
    ["8c", 10 / 3],
    ["8d", 10 / 3],
  ])("%s takes one step for n = 1: y₁ = %f", (methodId, y1) => {
    expect(prepare(methodId, { n: "1" }).run().result).toBeCloseTo(y1, 12);
  });

  it("8a diverges at i = 5 for f = y² on [0, 10] with n = 10, keeping rows 0–5", () => {
    const r = prepare("8a", { f: "y^2", T: "10" }).run();
    expect(r.error?.code).toBe("diverged");
    expect(r.error?.i).toBe(5);
    expect(r.rows).toHaveLength(6);
  });

  it.each(["8a", "8b", "8c", "8d"])(
    "%s stops with undefined-value from node 0 for f = √(y − 2)",
    (methodId) => {
      const r = prepare(methodId, { f: "sqrt(y - 2)" }).run();
      expect(r.error).toEqual({ code: "undefined-value", i: 0, x: 0, y: 1 });
      expect(r.rows).toHaveLength(1);
    },
  );

  it("asks for the lab's inputs x₀, y₀, T, n, f, then the optional exact solution", () => {
    for (const m of lab8.methods) {
      expect(m.fields.map((f) => f.id)).toEqual(["x0", "y0", "T", "n", "f", "exact"]);
    }
  });
});

describe("Lab 8 comparisons", () => {
  it("are the second and third numerical examples, node by node, rows in the lab's order", () => {
    expect(lab8.comparisons.map((c) => [c.id, c.kind])).toEqual([
      ["order-2", "nodes"],
      ["order-3", "nodes"],
    ]);
    expect(comparison("order-2").rows).toEqual([
      { methodId: "8a", presetId: "example-heun" },
      { methodId: "8b", presetId: "example-rk2" },
      { methodId: "7a", presetId: "example-euler" },
    ]);
    expect(comparison("order-3").rows).toEqual([
      { methodId: "8c", presetId: "example-simpson" },
      { methodId: "8d", presetId: "example-runge" },
      { methodId: "7a", presetId: "example-euler" },
      { methodId: "8a", presetId: "example-heun" },
      { methodId: "8b", presetId: "example-rk2" },
    ]);
  });

  it("order-2 runs Heun, RK2 and Euler at the 10 nodes; Euler's error at x = 1 is 0.2490787", () => {
    const cells = runNodeComparison(lab8, comparison("order-2"));
    expect(cells.map((cell) => cell?.result.n)).toEqual([10, 10, 10]);
    const [heun, rk2, euler] = cells;
    heun?.result.rows.forEach((row, i) => {
      expect(rk2?.result.rows[i].y).toBeCloseTo(row.y, 12);
    });
    const exact = euler?.exact;
    if (!euler || !exact) throw new Error("no exact solution");
    expect(exact(1) - (euler.result.result ?? Number.NaN)).toBeCloseTo(0.2490787, 6);
  });

  it("order-3 runs five methods with n = 10; the order-3 pair and the order-2 pair agree", () => {
    const cells = runNodeComparison(lab8, comparison("order-3"));
    expect(cells.every((cell) => cell?.result.status === "completed")).toBe(true);
    expect(cells.map((cell) => cell?.result.rows.length)).toEqual([11, 11, 11, 11, 11]);
    const [simpson, rungeCell, euler, heun, rk2] = cells;
    simpson?.result.rows.forEach((row, i) => {
      expect(rungeCell?.result.rows[i].y).toBeCloseTo(row.y, 12);
      expect(rk2?.result.rows[i].y).toBeCloseTo(heun?.result.rows[i].y ?? Number.NaN, 12);
    });
    const errorAtOne = (cell: (typeof cells)[number]) =>
      Math.abs((cell?.exact?.(1) ?? Number.NaN) - (cell?.result.result ?? Number.NaN));
    expect(errorAtOne(simpson)).toBeCloseTo(2.0913195e-4, 10);
    expect(errorAtOne(heun)).toBeCloseTo(8.4019637e-3, 9);
    expect(errorAtOne(euler)).toBeCloseTo(0.2490787, 6);
  });
});
