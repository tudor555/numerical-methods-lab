import { describe, expect, it, vi } from "vitest";
import { lab1 } from "@/labs/lab-1";
import { lab2 } from "@/labs/lab-2";
import { lab3 } from "@/labs/lab-3";
import { lab4 } from "@/labs/lab-4";
import { lab5 } from "@/labs/lab-5";
import { lab6 } from "@/labs/lab-6";
import { lab7 } from "@/labs/lab-7";
import { lab8 } from "@/labs/lab-8";
import { lab9 } from "@/labs/lab-9";
import { lab10 } from "@/labs/lab-10";
import { lab11 } from "@/labs/lab-11";
import { lab13 } from "@/labs/lab-13";
import { runComparison, runNodeComparison, type NodeComparisonCell } from "@/labs/compare";
import type { NodeComparison } from "@/labs/types";
import { en } from "@/i18n/en";
import { ro } from "@/i18n/ro";
import type { CauchyMethodError, CauchyRunResult, ScalarRunResult } from "@/lib/methods/types";
import { count, elements, render, texOf, textOf } from "@/test/render";

// Server rendering has no viewport, so the screen width is set here; both default to a desktop.
const screen = vi.hoisted(() => ({ phone: false, belowLarge: false }));
vi.mock("./table-layout", async (original) => ({
  ...(await original<typeof import("./table-layout")>()),
  useIsPhone: () => screen.phone,
  useIsBelowLarge: () => screen.belowLarge,
}));
vi.mock("./plotly-chart", () => ({
  PlotlyChart: ({ title, spec }: { title: string; spec: { traces: { name?: string }[] } }) => (
    <figure data-traces={spec.traces.map((t) => t.name ?? "").join("|")}>{title}</figure>
  ),
}));
import {
  ComparisonPanel,
  ComparisonResults,
  NodeComparisonResults,
  sharedNodes,
  stoppedKey,
} from "./comparison-panel";

const cards = (html: string) =>
  html.split('<div class="border-border bg-card flex min-w-0 flex-col gap-4').slice(1);

describe("ComparisonPanel", () => {
  it("leaves a row out of the inputs when its method or preset is unknown", () => {
    const comparison = {
      ...lab1.comparisons[0],
      rows: [
        { methodId: "nope", presetId: "ex1" },
        { methodId: "1a", presetId: "nope" },
        { methodId: "1a", presetId: "ex1" },
      ],
    };
    const html = render(<ComparisonPanel lab={{ ...lab1, comparisons: [comparison] }} />);
    expect(elements(html, "dt").map(textOf)).toEqual(["Tangent method", "Precision"]);
  });

  it("shows one card per comparison, in the lab's order", () => {
    const html = render(<ComparisonPanel lab={lab1} />);
    expect(cards(html)).toHaveLength(lab1.comparisons.length);
    expect(elements(html, "h3").map(textOf)).toEqual([
      "Ex. 1: x³ − x − 1 = 0",
      "Ex. 2: x⁵ − 5x + 1 = 0 on (−1, 1)",
      "Ex. 3: Kepler's equation, x = sin x + 0.25",
      "Computing roots: √2, √3, √5",
    ]);
  });

  it.each([
    ["en", "Lab task:", "Run comparison", "Approximate the real root with ε = 10⁻⁴"],
    ["ro", "Cerința:", "Compară", "Ex. 1: x³ − x − 1 = 0"],
  ] as const)("in %s, each card shows the lab task and a run button", (lang, task, run, first) => {
    const all = cards(render(<ComparisonPanel lab={lab1} />, lang));
    expect(textOf(all[0])).toContain(first);
    for (const card of all) {
      expect(textOf(card)).toContain(task);
      const buttons = elements(card, "button");
      expect(buttons).toHaveLength(1);
      expect(textOf(buttons[0])).toBe(run);
      expect(buttons[0]).toContain('data-variant="default"');
    }
  });

  it("shows no results before a comparison runs", () => {
    const html = render(<ComparisonPanel lab={lab1} />);
    expect(html).not.toContain("<ul");
    // Not "\\varepsilon = …" from the inputs: an n tile starts the word.
    expect(textOf(html)).not.toMatch(/(^|[^a-z])n = \d/);
    expect(textOf(html)).not.toContain("Each cell shows");
  });
});

describe("ComparisonResults", () => {
  const comparison = (id: string) => {
    const found = lab1.comparisons.find((c) => c.id === id);
    if (!found) throw new Error(id);
    return found;
  };
  const results = (id: string, lang: "en" | "ro" = "en") =>
    render(
      <ComparisonResults
        lab={lab1}
        comparison={comparison(id)}
        cells={runComparison(lab1, comparison(id))}
      />,
      lang,
    );

  it("shows n and the last iterate for every ε, in order", () => {
    const text = textOf(results("ex1"));
    expect(text).toContain("Tangent method");
    expect(text.indexOf("n = 5")).toBeLessThan(text.indexOf("n = 6"));
    expect(text.indexOf("n = 6")).toBeLessThan(text.indexOf("n = 7"));
    expect(text).toContain("1.32471795724");
    expect(text).toContain("the final xₙ.");
    expect(text).not.toContain("(xₙ, yₙ)");
  });

  it("labels each tile with its ε and repeats the ε values in a shared header", () => {
    const tex = texOf(results("ex1"));
    // Three ε in the header plus one per tile.
    expect(tex.filter((t) => t.startsWith("\\varepsilon = 10^{-4}"))).toHaveLength(2);
    expect(tex.filter((t) => t.startsWith("\\varepsilon = 10^{-12}"))).toHaveLength(2);
  });

  it("marks a failed run as an error tile, with the reason for screen readers", () => {
    const html = results("ex2");
    expect(count(html, "bg-error/10")).toBe(3);
    expect(textOf(html)).toContain("Error");
    expect(textOf(html)).toContain("The derivative is zero");
    // The x₀ = 0 row still converges.
    expect(textOf(html)).toContain("n = 4");
  });

  it("speaks Romanian", () => {
    const text = textOf(results("ex2", "ro"));
    expect(text).toContain("Eroare");
    expect(text).toContain("Metoda tangentei");
    expect(text).toContain("Fiecare celulă arată numărul de iterații");
  });

  it("flags a run that hit the iteration cap, and shows a dash for a missing cell", () => {
    const capped: ScalarRunResult = {
      status: "max-iterations",
      result: 1.5,
      n: 3,
      iterations: [],
    };
    const html = render(
      <ComparisonResults
        lab={lab1}
        comparison={comparison("kepler")}
        cells={[[{ kind: "scalar", result: capped }], [null]]}
      />,
    );
    expect(textOf(html)).toContain("Cap reached");
    expect(textOf(html)).toContain("n = 3");
    expect(textOf(html)).toContain("—");
  });
});

