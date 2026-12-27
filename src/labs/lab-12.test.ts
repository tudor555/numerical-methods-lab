import katex from "katex";
import { describe, expect, it } from "vitest";
import { en } from "@/i18n/en";
import { ro } from "@/i18n/ro";
import { cauchyRun, cauchyView } from "@/test/runs";
import { comparisonInputs, runNodeComparison } from "./compare";
import { lab12 } from "./lab-12";
import { initialLabState, labReducer, toRunView } from "./lab-state";
import { findReadyLab } from "./registry";
import type { FieldValues, MethodDefinition, NodeComparison } from "./types";

const [cauchy, green] = lab12.methods;

const prepare = (method: MethodDefinition, patch: FieldValues = {}) => {
  const prepared = method.prepare({ ...method.defaults, ...patch });
  if (!prepared.ok) throw new Error(JSON.stringify(prepared.errors));
  return cauchyRun(prepared.prepared);
};

const comparison = (id: string): NodeComparison => {
  const found = lab12.comparisons.find((c) => c.id === id);
  if (found?.kind !== "nodes") throw new Error(id);
  return found;
};

const lab12Texts = (messages: Record<string, string>, prefix = "lab12.") =>
  Object.entries(messages).filter(([key]) => key.startsWith(prefix));

const cauchyValues = {
  a: "0",
  b: "1",
  y0: "1",
  dy0: "1",
  n: "10",
  f: "(2/3) e^x + (1/3) y",
  eps: "1e-14",
  maxIter: "1000",
  exact: "e^x",
};

const greenValues = {
  a: "0",
  b: "1",
  c: "1",
  d: "1/2",
  w: "-1",
  r: "-1/4",
  n: "10",
  f: "23/(t + 1)^5 + x^5",
  eps: "1e-14",
  maxIter: "1000",
  exact: "1/(t + 1)",
};

const lastM = (r: { iterations?: { m: number }[] }) => r.iterations?.at(-1)?.m;

/** The largest |x(tᵢ) − xᵢ| of a run and the node it falls at. */
const largestError = (run: ReturnType<typeof prepare>) => {
  const r = run.run();
  const errors = r.rows.map((row) => Math.abs((run.exact?.(row.x) ?? Number.NaN) - row.y));
  const value = Math.max(...errors);
  return { value, i: errors.indexOf(value), result: r };
};

describe("Lab 12 registry", () => {
  it("is ready at /labs/green-function with the tabs 12a and 12b", () => {
    expect(findReadyLab("green-function")).toBe(lab12);
    expect(lab12.number).toBe(12);
    expect(lab12.methods.map((m) => m.id)).toEqual(["12a", "12b"]);
    expect(lab12.comparisonOnly).toBeUndefined();
  });

  it("is named as the lab names it", () => {
    expect([en[lab12.titleKey], ro[lab12.titleKey]]).toEqual([
      "Green's function method",
      "Metoda funcției Green",
    ]);
    expect([en[cauchy.titleKey], ro[cauchy.titleKey]]).toEqual([
      "Successive approximations for the second-order Cauchy problem",
      "Metoda aproximațiilor succesive pentru problema Cauchy de ordinul doi",
    ]);
    expect([en[green.titleKey], ro[green.titleKey]]).toEqual([
      "Green's function method for the fourth-order boundary-value problem",
      "Metoda funcției Green pentru problema bilocală de ordinul patru",
    ]);
    expect([en[cauchy.tabKey], ro[cauchy.tabKey]]).toEqual([
      "12a · Successive approximations",
      "12a · Aproximații succesive",
    ]);
    expect([en[green.tabKey], ro[green.tabKey]]).toEqual([
      "12b · Green's function",
      "12b · Funcția Green",
    ]);
    expect(ro[lab12.introKey]).toMatch(/^Rezolvă două probleme /);
    expect(ro[lab12.introKey]).toMatch(/Compară apoi /);
  });
});

