import katex from "katex";
import { describe, expect, it } from "vitest";
import { en } from "@/i18n/en";
import { ro } from "@/i18n/ro";
import { cauchyRun, cauchyView } from "@/test/runs";
import { comparisonInputs, runNodeComparison } from "./compare";
import { lab13 } from "./lab-13";
import { initialLabState, labReducer, toRunView } from "./lab-state";
import { findReadyLab } from "./registry";
import type { FieldValues } from "./types";

const [method] = lab13.methods;
const [comparison] = lab13.comparisons;

const exampleValues = {
  a: "0",
  b: "pi",
  n: "10",
  r: "1",
  f: "2 e^(-t) cos(t) + e^(-t) sin(t)",
  exact: "e^(-t) sin(t)",
};

const prepare = (patch: FieldValues = {}) => {
  const prepared = method.prepare({ ...method.defaults, ...patch });
  if (!prepared.ok) throw new Error(JSON.stringify(prepared.errors));
  return cauchyRun(prepared.prepared);
};

const lab13Texts = (messages: Record<string, string>, prefix = "lab13.") =>
  Object.entries(messages).filter(([key]) => key.startsWith(prefix));

describe("Lab 13 registry", () => {
  it("is ready at /labs/finite-differences with one tab", () => {
    expect(findReadyLab("finite-differences")).toBe(lab13);
    expect(lab13.number).toBe(13);
    expect(lab13.methods.map((m) => m.id)).toEqual(["13"]);
    expect(lab13.comparisonOnly).toBeUndefined();
  });

  it("is named as the lab names it", () => {
    expect([en[lab13.titleKey], ro[lab13.titleKey]]).toEqual([
      "Finite differences",
      "Metoda diferențelor finite",
    ]);
    expect([en[method.titleKey], ro[method.titleKey]]).toEqual([
      "Finite differences for the linear second-order boundary-value problem",
      "Metoda diferențelor finite pentru problema bilocală liniară de ordinul doi",
    ]);
    expect([en[method.tabKey], ro[method.tabKey]]).toEqual([
      "13 · Finite differences",
      "13 · Diferențe finite",
    ]);
  });
});

describe("Lab 13 messages", () => {
  it("never names a lab number, nor a numbered example", () => {
    for (const messages of [en, ro]) {
      for (const [key, text] of lab13Texts(messages)) {
        if (key.endsWith(".tab")) continue;
        expect(text, key).not.toMatch(/\blab(oratorul)? ?\d/i);
        expect(text, key).not.toMatch(/\bex\. ?\d/i);
      }
    }
  });

  it("keeps the explanation short, without the examples or a remark on the source", () => {
    for (const messages of [en, ro]) {
      for (const [key, text] of lab13Texts(messages, "lab13.method.")) {
        if (/\.(tab|title|name)$/.test(key)) continue;
        expect(text, key).not.toMatch(/\bex\.|exempl|example|preset|typo|greșeal/i);
        expect(text.length, key).toBeLessThan(300);
      }
    }
  });

  it("shows the sweep with p₁ = ff₁/y₁, and says that vᵢ appears as xᵢ", () => {
    const formulas = method.explanation.flatMap((block) =>
      block.kind === "formula" ? [block.tex] : [],
    );
    expect(formulas).toHaveLength(3);
    expect(formulas[1]).toContain("p_1 = \\frac{\\mathit{ff}_1}{y_1}");
    formulas.forEach((tex) =>
      expect(() => katex.renderToString(tex, { throwOnError: true })).not.toThrow(),
    );
    expect(en["lab13.method.differences.substitution"]).toContain("show $v_i$ as $x_i$");
    expect(ro["lab13.method.differences.substitution"]).toContain("$v_i$ apare ca $x_i$");
  });

  it("uses the course's terms in Romanian, with every Lab 13 string translated", () => {
    expect(ro["lab13.intro"]).toContain("problema bilocală");
    expect(ro["lab13.intro"]).toContain("sistem tridiagonal");
    expect(ro["lab13.intro"]).toContain("metoda eliminării a lui Gauss");
    const same = lab13Texts(ro).filter(([key, text]) => en[key as keyof typeof en] === text);
    expect(same).toEqual([]);
  });

  it("gives n in the task line, and the largest error in the note, as the run gives them", () => {
    for (const messages of [en, ro]) {
      expect(messages[comparison.taskKey]).toContain("n = 10");
    }
    expect(en["lab13.compare.example.note"]).toContain("4.2·10⁻³ at t = 2π/5 ≈ 1.26");
    expect(ro["lab13.compare.example.note"]).toContain("4,2·10⁻³ în t = 2π/5 ≈ 1,26");
  });
});