describe("ComparisonPanel for Lab 2", () => {
  it("shows the three comparisons with Newton, each with its task", () => {
    const html = render(<ComparisonPanel lab={lab2} />, "ro");
    expect(elements(html, "h3").map(textOf)).toEqual([
      "Ex. 1: √2 prin metoda secantei",
      "Ex. 2: x³ − x − 1 = 0 prin metoda secantei",
      "Exemplu numeric: x³ − x − 1 = 0 prin metoda lui Steffensen",
    ]);
    for (const card of cards(html)) {
      expect(textOf(card)).toContain("Cerința:");
      expect(textOf(card)).toContain("metoda tangentei");
    }
  });

  it.each([
    ["en", "ex1", ["Secant method", "Tangent method"], ["n = 4", "n = 6", "n = 5"], "x^2 - 2"],
    [
      "ro",
      "steffensen",
      ["Metoda lui Steffensen", "Metoda tangentei"],
      ["n = 11", "n = 13", "n = 7"],
      "x^3 - x - 1",
    ],
  ] as const)("in %s, %s names both methods and shows n for each ε", (lang, id, names, ns, f) => {
    const comparison = lab2.comparisons.find((c) => c.id === id);
    if (!comparison) throw new Error(id);
    const html = render(
      <ComparisonResults
        lab={lab2}
        comparison={comparison}
        cells={runComparison(lab2, comparison)}
      />,
      lang,
    );
    const rows = elements(html, "li");
    expect(rows).toHaveLength(2);
    rows.forEach((row, i) => expect(textOf(row)).toContain(names[i]));
    for (const n of ns) expect(textOf(html)).toContain(n);
    // Newton's row names its start, which the lab leaves open.
    expect(texOf(rows[1])[0]).toBe(`${f},\\ x_0 = 2\\ (\\mathrm{R0})`);
  });
});

describe("ComparisonPanel for Lab 3", () => {
  it("shows the three comparisons with Newton, each with its task", () => {
    const html = render(<ComparisonPanel lab={lab3} />, "ro");
    expect(elements(html, "h3").map(textOf)).toEqual([
      "Ex. 1: √2 prin metoda lui Halley",
      "Ex. 2: x³ − x − 1 = 0 prin metoda lui Halley",
      "Exemplu numeric: x³ − x − 1 = 0 prin metoda lui Cebîșev",
    ]);
    for (const card of cards(html)) {
      expect(textOf(card)).toContain("Cerința:");
      expect(textOf(card)).toContain("metoda tangentei");
    }
  });

  it.each([
    ["en", "ex1", ["Halley's method", "Tangent method"], ["n = 3", "n = 4", "n = 6"], "x^2 - 2"],
    [
      "ro",
      "chebyshev",
      ["Metoda lui Cebîșev", "Metoda tangentei"],
      ["n = 4", "n = 5", "n = 7"],
      "x^3 - x - 1",
    ],
  ] as const)("in %s, %s names both methods and shows n for each ε", (lang, id, names, ns, f) => {
    const comparison = lab3.comparisons.find((c) => c.id === id);
    if (!comparison) throw new Error(id);
    const html = render(
      <ComparisonResults
        lab={lab3}
        comparison={comparison}
        cells={runComparison(lab3, comparison)}
      />,
      lang,
    );
    const rows = elements(html, "li");
    expect(rows).toHaveLength(2);
    rows.forEach((row, i) => expect(textOf(row)).toContain(names[i]));
    for (const n of ns) expect(textOf(html)).toContain(n);
    expect(texOf(rows[1])[0]).toBe(`${f},\\ x_0 = 2`);
  });

  it("explains a failed Halley tile with Halley's own denominator", () => {
    const comparison = lab3.comparisons[0];
    const failed: ScalarRunResult = {
      status: "error",
      result: null,
      n: 0,
      iterations: [{ n: 0, x: 2, fx: 1, diff: null }],
      error: { code: "zero-denominator", n: 0, x: 2 },
    };
    const html = render(
      <ComparisonResults
        lab={lab3}
        comparison={comparison}
        cells={[
          [{ kind: "scalar", result: failed }, null, null],
          [null, null, null],
        ]}
      />,
    );
    expect(textOf(html)).toContain("The denominator 2f′(xₙ)² − f(xₙ)f″(xₙ) is zero at n = 0");
  });
});

