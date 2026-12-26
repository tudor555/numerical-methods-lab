import { describe, expect, it, vi } from "vitest";
import { lab10 } from "@/labs/lab-10";
import { lab11 } from "@/labs/lab-11";
import { lab12 } from "@/labs/lab-12";
import { lab9 } from "@/labs/lab-9";
import { toRunView } from "@/labs/lab-state";
import type { FieldValues, MethodDefinition } from "@/labs/types";
import type { CauchyNodeRow } from "@/lib/methods/types";
import { cauchyView } from "@/test/runs";
import { elements, render, texOf, textOf } from "@/test/render";

vi.mock("./plotly-chart", () => ({
  PlotlyChart: ({ title, spec }: { title: string; spec: { xTitle?: string } }) => (
    <figure data-x={spec.xTitle}>{title}</figure>
  ),
}));
import { CauchyResultsPanel, lastIteration, maxNodeError } from "./cauchy-results-panel";

describe("maxNodeError", () => {
  const rows: CauchyNodeRow[] = [
    { i: 0, x: 0, y: 0 },
    { i: 1, x: 1, y: 1.5 },
    { i: 2, x: 2, y: 2 },
    { i: 3, x: 3, y: 3.25 },
  ];

  it("is the largest |y(xᵢ) − yᵢ|, wherever it falls", () => {
    expect(maxNodeError(rows, (x) => x)).toBe(0.5);
  });

  it("skips a node where the exact solution throws", () => {
    const exact = (x: number) => {
      if (x === 1) throw new Error("undefined");
      return x;
    };
    expect(maxNodeError(rows, exact)).toBe(0.25);
  });

  it("is null when the exact solution is undefined at every node", () => {
    expect(maxNodeError(rows, () => Number.NaN)).toBeNull();
    expect(maxNodeError([], (x) => x)).toBeNull();
  });
});

const view = (method: MethodDefinition, patch: FieldValues = {}) => {
  const prepared = method.prepare({ ...method.defaults, ...patch });
  if (!prepared.ok) throw new Error(JSON.stringify(prepared.errors));
  return cauchyView(toRunView(prepared.prepared));
};

const [picard] = lab10.methods;

describe("CauchyResultsPanel for a run over the whole grid", () => {
  it("shows the status, yₙ, h, n and the last iteration m, then the convergence chart", () => {
    const html = render(<CauchyResultsPanel view={view(picard)} />);
    const text = textOf(html);
    expect(text).toContain("Converged");
    expect(text).toContain("maxᵢ |y[m, i] − y[m − 1, i]| < ε at iteration m = 18");
    expect(text).toContain("Approximation at b");
    expect(text).toContain("Last iteration");
    expect(texOf(html)).toContain("m");
    expect(html).toMatch(/Last iteration[\s\S]*?<div class="mt-2[^"]*">18<\/div>/);
    expect(elements(html, "figure").map(textOf)).toEqual([
      "Convergence: maxᵢ |y[m, i] − y[m − 1, i]| on a log scale",
      "The approximate solution at the nodes",
      "Error |y(xᵢ) − yᵢ| at the nodes, on a log scale",
    ]);
    expect(html).toContain('data-x="m"');
    expect(html).toContain('role="status"');
  });

  it("warns at the cap, in Romanian too", () => {
    const html = render(<CauchyResultsPanel view={view(picard, { maxIter: "5" })} />, "ro");
    const text = textOf(html);
    expect(text).toContain("Numărul maxim de iterații a fost atins");
    expect(text).toContain("Calculul s-a oprit la limita de iterații (m = 5)");
    expect(text).toContain("Ultima iterație");
    expect(html).toContain('role="alert"');
  });

  it("names m and the node when the iterations blow up, and keeps that iteration", () => {
    const html = render(<CauchyResultsPanel view={view(picard, lab10.presets[2].values)} />);
    const text = textOf(html);
    expect(text).toContain(
      "The iterations blow up: at iteration m = 10, |y[m, i]| passed 10¹⁰⁰ at node i = 13 (xᵢ = 3.25",
    );
    expect(text).toContain("That iteration is kept below.");
    expect(html).toContain("bg-error/10");
  });

  it("names m and the node of an undefined value, with m = 0 for the rows kept", () => {
    const run = view(picard, { f: "sqrt(y - 2)" });
    expect(lastIteration(run.result)).toBe(0);
    const text = textOf(render(<CauchyResultsPanel view={run} />));
    expect(text).toContain(
      "Computing y[m, i] failed at iteration m = 1, node i = 1 (xᵢ = 0.1): a value is undefined (NaN).",
    );
    expect(text).toContain("The previous iteration is kept below.");
  });
});

const [boundaryValue] = lab11.methods;

