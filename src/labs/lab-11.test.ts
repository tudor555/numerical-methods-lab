import { describe, expect, it } from "vitest";
import { en } from "@/i18n/en";
import { ro } from "@/i18n/ro";
import { cauchyRun, cauchyView } from "@/test/runs";
import { comparisonInputs, runNodeComparison } from "./compare";
import { lab11 } from "./lab-11";
import { initialLabState, labReducer, toRunView } from "./lab-state";
import { findReadyLab } from "./registry";
import type { FieldValues, NodeComparison } from "./types";

const [method] = lab11.methods;

const prepare = (patch: FieldValues = {}) => {
  const prepared = method.prepare({ ...method.defaults, ...patch });
  if (!prepared.ok) throw new Error(JSON.stringify(prepared.errors));
  return cauchyRun(prepared.prepared);
};

const comparison = (id: string): NodeComparison => {
  const found = lab11.comparisons.find((c) => c.id === id);
  if (found?.kind !== "nodes") throw new Error(id);
  return found;
};

const lab11Texts = (messages: Record<string, string>) =>
  Object.entries(messages).filter(([key]) => key.startsWith("lab11."));

const ex1Values = {
  a: "0",
  b: "1",
  alpha: "1",
  beta: "e",
  n: "10",
  f: "(2/3) e^t + (1/3) x",
  eps: "1e-14",
  maxIter: "1000",
  exact: "e^t",
};

const ex2Values = {
  a: "0",
  b: "pi/4",
  alpha: "1",
  beta: "sqrt(2)/2",
  n: "10",
  f: "-(1/2) cos(t) - (1/2) x",
  eps: "1e-14",
  maxIter: "1000",
  exact: "cos(t)",
};

const lastM = (r: { iterations?: { m: number }[] }) => r.iterations?.at(-1)?.m;

/** The largest |x(tᵢ) − xᵢ| of a run and the node it falls at. */
const largestError = (run: ReturnType<typeof prepare>) => {
  const r = run.run();
  const errors = r.rows.map((row) => Math.abs((run.exact?.(row.x) ?? Number.NaN) - row.y));
  const value = Math.max(...errors);
  return { value, i: errors.indexOf(value), result: r };
};

describe("Lab 11 registry", () => {
  it("is ready at /labs/boundary-value with one tab", () => {
    expect(findReadyLab("boundary-value")).toBe(lab11);
    expect(lab11.number).toBe(11);
    expect(lab11.methods.map((m) => m.id)).toEqual(["11"]);
    expect(lab11.comparisonOnly).toBeUndefined();
  });

  it("is named as the lab names it", () => {
    expect(en[lab11.titleKey]).toBe(
      "Successive approximations for the second-order boundary-value problem",
    );
    expect(ro[lab11.titleKey]).toBe(
      "Metoda aproximațiilor succesive pentru problema bilocală de ordinul doi",
    );
    expect(en[method.titleKey]).toBe(en[lab11.titleKey]);
    expect(ro[method.titleKey]).toBe(ro[lab11.titleKey]);
    expect([en[method.tabKey], ro[method.tabKey]]).toEqual([
      "11 · Successive approximations",
      "11 · Aproximații succesive",
    ]);
    expect(ro[lab11.introKey]).toMatch(/^Rezolvă problema bilocală /);
    expect(ro[lab11.introKey]).toMatch(/Compară apoi /);
  });
});