describe("Lab 13 fields", () => {
  it("asks for the lab's inputs a, b, n, r, f, then the optional exact solution", () => {
    expect(method.fields.map((f) => [f.id, f.symbol])).toEqual([
      ["a", "a"],
      ["b", "b"],
      ["n", "n"],
      ["r", "r(t)"],
      ["f", "f(t)"],
      ["exact", "x(t)"],
    ]);
  });

  it("F1: rejects n = 1, b ≤ a and an r typed with x next to their fields", () => {
    const prepared = method.prepare({ ...exampleValues, n: "1", a: "1", b: "1", r: "x" });
    expect(prepared.ok).toBe(false);
    if (prepared.ok) return;
    expect(prepared.errors).toEqual({
      n: { key: "field.error.integer-range", params: { min: 2, max: 10000 } },
      b: { key: "field.error.greater-than", params: { other: "a" } },
      r: expect.objectContaining({ key: "field.error.unknown-symbol" }),
    });
  });

  it.each([
    ["n", "10001"],
    ["n", "2.5"],
    ["a", "-2e6"],
    ["b", "2e6"],
    ["r", ""],
    ["f", "x"],
    ["exact", "x"],
  ])("rejects %s = %s", (field, value) => {
    const prepared = method.prepare({ ...exampleValues, [field]: value });
    expect(prepared.ok).toBe(false);
    if (prepared.ok) return;
    expect(Object.keys(prepared.errors)).toEqual([field]);
  });

  it("accepts n = 2 and n = 10 000, a negative r and a blank exact solution", () => {
    expect(prepare({ n: "2" }).run().rows).toHaveLength(3);
    expect(prepare({ n: "10000" }).run().rows).toHaveLength(10001);
    const run = prepare({ r: "-1/2", exact: "" });
    expect(run.exact).toBeUndefined();
    expect(run.run().status).toBe("completed");
  });
});

describe("Lab 13 preset and comparison", () => {
  it("has the numerical example, on which the tab opens", () => {
    expect(lab13.presets.map((p) => [p.id, p.methodId, p.values])).toEqual([
      ["example", "13", exampleValues],
    ]);
    expect([en[lab13.presets[0].labelKey], ro[lab13.presets[0].labelKey]]).toEqual([
      "Numerical example: −x″ + x = 2e⁻ᵗcos t + e⁻ᵗsin t",
      "Exemplu numeric: −x″ + x = 2e⁻ᵗcos t + e⁻ᵗsin t",
    ]);
    expect(initialLabState(lab13).presetIds).toEqual({ "13": "example" });
  });

  it("runs the preset from the form as a boundary-value run without ε", () => {
    const state = labReducer(initialLabState(lab13), { type: "preset", preset: lab13.presets[0] });
    const prepared = method.prepare(state.values["13"]);
    if (!prepared.ok) throw new Error(JSON.stringify(prepared.errors));
    const view = cauchyView(toRunView(prepared.prepared));
    expect(view.eps).toBeUndefined();
    expect(view.boundaryValue).toBe(true);
    expect(view.result.status).toBe("completed");
    expect(view.result.rows[5].y).toBeCloseTo(0.204004053, 9);
  });

  it("compares the example with the exact solution, in one row", () => {
    expect(lab13.comparisons.map((c) => [c.id, c.kind, c.rows])).toEqual([
      ["example", "nodes", [{ methodId: "13", presetId: "example" }]],
    ]);
    if (comparison.kind !== "nodes") throw new Error("expected a node comparison");
    const [cell] = runNodeComparison(lab13, comparison);
    expect(cell?.boundaryValue).toBe(true);
    expect(cell?.result.status).toBe("completed");
    const inputs = comparisonInputs(method, exampleValues).map((input) =>
      input.kind === "tex" ? input.tex.split(" = ")[0] : "",
    );
    expect(inputs).toEqual(["[a,\\ b]", "n", "r(t)", "f(t)", "x(t)"]);
  });
});
