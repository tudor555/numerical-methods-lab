import { boundaryValueSuccessiveApproximations } from "@/lib/methods/lab11/successive-approximations";
import { parseFields } from "./fields";
import { boundaryValueFields, checkInterval } from "./shared-fields";
import type { ExplanationBlock, FieldValues, MethodDefinition, Preset, ReadyLab } from "./types";

/** Ex. 1: x″ = (2/3)eᵗ + (1/3)x, x(0) = 1, x(1) = e, n = 10, ε = 10⁻¹⁴, with x = eᵗ. */
const ex1Values: FieldValues = {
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

/** Ex. 2: x″ = −(1/2)cos t − (1/2)x, x(0) = 1, x(π/4) = √2/2, n = 10, ε = 10⁻¹⁴, with x = cos t. */
const ex2Values: FieldValues = {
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

const text = (part: "idea" | "steps" | "failure" | "chart"): ExplanationBlock => ({
  kind: "text",
  key: `lab11.method.boundary.${part}`,
});

const aligned = (...lines: string[]) => `\\begin{aligned} ${lines.join(" \\\\ ")} \\end{aligned}`;

/** x[m, i] as the lab writes it. */
const x = (m: string, i: string) => `x[${m},\\, ${i}]`;

/** One trapezoid of a sum: f at tⱼ₋₁ and tⱼ, each with its kernel factor, as the lab writes them. */
const trapezoid = (factor: (j: string) => string) =>
  `\\Big[ \\tfrac{${factor("j-1")}}{b - a} f\\big(t_{j-1}, ${x("m", "j-1")}\\big) + \\tfrac{${factor("j")}}{b - a} f\\big(t_j, ${x("m", "j")}\\big) \\Big]`;

const ITERATION_TEX = aligned(
  `${x("0", "i")} &= L(t_i), \\quad i = 0, 1, \\dots, n`,
  `${x("m+1", "0")} &= \\alpha, \\quad ${x("m+1", "n")} = \\beta`,
  `${x("m+1", "i")} &= L(t_i) - \\frac{b - a}{2n} \\sum_{j=1}^{i} ${trapezoid((j) => `(t_{${j}} - a)(b - t_i)`)}`,
  `&\\quad - \\frac{b - a}{2n} \\sum_{j=i+1}^{n} ${trapezoid((j) => `(t_i - a)(b - t_{${j}})`)}, \\quad i = 1, \\dots, n - 1`,
);

/** The nodes, the straight line between the boundary values, then the stop rule: one box. */
const NODES_TEX = `\\begin{gathered} t_i = a + i\\,\\frac{b - a}{n}, \\quad i = 0, 1, \\dots, n \\\\[4pt] L(t) = \\frac{t - a}{b - a}\\,\\beta + \\frac{b - t}{b - a}\\,\\alpha \\\\[4pt] \\max_{1 \\le i \\le n - 1} \\big| ${x("m", "i")} - ${x("m-1", "i")} \\big| < \\varepsilon \\end{gathered}`;

const boundaryMethod: MethodDefinition = {
  id: "11",
  tabKey: "lab11.method.boundary.tab",
  titleKey: "lab11.method.boundary.title",
  nameKey: "lab11.method.boundary.name",
  explanation: [
    text("idea"),
    { kind: "formula", tex: ITERATION_TEX },
    text("steps"),
    { kind: "formula", tex: NODES_TEX },
    text("failure"),
    text("chart"),
  ],
  fields: boundaryValueFields,
  defaults: ex1Values,
  prepare: (values) => {
    const parsed = parseFields(boundaryValueFields, values);
    checkInterval(parsed);
    const { numbers, functions, errors } = parsed;
    if (Object.keys(errors).length > 0) return { ok: false, errors };
    const { f, exact } = functions;
    const { a, b, alpha, beta, n, eps, maxIter } = numbers;
    return {
      ok: true,
      prepared: {
        kind: "cauchy",
        run: () => boundaryValueSuccessiveApproximations({ f, a, b, alpha, beta, eps, n, maxIter }),
        exact: exact ? (t: number) => exact(t) : undefined,
        eps,
        boundaryValue: true,
      },
    };
  },
};

const presets: readonly Preset[] = [
  {
    id: "ex1",
    methodId: "11",
    labelKey: "lab11.preset.ex1",
    tex: "h = \\frac{1}{10},\\ n = 10",
    values: ex1Values,
  },
  {
    id: "ex2",
    methodId: "11",
    labelKey: "lab11.preset.ex2",
    tex: "h = \\frac{\\pi}{40},\\ n = 10",
    values: ex2Values,
  },
];

export const lab11: ReadyLab = {
  number: 11,
  slug: "boundary-value",
  status: "ready",
  titleKey: "lab11.title",
  topicKey: "lab11.topic",
  introKey: "lab11.intro",
  methods: [boundaryMethod],
  presets,
  comparisons: [
    {
      kind: "nodes",
      id: "ex1",
      titleKey: "lab11.compare.ex1",
      taskKey: "lab11.compare.ex1.task",
      noteKey: "lab11.compare.ex1.note",
      rows: [{ methodId: "11", presetId: "ex1" }],
    },
    {
      kind: "nodes",
      id: "ex2",
      titleKey: "lab11.compare.ex2",
      taskKey: "lab11.compare.ex2.task",
      noteKey: "lab11.compare.ex2.note",
      rows: [{ methodId: "11", presetId: "ex2" }],
    },
  ],
};
