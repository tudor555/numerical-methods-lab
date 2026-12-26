import { afterEach, describe, expect, it, vi } from "vitest";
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
import { lab12 } from "@/labs/lab-12";
import { lab13 } from "@/labs/lab-13";
import { toRunView, type RunView } from "@/labs/lab-state";
import { elements, render, texOf, textOf } from "@/test/render";
import { LabPage } from "./lab-page";

vi.mock("./plotly-chart", () => ({
  PlotlyChart: ({ title }: { title: string }) => <figure>{title}</figure>,
}));

// The page always opens on the first tab; a test can open it on another tab through this override.
const openTab = vi.hoisted(() => ({ id: null as string | null }));
// It also opens with no run, and pressing Run needs a DOM; a test can start with a finished run.
const openRuns = vi.hoisted(() => ({ byMethod: {} as Record<string, RunView> }));
vi.mock("@/labs/lab-state", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/labs/lab-state")>();
  return {
    ...actual,
    initialLabState: (lab: Parameters<typeof actual.initialLabState>[0]) => {
      const state = actual.initialLabState(lab);
      const runs = openRuns.byMethod;
      return { ...state, runs, activeId: openTab.id ?? state.activeId };
    },
  };
});

afterEach(() => {
  openTab.id = null;
  openRuns.byMethod = {};
});

const tabs = (html: string) => {
  const start = html.indexOf('role="group" aria-label=');
  return elements(html.slice(start, html.indexOf("</div>", start)), "button");
};

describe("LabPage", () => {
  it.each([
    [
      "en",
      "Lab 1",
      "Newton's method and k-th roots",
      "Solve f(x) = 0 with Newton's tangent method",
      ["1a · Newton", "1b · k-th root", "1c · Successive approximations"],
      "Load a worked example or edit the parameters, then press Run.",
    ],
    [
      "ro",
      "Laboratorul 1",
      "Metoda tangentei și rădăcinile de ordinul k",
      "Rezolvă ecuația f(x) = 0 prin metoda tangentei",
      ["1a · Metoda tangentei", "1b · Rădăcina de ordinul k", "1c · Aproximații succesive"],
      "Alege un exemplu numeric sau modifică datele de intrare, apoi apasă Calculează.",
    ],
  ] as const)("first render in %s", (lang, chip, title, intro, methodTabs, empty) => {
    const html = render(<LabPage slug="newton" />, lang);
    const header = html.slice(0, html.indexOf("</header>"));
    expect(header).toContain('href="/"');
    expect(
      textOf(elements(header, "span").find((s) => s.includes('data-slot="badge"')) ?? ""),
    ).toBe(chip);
    expect(textOf(elements(header, "h1")[0])).toBe(title);
    const introText = textOf(elements(header, "p")[0]);
    expect(introText.startsWith(intro)).toBe(true);
    expect(introText).not.toContain(chip);

    const buttons = tabs(html);
    expect(buttons.map(textOf)).toEqual(methodTabs);
    expect(buttons.map((b) => b.includes('aria-pressed="true"'))).toEqual([true, false, false]);

    expect(textOf(html)).toContain(empty);
    expect(html).toContain("lucide-chart-line");
    expect(html).not.toContain("<figure");
  });

  it("shows the first method's explanation, form and every comparison", () => {
    const html = render(<LabPage slug="newton" />);
    expect(textOf(elements(html, "h2")[0])).toBe("How it works: Newton's (tangent) method");
    expect(elements(html, "h2").map(textOf).slice(1)).toEqual([
      "Parameters",
      "Results",
      "Comparisons",
    ]);
    expect(html).toContain('id="field-f"');
    expect(html).toContain('value="x^3 - x - 1"');
    expect(elements(html, "h3").filter((h) => h.includes("text-balance"))).toHaveLength(
      lab1.comparisons.length,
    );
  });

  it("marks the preset the defaults match", () => {
    const html = render(<LabPage slug="newton" />);
    const pressed = elements(html, "button").filter(
      (b) => b.includes("min-h-8") && b.includes('aria-pressed="true"'),
    );
    expect(pressed.map(textOf)).toEqual(["Ex. 1: x³ − x − 1 = 0 on [1, 2]"]);
  });

  it("throws for a slug that is not a ready lab", () => {
    expect(() => render(<LabPage slug="no-such-lab" />)).toThrow("Unknown lab: no-such-lab");
  });
});