describe("Lab 11 messages", () => {
  it("never names a lab number, nor an example the lab does not have", () => {
    for (const messages of [en, ro]) {
      for (const [key, text] of lab11Texts(messages)) {
        if (key.endsWith(".tab")) continue;
        expect(text, key).not.toMatch(/\blab(oratorul)? ?\d/i);
        expect(text, key).not.toMatch(/\bex\. ?[3-9]/i);
      }
    }
  });

  it("keeps the examples out of the method explanation: the presets name them", () => {
    for (const messages of [en, ro]) {
      for (const key of Object.keys(messages).filter((k) => k.startsWith("lab11.method."))) {
        if (/\.(tab|title|name)$/.test(key)) continue;
        expect(messages[key as keyof typeof messages], key).not.toMatch(
          /\bex\.|exempl|example|preset/i,
        );
      }
    }
  });

  it("reads the lab's t and x, never Lab 10's y", () => {
    for (const messages of [en, ro]) {
      for (const [key, text] of lab11Texts(messages)) {
        expect(text, key).not.toMatch(/\by[′'[(_ᵢ]|y\[/);
      }
    }
  });

  it("uses the course's terms in Romanian, with every Lab 11 string translated", () => {
    expect(ro["lab11.intro"]).toContain("problema bilocală");
    expect(ro["lab11.intro"]).toContain("metoda aproximațiilor succesive");
    expect(ro["lab11.intro"]).toContain("formulei trapezelor");
    expect(ro["lab11.method.boundary.idea"]).toContain("funcția lui Green");
    expect(ro["lab11.compare.ex1.task"]).toContain("soluției exacte");
    const same = lab11Texts(ro).filter(([key, text]) => en[key as keyof typeof en] === text);
    expect(same.map(([key]) => key)).toEqual(["lab11.preset.ex1", "lab11.preset.ex2"]);
  });

  it("gives n and ε in each task line, as the lab does", () => {
    for (const id of ["ex1", "ex2"]) {
      const key = comparison(id).taskKey;
      for (const messages of [en, ro]) {
        expect(messages[key], key).toContain("n = 10");
        expect(messages[key], key).toContain("ε = 10⁻¹⁴");
      }
    }
  });

  it("gives m and the largest error in each note, as the runs give them", () => {
    expect(comparison("ex1").noteKey).toBe("lab11.compare.ex1.note");
    expect(comparison("ex2").noteKey).toBe("lab11.compare.ex2.note");
    expect(en["lab11.compare.ex1.note"]).toMatch(/m = 11\..*1\.7·10⁻⁴ at t = 0\.5/);
    expect(ro["lab11.compare.ex1.note"]).toMatch(/m = 11\..*1,7·10⁻⁴ în t = 0,5/);
    expect(en["lab11.compare.ex2.note"]).toMatch(/m = 10\..*3\.7·10⁻⁵ at t = π\/8 ≈ 0\.39/);
    expect(ro["lab11.compare.ex2.note"]).toMatch(/m = 10\..*3,7·10⁻⁵ în t = π\/8 ≈ 0,39/);
  });
});

describe("Lab 11 fields", () => {
  it("asks for the lab's inputs a, b, α, β, n, f, ε, then N_max and the optional exact solution", () => {
    expect(method.fields.map((f) => f.id)).toEqual([
      "a",
      "b",
      "alpha",
      "beta",
      "n",
      "f",
      "eps",
      "maxIter",
      "exact",
    ]);
    expect(method.fields.map((f) => f.symbol)).toEqual([
      "a",
      "b",
      "\\alpha = x(a)",
      "\\beta = x(b)",
      "n",
      "f(t, x)",
      "\\varepsilon",
      "N_{\\max}",
      "x(t)",
    ]);
  });

  it("rejects n = 1 and b ≤ a next to their fields", () => {
    const prepared = method.prepare({ ...ex1Values, n: "1", a: "1", b: "0" });
    expect(prepared.ok).toBe(false);
    if (prepared.ok) return;
    expect(prepared.errors.n).toEqual({
      key: "field.error.integer-range",
      params: { min: 2, max: 1000 },
    });
    expect(prepared.errors.b).toEqual({ key: "field.error.greater-than", params: { other: "a" } });
    expect(en["field.error.integer-range"].replace("{min}", "2").replace("{max}", "1000")).toBe(
      "Must be a whole number between 2 and 1000.",
    );
    expect(en["field.error.greater-than"].replace("{other}", "a")).toBe("Must be greater than a.");
  });

  it.each([
    ["n", "1001"],
    ["n", "2.5"],
    ["maxIter", "0"],
    ["maxIter", "10001"],
    ["eps", "1e-16"],
    ["alpha", "2e6"],
    ["beta", "-2e6"],
    ["f", "x + y"],
    ["exact", "x"],
  ])("rejects %s = %s", (field, value) => {
    const prepared = method.prepare({ ...ex1Values, [field]: value });
    expect(prepared.ok).toBe(false);
    if (prepared.ok) return;
    expect(Object.keys(prepared.errors)).toEqual([field]);
  });

  it("accepts n = 2, the caps and a blank exact solution, and marks the run as boundary-value", () => {
    const run = prepare({ n: "2", maxIter: "10000", exact: "" });
    expect(run.exact).toBeUndefined();
    expect(run.eps).toBe(1e-14);
    expect(run.boundaryValue).toBe(true);
    expect(run.run().rows).toHaveLength(3);
  });
});

describe("Lab 11 presets", () => {
  it("lists ex. 1, then ex. 2, with n = 10 and ε = 10⁻¹⁴", () => {
    expect(lab11.presets.map((p) => [p.id, p.methodId, p.tex, p.values])).toEqual([
      ["ex1", "11", "h = \\frac{1}{10},\\ n = 10", ex1Values],
      ["ex2", "11", "h = \\frac{\\pi}{40},\\ n = 10", ex2Values],
    ]);
    expect(lab11.presets.map((p) => en[p.labelKey])).toEqual([
      "Ex. 1: x″ = (2/3)eᵗ + (1/3)x",
      "Ex. 2: x″ = −(1/2)cos t − (1/2)x",
    ]);
  });

  it("opens on ex. 1", () => {
    expect(initialLabState(lab11).presetIds).toEqual({ "11": "ex1" });
  });
});

describe("Lab 11 runs", () => {
  it.each(lab11.presets.map((p) => [p.id, p] as const))(
    "preset %s fills the form, which then runs over the whole grid with ε, as a boundary-value run",
    (_id, p) => {
      const state = labReducer(initialLabState(lab11), { type: "preset", preset: p });
      expect(state.presetIds["11"]).toBe(p.id);
      const prepared = method.prepare(state.values["11"]);
      if (!prepared.ok) throw new Error(JSON.stringify(prepared.errors));
      const view = cauchyView(toRunView(prepared.prepared));
      expect(view.eps).toBe(1e-14);
      expect(view.boundaryValue).toBe(true);
      expect(view.exact).toBeDefined();
      expect(view.result.rows).toHaveLength(11);
      expect(view.result.status).toBe("converged");
    },
  );

  it("ex. 1 stops at m = 11 with x₅ = 1.648890587 and the largest error 1.6932·10⁻⁴", () => {
    const { value, i, result } = largestError(prepare());
    expect(lastM(result)).toBe(11);
    expect(result.rows[5].y).toBeCloseTo(1.648890587, 9);
    expect(i).toBe(5);
    expect(value).toBeCloseTo(1.6932e-4, 8);
    expect(result.rows[10].y).toBe(Math.E);
  });

  it("ex. 2 stops at m = 10 with x₅ = 0.9239169 and the largest error 3.7369·10⁻⁵", () => {
    const { value, i, result } = largestError(prepare(ex2Values));
    expect(lastM(result)).toBe(10);
    expect(result.rows[5].y).toBeCloseTo(0.9239169, 7);
    expect(i).toBe(5);
    expect(value).toBeCloseTo(3.7369e-5, 9);
    expect(result.rows[10]).toEqual({ i: 10, x: Math.PI / 4, y: Math.SQRT2 / 2 });
  });

  it("stops at the cap N_max = 5 with x[5, 5] = 1.648890577", () => {
    const r = prepare({ maxIter: "5" }).run();
    expect(r.status).toBe("max-iterations");
    expect(lastM(r)).toBe(5);
    expect(r.rows[5].y).toBeCloseTo(1.648890577, 9);
  });

  it("stops with undefined-value at m = 1, node 0, for f = √(x − 2)", () => {
    const r = prepare({ f: "sqrt(x - 2)" }).run();
    expect(r.error).toEqual({ code: "undefined-value", m: 1, i: 0, x: 0, y: 1 });
  });

  it("diverges for f = 20x on [0, 1] with α = 0, β = 1", () => {
    const r = prepare({ f: "20 x", alpha: "0", beta: "1", exact: "" }).run();
    expect(r.error?.code).toBe("diverged");
  });

  it("starts the nodes at a: tᵢ = a + i(b − a)/n", () => {
    const r = prepare({ a: "1", b: "2", n: "4", exact: "" }).run();
    expect(r.rows.map((row) => row.x)).toEqual([1, 1.25, 1.5, 1.75, 2]);
  });
});

describe("Lab 11 comparisons", () => {
  it("are ex. 1 and ex. 2, one row each", () => {
    expect(lab11.comparisons.map((c) => [c.id, c.kind])).toEqual([
      ["ex1", "nodes"],
      ["ex2", "nodes"],
    ]);
    expect(comparison("ex1").rows).toEqual([{ methodId: "11", presetId: "ex1" }]);
    expect(comparison("ex2").rows).toEqual([{ methodId: "11", presetId: "ex2" }]);
  });

  it.each([
    ["ex1", 11],
    ["ex2", 10],
  ])("%s runs the preset as a boundary-value run that stops at m = %i", (id, m) => {
    const [cell] = runNodeComparison(lab11, comparison(id));
    expect(cell?.boundaryValue).toBe(true);
    expect(cell?.result.status).toBe("converged");
    expect(lastM(cell?.result ?? {})).toBe(m);
  });

  it("lists each row's inputs in the lab's notation, without ε and N_max", () => {
    const inputs = comparisonInputs(method, ex1Values).map((input) =>
      // math.js writes the constant e as " e"; the extra space does not change the TeX.
      input.kind === "tex" ? input.tex.replace(/\s+/g, " ") : "",
    );
    expect(inputs.slice(0, 4)).toEqual([
      "[a,\\ b] = [0,\\ 1]",
      "\\alpha = x(a) = 1",
      "\\beta = x(b) = e",
      "n = 10",
    ]);
    expect(inputs.slice(4).map((tex) => tex.split(" = ")[0])).toEqual(["f(t, x)", "x(t)"]);
  });
});
