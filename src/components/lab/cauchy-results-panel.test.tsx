import { describe, expect, it, vi } from "vitest";
import { lab10 } from "@/labs/lab-10";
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