describe("LabPage, Lab 2", () => {
  it.each([
    [
      "en",
      "Lab 2",
      "Secant and Steffensen methods",
      ["2a · Secant", "2b · Steffensen"],
      "How it works: Secant method",
      "Ex. 1: √2, f(x) = x² − 2, x₀ = 2, x₁ = 1.4",
    ],
    [
      "ro",
      "Laboratorul 2",
      "Metoda secantei și metoda lui Steffensen",
      ["2a · Metoda secantei", "2b · Metoda lui Steffensen"],
      "Cum funcționează: Metoda secantei",
      "Ex. 1: √2, f(x) = x² − 2, x₀ = 2, x₁ = 1,4",
    ],
  ] as const)("first render in %s", (lang, chip, title, methodTabs, heading, preset) => {
    const html = render(<LabPage slug="secant-steffensen" />, lang);
    const header = html.slice(0, html.indexOf("</header>"));
    expect(
      textOf(elements(header, "span").find((s) => s.includes('data-slot="badge"')) ?? ""),
    ).toBe(chip);
    expect(textOf(elements(header, "h1")[0])).toBe(title);
    expect(tabs(html).map(textOf)).toEqual(methodTabs);
    expect(textOf(elements(html, "h2")[0])).toBe(heading);
    expect(html).toContain('id="field-x0"');
    expect(html).toContain('id="field-x1"');
    expect(html).toContain('value="1.4"');
    const pressed = elements(html, "button").filter(
      (b) => b.includes("min-h-8") && b.includes('aria-pressed="true"'),
    );
    expect(pressed.map(textOf)).toEqual([preset]);
    expect(elements(html, "h3").filter((h) => h.includes("text-balance"))).toHaveLength(
      lab2.comparisons.length,
    );
  });
});

describe("LabPage, Lab 3", () => {
  it.each([
    [
      "en",
      "Lab 3",
      "Halley's method and Chebyshev-type methods",
      ["3a · Halley", "3b · Chebyshev"],
      "How it works: Halley's method",
      "Ex. 1: √2, f(x) = x² − 2, x₀ = 2",
    ],
    [
      "ro",
      "Laboratorul 3",
      "Metoda lui Halley și metode de tip Cebîșev",
      ["3a · Metoda lui Halley", "3b · Metoda lui Cebîșev"],
      "Cum funcționează: Metoda lui Halley",
      "Ex. 1: √2, f(x) = x² − 2, x₀ = 2",
    ],
  ] as const)("first render in %s", (lang, chip, title, methodTabs, heading, preset) => {
    const html = render(<LabPage slug="halley-chebyshev" />, lang);
    const header = html.slice(0, html.indexOf("</header>"));
    expect(
      textOf(elements(header, "span").find((s) => s.includes('data-slot="badge"')) ?? ""),
    ).toBe(chip);
    expect(textOf(elements(header, "h1")[0])).toBe(title);
    expect(textOf(elements(header, "p")[0])).not.toContain(chip);
    expect(tabs(html).map(textOf)).toEqual(methodTabs);
    expect(textOf(elements(html, "h2")[0])).toBe(heading);
    for (const id of ["f", "df", "ddf", "a", "b", "x0", "eps", "maxIter"]) {
      expect(html).toContain(`id="field-${id}"`);
    }
    expect(html).not.toContain('id="field-dda"');
    const pressed = elements(html, "button").filter(
      (b) => b.includes("min-h-8") && b.includes('aria-pressed="true"'),
    );
    expect(pressed.map(textOf)).toEqual([preset]);
    expect(elements(html, "h3").filter((h) => h.includes("text-balance"))).toHaveLength(
      lab3.comparisons.length,
    );
  });

  it.each([
    ["en", "The denominator 2f′(xₙ)² − f(xₙ)f″(xₙ) is zero at n = 0, xₙ = 2"],
    ["ro", "Numitorul 2f′(xₙ)² − f(xₙ)f″(xₙ) se anulează la n = 0, în xₙ = 2"],
  ] as const)("passes Halley's own error messages to the results (%s)", (lang, message) => {
    const [halley] = lab3.methods;
    const failing = { ...halley.defaults, f: "x - 1", df: "1", ddf: "2", a: "0" };
    const prepared = halley.prepare(failing);
    if (!prepared.ok) throw new Error(JSON.stringify(prepared.errors));
    openRuns.byMethod = { [halley.id]: toRunView(prepared.prepared) };
    expect(textOf(render(<LabPage slug="halley-chebyshev" />, lang))).toContain(message);
  });

  it("offers “Derive from f” for both f′ and f″", () => {
    const html = render(<LabPage slug="halley-chebyshev" />);
    expect(html.split('aria-label="Derive from f"').length - 1).toBe(2);
  });
});