describe("ComparisonPanel for Lab 4", () => {
  it("shows the four comparisons in the lab's order, each with its task", () => {
    const html = render(<ComparisonPanel lab={lab4} />, "ro");
    expect(elements(html, "h3").map(textOf)).toEqual([
      "Ex. 1: √2 prin metoda combinată a tangentei",
      "Ex. 2: x³ − x − 1 = 0 prin metoda combinată a tangentei",
      "Ex. 1: √2 prin metoda de ordinul 3",
      "Ex. 2: √3 și √5 prin metoda de ordinul 3",
    ]);
    cards(html).forEach((card, i) => {
      expect(textOf(card)).toContain("Cerința:");
      if (i < 2) {
        expect(textOf(card)).toContain("metoda tangentei");
        expect(textOf(card)).not.toContain("metoda iterativă adaptată");
      } else {
        expect(textOf(card)).toContain(
          "metoda iterativă adaptată în urma folosirii metodei tangentei",
        );
      }
    });
  });

  it("lists each row's inputs before the run, so the task text stays short", () => {
    const [combined, , , roots] = cards(render(<ComparisonPanel lab={lab4} />, "ro"));
    expect(textOf(combined)).toContain("Date de intrare");
    expect(elements(combined, "dt").map(textOf)).toEqual([
      "Metoda combinată a tangentei",
      "Metoda tangentei",
      "Precizia",
    ]);
    expect(texOf(combined)).toEqual([
      "f(x) = { x}^{2}-2",
      "f'(x) = 2 x",
      "[a;\\ b] = [1;\\ 2]",
      "x_0 = 2",
      "f(x) = { x}^{2}-2",
      "f'(x) = 2 x",
      "[a;\\ b] = [1;\\ 2]",
      "x_0 = 2",
      "\\varepsilon = 10^{-4},\\ 10^{-8},\\ 10^{-12}",
    ]);
    // √3 and √5 sit in one card: a = 3 next to c = 3, then a = 5 next to c = 5.
    expect(texOf(roots).slice(0, -1)).toEqual([
      "a = 3",
      "c = 3",
      "k = 2",
      "a = 5",
      "c = 5",
      "k = 2",
    ]);
  });

  it("names rule R0 for Newton's start in Lab 2, in words", () => {
    const [first] = cards(render(<ComparisonPanel lab={lab2} />));
    expect(textOf(first)).toContain(": Rule R0");
    expect(texOf(first)).toContain("\\mathrm{dda} = f''(a) = 2");
    expect(texOf(first)).toContain("x_1 = 1.4");
  });

  it.each([
    [
      "en",
      "combined-ex2",
      ["Combined tangent method", "Tangent method"],
      ["n = 4", "n = 5", "n = 7"],
      "x^3 - x - 1,\\ x_0 = 2",
    ],
    [
      "ro",
      "root-ex1",
      ["Metoda de ordinul 3", "Metoda tangentei"],
      ["n = 3", "n = 4", "n = 6"],
      "\\sqrt{2}",
    ],
  ] as const)("in %s, %s names both methods and shows n for each ε", (lang, id, names, ns, tex) => {
    const comparison = lab4.comparisons.find((c) => c.id === id);
    if (!comparison) throw new Error(id);
    const html = render(
      <ComparisonResults
        lab={lab4}
        comparison={comparison}
        cells={runComparison(lab4, comparison)}
      />,
      lang,
    );
    const rows = elements(html, "li");
    expect(rows).toHaveLength(2);
    rows.forEach((row, i) => expect(textOf(row)).toContain(names[i]));
    for (const n of ns) expect(textOf(html)).toContain(n);
    expect(texOf(rows[1])[0]).toBe(tex);
  });
});

describe("ComparisonPanel for Lab 5", () => {
  const ex3 = lab5.comparisons[0];

  it("shows ex. 3 with its task and lists each row's system and start", () => {
    const html = render(<ComparisonPanel lab={lab5} />, "ro");
    expect(elements(html, "h3").map(textOf)).toEqual([
      "Ex. 3: metoda lui Newton modificată pentru x² + y² = 10, √(x + y) = 2",
    ]);
    const [card] = cards(html);
    expect(textOf(card)).toContain("Cerința:");
    expect(elements(card, "dt").map(textOf)).toEqual([
      "Metoda lui Newton modificată",
      "Metoda lui Newton",
      "Metoda lui Newton modificată",
      "Metoda lui Newton",
      "Precizia",
    ]);
    const inputs = texOf(card);
    expect(inputs.filter((tex) => tex.startsWith("(x_0;"))).toEqual([
      "(x_0;\\ y_0) = (0.9;\\ 3.1)",
      "(x_0;\\ y_0) = (0.9;\\ 3.1)",
      "(x_0;\\ y_0) = (2.9;\\ 1.1)",
      "(x_0;\\ y_0) = (2.9;\\ 1.1)",
    ]);
  });

  it.each([
    ["en", ",", "final point (xₙ, yₙ)"],
    ["ro", ";", "ultima iterație (xₙ; yₙ)"],
  ] as const)("shows n and the point in each cell, in %s", (lang, separator, hint) => {
    const html = render(
      <ComparisonResults lab={lab5} comparison={ex3} cells={runComparison(lab5, ex3)} />,
      lang,
    );
    const text = textOf(html);
    for (const n of [4, 8, 12, 3, 5, 9, 13]) expect(text).toContain(`n = ${n}`);
    // 5a from (0.9, 3.1) at ε = 10⁻⁸ ends on (1, 3) to 15 digits.
    expect(text).toContain(`(1${separator} 3)`);
    expect(text).toContain(hint);
    expect(text).not.toContain("final xₙ.");
  });

  it("explains a failed system tile with the point", () => {
    const failed = {
      kind: "system" as const,
      result: {
        status: "error" as const,
        result: null,
        n: 0,
        iterations: [{ n: 0, x: 0, y: 0, F: 0, G: -1, dx: null, dy: null }],
        error: { code: "zero-jacobian" as const, n: 0, x: 0, y: 0 },
      },
    };
    const html = render(
      <ComparisonResults
        lab={lab5}
        comparison={ex3}
        cells={[[failed, null, null], ...Array(3).fill([null, null, null])]}
      />,
    );
    expect(textOf(html)).toContain("The Jacobian J is zero at n = 0, (xₙ, yₙ) = (0, 0).");
    // Rows whose presets failed do not turn the hint back into the scalar one.
    expect(textOf(html)).toContain("the final point (xₙ, yₙ).");
  });
});