describe("CauchyResultsPanel for a boundary-value run", () => {
  it("shows the status, h, n, m and the largest error in t and x, with no value at b", () => {
    const html = render(<CauchyResultsPanel view={view(boundaryValue)} />);
    const text = textOf(html);
    expect(text).toContain("Converged");
    expect(text).toContain("maxᵢ |x[m, i] − x[m − 1, i]| < ε at iteration m = 11");
    expect(text).not.toContain("Approximation at b");
    expect(text).not.toContain("Exact value");
    expect(text).toContain("Last iteration");
    expect(html).toMatch(/Last iteration[\s\S]*?<div class="mt-2[^"]*">11<\/div>/);
    expect(html).toMatch(
      /Largest error at the nodes[\s\S]*?<div class="mt-2[^"]*">1\.693e-4<\/div>/,
    );
    const tex = texOf(html);
    expect(tex).toContain("\\max_i |x(t_i) - x_i|");
    expect(tex).not.toContain("y_n");
    expect(tex).not.toContain("y(x_n)");
    expect(tex).toEqual(expect.arrayContaining(["t_i", "x_i", "x(t_i)", "|x(t_i) - x_i|"]));
    expect(tex).not.toContain("y_i");
    expect(elements(html, "figure").map(textOf)).toEqual([
      "Convergence: maxᵢ |x[m, i] − x[m − 1, i]| on a log scale",
      "The approximate solution at the nodes",
      "Error |x(tᵢ) − xᵢ| at the nodes, on a log scale",
    ]);
    expect(elements(html, "figure").map((f) => /data-x="(\w*)"/.exec(f)?.[1])).toEqual([
      "m",
      "t",
      "t",
    ]);
  });

  it("shows h, n and m in three equal columns when there is no exact solution", () => {
    const html = render(<CauchyResultsPanel view={view(boundaryValue, { exact: "" })} />);
    expect(html).toContain('class="grid grid-cols-1 gap-4 sm:grid-cols-3"');
    expect(html).not.toContain("minmax(0,2fr)");
    expect(textOf(html)).not.toContain("Largest error");
    expect(textOf(html)).toContain("Last iteration");
  });

  it("speaks Romanian, and warns at the cap", () => {
    const text = textOf(
      render(<CauchyResultsPanel view={view(boundaryValue, { maxIter: "5" })} />, "ro"),
    );
    expect(text).toContain(
      "Calculul s-a oprit la limita de iterații (m = 5), înainte ca maxᵢ |x[m, i] − x[m − 1, i]| să scadă sub ε.",
    );
    expect(text).toContain("Eroarea maximă în noduri");
    expect(text).toContain("Eroarea |x(tᵢ) − xᵢ| în noduri, pe scară logaritmică");
    expect(text).not.toContain("Aproximația în b");
  });

  it("names m and the node, tᵢ, of an undefined value", () => {
    const text = textOf(
      render(<CauchyResultsPanel view={view(boundaryValue, { f: "sqrt(x - 2)" })} />),
    );
    expect(text).toContain(
      "Iteration m = 1 could not be computed: at node i = 0 (tᵢ = 0) a value is undefined (NaN).",
    );
    expect(text).toContain("The previous iteration is kept below.");
  });

  it("names m and the node when the iterations blow up", () => {
    const run = view(boundaryValue, { f: "20 x", alpha: "0", beta: "1", exact: "" });
    const text = textOf(render(<CauchyResultsPanel view={run} />));
    expect(text).toContain(
      "The iterations blow up: at iteration m = 324, |x[m, i]| passed 10¹⁰⁰ at node i = 3 (tᵢ = 0.3",
    );
    expect(text).not.toContain("Largest error");
  });
});

const [secondOrderCauchy, greenFunction] = lab12.methods;

describe("CauchyResultsPanel for Lab 12", () => {
  it("shows 12a in x and y, with the value at b", () => {
    const html = render(<CauchyResultsPanel view={view(secondOrderCauchy)} />);
    const text = textOf(html);
    expect(text).toContain("maxᵢ |y[m, i] − y[m − 1, i]| < ε at iteration m = 7");
    expect(text).toContain("Approximation at b");
    expect(texOf(html)).toEqual(expect.arrayContaining(["x_i", "y_i"]));
  });

  it("names node 1 when 12a's f is undefined at x₀, since y[m, 0] = y₀ is never computed", () => {
    const run = view(secondOrderCauchy, { f: "sqrt(y - 2)" });
    const text = textOf(render(<CauchyResultsPanel view={run} />));
    expect(text).toContain("Computing y[m, i] failed at iteration m = 1, node i = 1 (xᵢ = 0.1)");
    expect(text).not.toContain("node i = 0");
  });

  it("shows 12b in t and x, with the largest error and no value at b", () => {
    const html = render(<CauchyResultsPanel view={view(greenFunction)} />);
    const text = textOf(html);
    expect(text).toContain("maxᵢ |x[m, i] − x[m − 1, i]| < ε at iteration m = 6");
    expect(text).toContain("Largest error at the nodes");
    expect(text).not.toContain("Approximation at b");
    const tex = texOf(html);
    expect(tex).toEqual(expect.arrayContaining(["t_i", "x_i", "x(t_i)"]));
    expect(tex).not.toContain("y_i");
  });
});

describe("CauchyResultsPanel for Labs 7–9", () => {
  it("keeps its stats and charts, with no iteration m", () => {
    const run = view(lab9.methods[0]);
    expect(lastIteration(run.result)).toBeNull();
    const html = render(<CauchyResultsPanel view={run} />);
    const text = textOf(html);
    expect(text).toContain("Completed");
    expect(text).toContain("Approximation at x₀ + T");
    expect(text).not.toContain("Last iteration");
    expect(elements(html, "figure").map(textOf)).toEqual([
      "The approximate solution at the nodes",
      "Error |y(xᵢ) − yᵢ| at the nodes, on a log scale",
    ]);
  });
});