describe("LabPage, Lab 4", () => {
  it.each([
    [
      "en",
      "Lab 4",
      "Third-order iterative methods",
      "Solve f(x) = 0 with the combined tangent method",
      ["4a · Combined tangent", "4b · Square roots"],
      "How it works: Combined tangent method",
      "Ex. 1: √2, f(x) = x² − 2, x₀ = 2",
    ],
    [
      "ro",
      "Laboratorul 4",
      "Metode iterative de ordinul trei",
      "Rezolvă ecuația f(x) = 0 prin metoda combinată a tangentei",
      ["4a · Metoda combinată a tangentei", "4b · Calculul radicalilor"],
      "Cum funcționează: Metoda combinată a tangentei",
      "Ex. 1: √2, f(x) = x² − 2, x₀ = 2",
    ],
  ] as const)("first render in %s", (lang, chip, title, intro, methodTabs, heading, preset) => {
    const html = render(<LabPage slug="third-order" />, lang);
    const header = html.slice(0, html.indexOf("</header>"));
    expect(
      textOf(elements(header, "span").find((s) => s.includes('data-slot="badge"')) ?? ""),
    ).toBe(chip);
    expect(textOf(elements(header, "h1")[0])).toBe(title);
    expect(textOf(elements(header, "p")[0])).toContain(intro);
    expect(textOf(elements(header, "p")[0])).not.toContain(chip);
    expect(tabs(html).map(textOf)).toEqual(methodTabs);
    expect(textOf(elements(html, "h2")[0])).toBe(heading);
    for (const id of ["f", "df", "a", "b", "x0", "eps", "maxIter"]) {
      expect(html).toContain(`id="field-${id}"`);
    }
    for (const id of ["ddf", "dda", "x0Mode"]) expect(html).not.toContain(`"field-${id}`);
    const pressed = elements(html, "button").filter(
      (b) => b.includes("min-h-8") && b.includes('aria-pressed="true"'),
    );
    expect(pressed.map(textOf)).toEqual([preset]);
    expect(elements(html, "h3").filter((h) => h.includes("text-balance"))).toHaveLength(
      lab4.comparisons.length,
    );
  });

  it("offers “Derive from f” for f′ only", () => {
    const html = render(<LabPage slug="third-order" />);
    expect(html.split('aria-label="Derive from f"').length - 1).toBe(1);
  });

  it.each([
    ["en", "Radicand"],
    ["ro", "Numărul de sub radical"],
  ] as const)("on the 4b tab in %s, asks only for a, ε and the cap", (lang, radicand) => {
    openTab.id = "4b";
    const html = render(<LabPage slug="third-order" />, lang);
    const fieldIds = [...html.matchAll(/id="field-([\w]+)"/g)].map((m) => m[1]);
    expect(fieldIds).toEqual(["a", "eps", "maxIter"]);
    const label = elements(html, "label").find((l) => l.includes('for="field-a"')) ?? "";
    expect(texOf(label)).toEqual(["a"]);
    expect(textOf(label)).toContain(radicand);
    expect(html).not.toContain('aria-label="Derive from f"');
    expect(html).not.toContain(lang === "en" ? "Derive from f" : "Calculează din f");
  });
});

describe("LabPage, Lab 5", () => {
  it.each([
    [
      "en",
      "Lab 5",
      "Newton's method for 2×2 systems",
      "Solve a nonlinear system F(x, y) = 0, G(x, y) = 0",
      ["5a · Newton", "5b · Modified Newton"],
      "How it works: Newton's method for nonlinear systems",
      "Ex. 1: 2x³ − y² − 1 = 0, xy³ − y − 4 = 0, from (1.2, 1.7)",
    ],
    [
      "ro",
      "Laboratorul 5",
      "Metoda lui Newton pentru sisteme 2×2",
      "Rezolvă sistemul neliniar F(x, y) = 0, G(x, y) = 0",
      ["5a · Metoda lui Newton", "5b · Newton modificată"],
      "Cum funcționează: Metoda lui Newton pentru sisteme neliniare",
      "Ex. 1: 2x³ − y² − 1 = 0, xy³ − y − 4 = 0, din (1,2; 1,7)",
    ],
  ] as const)("first render in %s", (lang, chip, title, intro, methodTabs, heading, preset) => {
    const html = render(<LabPage slug="newton-systems" />, lang);
    const header = html.slice(0, html.indexOf("</header>"));
    expect(
      textOf(elements(header, "span").find((s) => s.includes('data-slot="badge"')) ?? ""),
    ).toBe(chip);
    expect(textOf(elements(header, "h1")[0])).toBe(title);
    expect(textOf(elements(header, "p")[0])).toContain(intro);
    expect(textOf(elements(header, "p")[0])).not.toContain(chip);
    expect(tabs(html).map(textOf)).toEqual(methodTabs);
    expect(textOf(elements(html, "h2")[0])).toBe(heading);
    const fieldIds = [...html.matchAll(/id="field-([\w]+)"/g)].map((m) => m[1]);
    expect(fieldIds).toEqual(["F", "G", "Fx", "Fy", "Gx", "Gy", "x0", "y0", "eps", "maxIter"]);
    const pressed = elements(html, "button").filter(
      (b) => b.includes("min-h-8") && b.includes('aria-pressed="true"'),
    );
    expect(pressed.map(textOf)).toEqual([preset]);
    expect(elements(html, "h3").filter((h) => h.includes("text-balance"))).toHaveLength(
      lab5.comparisons.length,
    );
  });

  it("offers “Derive from F” and “Derive from G” for the partials only", () => {
    const html = render(<LabPage slug="newton-systems" />);
    expect(html.split('aria-label="Derive from F"').length - 1).toBe(2);
    expect(html.split('aria-label="Derive from G"').length - 1).toBe(2);
    expect(html).not.toContain('aria-label="Derive from f"');
    expect(render(<LabPage slug="newton-systems" />, "ro")).toContain("Calculează din G");
  });

  it("opens 5b on ex. 3 from (0.9, 3.1)", () => {
    openTab.id = "5b";
    const html = render(<LabPage slug="newton-systems" />);
    const pressed = elements(html, "button").filter(
      (b) => b.includes("min-h-8") && b.includes('aria-pressed="true"'),
    );
    expect(pressed.map(textOf)).toEqual(["Ex. 3: x² + y² = 10, √(x + y) = 2, from (0.9, 3.1)"]);
    expect(textOf(elements(html, "h2")[0])).toBe("How it works: Modified Newton's method");
  });
});