describe("ComparisonPanel for Lab 6", () => {
  const ex4 = lab6.comparisons[0];

  it("shows ex. 4 with its task and lists Gauss–Seidel and successive approximations", () => {
    const html = render(<ComparisonPanel lab={lab6} />, "ro");
    expect(elements(html, "h3").map(textOf)).toEqual([
      "Ex. 4: metoda Gauss–Seidel pentru x² + y² = 5, xy = 2",
    ]);
    const [card] = cards(html);
    expect(textOf(card)).toContain("Cerința:");
    expect(textOf(card)).toContain("cele trei precizii");
    expect(elements(card, "dt").map(textOf)).toEqual([
      "Metoda Gauss–Seidel",
      "Metoda aproximațiilor succesive",
      "Precizia",
    ]);
    const inputs = texOf(card);
    expect(inputs.filter((tex) => tex.startsWith("(x_0;"))).toEqual([
      "(x_0;\\ y_0) = (1.5;\\ 1.5)",
      "(x_0;\\ y_0) = (1.5;\\ 1.5)",
    ]);
  });

  it("shows n and the point in each cell: 9, 16, 22 for Gauss–Seidel, 14, 27, 40 for 6a", () => {
    const html = render(
      <ComparisonResults lab={lab6} comparison={ex4} cells={runComparison(lab6, ex4)} />,
    );
    const text = textOf(html);
    for (const n of [9, 16, 22, 14, 27, 40]) expect(text).toContain(`n = ${n}`);
    expect(text).toContain("final point (xₙ, yₙ)");
  });

  it("names (xₙ, yₙ, zₙ) in a failed tile with three unknowns", () => {
    const failed = {
      kind: "system" as const,
      result: {
        status: "error" as const,
        result: null,
        n: 0,
        iterations: [{ n: 0, x: -10, y: -10, z: -10, dx: null, dy: null, dz: null }],
        error: { code: "undefined-value" as const, n: 0, x: -10, y: -10, z: -10 },
      },
    };
    const html = render(
      <ComparisonResults
        lab={lab6}
        comparison={ex4}
        cells={[
          [failed, null, null],
          [null, null, null],
        ]}
      />,
    );
    expect(textOf(html)).toContain("(xₙ, yₙ, zₙ) = (-10, -10, -10)");
  });
});

describe("ComparisonPanel for Lab 7", () => {
  const nodeComparison = (id: string): NodeComparison => {
    const found = lab7.comparisons.find((c) => c.id === id);
    if (found?.kind !== "nodes") throw new Error(id);
    return found;
  };
  const results = (id: string, lang: "en" | "ro" = "en") =>
    render(
      <NodeComparisonResults
        lab={lab7}
        comparison={nodeComparison(id)}
        cells={runNodeComparison(lab7, nodeComparison(id))}
      />,
      lang,
    );
  const bodyRows = (html: string) => elements(html.slice(html.indexOf("<tbody")), "tr");
  const cellTexts = (row: string) => elements(row, "td").map((cell) => textOf(cell));

  it("shows ex. 1, then the numerical example, each with its task and inputs, but no precision", () => {
    const html = render(<ComparisonPanel lab={lab7} />, "ro");
    expect(elements(html, "h3").map(textOf)).toEqual([
      "Ex. 1: y′ = x² − y cu h = 1/4, 1/8 și 1/16",
      "Exemplu numeric: metoda lui Euler, metoda modificată și metoda Euler–Heun pentru y′ = y + x",
    ]);
    const [ex1, example] = cards(html);
    for (const card of [ex1, example]) {
      expect(textOf(card)).toContain("Cerința:");
      expect(textOf(card)).not.toContain("Precizia");
      expect(elements(card, "button")).toHaveLength(1);
    }
    expect(elements(ex1, "dt").map(textOf)).toEqual([
      "Metoda lui Euler",
      "Metoda lui Euler",
      "Metoda lui Euler",
    ]);
    expect(elements(example, "dt").map(textOf)).toEqual([
      "Metoda lui Euler",
      "Metoda modificată a lui Euler",
      "Metoda Euler–Heun",
    ]);
    expect(texOf(ex1).filter((tex) => tex.startsWith("n = "))).toEqual([
      "n = 16",
      "n = 32",
      "n = 64",
    ]);
    expect(texOf(ex1)).toContain("(x_0;\\ y_0) = (0;\\ 1)");
  });

  it("ex. 1 reads the three runs at the 16 nodes they share, with the exact value", () => {
    const html = results("ex1");
    const headers = elements(elements(html, "thead")[0], "th");
    expect(headers.map((h) => texOf(h)[0])).toEqual([
      "x_i",
      "y(x_i)",
      "h = \\frac{1}{4},\\ n = 16",
      "h = \\frac{1}{8},\\ n = 32",
      "h = \\frac{1}{16},\\ n = 64",
    ]);
    const rows = bodyRows(html);
    expect(rows).toHaveLength(16);
    expect(cellTexts(rows[0]).slice(0, 1)).toEqual(["0.25"]);
    const last = cellTexts(rows[15]);
    expect(last[0]).toBe("4");
    expect(last[1]).toMatch(/^9\.98168436/);
    expect(last[2]).toMatch(/^9\.74248305\d*2\.392e-1$/);
    expect(last[3]).toMatch(/1\.189e-1$/);
    expect(last[4]).toMatch(/5\.926e-2$/);
  });

  it("ex. 1 charts the three errors against x, naming each h since the runs differ in it", () => {
    const html = results("ex1");
    expect(elements(html, "figure").map(textOf)).toEqual([
      "Error |y(xᵢ) − yᵢ| at the nodes, on a log scale",
    ]);
    expect(textOf(/data-traces="([^"]*)"/.exec(html)?.[1] ?? "")).toBe(
      "Euler's method, h = 0.25|Euler's method, h = 0.125|Euler's method, h = 0.0625",
    );
    expect(textOf(html)).toContain("Each row is a node xᵢ");
    expect(textOf(html)).not.toContain("1 + h + h²/2");
  });

  it("the numerical example shows every method's yᵢ and error at x₁…x₁₀, and why 7b and 7c match", () => {
    const html = results("example", "ro");
    const rows = bodyRows(html);
    expect(rows).toHaveLength(10);
    const [x, exact, euler, modified, heun] = cellTexts(rows[0]);
    expect([x, exact]).toEqual(["0.1", expect.stringMatching(/^1\.110341836/)]);
    expect(euler).toMatch(/^1\.1/);
    // y₁ = 1.11 over its error 3.418e-4, stacked in one cell.
    expect(modified).toBe("1.113.418e-4");
    expect(heun).toBe(modified);
    expect(cellTexts(rows[9])[3]).toMatch(/^3\.4281616932\d*8\.402e-3$/);
    expect(textOf(html)).toContain("Fiecare rând este un nod xᵢ");
    expect(textOf(html)).toContain("1 + h + h²/2");
  });

  it("shows a dash where a run has no node, and leaves out the exact column and chart without y(x)", () => {
    const [first] = runNodeComparison(lab7, nodeComparison("example"));
    if (!first) throw new Error("no run");
    const cells: NodeComparisonCell[] = [
      { result: first.result },
      null,
      {
        result: {
          ...first.result,
          status: "error",
          result: null,
          rows: first.result.rows.slice(0, 3),
        },
      },
    ];
    const html = render(
      <NodeComparisonResults lab={lab7} comparison={nodeComparison("example")} cells={cells} />,
    );
    const headers = elements(elements(html, "thead")[0], "th").map((h) => texOf(h)[0]);
    expect(headers[1]).not.toBe("y(x_i)");
    expect(elements(html, "figure")).toHaveLength(0);
    const rows = bodyRows(html);
    expect(cellTexts(rows[0])).toEqual(["0.1", "1.1", "—", "1.1"]);
    expect(cellTexts(rows[5])[3]).toBe("—");
  });
});

