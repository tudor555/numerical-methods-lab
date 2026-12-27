import { picardTrapezoid } from "@/lib/methods/lab10/successive-approximations";
import { stepTex } from "./cauchy-method";
import { parseFields } from "./fields";
import { rungeKutta4Method } from "./lab-9";
import { checkInterval, picardFields } from "./shared-fields";
import type {
  ComparisonPreset,
  ExplanationBlock,
  FieldValues,
  MethodDefinition,
  Preset,
  ReadyLab,
} from "./types";

/** Ex. 1: y′ = y + x, y(0) = 1 on [0, 1], n = 10, ε = 10⁻¹⁴, with y = 2eˣ − x − 1. */
const ex1Values: FieldValues = {
  a: "0",
  b: "1",
  y0: "1",
  n: "10",
  f: "y + x",
  eps: "1e-14",
  maxIter: "1000",
  exact: "2 e^x - x - 1",
};

/** Ex. 2: y′ = 1/(1 + x²) − 2y², y(0) = 0 on [0, 4], n = 16, ε = 10⁻¹⁴, with y = x/(1 + x²). */
const ex2Values: FieldValues = {
  a: "0",
  b: "4",
  y0: "0",
  n: "16",
  f: "1/(1 + x^2) - 2 y^2",
  eps: "1e-14",
  maxIter: "1000",
  exact: "x/(1 + x^2)",
};

/** Ex. 1's problem in the classic Runge–Kutta method's inputs (x₀, y₀, T, n), for the comparison. */
const ex1Rk4Values: FieldValues = {
  x0: "0",
  y0: "1",
  T: "1",
  n: "10",
  f: "y + x",
  exact: "2 e^x - x - 1",
};

const EX1_TEX = stepTex(10, 10);

const text = (part: "idea" | "steps" | "failure" | "chart"): ExplanationBlock => ({
  kind: "text",
  key: `lab10.method.picard.${part}`,
});

const aligned = (...lines: string[]) => `\\begin{aligned} ${lines.join(" \\\\ ")} \\end{aligned}`;

/** y[m, i] as the lab writes it. */
const y = (m: string, i: string) => `y[${m},\\, ${i}]`;

const ITERATION_TEX = aligned(
  `${y("0", "i")} &= y_0, \\quad i = 0, 1, \\dots, n`,
  `${y("m+1", "0")} &= y_0`,
  `${y("m+1", "i")} &= y_0 + \\frac{b - a}{2n} \\sum_{j=1}^{i} \\Big[ f\\big(x_{j-1}, ${y("m", "j-1")}\\big) + f\\big(x_j, ${y("m", "j")}\\big) \\Big]`,
);

/** The nodes, then the stop rule: one box beside the paragraph that explains both. */
const NODES_TEX = `\\begin{gathered} h = \\frac{b - a}{n}, \\quad x_i = a + i\\,h, \\quad i = 0, 1, \\dots, n \\\\[4pt] \\max_{1 \\le i \\le n} \\big| ${y("m", "i")} - ${y("m-1", "i")} \\big| < \\varepsilon \\end{gathered}`;

const picardMethod: MethodDefinition = {
  id: "10",
  tabKey: "lab10.method.picard.tab",
  titleKey: "lab10.method.picard.title",
  nameKey: "lab10.method.picard.name",
  explanation: [
    text("idea"),
    { kind: "formula", tex: ITERATION_TEX },
    text("steps"),
    { kind: "formula", tex: NODES_TEX },
    text("failure"),
    text("chart"),
  ],
  fields: picardFields,
  defaults: ex1Values,
  prepare: (values) => {
    const parsed = parseFields(picardFields, values);
    checkInterval(parsed);
    const { numbers, functions, errors } = parsed;
    if (Object.keys(errors).length > 0) return { ok: false, errors };
    const { f, exact } = functions;
    const { a, b, y0, n, eps, maxIter } = numbers;
    return {
      ok: true,
      prepared: {
        kind: "cauchy",
        run: () => picardTrapezoid({ f, a, b, y0, eps, n, maxIter }),
        exact: exact ? (x: number) => exact(x) : undefined,
        eps,
      },
    };
  },
};

const presets: readonly Preset[] = [
  { id: "ex1", methodId: "10", labelKey: "lab10.preset.ex1", tex: EX1_TEX, values: ex1Values },
  {
    id: "ex1-n20",
    methodId: "10",
    labelKey: "lab10.preset.ex1-n20",
    tex: stepTex(20, 20),
    values: { ...ex1Values, n: "20" },
  },
  {
    id: "ex2",
    methodId: "10",
    labelKey: "lab10.preset.ex2",
    tex: stepTex(4, 16),
    values: ex2Values,
  },
];

/** The classic Runge–Kutta method on ex. 1: the lab compares with it but does not ask to run it here. */
const rk4Presets: readonly ComparisonPreset[] = [
  { id: "ex1-rk4", methodId: rungeKutta4Method.id, tex: EX1_TEX, values: ex1Rk4Values },
];

export const lab10: ReadyLab = {
  number: 10,
  slug: "picard",
  status: "ready",
  titleKey: "lab10.title",
  topicKey: "lab10.topic",
  introKey: "lab10.intro",
  methods: [picardMethod],
  presets,
  comparisons: [
    {
      kind: "nodes",
      id: "ex1",
      titleKey: "lab10.compare.ex1",
      taskKey: "lab10.compare.ex1.task",
      noteKey: "lab10.compare.ex1.note",
      rows: [
        { methodId: "10", presetId: "ex1" },
        { methodId: rungeKutta4Method.id, presetId: "ex1-rk4" },
        { methodId: "10", presetId: "ex1-n20" },
      ],
    },
    {
      kind: "nodes",
      id: "ex2",
      titleKey: "lab10.compare.ex2",
      taskKey: "lab10.compare.ex2.task",
      noteKey: "lab10.compare.ex2.note",
      rows: [{ methodId: "10", presetId: "ex2" }],
    },
  ],
  comparisonOnly: {
    methods: [rungeKutta4Method],
    presets: rk4Presets,
  },
};
