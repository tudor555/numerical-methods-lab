import { describe, expect, it } from "vitest";
import { en } from "@/i18n/en";
import { ro } from "@/i18n/ro";
import { cauchyRun, cauchyView } from "@/test/runs";
import { comparisonInputs, findComparisonMethod, runNodeComparison } from "./compare";
import { lab10 } from "./lab-10";
import { lab9, rungeKutta4Method } from "./lab-9";
import { initialLabState, labReducer, toRunView } from "./lab-state";
import { findReadyLab } from "./registry";
import type { FieldValues, NodeComparison } from "./types";

const [method] = lab10.methods;

const prepare = (patch: FieldValues = {}) => {
  const prepared = method.prepare({ ...method.defaults, ...patch });
  if (!prepared.ok) throw new Error(JSON.stringify(prepared.errors));
  return cauchyRun(prepared.prepared);
};

const comparison = (id: string): NodeComparison => {
  const found = lab10.comparisons.find((c) => c.id === id);
  if (found?.kind !== "nodes") throw new Error(id);
  return found;
};

const lab10Texts = (messages: Record<string, string>) =>
  Object.entries(messages).filter(([key]) => key.startsWith("lab10."));

const ex1Values = {
  a: "0",
  b: "1",
  y0: "1",
  n: "10",
  f: "y + x",
  eps: "1e-14",
  maxIter: "1000",
  exact: "2 e^x - x - 1",
};

const ex2Values = {
  a: "0",
  b: "4",
  y0: "0",
  n: "16",
  f: "1/(1 + x^2) - 2 y^2",
  eps: "1e-14",
  maxIter: "1000",
  exact: "x/(1 + x^2)",
};

const EX1_TEX = "h = \\frac{1}{10},\\ n = 10";

const lastM = (r: { iterations?: { m: number }[] }) => r.iterations?.at(-1)?.m;

describe("Lab 10 registry", () => {
  it("is ready at /labs/picard with one tab", () => {
    expect(findReadyLab("picard")).toBe(lab10);
    expect(lab10.number).toBe(10);
    expect(lab10.methods.map((m) => m.id)).toEqual(["10"]);
  });

  it("borrows the classic Runge–Kutta method for the comparison only, on ex. 1", () => {
    expect(lab10.comparisonOnly?.methods).toEqual([rungeKutta4Method]);
    expect(lab9.methods[0]).toBe(rungeKutta4Method);
    expect(lab10.comparisonOnly?.presets).toEqual([
      {
        id: "ex1-rk4",
        methodId: "9a",
        tex: EX1_TEX,
        values: { x0: "0", y0: "1", T: "1", n: "10", f: "y + x", exact: "2 e^x - x - 1" },
      },
    ]);
    expect(lab10.presets.every((p) => p.methodId === "10")).toBe(true);
    expect(findComparisonMethod(lab10, "9a")).toBe(rungeKutta4Method);
  });

  it("is named as the lab names it", () => {
    expect(en[lab10.titleKey]).toBe("Successive approximations for the first-order Cauchy problem");
    expect(ro[lab10.titleKey]).toBe(
      "Metoda aproximațiilor succesive pentru problema Cauchy de ordinul întâi",
    );
    expect(en[method.titleKey]).toBe(en[lab10.titleKey]);
    expect(ro[method.titleKey]).toBe(ro[lab10.titleKey]);
    expect([en[method.tabKey], ro[method.tabKey]]).toEqual([
      "10 · Successive approximations",
      "10 · Aproximații succesive",
    ]);
    expect([en[method.nameKey], ro[method.nameKey]]).toEqual([
      "Successive approximations",
      "Metoda aproximațiilor succesive",
    ]);
    expect(ro[lab10.introKey]).toMatch(/^Rezolvă problema Cauchy /);
    expect(ro[lab10.introKey]).toMatch(/Compară apoi /);
  });
});