describe("ComparisonPanel for Lab 8", () => {
  const nodeComparison = (id: string): NodeComparison => {
    const found = lab8.comparisons.find((c) => c.id === id);
    if (found?.kind !== "nodes") throw new Error(id);
    return found;
  };
  const results = (id: string, lang: "en" | "ro" = "en") =>
    render(
      <NodeComparisonResults
        lab={lab8}
        comparison={nodeComparison(id)}
        cells={runNodeComparison(lab8, nodeComparison(id))}
      />,
      lang,
    );
  const bodyRows = (html: string) => elements(html.slice(html.indexOf("<tbody")), "tr");
  const cellTexts = (row: string) => elements(row, "td").map((cell) => textOf(cell));

  it("shows the order-2 and order-3 comparisons, each with its task, Euler listed in its row", () => {
    const html = render(<ComparisonPanel lab={lab8} />, "ro");
    expect(elements(html, "h3").map(textOf)).toEqual([
      "Exemplu numeric: metoda lui Heun, metoda Runge–Kutta de ordinul 2 și metoda lui Euler pentru y′ = y + x",
      "Exemplu numeric: metodele Runge–Simpson și Runge, comparate cu metoda lui Euler și cu metodele de ordinul 2, pentru y′ = y + x",
    ]);
    const [order2, order3] = cards(html);
    for (const card of [order2, order3]) {
      expect(textOf(card)).toContain("Cerința:");
      expect(textOf(card)).not.toContain("Precizia");
    }
    expect(elements(order2, "dt").map(textOf)).toEqual([
      "Metoda lui Heun",
      "Metoda Runge–Kutta de ordinul 2",
      "Metoda lui Euler",
    ]);
    expect(elements(order3, "dt").map(textOf)).toEqual([
      "Metoda Runge–Simpson",
      "Metoda lui Runge",
      "Metoda lui Euler",
      "Metoda lui Heun",
      "Metoda Runge–Kutta de ordinul 2",
    ]);
  });

  it("order-2 shows Heun, RK2 and Euler at x₁…x₁₀ with the exact value, and why the first two match", () => {
    const html = results("order-2");
    const rows = bodyRows(html);
    expect(rows).toHaveLength(10);
    const [x, exact, heun, rk2, euler] = cellTexts(rows[9]);
    expect([x, exact]).toEqual(["1", expect.stringMatching(/^3\.43656365/)]);
    expect(heun).toMatch(/^3\.4281616932\d*8\.402e-3$/);
    expect(rk2).toMatch(/^3\.4281616932\d*8\.402e-3$/);
    expect(euler).toMatch(/^3\.18748492\d*2\.491e-1$/);
    expect(textOf(/data-traces="([^"]*)"/.exec(html)?.[1] ?? "")).toBe(
      "Heun's method|Runge–Kutta method of order 2|Euler's method",
    );
    // Three method columns fit a tablet: only a phone stacks the table.
    expect(html).toMatch(/<thead[^>]*max-sm:hidden/);
    expect(html).not.toContain("max-lg:hidden");
    expect(textOf(html)).toContain("1 + h + h²/2");
  });

  it("order-3 charts five error lines, in the lab's order, and explains both matching pairs", () => {
    const html = results("order-3", "ro");
    const rows = bodyRows(html);
    expect(rows).toHaveLength(10);
    const last = cellTexts(rows[9]);
    expect(last).toHaveLength(7);
    expect(last[2]).toMatch(/2\.091e-4$/);
    expect(last[3]).toBe(last[2]);
    expect(last[4]).toMatch(/^3\.18748492\d*2\.491e-1$/);
    expect(last[5]).toMatch(/8\.402e-3$/);
    expect(last[6]).toBe(last[5]);
    expect(textOf(/data-traces="([^"]*)"/.exec(html)?.[1] ?? "").split("|")).toEqual([
      "Metoda Runge–Simpson",
      "Metoda lui Runge",
      "Metoda lui Euler",
      "Metoda lui Heun",
      "Metoda Runge–Kutta de ordinul 2",
    ]);
    // Five method columns are too wide for a tablet, so the table stacks below lg as well.
    expect(html).toMatch(/<thead[^>]*max-lg:hidden/);
    expect(textOf(html)).toContain("1 + h + h²/2 + h³/6");
  });
});