describe("LabPage, Lab 6", () => {
  const pressedPresets = (html: string) =>
    elements(html, "button")
      .filter((b) => b.includes("min-h-8") && b.includes('aria-pressed="true"'))
      .map(textOf);

  it.each([
    [
      "en",
      "Lab 6",
      "Successive approximations and Gauss–Seidel",
      "Solve nonlinear systems written as x = F(x, y), y = G(x, y)",
      [
        "6a · Successive approximations",
        "6b · Gauss–Seidel, 3 equations",
        "6c · Gauss–Seidel, 2 equations",
      ],
      "How it works: Successive approximations for nonlinear systems",
      "Ex. 1: 2x² − xy − 5x + 1 = 0, x + 3 lg x − y² = 0, from (3.5, 2.2)",
    ],
    [
      "ro",
      "Laboratorul 6",
      "Aproximații succesive și metoda Gauss–Seidel",
      "Rezolvă sisteme neliniare scrise sub forma x = F(x, y), y = G(x, y)",
      [
        "6a · Aproximații succesive",
        "6b · Gauss–Seidel, 3 ecuații",
        "6c · Gauss–Seidel, 2 ecuații",
      ],
      "Cum funcționează: Metoda aproximațiilor succesive pentru sisteme neliniare",
      "Ex. 1: 2x² − xy − 5x + 1 = 0, x + 3 lg x − y² = 0, din (3,5; 2,2)",
    ],
  ] as const)("first render in %s", (lang, chip, title, intro, methodTabs, heading, preset) => {
    const html = render(<LabPage slug="nonlinear-systems" />, lang);
    const header = html.slice(0, html.indexOf("</header>"));
    expect(
      textOf(elements(header, "span").find((s) => s.includes('data-slot="badge"')) ?? ""),
    ).toBe(chip);
    expect(textOf(elements(header, "h1")[0])).toBe(title);
    expect(textOf(elements(header, "p")[0])).toContain(intro);
    expect(textOf(elements(header, "p")[0])).not.toContain(chip);
    expect(tabs(html).map(textOf)).toEqual(methodTabs);
    expect(textOf(elements(html, "h2")[0])).toBe(heading);
    const fieldIds = [...html.matchAll(/id="field-([\w]+)"/g)].map((m) => m[1]);
    expect(fieldIds).toEqual(["F", "G", "x0", "y0", "eps", "maxIter"]);
    expect(html).not.toContain("Derive from");
    expect(pressedPresets(html)).toEqual([preset]);
    expect(elements(html, "h3").filter((h) => h.includes("text-balance"))).toHaveLength(
      lab6.comparisons.length,
    );
  });

  it("opens 6b on ex. 3 with F₁, F₂, F₃ and the start (x₀, y₀, z₀)", () => {
    openTab.id = "6b";
    const html = render(<LabPage slug="nonlinear-systems" />);
    const fieldIds = [...html.matchAll(/id="field-([\w]+)"/g)].map((m) => m[1]);
    expect(fieldIds).toEqual(["F1", "F2", "F3", "x0", "y0", "z0", "eps", "maxIter"]);
    expect(pressedPresets(html)).toEqual([
      "Ex. 3: 2x² − yz − 5x + 1 = 0, y² − 2x − ln z = 0, z² − xy − 2z − 8 = 0, from (10, 10, 10)",
    ]);
    expect(textOf(elements(html, "h2")[0])).toBe(
      "How it works: The Gauss–Seidel method for three equations",
    );
    expect(texOf(html).some((tex) => tex.includes("z_{n+1} &= F_3(x_{n+1}, y_{n+1}, z_n)"))).toBe(
      true,
    );
  });

  it("opens 6c on ex. 4", () => {
    openTab.id = "6c";
    const html = render(<LabPage slug="nonlinear-systems" />);
    expect(pressedPresets(html)).toEqual(["Ex. 4: x² + y² = 5, xy = 2, near (2, 1)"]);
  });
});