describe("Lab 12 messages", () => {
  it("never names a lab number, nor a numbered example", () => {
    for (const messages of [en, ro]) {
      for (const [key, text] of lab12Texts(messages)) {
        if (key.endsWith(".tab")) continue;
        expect(text, key).not.toMatch(/\blab(oratorul)? ?\d/i);
        expect(text, key).not.toMatch(/\bex\. ?\d/i);
      }
    }
  });

  it("keeps the examples out of the method explanations: the presets name them", () => {
    for (const messages of [en, ro]) {
      for (const [key, text] of lab12Texts(messages, "lab12.method.")) {
        if (/\.(tab|title|name)$/.test(key)) continue;
        expect(text, key).not.toMatch(/\bex\.|exempl|example|preset/i);
      }
    }
  });

  it("reads 12b in the lab's t and x, never y", () => {
    for (const messages of [en, ro]) {
      for (const prefix of [
        "lab12.method.green.",
        "lab12.preset.example-green",
        "lab12.compare.example-green",
      ]) {
        for (const [key, text] of lab12Texts(messages, prefix)) {
          expect(text, key).not.toMatch(/\by[′'[(_ᵢ]|y\[/);
        }
      }
    }
  });

  it("shows H and K with (b − a)³/6 in the formula and keeps the explanation short", () => {
    for (const messages of [en, ro]) {
      for (const [key, text] of lab12Texts(messages, "lab12.method.green.")) {
        expect(text, key).not.toMatch(/1\/6|\(b - a\)\^3/);
        if (!/\.(tab|title|name)$/.test(key)) expect(text.length, key).toBeLessThan(260);
      }
    }
    expect(green.explanation[1]).toMatchObject({ kind: "formula" });
    expect(green.explanation[1].kind === "formula" && green.explanation[1].tex).toContain(
      "\\frac{(b - a)^3}{6}",
    );
    expect(green.explanation.map((block) => block.kind)).toEqual([
      "text",
      "formula",
      "text",
      "formula",
      "text",
      "formula",
      "text",
      "text",
    ]);
  });

  it("writes every explanation formula in valid TeX", () => {
    for (const method of lab12.methods) {
      for (const block of method.explanation) {
        if (block.kind !== "formula") continue;
        expect(() => katex.renderToString(block.tex, { throwOnError: true })).not.toThrow();
      }
    }
  });

  it("uses the course's terms in Romanian, with every Lab 12 string translated", () => {
    expect(ro["lab12.intro"]).toContain("problema bilocală");
    expect(ro["lab12.intro"]).toContain("funcției Green");
    expect(ro["lab12.intro"]).toContain("metoda aproximațiilor succesive");
    expect(ro["lab12.method.cauchy.idea"]).toContain("funcția Green");
    expect(ro["lab12.method.green.idea"]).toContain("funcția Green");
    expect(ro["lab12.compare.example-green.task"]).toContain("soluției exacte");
    const same = lab12Texts(ro).filter(([key, text]) => en[key as keyof typeof en] === text);
    expect(same.map(([key]) => key)).toEqual([]);
  });

  it("gives n and ε in each task line, as the lab does", () => {
    for (const id of ["example-cauchy", "example-green"]) {
      const key = comparison(id).taskKey;
      for (const messages of [en, ro]) {
        expect(messages[key], key).toContain("n = 10");
        expect(messages[key], key).toContain("ε = 10⁻¹⁴");
      }
    }
  });

  it("gives m and the errors in each note, as the runs give them", () => {
    expect(en["lab12.compare.example-cauchy.note"]).toMatch(
      /m = 7\..*below eˣ.*1\.7·10⁻⁴ at x = 0\.1 to about 2\.4·10⁻³ at x = 1/,
    );
    expect(ro["lab12.compare.example-cauchy.note"]).toMatch(
      /m = 7\..*sub eˣ.*1,7·10⁻⁴ în x = 0,1 până la aproximativ 2,4·10⁻³ în x = 1/,
    );
    expect(en["lab12.compare.example-green.note"]).toMatch(
      /m = 6\..*below 1\/\(t \+ 1\).*t = 0\.3, about 8\.7·10⁻⁶/,
    );
    expect(ro["lab12.compare.example-green.note"]).toMatch(
      /m = 6\..*sub 1\/\(t \+ 1\).*t = 0,3, de aproximativ 8,7·10⁻⁶/,
    );
  });
});

describe("Lab 12 fields", () => {
  it("asks 12a for a, b, y₀, y₀′, n, f, ε, then N_max and the optional exact solution", () => {
    expect(cauchy.fields.map((f) => f.id)).toEqual([
      "a",
      "b",
      "y0",
      "dy0",
      "n",
      "f",
      "eps",
      "maxIter",
      "exact",
    ]);
    expect(cauchy.fields.map((f) => f.symbol)).toEqual([
      "a",
      "b",
      "y_0 = y(a)",
      "y_0' = y'(a)",
      "n",
      "f(x, y)",
      "\\varepsilon",
      "N_{\\max}",
      "y(x)",
    ]);
  });

  it("asks 12b for a, b, c, d, w, r, n, f, ε, then N_max and the optional exact solution", () => {
    expect(green.fields.map((f) => f.id)).toEqual([
      "a",
      "b",
      "c",
      "d",
      "w",
      "r",
      "n",
      "f",
      "eps",
      "maxIter",
      "exact",
    ]);
    expect(green.fields.map((f) => f.symbol)).toEqual([
      "a",
      "b",
      "c = x(a)",
      "d = x(b)",
      "w = x'(a)",
      "r = x'(b)",
      "n",
      "f(t, x)",
      "\\varepsilon",
      "N_{\\max}",
      "x(t)",
    ]);
  });

  it("rejects 12b's n = 1 and b ≤ a next to their fields", () => {
    const prepared = green.prepare({ ...greenValues, n: "1", a: "1", b: "0" });
    expect(prepared.ok).toBe(false);
    if (prepared.ok) return;
    expect(Object.keys(prepared.errors).sort()).toEqual(["b", "n"]);
    expect(prepared.errors.n).toEqual({
      key: "field.error.integer-range",
      params: { min: 2, max: 1000 },
    });
    expect(prepared.errors.b).toEqual({ key: "field.error.greater-than", params: { other: "a" } });
  });

  it("accepts 12a's n = 1, and rejects its b ≤ a", () => {
    expect(cauchy.prepare({ ...cauchyValues, n: "1" }).ok).toBe(true);
    const prepared = cauchy.prepare({ ...cauchyValues, a: "1", b: "1" });
    expect(prepared.ok).toBe(false);
    if (prepared.ok) return;
    expect(prepared.errors).toEqual({
      b: { key: "field.error.greater-than", params: { other: "a" } },
    });
  });

  it.each([
    ["n", "0"],
    ["n", "1001"],
    ["n", "2.5"],
    ["maxIter", "0"],
    ["maxIter", "10001"],
    ["eps", "1e-16"],
    ["y0", "2e6"],
    ["dy0", "-2e6"],
    ["f", "t + y"],
    ["exact", "y"],
  ])("rejects 12a's %s = %s", (field, value) => {
    const prepared = cauchy.prepare({ ...cauchyValues, [field]: value });
    expect(prepared.ok).toBe(false);
    if (prepared.ok) return;
    expect(Object.keys(prepared.errors)).toEqual([field]);
  });

  it.each([
    ["n", "1001"],
    ["maxIter", "10001"],
    ["c", "2e6"],
    ["d", "-2e6"],
    ["w", "2e6"],
    ["r", "-2e6"],
    ["f", "x + y"],
    ["exact", "x"],
  ])("rejects 12b's %s = %s", (field, value) => {
    const prepared = green.prepare({ ...greenValues, [field]: value });
    expect(prepared.ok).toBe(false);
    if (prepared.ok) return;
    expect(Object.keys(prepared.errors)).toEqual([field]);
  });

  it("runs 12a in x/y with ε, and 12b as a boundary-value run with ε", () => {
    const first = prepare(cauchy, { exact: "" });
    expect(first.exact).toBeUndefined();
    expect(first.eps).toBe(1e-14);
    expect(first.boundaryValue).toBeUndefined();
    const second = prepare(green, { n: "2", maxIter: "10000", exact: "" });
    expect(second.exact).toBeUndefined();
    expect(second.eps).toBe(1e-14);
    expect(second.boundaryValue).toBe(true);
    expect(second.run().rows).toHaveLength(3);
  });
});

describe("Lab 12 presets", () => {
  it("lists 12a's example, then 12b's, with n = 10 and ε = 10⁻¹⁴", () => {
    expect(lab12.presets.map((p) => [p.id, p.methodId, p.tex, p.values])).toEqual([
      ["example-cauchy", "12a", "h = \\frac{1}{10},\\ n = 10", cauchyValues],
      ["example-green", "12b", "h = \\frac{1}{10},\\ n = 10", greenValues],
    ]);
    expect(lab12.presets.map((p) => en[p.labelKey])).toEqual([
      "Numerical example: y″ = (2/3)eˣ + (1/3)y",
      "Numerical example: x⁗ = 23/(t + 1)⁵ + x⁵",
    ]);
  });

  it("opens each tab on its example", () => {
    expect(initialLabState(lab12).presetIds).toEqual({
      "12a": "example-cauchy",
      "12b": "example-green",
    });
  });
});

describe("Lab 12 runs", () => {
  it.each(lab12.presets.map((p) => [p.id, p] as const))(
    "preset %s fills its tab's form, which then runs over the whole grid with ε",
    (_id, p) => {
      const state = labReducer(initialLabState(lab12), { type: "preset", preset: p });
      expect(state.presetIds[p.methodId]).toBe(p.id);
      const method = p.methodId === "12a" ? cauchy : green;
      const prepared = method.prepare(state.values[p.methodId]);
      if (!prepared.ok) throw new Error(JSON.stringify(prepared.errors));
      const view = cauchyView(toRunView(prepared.prepared));
      expect(view.eps).toBe(1e-14);
      expect(view.boundaryValue).toBe(p.methodId === "12b" ? true : undefined);
      expect(view.exact).toBeDefined();
      expect(view.result.rows).toHaveLength(11);
      expect(view.result.status).toBe("converged");
    },
  );

  it("12a's example stops at m = 7 with y₁₀ ≈ 2.7159100 and the error ≈ 2.37·10⁻³ at x = 1", () => {
    const { value, i, result } = largestError(prepare(cauchy));
    expect(lastM(result)).toBe(7);
    expect(result.result).toBeCloseTo(2.71591, 7);
    expect(i).toBe(10);
    expect(value).toBeCloseTo(2.3718e-3, 7);
  });

  it("12b's example stops at m = 6 with x₅ ≈ 0.6666595 and the largest error ≈ 8.68·10⁻⁶", () => {
    const { value, i, result } = largestError(prepare(green));
    expect(lastM(result)).toBe(6);
    expect(result.rows[5].y).toBeCloseTo(0.6666595, 7);
    expect(i).toBe(3);
    expect(value).toBeCloseTo(8.68e-6, 8);
    expect(result.rows[0]).toEqual({ i: 0, x: 0, y: 1 });
    expect(result.rows[10]).toEqual({ i: 10, x: 1, y: 0.5 });
  });

  it("stops 12a at the cap N_max = 5 and 12a's f = √(y − 2) at m = 1, node 1", () => {
    const capped = prepare(cauchy, { maxIter: "5" }).run();
    expect(capped.status).toBe("max-iterations");
    expect(lastM(capped)).toBe(5);
    const undefinedValue = prepare(cauchy, { f: "sqrt(y - 2)" }).run();
    expect(undefinedValue.error).toEqual({ code: "undefined-value", m: 1, i: 1, x: 0.1, y: 1.1 });
  });

  it("stops 12b's f = √(x − 2) at m = 1, node 0, and lets f = 1000x diverge", () => {
    const undefinedValue = prepare(green, { f: "sqrt(x - 2)" }).run();
    expect(undefinedValue.error).toEqual({ code: "undefined-value", m: 1, i: 0, x: 0, y: 1 });
    const diverged = prepare(green, { f: "1000 x", c: "0", d: "1", w: "0", r: "0", exact: "" });
    expect(diverged.run().error?.code).toBe("diverged");
  });
});

describe("Lab 12 comparisons", () => {
  it("are 12a's example, then 12b's, one row each", () => {
    expect(lab12.comparisons.map((c) => [c.id, c.kind])).toEqual([
      ["example-cauchy", "nodes"],
      ["example-green", "nodes"],
    ]);
    expect(comparison("example-cauchy").rows).toEqual([
      { methodId: "12a", presetId: "example-cauchy" },
    ]);
    expect(comparison("example-green").rows).toEqual([
      { methodId: "12b", presetId: "example-green" },
    ]);
  });

  it.each([
    ["example-cauchy", 7, undefined],
    ["example-green", 6, true],
  ])("%s runs its preset and stops at m = %i", (id, m, boundaryValue) => {
    const [cell] = runNodeComparison(lab12, comparison(id));
    expect(cell?.boundaryValue).toBe(boundaryValue);
    expect(cell?.result.status).toBe("converged");
    expect(lastM(cell?.result ?? {})).toBe(m);
  });

  it("lists each row's inputs in the lab's notation, without ε and N_max", () => {
    const symbols = (method: MethodDefinition, values: FieldValues) =>
      comparisonInputs(method, values).map((input) =>
        input.kind === "tex" ? input.tex.split(" = ").slice(0, -1).join(" = ") : "",
      );
    expect(symbols(cauchy, cauchyValues)).toEqual([
      "[a,\\ b]",
      "y_0 = y(a)",
      "y_0' = y'(a)",
      "n",
      "f(x, y)",
      "y(x)",
    ]);
    expect(symbols(green, greenValues)).toEqual([
      "[a,\\ b]",
      "c = x(a)",
      "d = x(b)",
      "w = x'(a)",
      "r = x'(b)",
      "n",
      "f(t, x)",
      "x(t)",
    ]);
  });
});