describe("ComparisonPanel for Lab 9", () => {
  const nodeComparison = (id: string): NodeComparison => {
    const found = lab9.comparisons.find((c) => c.id === id);
    if (found?.kind !== "nodes") throw new Error(id);
    return found;
  };
  const results = (id: string, lang: "en" | "ro" = "en") =>
    render(
      <NodeComparisonResults
        lab={lab9}
        comparison={nodeComparison(id)}
        cells={runNodeComparison(lab9, nodeComparison(id))}
      />,
      lang,
    );
  const bodyRows = (html: string) => elements(html.slice(html.indexOf("<tbody")), "tr");
  const cellTexts = (row: string) => elements(row, "td").map((cell) => textOf(cell));
  const traces = (html: string) => textOf(/data-traces="([^"]*)"/.exec(html)?.[1] ?? "").split("|");

  it("shows ex. 1, ex. 2 and the numerical example, each with its task, rows in the lab's order", () => {
    const html = render(<ComparisonPanel lab={lab9} />, "ro");
    expect(elements(html, "h3").map(textOf)).toEqual([
      "Ex. 1: metoda clasică, comparată cu metoda lui Heun și cu metodele Runge–Kutta de ordinul 2 și 3, pentru y′ = y + x",
      "Ex. 2: metoda clasică pentru y′ = 1/(1 + x²) − 2y²",
      "Exemplu numeric: regula 3/8, comparată cu metoda lui Heun și cu metodele Runge–Kutta de ordinul 2, 3 și 4, pentru y′ = y + x",
    ]);
    const [ex1, ex2, example] = cards(html);
    for (const card of [ex1, ex2, example]) {
      expect(textOf(card)).toContain("Cerința:");
      expect(textOf(card)).not.toContain("Precizia");
    }
    const lab8Names = [
      "Metoda lui Heun",
      "Metoda Runge–Kutta de ordinul 2",
      "Metoda Runge–Simpson",
      "Metoda lui Runge",
    ];
    expect(elements(ex1, "dt").map(textOf)).toEqual(["Metoda Runge–Kutta clasică", ...lab8Names]);
    expect(elements(ex2, "dt").map(textOf)).toEqual(["Metoda Runge–Kutta clasică"]);
    expect(elements(example, "dt").map(textOf)).toEqual([
      "Regula 3/8",
      ...lab8Names,
      "Metoda Runge–Kutta clasică",
    ]);
  });

  it("ex1 shows five runs at x₁…x₁₀, stacked below lg, and explains the matching pairs", () => {
    const html = results("ex1");
    const rows = bodyRows(html);
    expect(rows).toHaveLength(10);
    const [x, exact, rk4, heun, rk2, simpson, runge] = cellTexts(rows[9]);
    expect([x, exact]).toEqual(["1", expect.stringMatching(/^3\.43656365/)]);
    expect(rk4).toMatch(/^3\.4365594\d*4\.169e-6$/);
    expect(heun).toMatch(/8\.402e-3$/);
    expect(rk2).toBe(heun);
    expect(simpson).toMatch(/2\.091e-4$/);
    expect(runge).toBe(simpson);
    expect(traces(html)).toEqual([
      "Classic Runge–Kutta method",
      "Heun's method",
      "Runge–Kutta method of order 2",
      "Runge–Simpson method",
      "Runge's method",
    ]);
    expect(html).toMatch(/<thead[^>]*max-lg:hidden/);
    expect(textOf(html)).toContain("1 + h + h²/2 + h³/6 + h⁴/24");
  });

  it("ex2 shows the classic method at 16 nodes as a table, with the note on its error", () => {
    const html = results("ex2", "ro");
    const rows = bodyRows(html);
    expect(rows).toHaveLength(16);
    expect(cellTexts(rows[2])[2]).toMatch(/2\.106e-4$/);
    expect(cellTexts(rows[15])[2]).toMatch(/^0\.235291594\d*2\.523e-6$/);
    expect(traces(html)).toEqual(["Metoda Runge–Kutta clasică"]);
    expect(html).not.toContain("max-lg:hidden");
    expect(textOf(html)).toContain("x = 0,75");
  });

  it("example charts six error lines in the lab's order, the 3/8 rule matching the classic method", () => {
    const html = results("example");
    const last = cellTexts(bodyRows(html)[9]);
    expect(last).toHaveLength(8);
    expect(last[2]).toMatch(/4\.169e-6$/);
    expect(last[7]).toBe(last[2]);
    expect(traces(html)).toEqual([
      "3/8 rule",
      "Heun's method",
      "Runge–Kutta method of order 2",
      "Runge–Simpson method",
      "Runge's method",
      "Classic Runge–Kutta method",
    ]);
    expect(html).toMatch(/<thead[^>]*max-lg:hidden/);
  });
});