describe("LabPage, Lab 7", () => {
  const pressedPresets = (html: string) =>
    elements(html, "button")
      .filter((b) => b.includes("min-h-8") && b.includes('aria-pressed="true"'))
      .map(textOf);
  const labelOf = (html: string, id: string) =>
    textOf(elements(html, "label").find((l) => l.includes(`for="field-${id}"`)) ?? "");

  it.each([
    [
      "en",
      "Lab 7",
      "Euler-type methods",
      "Solve the Cauchy problem y′ = f(x, y), y(x₀) = y₀",
      ["7a · Euler", "7b · Modified Euler", "7c · Euler–Heun"],
      "How it works: Euler's method",
      "Ex. 1: y′ = x² − y, h = 1/4",
      "Exact solution (optional)",
    ],
    [
      "ro",
      "Laboratorul 7",
      "Metode de tip Euler",
      "Rezolvă problema Cauchy y′ = f(x, y), y(x₀) = y₀",
      ["7a · Euler", "7b · Euler modificată", "7c · Euler–Heun"],
      "Cum funcționează: Metoda lui Euler",
      "Ex. 1: y′ = x² − y, h = 1/4",
      "Soluția exactă (opțional)",
    ],
  ] as const)(
    "first render in %s",
    (lang, chip, title, intro, methodTabs, heading, preset, exactLabel) => {
      const html = render(<LabPage slug="euler" />, lang);
      const header = html.slice(0, html.indexOf("</header>"));
      expect(
        textOf(elements(header, "span").find((s) => s.includes('data-slot="badge"')) ?? ""),
      ).toBe(chip);
      expect(textOf(elements(header, "h1")[0])).toBe(title);
      expect(textOf(elements(header, "p")[0])).toContain(intro);
      expect(textOf(elements(header, "p")[0])).not.toContain(chip);
      expect(tabs(html).map(textOf)).toEqual(methodTabs);
      expect(textOf(elements(html, "h2")[0])).toBe(heading);
      const fieldIds = [...html.matchAll(/id="field-([\w]+)"/g)].map((m) => m[1]);
      expect(fieldIds).toEqual(["x0", "y0", "T", "n", "f", "exact"]);
      expect(html).toContain('value="x^2 - y"');
      expect(html).toContain('value="x^2 - 2x + 2 - e^(-x)"');
      expect(labelOf(html, "exact")).toContain(exactLabel);
      expect(labelOf(html, "f")).not.toMatch(/optional|opțional/);
      expect(pressedPresets(html)).toEqual([preset]);
      expect(elements(html, "h3").filter((h) => h.includes("text-balance"))).toHaveLength(
        lab7.comparisons.length,
      );
    },
  );

  it("explains Euler's step and the nodes with formulas", () => {
    const tex = texOf(render(<LabPage slug="euler" />));
    expect(tex).toContain("y_i = y_{i-1} + h\\,f(x_{i-1}, y_{i-1}), \\quad i = 1, \\dots, n");
    expect(tex.some((t) => t.startsWith("h = \\frac{T}{n}"))).toBe(true);
  });

  it.each([
    ["7b", "How it works: The modified Euler method (midpoint method)", "U &= f"],
    ["7c", "How it works: The Euler–Heun method", "K_2 &= f(x_{i-1} + h"],
  ])("opens %s on the numerical example", (id, heading, formula) => {
    openTab.id = id;
    const html = render(<LabPage slug="euler" />);
    expect(pressedPresets(html)).toEqual(["Numerical example: y′ = y + x, h = 0.1"]);
    expect(textOf(elements(html, "h2")[0])).toBe(heading);
    expect(texOf(html).some((tex) => tex.includes(formula))).toBe(true);
  });
});

describe("LabPage, Lab 8", () => {
  const pressedPresets = (html: string) =>
    elements(html, "button")
      .filter((b) => b.includes("min-h-8") && b.includes('aria-pressed="true"'))
      .map(textOf);

  it.each([
    [
      "en",
      "Lab 8",
      "Runge–Kutta methods of order 2 and 3",
      "Solve the Cauchy problem y′ = f(x, y), y(x₀) = y₀",
      ["8a · Heun", "8b · RK order 2", "8c · Runge–Simpson", "8d · Runge"],
      "How it works: Heun's method (1900)",
      "Numerical example: y′ = y + x, h = 0.1",
    ],
    [
      "ro",
      "Laboratorul 8",
      "Metode Runge–Kutta de ordinul 2 și 3",
      "Rezolvă problema Cauchy y′ = f(x, y), y(x₀) = y₀",
      ["8a · Heun", "8b · RK de ordinul 2", "8c · Runge–Simpson", "8d · Runge"],
      "Cum funcționează: Metoda lui K. Heun",
      "Exemplu numeric: y′ = y + x, h = 0,1",
    ],
  ] as const)("first render in %s", (lang, chip, title, intro, methodTabs, heading, preset) => {
    const html = render(<LabPage slug="runge-kutta-2-3" />, lang);
    const header = html.slice(0, html.indexOf("</header>"));
    expect(
      textOf(elements(header, "span").find((s) => s.includes('data-slot="badge"')) ?? ""),
    ).toBe(chip);
    expect(textOf(elements(header, "h1")[0])).toBe(title);
    expect(textOf(elements(header, "p")[0])).toContain(intro);
    expect(textOf(elements(header, "p")[0])).not.toContain(chip);
    expect(tabs(html).map(textOf)).toEqual(methodTabs);
    expect(textOf(elements(html, "h2")[0])).toBe(heading);
    const fieldIds = [...html.matchAll(/id="field-([\w]+)"/g)].map((m) => m[1]);
    expect(fieldIds).toEqual(["x0", "y0", "T", "n", "f", "exact"]);
    expect(html).toContain('value="y + x"');
    expect(html).toContain('value="2 e^x - x - 1"');
    expect(pressedPresets(html)).toEqual([preset]);
    expect(elements(html, "h3").filter((h) => h.includes("text-balance"))).toHaveLength(
      lab8.comparisons.length,
    );
  });

  it.each([
    ["8a", "How it works: Heun's method (1900)", "\\tfrac{2h}{3}"],
    ["8b", "How it works: Runge–Kutta method of order 2", "\\tfrac{3h}{4}"],
    ["8c", "How it works: Runge–Simpson method", "K_3 &= f\\big(x_{i-1} + h"],
    ["8d", "How it works: Runge's method (1895)", "K_4 &= f(x_{i-1} + h"],
  ])("opens %s on its numerical example, with its formula", (id, heading, formula) => {
    openTab.id = id;
    const html = render(<LabPage slug="runge-kutta-2-3" />);
    expect(pressedPresets(html)).toEqual(["Numerical example: y′ = y + x, h = 0.1"]);
    expect(textOf(elements(html, "h2")[0])).toBe(heading);
    expect(html).not.toContain("katex-error");
    const tex = texOf(html);
    expect(tex.some((t) => t.includes(formula))).toBe(true);
    expect(tex.some((t) => t.startsWith("h = \\frac{T}{n}"))).toBe(true);
  });
});