describe("Lab 10 messages", () => {
  it("never names a lab number, nor an example the lab does not have", () => {
    for (const messages of [en, ro]) {
      for (const [key, text] of lab10Texts(messages)) {
        if (key.endsWith(".tab")) continue;
        expect(text, key).not.toMatch(/\blab(oratorul)? ?\d/i);
        expect(text, key).not.toMatch(/\bex\. ?[3-9]/i);
      }
    }
  });

  it("keeps the examples out of the method explanation: the presets name them", () => {
    for (const messages of [en, ro]) {
      for (const key of Object.keys(messages).filter((k) => k.startsWith("lab10.method."))) {
        if (/\.(tab|title|name)$/.test(key)) continue;
        expect(messages[key as keyof typeof messages], key).not.toMatch(
          /\bex\.|exempl|example|preset/i,
        );
      }
    }
  });

  it("uses the course's terms in Romanian", () => {
    expect(ro["lab10.intro"]).toContain("metoda aproximațiilor succesive");
    expect(ro["lab10.intro"]).toContain("formula trapezelor");
    expect(ro["lab10.method.picard.steps"]).toContain("$\\varepsilon$");
    expect(ro["lab10.compare.ex1.task"]).toContain("soluția exactă");
  });

  it("gives m and the errors in the ex. 1 note, as the runs give them", () => {
    expect(comparison("ex1").noteKey).toBe("lab10.compare.ex1.note");
    expect(en["lab10.compare.ex1.note"]).toMatch(
      /m = 18 .*m = 17 .*4\.5·10⁻³.*1\.1·10⁻³.*4\.2·10⁻⁶/,
    );
    expect(ro["lab10.compare.ex1.note"]).toMatch(/m = 18 .*m = 17 .*4,5·10⁻³.*1,1·10⁻³.*4,2·10⁻⁶/);
  });

  it("tells, in the ex. 2 note, where the iterations blow up and that the near nodes settle", () => {
    expect(comparison("ex2").noteKey).toBe("lab10.compare.ex2.note");
    expect(en["lab10.compare.ex2.note"]).toMatch(/m = 10.*x = 3\.25.*x = 1\.5.*x = 2\.75.*m = 38/);
    expect(ro["lab10.compare.ex2.note"]).toMatch(/m = 10.*x = 3,25.*x = 1,5.*x = 2,75.*m = 38/);
  });
});

describe("Lab 10 fields", () => {
  it("asks for the lab's inputs a, b, y₀, n, f, ε, then N_max and the optional exact solution", () => {
    expect(method.fields.map((f) => f.id)).toEqual([
      "a",
      "b",
      "y0",
      "n",
      "f",
      "eps",
      "maxIter",
      "exact",
    ]);
    expect(method.fields.find((f) => f.id === "y0")?.symbol).toBe("y_0 = y(a)");
  });

  it("rejects b ≤ a next to b", () => {
    const prepared = method.prepare({ ...ex1Values, a: "1", b: "0" });
    expect(prepared.ok).toBe(false);
    if (prepared.ok) return;
    expect(prepared.errors.b).toEqual({ key: "field.error.greater-than", params: { other: "a" } });
    expect(en["field.error.greater-than"].replace("{other}", "a")).toBe("Must be greater than a.");
  });

  it.each([
    ["n", "0"],
    ["n", "1001"],
    ["n", "2.5"],
    ["maxIter", "0"],
    ["maxIter", "10001"],
    ["eps", "1e-16"],
    ["eps", "2"],
  ])("rejects %s = %s", (field, value) => {
    const prepared = method.prepare({ ...ex1Values, [field]: value });
    expect(prepared.ok).toBe(false);
    if (prepared.ok) return;
    expect(Object.keys(prepared.errors)).toEqual([field]);
  });

  it("accepts the caps n = 1000 and N_max = 10 000, and a blank exact solution", () => {
    const run = prepare({ n: "1000", maxIter: "10000", exact: "" });
    expect(run.exact).toBeUndefined();
    expect(run.eps).toBe(1e-14);
  });
});

describe("Lab 10 presets", () => {
  it("lists ex. 1 with n = 10 and n = 20, then ex. 2", () => {
    expect(lab10.presets.map((p) => [p.id, p.methodId, p.tex, p.values])).toEqual([
      ["ex1", "10", EX1_TEX, ex1Values],
      ["ex1-n20", "10", "h = \\frac{1}{20},\\ n = 20", { ...ex1Values, n: "20" }],
      ["ex2", "10", "h = \\frac{1}{4},\\ n = 16", ex2Values],
    ]);
    expect(lab10.presets.map((p) => en[p.labelKey])).toEqual([
      "Ex. 1: y′ = y + x, n = 10",
      "Ex. 1: y′ = y + x, n = 20",
      "Ex. 2: y′ = 1/(1 + x²) − 2y², n = 16",
    ]);
    expect(lab10.presets.map((p) => ro[p.labelKey])).toEqual([
      "Ex. 1: y′ = y + x, n = 10",
      "Ex. 1: y′ = y + x, n = 20",
      "Ex. 2: y′ = 1/(1 + x²) − 2y², n = 16",
    ]);
  });

  it("opens on ex. 1", () => {
    expect(initialLabState(lab10).presetIds).toEqual({ "10": "ex1" });
  });
});