describe("ComparisonPanel for Lab 10", () => {
  const nodeComparison = (id: string): NodeComparison => {
    const found = lab10.comparisons.find((c) => c.id === id);
    if (found?.kind !== "nodes") throw new Error(id);
    return found;
  };
  const results = (id: string, lang: "en" | "ro" = "en") =>
    render(
      <NodeComparisonResults
        lab={lab10}
        comparison={nodeComparison(id)}
        cells={runNodeComparison(lab10, nodeComparison(id))}
      />,
      lang,
    );
  const bodyRows = (html: string) => elements(html.slice(html.indexOf("<tbody")), "tr");
  const cellTexts = (row: string) => elements(row, "td").map((cell) => textOf(cell));
  const headers = (html: string) =>
    elements(html.slice(html.indexOf("<thead"), html.indexOf("</thead>")), "th");

  it("shows ex. 1 and ex. 2, each with its task, rows in the lab's order", () => {
    const html = render(<ComparisonPanel lab={lab10} />, "ro");
    expect(elements(html, "h3").map(textOf)).toEqual([
      "Ex. 1: metoda aproximațiilor succesive cu n = 10 și n = 20, comparată cu metoda Runge–Kutta clasică, pentru y′ = y + x",
      "Ex. 2: metoda aproximațiilor succesive pentru y′ = 1/(1 + x²) − 2y²",
    ]);
    const [ex1, ex2] = cards(html);
    for (const card of [ex1, ex2]) expect(textOf(card)).toContain("Cerința:");
    expect(elements(ex1, "dt").map(textOf)).toEqual([
      "Metoda aproximațiilor succesive",
      "Metoda Runge–Kutta clasică",
      "Metoda aproximațiilor succesive",
    ]);
    expect(elements(ex2, "dt").map(textOf)).toEqual(["Metoda aproximațiilor succesive"]);
  });

  it("ex1 shows n = 10, RK4 and n = 20 at x₁…x₁₀, with each successive-approximations m", () => {
    const html = results("ex1");
    const [, , picard10, rk4, picard20] = headers(html);
    expect(texOf(picard10)).toContain("m = 18");
    expect(texOf(rk4).some((tex) => tex.startsWith("m ="))).toBe(false);
    expect(texOf(picard20)).toContain("m = 17");
    expect(textOf(picard10)).not.toContain("Converged");
    const rows = bodyRows(html);
    expect(rows).toHaveLength(10);
    const [x, , n10, rk, n20] = cellTexts(rows[9]);
    expect(x).toBe("1");
    expect(n10).toMatch(/^3\.441102\d*4\.539e-3$/);
    expect(rk).toMatch(/4\.169e-6$/);
    expect(n20).toMatch(/^3\.437696\d*1\.133e-3$/);
    expect(textOf(html)).toContain("m = 18 for n = 10 and m = 17 for n = 20");
  });

  it("ex2 shows iteration m = 10 at all 16 nodes, marks the error and explains the blow-up", () => {
    const html = results("ex2", "ro");
    const [, , picard] = headers(html);
    expect(texOf(picard)).toContain("m = 10");
    expect(textOf(picard)).toContain("iterațiile diverg");
    expect(textOf(picard)).not.toContain("Eroare");
    expect(picard).toContain("text-error");
    const rows = bodyRows(html);
    expect(rows).toHaveLength(16);
    expect(cellTexts(rows[0])[2]).toMatch(/5\.813e-3$/);
    expect(cellTexts(rows[15])[2]).toMatch(/e\+199/);
    expect(textOf(html)).toContain("x = 3,25");
  });

  it("marks a run that reached the cap in its header", () => {
    const capped = lab10.methods[0].prepare({ ...lab10.presets[0].values, maxIter: "5" });
    if (!capped.ok || capped.prepared.kind !== "cauchy") throw new Error("ex1 with N_max = 5");
    const html = render(
      <NodeComparisonResults
        lab={lab10}
        comparison={{ ...nodeComparison("ex2"), rows: [{ methodId: "10", presetId: "ex1" }] }}
        cells={[{ result: capped.prepared.run(), exact: capped.prepared.exact }]}
      />,
    );
    const [, , picard] = headers(html);
    expect(texOf(picard)).toContain("m = 5");
    expect(textOf(picard)).toContain("Max iterations reached");
    expect(picard).toContain("text-warning");
  });

  it("names why a run stopped early: each error, or the cap", () => {
    const stopped = (
      status: CauchyRunResult["status"],
      code?: CauchyMethodError["code"],
    ): CauchyRunResult => ({
      status,
      result: null,
      n: 1,
      h: 1,
      rows: [],
      iterations: [],
      error: code ? { code, m: 1, i: 1, x: 0, y: 0 } : undefined,
    });
    expect(stoppedKey(stopped("error", "diverged"))).toBe("compare.stopped.diverged");
    expect(stoppedKey(stopped("error", "undefined-value"))).toBe("compare.stopped.undefined-value");
    expect(stoppedKey(stopped("error", "overflow"))).toBe("compare.stopped.overflow");
    expect(stoppedKey(stopped("error", "zero-pivot"))).toBe("compare.stopped.zero-pivot");
    expect(stoppedKey(stopped("max-iterations"))).toBe("result.status.max-iterations");
    expect(en["compare.stopped.diverged"]).toBe("the iterations diverge");
    expect(ro["compare.stopped.undefined-value"]).toBe("valoare nedefinită (NaN)");
    expect(ro["compare.stopped.overflow"]).toBe("valoare infinită (±∞)");
  });
});