describe("LabPage, Lab 9", () => {
  const pressedPresets = (html: string) =>
    elements(html, "button")
      .filter((b) => b.includes("min-h-8") && b.includes('aria-pressed="true"'))
      .map(textOf);

  it.each([
    [
      "en",
      "Lab 9",
      "Runge–Kutta methods of order 4",
      "Solve the Cauchy problem y′ = f(x, y), y(x₀) = y₀",
      ["9a · RK4 (Kutta)", "9b · 3/8 rule"],
      "How it works: Classic Runge–Kutta method of order 4 (Kutta)",
      "Ex. 1: y′ = y + x, h = 0.1",
    ],
    [
      "ro",
      "Laboratorul 9",
      "Metode Runge–Kutta de ordinul 4",
      "Rezolvă problema Cauchy y′ = f(x, y), y(x₀) = y₀",
      ["9a · RK4 (Kutta)", "9b · Regula 3/8"],
      "Cum funcționează: Metoda clasică Runge–Kutta de ordinul 4 (a lui Kutta)",
      "Ex. 1: y′ = y + x, h = 0,1",
    ],
  ] as const)("first render in %s", (lang, chip, title, intro, methodTabs, heading, preset) => {
    const html = render(<LabPage slug="runge-kutta-4" />, lang);
    const header = html.slice(0, html.indexOf("</header>"));
    expect(
      textOf(elements(header, "span").find((s) => s.includes('data-slot="badge"')) ?? ""),
    ).toBe(chip);
    expect(textOf(elements(header, "h1")[0])).toBe(title);
    expect(textOf(elements(header, "p")[0])).toContain(intro);
    expect(textOf(elements(header, "p")[0])).not.toContain(chip);
    expect(tabs(html).map(textOf)).toEqual(methodTabs);
    expect(textOf(elements(html, "h2")[0])).toBe(heading);
    const fieldIds = [...html.matchAll(/id="field-([\w]+)"/g)].map((m) => m[1]);
    expect(fieldIds).toEqual(["x0", "y0", "T", "n", "f", "exact"]);
    expect(html).toContain('value="y + x"');
    expect(pressedPresets(html)).toEqual([preset]);
    expect(elements(html, "h3").filter((h) => h.includes("text-balance"))).toHaveLength(
      lab9.comparisons.length,
    );
  });

  it.each([
    [
      "9a",
      "How it works: Classic Runge–Kutta method of order 4 (Kutta)",
      "Ex. 1: y′ = y + x, h = 0.1",
      "K_4 &= h\\,f(x_{i-1} + h,\\ y_{i-1} + K_3)",
    ],
    [
      "9b",
      "How it works: Runge–Kutta method of order 4, 3/8 type",
      "Numerical example: y′ = y + x, h = 0.1",
      "\\tfrac{h}{8}(K_1 + 3K_2 + 3K_3 + K_4)",
    ],
  ])("opens %s on its default example, with its formula", (id, heading, preset, formula) => {
    openTab.id = id;
    const html = render(<LabPage slug="runge-kutta-4" />);
    expect(pressedPresets(html)).toEqual([preset]);
    expect(textOf(elements(html, "h2")[0])).toBe(heading);
    expect(html).not.toContain("katex-error");
    const tex = texOf(html);
    expect(tex.some((t) => t.includes(formula))).toBe(true);
    expect(tex.some((t) => t.startsWith("h = \\frac{T}{n}"))).toBe(true);
  });
});