describe("Lab 10 runs", () => {
  it.each(lab10.presets.map((p) => [p.id, p] as const))(
    "preset %s fills the form, which then runs over the whole grid with ε",
    (_id, p) => {
      const state = labReducer(initialLabState(lab10), { type: "preset", preset: p });
      expect(state.presetIds["10"]).toBe(p.id);
      const prepared = method.prepare(state.values["10"]);
      if (!prepared.ok) throw new Error(JSON.stringify(prepared.errors));
      const view = cauchyView(toRunView(prepared.prepared));
      expect(view.eps).toBe(1e-14);
      expect(view.exact).toBeDefined();
      expect(view.result.rows).toHaveLength(Number(p.values.n) + 1);
      expect(view.result.h).toBe(Number(p.values.b) / Number(p.values.n));
      expect(view.result.iterations?.length).toBeGreaterThan(0);
    },
  );

  it("ex. 1 stops at m = 18 with y₁₀ = 3.4411028 and error 4.5392·10⁻³", () => {
    const run = prepare();
    const r = run.run();
    expect(r.status).toBe("converged");
    expect(lastM(r)).toBe(18);
    expect(r.result).toBeCloseTo(3.4411028, 7);
    expect((r.result ?? 0) - (run.exact?.(1) ?? 0)).toBeCloseTo(4.5392e-3, 7);
  });

  it("ex. 1 with n = 20 stops at m = 17 with y₂₀ = 3.4376968 and error 1.1332·10⁻³", () => {
    const run = prepare({ n: "20" });
    const r = run.run();
    expect(lastM(r)).toBe(17);
    expect(r.result).toBeCloseTo(3.4376968, 7);
    expect((r.result ?? 0) - (run.exact?.(1) ?? 0)).toBeCloseTo(1.1332e-3, 7);
  });

  it("ex. 2 diverges at m = 10, node 13 (x = 3.25)", () => {
    const r = prepare(ex2Values).run();
    expect(r.status).toBe("error");
    expect(r.error).toMatchObject({ code: "diverged", m: 10, i: 13, x: 3.25 });
  });

  it("stops at the cap N_max = 5 with y₁₀ = 3.4390319", () => {
    const r = prepare({ maxIter: "5" }).run();
    expect(r.status).toBe("max-iterations");
    expect(lastM(r)).toBe(5);
    expect(r.result).toBeCloseTo(3.4390319, 7);
  });

  it("starts the nodes at a: xᵢ = a + i·h", () => {
    const r = prepare({ a: "1", b: "2", n: "4", exact: "" }).run();
    expect(r.rows.map((row) => row.x)).toEqual([1, 1.25, 1.5, 1.75, 2]);
  });
});

describe("Lab 10 comparisons", () => {
  it("are ex. 1 and ex. 2, rows in the lab's order", () => {
    expect(lab10.comparisons.map((c) => [c.id, c.kind])).toEqual([
      ["ex1", "nodes"],
      ["ex2", "nodes"],
    ]);
    expect(comparison("ex1").rows).toEqual([
      { methodId: "10", presetId: "ex1" },
      { methodId: "9a", presetId: "ex1-rk4" },
      { methodId: "10", presetId: "ex1-n20" },
    ]);
    expect(comparison("ex2").rows).toEqual([{ methodId: "10", presetId: "ex2" }]);
  });

  it("ex1 runs n = 10, RK4 and n = 20, with the errors of the note", () => {
    const [n10, rk4, n20] = runNodeComparison(lab10, comparison("ex1"));
    const errorAtOne = (cell: typeof n10) =>
      Math.abs((cell?.exact?.(1) ?? Number.NaN) - (cell?.result.result ?? Number.NaN));
    expect([lastM(n10?.result ?? {}), lastM(n20?.result ?? {})]).toEqual([18, 17]);
    expect(rk4?.result.iterations).toBeUndefined();
    expect(errorAtOne(n10)).toBeCloseTo(4.5392e-3, 7);
    expect(errorAtOne(rk4)).toBeCloseTo(4.1686e-6, 10);
    expect(errorAtOne(n20)).toBeCloseTo(1.1332e-3, 7);
  });

  it("ex2 keeps iteration 10 at all 16 nodes", () => {
    const [cell] = runNodeComparison(lab10, comparison("ex2"));
    expect(cell?.result.status).toBe("error");
    expect(cell?.result.rows).toHaveLength(17);
    expect(lastM(cell?.result ?? {})).toBe(10);
  });

  it("lists each row's inputs in the lab's notation, without ε and N_max", () => {
    const texts = (methodId: string, values: FieldValues) => {
      const m = findComparisonMethod(lab10, methodId);
      if (!m) throw new Error(methodId);
      return comparisonInputs(m, values).map((input) => (input.kind === "tex" ? input.tex : ""));
    };
    const inputs = texts("10", ex1Values);
    expect(inputs.slice(0, 3)).toEqual(["[a,\\ b] = [0,\\ 1]", "y_0 = y(a) = 1", "n = 10"]);
    expect(inputs.slice(3).map((tex) => tex.split(" = ")[0])).toEqual(["f(x, y)", "y(x)"]);
  });
});