describe("ComparisonPanel for Lab 11", () => {
  const nodeComparison = (id: string): NodeComparison => {
    const found = lab11.comparisons.find((c) => c.id === id);
    if (found?.kind !== "nodes") throw new Error(id);
    return found;
  };
  const results = (id: string, lang: "en" | "ro" = "en") =>
    render(
      <NodeComparisonResults
        lab={lab11}
        comparison={nodeComparison(id)}
        cells={runNodeComparison(lab11, nodeComparison(id))}
      />,
      lang,
    );
  const bodyRows = (html: string) => elements(html.slice(html.indexOf("<tbody")), "tr");
  const cellTexts = (row: string) => elements(row, "td").map((cell) => textOf(cell));
  const headers = (html: string) =>
    elements(html.slice(html.indexOf("<thead"), html.indexOf("</thead>")), "th");

  it("shows ex. 1 and ex. 2, each with its task line and one row", () => {
    const html = render(<ComparisonPanel lab={lab11} />, "ro");
    expect(elements(html, "h3").map(textOf)).toEqual([
      "Ex. 1: metoda aproximațiilor succesive pentru x″ = (2/3)eᵗ + (1/3)x",
      "Ex. 2: metoda aproximațiilor succesive pentru x″ = −(1/2)cos t − (1/2)x",
    ]);
    const [ex1, ex2] = cards(html);
    for (const card of [ex1, ex2]) {
      expect(textOf(card)).toContain("Cerința:");
      expect(textOf(card)).toContain("n = 10 și ε = 10⁻¹⁴");
      expect(elements(card, "dt").map(textOf)).toEqual(["Metoda aproximațiilor succesive"]);
    }
  });

  it("ex1 reads tᵢ and x(tᵢ), shows m = 11 and the largest error at t = 0.5", () => {
    const html = results("ex1");
    const [t, exact, run] = headers(html);
    expect(texOf(t)).toEqual(["t_i"]);
    expect(texOf(exact)).toEqual(["x(t_i)"]);
    expect(texOf(run)).toContain("m = 11");
    expect(textOf(run)).not.toContain("Converged");
    const rows = bodyRows(html);
    expect(rows).toHaveLength(10);
    expect(cellTexts(rows[4])).toEqual([
      "0.5",
      "1.64872127070013",
      expect.stringMatching(/^1\.6488905\d*1\.693e-4$/),
    ]);
    expect(cellTexts(rows[9])[0]).toBe("1");
    const text = textOf(html);
    expect(text).toContain("Each row is a node tᵢ: the exact value x(tᵢ)");
    expect(text).toContain("m = 11");
    expect(text).toContain("about 1.7·10⁻⁴ at t = 0.5");
    expect(elements(html, "figure").map(textOf)).toEqual([
      "Error |x(tᵢ) − xᵢ| at the nodes, on a log scale",
    ]);
    expect(texOf(html)).not.toContain("y(x_i)");
  });

  it("ex2 shows m = 10 and the largest error at t = π/8, in Romanian", () => {
    const html = results("ex2", "ro");
    const [, , run] = headers(html);
    expect(texOf(run)).toContain("m = 10");
    const rows = bodyRows(html);
    expect(rows).toHaveLength(10);
    expect(cellTexts(rows[4])[2]).toMatch(/^0[.,]9239169\d*3\.737e-5$/);
    const text = textOf(html);
    expect(text).toContain("Fiecare rând este un nod tᵢ");
    expect(text).toContain("3,7·10⁻⁵ în t = π/8 ≈ 0,39");
    expect(text).toContain("Eroarea |x(tᵢ) − xᵢ| în noduri, pe scară logaritmică");
  });
});

describe("ComparisonPanel for Lab 13", () => {
  const [comparison] = lab13.comparisons;
  if (comparison.kind !== "nodes") throw new Error("expected a node comparison");

  it("shows the numerical example with its task line and one row", () => {
    const html = render(<ComparisonPanel lab={lab13} />, "ro");
    expect(elements(html, "h3").map(textOf)).toEqual([
      "Exemplu numeric: metoda diferențelor finite pentru −x″ + x = 2e⁻ᵗcos t + e⁻ᵗsin t",
    ]);
    expect(textOf(html)).toContain("Cerința:");
    expect(textOf(html)).toContain("cu n = 10");
    expect(elements(html, "dt").map(textOf)).toEqual(["Metoda diferențelor finite"]);
  });

  it("reads tᵢ and x(tᵢ), with no m, and the largest error where the note says", () => {
    const html = render(
      <NodeComparisonResults
        lab={lab13}
        comparison={comparison}
        cells={runNodeComparison(lab13, comparison)}
      />,
    );
    const head = html.slice(html.indexOf("<thead"), html.indexOf("</thead>"));
    expect(texOf(head)).toEqual(["t_i", "x(t_i)", expect.stringContaining("n = 10")]);
    const rows = elements(html.slice(html.indexOf("<tbody")), "tr").map((row) =>
      elements(row, "td").map(textOf),
    );
    expect(rows).toHaveLength(10);
    expect(rows[3][0]).toMatch(/^1\.2566/);
    expect(rows[3][2]).toMatch(/4\.214e-3$/);
    expect(textOf(html)).toContain("about 4.2·10⁻³ at t = 2π/5 ≈ 1.26");
    expect(elements(html, "figure").map(textOf)).toEqual([
      "Error |x(tᵢ) − xᵢ| at the nodes, on a log scale",
    ]);
  });
});

describe("NodeComparisonResults on a tablet", () => {
  const firstRowTex = (lab: typeof lab8, id: string) => {
    const comparison = lab.comparisons.find((c) => c.id === id) as NodeComparison;
    const html = render(
      <NodeComparisonResults
        lab={lab}
        comparison={comparison}
        cells={runNodeComparison(lab, comparison)}
      />,
    );
    return texOf(elements(html.slice(html.indexOf("<tbody")), "tr")[0]);
  };

  it("labels each cell of a 5-method table, which stacks below lg, but not of a 3-method one", () => {
    screen.belowLarge = true;
    try {
      // Order-3: x, the exact value and five methods, each cell labelled with its column.
      expect(firstRowTex(lab8, "order-3")).toEqual(
        expect.arrayContaining(["x_i", "y(x_i)", "h = \\frac{1}{10},\\ n = 10"]),
      );
      // Order-2 fits a tablet as a table, so its cells carry no labels there.
      expect(firstRowTex(lab8, "order-2")).toEqual([]);
    } finally {
      screen.belowLarge = false;
    }
  });

  it("labels a 3-method table's cells on a phone", () => {
    screen.phone = true;
    try {
      expect(firstRowTex(lab8, "order-2")).toEqual(expect.arrayContaining(["x_i", "y(x_i)"]));
    } finally {
      screen.phone = false;
    }
  });
});

describe("sharedNodes", () => {
  it("is empty without a run, and skips a run whose steps do not divide evenly", () => {
    expect(sharedNodes([null])).toEqual([]);
    const run = (n: number) => ({
      result: {
        status: "completed" as const,
        result: 1,
        n,
        h: 1 / n,
        rows: Array.from({ length: n + 1 }, (_, i) => ({ i, x: i / n, y: i })),
      },
    });
    const nodes = sharedNodes([run(2), run(3), run(4)]);
    expect(nodes.map((node) => node.x)).toEqual([0.5, 1]);
    expect(nodes[1].values.map((row) => row?.i ?? null)).toEqual([2, null, 4]);
  });
});