describe("LabPage, Lab 10", () => {
  const pressedPresets = (html: string) =>
    elements(html, "button")
      .filter((b) => b.includes("min-h-8") && b.includes('aria-pressed="true"'))
      .map(textOf);

  it.each([
    [
      "en",
      "Lab 10",
      "Successive approximations for the first-order Cauchy problem",
      "Solve the Cauchy problem y′ = f(x, y), y(a) = y₀ on [a, b] by successive approximations",
      "10 · Successive approximations",
      "Ex. 1: y′ = y + x, n = 10",
    ],
    [
      "ro",
      "Laboratorul 10",
      "Metoda aproximațiilor succesive pentru problema Cauchy de ordinul întâi",
      "Rezolvă problema Cauchy y′ = f(x, y), y(a) = y₀ pe [a; b] prin metoda aproximațiilor succesive",
      "10 · Aproximații succesive",
      "Ex. 1: y′ = y + x, n = 10",
    ],
  ] as const)("first render in %s", (lang, chip, title, intro, tab, preset) => {
    const html = render(<LabPage slug="picard" />, lang);
    const header = html.slice(0, html.indexOf("</header>"));
    expect(
      textOf(elements(header, "span").find((s) => s.includes('data-slot="badge"')) ?? ""),
    ).toBe(chip);
    expect(textOf(elements(header, "h1")[0])).toBe(title);
    expect(textOf(elements(header, "p")[0])).toContain(intro);
    expect(textOf(elements(header, "p")[0])).not.toContain(chip);
    expect(tabs(html).map(textOf)).toEqual([tab]);
    expect(textOf(elements(html, "h2")[0])).toContain(title);
    const fieldIds = [...html.matchAll(/id="field-([\w]+)"/g)].map((m) => m[1]);
    expect(fieldIds).toEqual(["a", "b", "y0", "n", "f", "eps", "maxIter", "exact"]);
    expect(html).toContain('value="1e-14"');
    expect(pressedPresets(html)).toEqual([preset]);
    expect(elements(html, "h3").filter((h) => h.includes("text-balance"))).toHaveLength(
      lab10.comparisons.length,
    );
    expect(html).not.toContain("katex-error");
    const tex = texOf(html);
    expect(tex.some((t) => t.includes("h = \\frac{b - a}{n}"))).toBe(true);
    expect(tex.some((t) => t.includes("\\frac{b - a}{2n} \\sum_{j=1}^{i}"))).toBe(true);
    expect(tex.some((t) => t.includes("< \\varepsilon"))).toBe(true);
  });
});

describe("LabPage, Lab 11", () => {
  const pressedPresets = (html: string) =>
    elements(html, "button")
      .filter((b) => b.includes("min-h-8") && b.includes('aria-pressed="true"'))
      .map(textOf);

  it.each([
    [
      "en",
      "Lab 11",
      "Successive approximations for the second-order boundary-value problem",
      "Solve the boundary-value problem x″ = f(t, x), x(a) = α, x(b) = β by successive approximations",
      "11 · Successive approximations",
    ],
    [
      "ro",
      "Laboratorul 11",
      "Metoda aproximațiilor succesive pentru problema bilocală de ordinul doi",
      "Rezolvă problema bilocală x″ = f(t, x), x(a) = α, x(b) = β prin metoda aproximațiilor succesive",
      "11 · Aproximații succesive",
    ],
  ] as const)("first render in %s", (lang, chip, title, intro, tab) => {
    const html = render(<LabPage slug="boundary-value" />, lang);
    const header = html.slice(0, html.indexOf("</header>"));
    expect(
      textOf(elements(header, "span").find((s) => s.includes('data-slot="badge"')) ?? ""),
    ).toBe(chip);
    expect(textOf(elements(header, "h1")[0])).toBe(title);
    expect(textOf(elements(header, "p")[0])).toContain(intro);
    expect(textOf(elements(header, "p")[0])).not.toContain(chip);
    expect(tabs(html).map(textOf)).toEqual([tab]);
    const fieldIds = [...html.matchAll(/id="field-([\w]+)"/g)].map((m) => m[1]);
    expect(fieldIds).toEqual(["a", "b", "alpha", "beta", "n", "f", "eps", "maxIter", "exact"]);
    expect(html).toContain('value="1e-14"');
    expect(pressedPresets(html)).toEqual(["Ex. 1: x″ = (2/3)eᵗ + (1/3)x"]);
    expect(elements(html, "h3").filter((h) => h.includes("text-balance"))).toHaveLength(
      lab11.comparisons.length,
    );
    expect(html).not.toContain("katex-error");
    const tex = texOf(html);
    expect(tex.some((t) => t.includes("t_i = a + i\\,\\frac{b - a}{n}"))).toBe(true);
    expect(tex.some((t) => t.includes("L(t) = \\frac{t - a}{b - a}"))).toBe(true);
    expect(tex.some((t) => t.includes("\\frac{b - a}{2n} \\sum_{j=i+1}^{n}"))).toBe(true);
    expect(tex.some((t) => t.includes("\\max_{1 \\le i \\le n - 1}"))).toBe(true);
    expect(tex.some((t) => t.includes("\\alpha = x(a)"))).toBe(true);
    expect(tex.some((t) => t.includes("f(t, x)"))).toBe(true);
  });
});

describe("LabPage, Lab 12", () => {
  const pressedPresets = (html: string) =>
    elements(html, "button")
      .filter((b) => b.includes("min-h-8") && b.includes('aria-pressed="true"'))
      .map(textOf);

  it.each([
    [
      "en",
      "Lab 12",
      "Green's function method",
      "Solve two problems by successive approximations, through the Green's function",
      ["12a · Successive approximations", "12b · Green's function"],
      "How it works: Successive approximations for the second-order Cauchy problem",
      "Numerical example: y″ = (2/3)eˣ + (1/3)y",
    ],
    [
      "ro",
      "Laboratorul 12",
      "Metoda funcției Green",
      "Rezolvă două probleme prin metoda aproximațiilor succesive, cu ajutorul funcției Green",
      ["12a · Aproximații succesive", "12b · Funcția Green"],
      "Cum funcționează: Metoda aproximațiilor succesive pentru problema Cauchy de ordinul doi",
      "Exemplu numeric: y″ = (2/3)eˣ + (1/3)y",
    ],
  ] as const)("first render in %s", (lang, chip, title, intro, methodTabs, heading, preset) => {
    const html = render(<LabPage slug="green-function" />, lang);
    const header = html.slice(0, html.indexOf("</header>"));
    expect(
      textOf(elements(header, "span").find((s) => s.includes('data-slot="badge"')) ?? ""),
    ).toBe(chip);
    expect(textOf(elements(header, "h1")[0])).toBe(title);
    expect(textOf(elements(header, "p")[0])).toContain(intro);
    expect(textOf(elements(header, "p")[0])).not.toContain(chip);
    expect(tabs(html).map(textOf)).toEqual(methodTabs);
    expect(textOf(elements(html, "h2")[0])).toBe(heading);
    const fieldIds = [...html.matchAll(/id="field-([\w]+)"/g)].map((m) => m[1]);
    expect(fieldIds).toEqual(["a", "b", "y0", "dy0", "n", "f", "eps", "maxIter", "exact"]);
    expect(html).toContain('value="1e-14"');
    expect(pressedPresets(html)).toEqual([preset]);
    expect(elements(html, "h3").filter((h) => h.includes("text-balance"))).toHaveLength(
      lab12.comparisons.length,
    );
    expect(html).not.toContain("katex-error");
  });

  it("opens 12b on its example, in t and x, with H, K, g and the stop rule", () => {
    openTab.id = "12b";
    const html = render(<LabPage slug="green-function" />);
    expect(pressedPresets(html)).toEqual(["Numerical example: x⁗ = 23/(t + 1)⁵ + x⁵"]);
    expect(textOf(elements(html, "h2")[0])).toBe(
      "How it works: Green's function method for the fourth-order boundary-value problem",
    );
    const fieldIds = [...html.matchAll(/id="field-([\w]+)"/g)].map((m) => m[1]);
    expect(fieldIds).toEqual(["a", "b", "c", "d", "w", "r", "n", "f", "eps", "maxIter", "exact"]);
    expect(html).not.toContain("katex-error");
    const tex = texOf(html);
    expect(tex.some((t) => t.includes("H(t, s) = \\frac{(b - a)^3}{6}"))).toBe(true);
    expect(tex.some((t) => t.includes("K(t, s) = \\frac{(b - a)^3}{6}"))).toBe(true);
    expect(tex.some((t) => t.includes("g(t) &="))).toBe(true);
    expect(tex.some((t) => t.includes("\\max_{1 \\le i \\le n - 1}"))).toBe(true);
    expect(tex.some((t) => t.includes("f(t, x)"))).toBe(true);
  });
});

describe("LabPage, Lab 13", () => {
  it.each([
    [
      "en",
      "Lab 13",
      "Finite differences",
      "Solve the linear boundary-value problem −x″ + r(t)x = f(t)",
      "13 · Finite differences",
      "How it works: Finite differences for the linear second-order boundary-value problem",
      "Numerical example: −x″ + x = 2e⁻ᵗcos t + e⁻ᵗsin t",
    ],
    [
      "ro",
      "Laboratorul 13",
      "Metoda diferențelor finite",
      "Rezolvă problema bilocală liniară −x″ + r(t)x = f(t)",
      "13 · Diferențe finite",
      "Cum funcționează: Metoda diferențelor finite pentru problema bilocală liniară de ordinul doi",
      "Exemplu numeric: −x″ + x = 2e⁻ᵗcos t + e⁻ᵗsin t",
    ],
  ] as const)("first render in %s", (lang, chip, title, intro, tab, heading, preset) => {
    const html = render(<LabPage slug="finite-differences" />, lang);
    const header = html.slice(0, html.indexOf("</header>"));
    expect(
      textOf(elements(header, "span").find((s) => s.includes('data-slot="badge"')) ?? ""),
    ).toBe(chip);
    expect(textOf(elements(header, "h1")[0])).toBe(title);
    expect(textOf(elements(header, "p")[0])).toContain(intro);
    expect(textOf(elements(header, "p")[0])).not.toContain(chip);
    expect(tabs(html).map(textOf)).toEqual([tab]);
    expect(textOf(elements(html, "h2")[0])).toBe(heading);
    const fieldIds = [...html.matchAll(/id="field-([\w]+)"/g)].map((m) => m[1]);
    expect(fieldIds).toEqual(["a", "b", "n", "r", "f", "exact"]);
    const pressed = elements(html, "button").filter(
      (b) => b.includes("min-h-8") && b.includes('aria-pressed="true"'),
    );
    expect(pressed.map(textOf)).toEqual([preset]);
    expect(elements(html, "h3").filter((h) => h.includes("text-balance"))).toHaveLength(
      lab13.comparisons.length,
    );
    expect(html).not.toContain("katex-error");
    expect(texOf(html).some((t) => t.includes("p_1 = \\frac{\\mathit{ff}_1}{y_1}"))).toBe(true);
  });
});
